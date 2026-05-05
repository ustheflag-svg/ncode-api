import { Router } from "express"
import sessioncontroller from "./controllers/sessioncontroller"
import apicontroller from "./controllers/apicontroller"
//CONTROLLERS GAMES
import fortunetiger from "./controllers/fortune-tiger/fortunetiger"
import fortuneox from "./controllers/fortune-ox/fortuneox"
import fortunemouse from "./controllers/fortune-mouse/fortunemouse"
import fortunedragon from "./controllers/fortune-dragon/fortunedragon"
import fortunerabbit from "./controllers/fortune-rabbit/fortunerabbit"
import bikiniparadise from "./controllers/bikini-paradise/bikiniparadise"
import jungledelight from "./controllers/jungle-dlight/jungledelight"
import doublefortune from "./controllers/double-fortune/doublefortune"
import ganeshagold from "./controllers/ganesha-gold/ganeshagold"
import dragontigerluck from "./controllers/dragon-tiger-luck/dragontigerluck"
import cashmania from "./controllers/cash-mania/cashmania"
import ultimatestriker from "./controllers/ultimate-striker/ultimatestriker"
import butterflyBlossom from "./controllers/btrfly-blossom/butterfly-blossom"
import luckyclover from "./controllers/lucky-clover/luckyclover"
import ninjaraccoon from "./controllers/ninja-raccoon/ninjaraccoon"
import fortunetree from "./controllers/prosper-ftree/prosperftree"
import chickyrun from "./controllers/chicky-run/chickyrun"
import wingsiguazu from "./controllers/wings-iguazu/wingsiguazu"
import piggygold from "./controllers/piggy-gold/piggygold"
import jeanlula from "./controllers/wild-bandito/wildbandito"
import zombieoutbreak from "./controllers/zombie-outbreak/zombieoutbreak"
import majesticts from "./controllers/majestic-ts/majesticts"
//import aztec from "./controllers/treasures-aztec/treasuresaztec"
import river from "./controllers/thai-river/thairiver"
import shaolin from "./controllers/shaolin-soccer/shaolinsoccer"
import icefire from "./controllers/gdn-ice-fire/gdnicefire"
import riseapollo from "./controllers/rise-apollo/riseapollo"
import wildbountysd from "./controllers/wild-bounty-sd/wildbountrysd"
import aztec from "./controllers/treasures-aztec/treasuresaztec"
import threeczpigs from "./controllers/three-cz-pigs/threeczpigs"
//import wildape from "./controllers/wild-ape/wildape"

const routes = Router()

//API CONTROLLERS
routes.post("/api/v1/game_launch", apicontroller.launchgame)
routes.post("/api/v1/getagent", apicontroller.getagent)
routes.post("/api/v1/attagent", apicontroller.attagent)

// --- JALUR AGEN PALSU (UNTUK BYPASS DOMPET EKSTERNAL) ---
// 1. Agen Palsu untuk Cek Saldo Awal (Yang sudah Anda buat)
routes.post("/gold_api/user_balance", (req, res) => {
    res.send({ status: 1, msg: "SUCCESS" });
});

// 2. Agen Palsu untuk Menerima Laporan Hasil Spin (BARU)
routes.post("/gold_api/game_callback", (req, res) => {
    res.send({ status: 1, msg: "SUCCESS" });
});
// ---------------------------------------------------------

//GAMES CONTROLLERS ROUTES
routes.post("/web-api/auth/session/v2/verifySession", sessioncontroller.verifySession)

//CONTROLLER SESSIONS
routes.post("/web-api/game-proxy/v2/Resources/GetByReferenceIdsResourceTypeIds", sessioncontroller.GetByReferenceIdsResourceTypeIds)
routes.post("/web-api/game-proxy/v2/Resources/GetByResourcesTypeIds", sessioncontroller.resourcetypeids)
routes.post("/web-api/game-proxy/v2/GameName/Get", sessioncontroller.gamename)
routes.post("/web-api/game-proxy/v2/GameRule/Get", sessioncontroller.gamesrules)
routes.post("/web-api/game-proxy/v2/BetSummary/Get", sessioncontroller.betsummary)
routes.post("/web-api/game-proxy/v2/BetHistory/Get", sessioncontroller.bethistory)

//RED TIGER
routes.post("/rtg/platform/game/settings", sessioncontroller.redtiger)
routes.post("/rtg/platform/game/spin", sessioncontroller.redtigerspin)

//API CONTROLLERS
routes.post("/api/v1/game_launch", apicontroller.launchgame)
routes.post("/api/v1/getagent", apicontroller.getagent)
routes.post("/api/v1/attagent", apicontroller.attagent)
//GAMES CONTROLLERS ROUTES
routes.post("/web-api/auth/session/v2/verifySession", sessioncontroller.verifySession)

//FORTUNE TIGER
//routes.post("/game-api/fortune-tiger/v2/GameInfo/Get", fortunetiger.getiger)
//routes.post("/game-api/fortune-tiger/v2/Spin", fortunetiger.spin)

// === VARIABEL GLOBAL (Di luar rute) ===
let saldoDummy = 5000;
let spinCount = 0; // Penghitung putaran

// === JURUS ULTIMATE V3: GARIS BENAR & FITUR HARIMAU x10 ===
routes.post("/game-api/fortune-tiger/v2/Spin", (req, res) => {
   spinCount++;
   let cs = req.body.cs || 0.08;
   let ml = req.body.ml || 1;
   let bet = cs * ml * 5;

   let spinId = "1758600" + Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');

   // 1. FITUR HARIMAU: Setiap 3x Spin, paksa Full Screen!
   let isTigerFeature = (spinCount % 3 === 0);

   const buatPapanAcak = () => {
      let papan = [];
      if (isTigerFeature) {
         // Harimau Ngamuk: Isi layar penuh dengan Sycee Emas (7)
         return [7, 7, 7, 7, 7, 7, 7, 7, 7]; 
      }
      for(let i = 0; i < 9; i++) {
         papan.push(Math.floor(Math.random() * 6) + 2); 
      }
      return papan;
   };
   let papanBaru = buatPapanAcak();

   // 2. MESIN PENGECEK KEMENANGAN (SUDAH DIPERBAIKI KE HORIZONTAL)
   const paylines = [
      { id: 1, line: [1, 4, 7] }, // Baris Tengah Horizontal
      { id: 2, line: [0, 3, 6] }, // Baris Atas Horizontal
      { id: 3, line: [2, 5, 8] }, // Baris Bawah Horizontal
      { id: 4, line: [0, 4, 8] }, // Diagonal Turun
      { id: 5, line: [2, 4, 6] }  // Diagonal Naik
   ];

   const perkalian = { 2: 3, 3: 5, 4: 8, 5: 10, 6: 25, 7: 50 };

   let totalMenang = 0;
   let lw: any = null;
   let rwsp: any = null;
   let wp: any = null;

   paylines.forEach(jalur => {
      const sym1 = papanBaru[jalur.line[0]];
      const sym2 = papanBaru[jalur.line[1]];
      const sym3 = papanBaru[jalur.line[2]];

      if (sym1 === sym2 && sym2 === sym3) {
         let kali = perkalian[sym1 as keyof typeof perkalian];
         let jumlahMenang = cs * ml * kali;
         totalMenang += jumlahMenang;

         if (!lw) lw = {};
         if (!rwsp) rwsp = {};
         if (!wp) wp = {};

         lw[jalur.id.toString()] = jumlahMenang;
         rwsp[jalur.id.toString()] = kali;
         wp[jalur.id.toString()] = jalur.line;
      }
   });

   // 3. PEMICU ANIMASI x10 (Jika layar penuh dengan simbol yang sama)
   let isFullScreen = true;
   let firstSym = papanBaru[0];
   for (let i = 1; i < 9; i++) {
      if (papanBaru[i] !== firstSym) {
         isFullScreen = false;
         break;
      }
   }

   if (isFullScreen && totalMenang > 0) {
      // Kalikan total kemenangan 10x Lipat
      totalMenang = totalMenang * 10; 
      // Saat front-end melihat rl penuh & totalMenang melonjak, ia otomatis memutar animasi Harimau x10!
   }

   // 4. Kalkulasi Saldo
   saldoDummy = saldoDummy - bet + totalMenang;

   // 5. Kirim Balasan 
   res.json({
      dt: {
         si: {
            wc: totalMenang > 0 ? 17 : 31, 
            ist: false,
            itw: true, 
            fws: 0,
            wp: wp,
            orl: buatPapanAcak(),
            lw: lw,
            irs: false,
            gwt: totalMenang > 0 ? bet : -1,
            fb: null,
            ctw: totalMenang,
            pmt: null,
            cwc: 0,
            fstc: null,
            pcwc: 0,
            rwsp: rwsp,
            hashr: "0:2;5;4#3;3;6#7;3;6#MV#3.0#MT#1#MG#0#",
            ml: ml,
            cs: cs,
            rl: papanBaru, 
            sid: spinId,
            psid: spinId,
            st: 1,
            nst: 1,
            pf: 1,
            aw: totalMenang,
            wid: 0,
            wt: "C",
            wk: "0_C",
            wbn: null,
            wfg: null,
            blb: saldoDummy - totalMenang + bet,
            blab: saldoDummy,
            bl: saldoDummy,
            tb: bet,
            tbb: bet,
            tw: totalMenang, 
            np: totalMenang - bet, 
            ocr: null,
            mr: null,
            ge: [1, 11]
         }
      },
      err: null
   });
});
// ======================================================================


//FORTUNE OX
routes.post("/game-api/fortune-ox/v2/GameInfo/Get", fortuneox.getox)
routes.post("/game-api/fortune-ox/v2/Spin", fortuneox.spin)

//FORTUNE MOUSE
routes.post("/game-api/fortune-mouse/v2/GameInfo/Get", fortunemouse.getmouse)
routes.post("/game-api/fortune-mouse/v2/Spin", fortunemouse.spin)

//FORTUNE DRAGON
routes.post("/game-api/fortune-dragon/v2/GameInfo/Get", fortunedragon.getdragon)
routes.post("/game-api/fortune-dragon/v2/Spin", fortunedragon.spin)

//FORTUNE RABBIT
routes.post("/game-api/fortune-rabbit/v2/GameInfo/Get", fortunerabbit.getrabbit)
routes.post("/game-api/fortune-rabbit/v2/Spin", fortunerabbit.spin)

//BIKINE PARADISE
routes.post("/game-api/bikine-paradise/v2/GameInfo/Get", bikiniparadise.getparadise)
routes.post("/game-api/bikine-paradise/v2/Spin", bikiniparadise.spin)

//JUNGLE DELIGHT
routes.post("/game-api/jungle-delight/v2/GameInfo/Get", jungledelight.getjungle)
routes.post("/game-api/jungle-delight/v2/Spin", jungledelight.spin)

//DOUBLE FORTUNE
routes.post("/game-api/double-fortune/v2/GameInfo/Get", doublefortune.getdouble)
routes.post("/game-api/double-fortune/v2/Spin", doublefortune.spin)

//GANESHA GOLD
routes.post("/game-api/ganesha-gold/v2/GameInfo/Get", ganeshagold.getganesha)
routes.post("/game-api/ganesha-gold/v2/Spin", ganeshagold.spin)

//DRAGON TIGER LUCKY
routes.post("/game-api/dragon-tiger-luck/v2/GameInfo/Get", dragontigerluck.getdragontiger)
routes.post("/game-api/dragon-tiger-luck/v2/Spin", dragontigerluck.spin)

//CASH MANIA
routes.post("/game-api/cash-mania/v2/GameInfo/Get", cashmania.getcash)
routes.post("/game-api/cash-mania/v2/Spin", cashmania.spin)

//ULTIMATE STRIKER
routes.post("/game-api/ultimate-striker/v2/GameInfo/Get", ultimatestriker.getstriker)
routes.post("/game-api/ultimate-striker/v2/Spin", ultimatestriker.spin)

//BUTTERFLY BLOSSOM
routes.post("/game-api/butterfly-blossom/v2/GameInfo/Get", butterflyBlossom.getbutterfly)
routes.post("/game-api/butterfly-blossom/v2/Spin", butterflyBlossom.spin)

//LUCKY CLOVER
routes.post("/game-api/lucky-clover/v2/GameInfo/Get", luckyclover.getclover)
routes.post("/game-api/lucky-clover/v2/Spin", luckyclover.spin)

//NINJA RACCOON
routes.post("/game-api/ninja-raccoon/v2/GameInfo/Get", ninjaraccoon.getninja)
routes.post("/game-api/ninja-raccoon/v2/Spin", ninjaraccoon.spin)

//FORTUNE TREE
routes.post("/game-api/prosper-ftree/v2/GameInfo/Get", fortunetree.gettree)
routes.post("/game-api/prosper-ftree/v2/Spin", fortunetree.spin)

//CHICKY RUN
routes.post("/game-api/chicky-run/v2/GameInfo/Get", chickyrun.getchicky)
routes.post("/game-api/chicky-run/v2/Play", chickyrun.Play)

//WINGS IGUAZU
routes.post("/game-api/wings-iguazu/v2/GameInfo/Get", wingsiguazu.getiguazu)
routes.post("/game-api/wings-iguazu/v2/Spin", wingsiguazu.spin)

//PIGGY GOLD
routes.post("/game-api/piggy-gold/v2/GameInfo/Get", piggygold.getpiggy)
routes.post("/game-api/piggy-gold/v2/Spin", piggygold.spin)

//WILD BANDITO
routes.post("/game-api/wild-bandito/v2/GameInfo/Get", jeanlula.getwildbandito)
routes.post("/game-api/wild-bandito/v2/Spin", jeanlula.spin)

//WILD ZOMBIE
routes.post("/game-api/zombie-outbreak/v2/GameInfo/Get", zombieoutbreak.getzombie)
routes.post("/game-api/zombie-outbreak/v2/Spin", zombieoutbreak.spin)

//MAJESTIC TS
routes.post("/game-api/majestic-ts/v2/GameInfo/Get", majesticts.getmajestic)
routes.post("/game-api/majestic-ts/v2/Spin", majesticts.spin)

//TREASURES AZTEC
//routes.post("/game-api/treasures-aztec/v2/GameInfo/Get", aztec.getaztec)
//routes.post("/game-api/treasures-aztec/v2/Spin", aztec.spin)

//THAI RIVER
routes.post("/game-api/thai-river/v2/GameInfo/Get", river.getriver)
routes.post("/game-api/thai-river/v2/Spin", river.spin)

//SHAOLIN SOCCER
routes.post("/game-api/shaolin-soccer/v2/GameInfo/Get", shaolin.getshaolin)
routes.post("/game-api/shaolin-soccer/v2/Spin", shaolin.spin)

//GDN ICE FIRE
routes.post("/game-api/gdn-ice-fire/v2/GameInfo/Get", icefire.geticefire)
routes.post("/game-api/gdn-ice-fire/v2/Spin", icefire.spin)

//GDN RISE APOLLO
routes.post("/game-api/rise-apollo/v2/GameInfo/Get", riseapollo.getriseapollo)
routes.post("/game-api/rise-apollo/v2/Spin", riseapollo.spin)

//WILD BOUTY SD
routes.post("/game-api/wild-bounty-sd/v2/GameInfo/Get", wildbountysd.getbounty)
routes.post("/game-api/wild-bounty-sd/v2/Spin", wildbountysd.spin)

//TREASURES AZTEC
routes.post("/game-api/treasures-aztec/v2/GameInfo/Get", aztec.getaztec)
routes.post("/game-api/treasures-aztec/v2/Spin", aztec.spin)

//THREE CRAZY PIGS
routes.post("/game-api/three-cz-pigs/v2/GameInfo/Get", threeczpigs.getthreecz)
routes.post("/game-api/three-cz-pigs/v2/Spin", threeczpigs.spin)

//WILD APE
//routes.post("/game-api/wild-ape/v2/GameInfo/Get", wildape.getape)
//routes.post("/game-api/wild-ape/v2/Spin", wildape.spin)

export default routes
