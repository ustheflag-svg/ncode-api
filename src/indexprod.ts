import "dotenv/config"
import express, { Request, Response } from "express"
import helmet from "helmet"
import cors from "cors"
import http from "http"
import logger from "./logger/index"
import routes from "./routes"
import * as figlet from "figlet"
import compression from "compression"
import { Server, Socket } from "socket.io"
import allfunctions from "./functions/allfunctions"
import { emitirEventoInterno, adicionarListener } from "./serverEvents"
import path from "path" // <-- INI WAJIB DITAMBAHKAN

const app = express()
const httpServer = http.createServer(app)

// Inisialisasi Socket.io dengan konfigurasi CORS yang tepat
const io = new Server(httpServer, {
   transports: ['websocket'],
   cors: {
     origin: "*",
     methods: ["GET", "POST"]
   }
});

console.log(figlet.textSync("nCode API"), "\n")
logger.info('DOMINIO CONECTADO: ' + process.env.DOMINIO_API)

declare module "express-serve-static-core" {
   interface Request {
      io: Server
   }
}


const users = new Map<string, any>()

// Logika Socket.io untuk menangani koneksi realtime
io.on("connection", async (socket: Socket) => {
   console.log("[+] Usuário Conectado:", socket.id);

   socket.on("join", async (socket1) => {
      const token: any = socket1.token
      const gameid: any = socket1.gameId
      console.log(`[+] User joining game: ${gameid} with token: ${token}`);

      // Loop pengecekan RTP/Status User
      const intervalId = setInterval(async function () {
         const user = await allfunctions.getuserbytoken(token)

         if (!user || !user[0]) {
            socket.disconnect(true)
            clearInterval(intervalId);
            return false
         }

         const retornado = user[0].valorganho
         const valorapostado = user[0].valorapostado
         const rtp = Math.round((retornado / valorapostado) * 100)

         if (!isNaN(rtp)) {
            await allfunctions.updatertp(token, rtp)
         }
      }, 10000)

      socket.on("disconnect", () => {
         clearInterval(intervalId);
      });
   })

   // Listener untuk update saldo/kemenangan
   adicionarListener("attganho", async (dados) => {
      if (users.has(socket.id)) {
         let currentAw = parseFloat(users.get(socket.id).aw) || 0
         let newvalue = currentAw + dados.aw
         users.set(socket.id, {
            ...users.get(socket.id),
            aw: newvalue,
         })
         emitirEventoInterno("awreceive", {
            aw: users.get(socket.id).aw,
         })
      }
   })

   adicionarListener("att", (dados) => {
      users.set(socket.id, {
         token: dados.token,
         username: dados.username,
         bet: dados.bet,
         saldo: dados.saldo,
         rtp: dados.rtp,
         agentid: dados.agentid,
         socketid: socket.id,
         gamecode: dados.gamecode,
         aw: 0,
      })
   })

   socket.on("disconnect", (reason) => {
      users.delete(socket.id)
      console.log("[-] Cliente desconectado:", socket.id, "Reason:", reason)
   })
})

// Middleware
//app.use(compression());
app.use((req: Request, res: Response, next) => {
   req.io = io
   next()
})

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Konfigurasi Helmet yang longgar agar aset game tidak terblokir
app.use(
   helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: false,
   })
)

// --- JALUR CEPAT ASET GAME (SOLUSI LAG) ---
// Membaca file dari folder internal Termux (src/public)
app.use(express.static('/sdcard/public'));

// Routes
app.use("/status", (req, res) => {
   res.json({ status: "operational", provider: "nCode" })
})

app.get('*/sw.js', (req, res) => {
    res.setHeader('Content-Type', 'application/javascript');
    res.send(''); // Kirim file kosong
});

app.use(routes)

// Menjalankan server menggunakan httpServer (wajib untuk Socket.io)
const PORT = process.env.PORT || 3006;
httpServer.listen(PORT, () => {
   logger.info("API RODANDO PADA PORTA: " + PORT)
})
