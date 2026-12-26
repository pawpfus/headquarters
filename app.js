'use strict';
/* =========================================================================
   RUANG PENYULUH — landing page seluruh tools sebagai ruangan 8-bit.
   Semua link tools dikumpulkan di sini; ganti URL cukup di daftar ini.
   ========================================================================= */
const TOOLS = [
  { id:'harian', name:'DAYDAYREPORT',     desc:'LTT harian, rekap komoditas, analisis usaha tani',
    url:'https://www.hari-hari-laporan.app/',            color:'#7ee06a', floor:4, lo:27, rect:{x:20,y:4, w:3, h:2} },   // saung tani di sawah
  { id:'lcs',    name:'EVIDENCE',         desc:'Dokumentasi eviden kunjungan LCS',
    url:'https://evidenlcs.vercel.app/',                 color:'#4cc9e0', floor:0, lo:16, rect:{x:4, y:2, w:3, h:1} },
  { id:'disem',  name:'DIFFUSION REPORT', desc:'Rangkuman diseminasi media sosial',
    url:'https://laporandiseminasi.vercel.app/',         color:'#e07ad0', floor:0, lo:20, rect:{x:18,y:2, w:3, h:1} },   // tengah dinding, segaris meja rapat
  /* Menara pengawas KEBAKARAN — kini berdiri di hutan terbakar, tempat yang
     memang jadi alasan keberadaannya. floor:3 saja sudah cukup: SOLIDS[3] dan
     ZONES[3] terisi sendiri lewat onFloor(3). */
  { id:'ksa',    name:'AREA SAMPLING',    desc:'Pendampingan Kerangka Sampel Area',
    url:'https://ksapendampingan.vercel.app/',           color:'#e8c05a', floor:3, lo:40, rect:{x:16,y:14,w:3, h:2} },
  { id:'forge',  name:'ESC FORGE',        desc:'Generator laporan bulanan SKP',
    url:'https://skp-forge.vercel.app/', color:'#ff8c4a', floor:0, lo:22, rect:{x:17,y:9, w:3, h:2} },
  /* Pindah ke bekas tempat AREA SAMPLING di barat: cabang kiri jalan memang
     sudah menuju ke sana, dan cabang kanan jadi bebas untuk gerbang hutan. */
  { id:'farm',   name:'COOPERSTOWN',      desc:'FARM AXIS — peta poktan interaktif',
    url:'https://hari-hari-laporan-v2.vercel.app/peta-poktan.html', color:'#5ee8c8', floor:2, lo:26, rect:{x:3, y:11,w:3, h:1} },
  { id:'workshop', name:'WORKSHOP',       desc:'Bengkel alat & blueprint (Drum Seeder, dll.)',
    url:'https://drum-seeder-pm-aas.vercel.app/', color:'#9fb8d0', floor:0, lo:8, rect:{x:17,y:14,w:3, h:2} },
  /* --- LANTAI 2 (naik lift) : ruang arsip & dokumen --- */
  { id:'rdkk',   name:'PROJEKT-FER',     desc:'Generator template e-RDKK dari database poktan',
    url:'https://projekt-fer.vercel.app/', color:'#c2f24a', floor:1, lo:14, rect:{x:9, y:2, w:3, h:1} },
  { id:'rops',   name:'PROJECT ROPS',    desc:'Generator proposal bantuan alsintan poktan',
    url:'https://project-rops.vercel.app/', color:'#a78bfa', floor:1, lo:16, rect:{x:17,y:2, w:3, h:1} },
  { id:'cpcl',   name:'CPCLs',    desc:'Generator CPCL PM AAS per kelompok tani',
    url:'https://cpcls.vercel.app/', color:'#5ab0f2', floor:1, lo:16, rect:{x:13,y:2, w:3, h:1} },
];

const T=16, COLS=25, ROWS=19, W=COLS*T, H=ROWS*T;
const cv=document.getElementById('game'), cx=cv.getContext('2d');
cx.imageSmoothingEnabled=false;

/* ---------- denah markas: '#' dinding, '.' lantai ----------
   Lorong tengah vertikal (hallway) membelah markas:
   - kiri  : kamar besar tak-beraturan — EVIDENCE, AREA SAMPLING, COOPERSTOWN
   - kanan atas : kamar bentuk L — DIFFUSION REPORT + meja rapat
   - kanan bawah: kamar bentuk L — ESC FORGE + WORKSHOP
   Celah di dinding = pintu dari lorong ke tiap kamar. */
const MAP=[
'#########################',
'#########################',
'#.......###...#.........#',
'#.......###...#.........#',
'#.......###.............#',
'#.............#.........#',
'#.........#...###.......#',
'#.........#...###.......#',
'#.........#...###########',
'##........#...#.........#',
'##........#...#.........#',
'#.........#...#.........#',
'#.........#.............#',
'#.............#......####',
'#.........#...#......####',
'#.........#...#......####',
'###.......#...#......####',
'###########...###########',
'#########################',
];

/* ---------- peta kepadatan (collision) ---------- */
const DECOR_SOLID=[
  {x:1, y:2, w:1,h:1},{x:23,y:2, w:1,h:1},{x:19,y:15,w:2,h:1},  // rak, rak, peti
  {x:7, y:2, w:1,h:1},{x:1, y:7, w:1,h:1},{x:17,y:2, w:1,h:1},  // pot (samping stasiun)
  {x:8, y:16,w:2,h:1},{x:9, y:11,w:1,h:1},                      // bangku (pojok santai), drum
  {x:15,y:2, w:1,h:1},{x:20,y:9, w:1,h:1},  // kabinet, rak alat
  {x:11,y:2, w:3,h:1},{x:5, y:14,w:2,h:1},{x:5, y:16,w:2,h:1},  // hidroponik (lorong), TV, sofa
  {x:18,y:5, w:3,h:1},                                          // meja rapat (kamar kanan-atas)
  {x:7, y:16,w:1,h:1},{x:1, y:4, w:1,h:1},                      // lampu lantai, dispenser air
  {x:1, y:12,w:1,h:1},{x:9, y:6, w:1,h:1},                      // peti, loker
  {x:4,y:13,w:4,h:1},                                          // partisi separator lounge (celah masuk di kanan) — lift kini menempel dinding (row 1, sudah solid)
  {x:2,y:9, w:6,h:1},                                          // rak pembibitan: pemisah EVIDENCE (atas) ↔ lounge (bawah), celah di kanan (kolom 8-9)
  {x:23,y:4, w:1,h:1},{x:21,y:2, w:1,h:1},                     // rak data, pot (kanan-atas)
  {x:17,y:5, w:1,h:1},{x:21,y:5, w:1,h:1},{x:18,y:6, w:3,h:1}, // kursi rapat (ujung + sisi depan)
  {x:23,y:10,w:1,h:1},{x:15,y:10,w:1,h:1},{x:15,y:16,w:1,h:1}, // rak besi, tabung, ban (kanan-bawah)
  {x:4, y:16,w:1,h:1},                                          // jukebox (lounge)
];

/* ---------- denah LANTAI 2 — dek arsip, hanya dicapai lewat lift ----------
   Lebih kecil dari lantai dasar: serambi lift di kiri (x1-5) lalu satu aula
   arsip memanjang (x7-23). Sisa petak = rongga gelap (di luar bangunan). */
const MAP2=[
'#########################',
'#########################',
'#.....#.................#',
'#.....#.................#',
'#.......................#',
'#.....#.................#',
'#.....#.................#',
'#.....#.................#',
'#.....#.................#',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
'#########################',
];
const DECOR2_SOLID=[
  {x:7, y:2,w:1,h:1},                      // mesin pemindai berkas (dinding utara)
  {x:8, y:2,w:1,h:1},{x:21,y:2,w:2,h:1},   // rak arsip (dinding utara)
  {x:7, y:6,w:1,h:1},                      // troli dokumen (merapat sekat barat)
  {x:23,y:2,w:1,h:1},{x:23,y:7,w:1,h:1},   // dispenser (sudut timur laut) & pot (dinding timur)
  {x:1, y:5,w:1,h:1},{x:5, y:2,w:1,h:1},   // pot & peti kayu (serambi lift)
];                    // tengah aula & baris 8 sengaja kosong: lantai lapang + jalur tepi railing

/* ---------- denah AREA LUAR — sawah bertabur pepohonan, di depan gedung kota ----------
   '#' (baris 0-1) = fasad gedung markas (pintu balik di tengah). '#' lain = petak sawah
   (air), sengaja bentuk tak beraturan. '.' = pematang/jalan yang bisa dilewati.
   Pepohonan (OUT_TREES) berdiri sebagai furnitur padat mengisi lapangan; batangnya
   jadi tile solid. Dua stasiun: AREA SAMPLING (kiri) & tiang papan-nama COOPERSTOWN. */
const MAP3=[
'#########################',
'#########################',
'#.......................#',
'#..##...........###.....#',
'#..##...........####....#',
'#................##.....#',
'#.......................#',
'#.......................#',
'#.......................#',
'#.......................#',
'#.......................#',
'#.......................#',
'#.......................#',
'#.......###.......###...#',
'#......####.......##....#',
'#.......##..............#',
'#.......................#',
'#.......................#',
'#########################',
];
/* pepohonan: {x,y,big,seed} — batang jadi solid; `big` = pohon besar (kanopi lebar) */
const OUT_TREES=[
  {x:1,y:4,big:1,s:1},{x:1,y:12,big:1,s:2},{x:23,y:4,big:1,s:3},{x:23,y:14,big:1,s:4},{x:7,y:16,big:1,s:5},
  {x:1,y:8,s:6},{x:2,y:7,sap:1,s:7},{x:1,y:16,s:8},{x:23,y:8,s:9},{x:20,y:6,mangga:1,s:10},{x:23,y:16,s:11},
  {x:6,y:6,mangga:1,s:12},{x:9,y:8,s:13},{x:14,y:11,s:14},{x:22,y:9,s:15},{x:18,y:12,mangga:1,s:16},
  {x:13,y:4,s:17},{x:6,y:13,s:18},
  {x:5,y:5,sap:1,s:19},{x:9,y:11,sap:1,s:20},{x:11,y:17,s:21},{x:16,y:16,sap:1,s:22},{x:4,y:17,s:23},
];
/* ---------- AREA 4: HUTAN TERBAKAR ----------------------------------------
   '#' = rumpun hangus & batu, tak bisa dilewati. Tepi peta rapat supaya hutan
   terasa menutup; satu-satunya celah ada di pagar barat, tempat jalur dari
   area luar masuk. */
const MAP4=[
'#########################',
'#########################',
'#...##.........###......#',
'#...##..........##......#',
'#.......................#',
'#........####...........#',
'#.........##............#',
'#.......................#',
'#.......................#',
'#.......................#',
'#....##...........##....#',   // celah untuk cabang ke menara
'#....##...........#.....#',   // celah untuk cabang ke menara
'#.......................#',
'#.........###...........#',
'#........####...........#',
'#.........##............#',
'#.......................#',
'#.......................#',
'#########################',
];
/* Batang hangus: tak punya kanopi, jadi tak ikut repaintTrees() seperti pohon
   area luar — semuanya dipanggang sekali ke latar. tgg = masih berdiri
   tinggi, tnk = tunggul pendek yang tinggal separuh. */
/* mr = kemiringan batang dalam piksel dari pangkal ke puncak. Batang tegak
   lurus semuanya terbaca sebagai tiang pancang berbaris; api meninggalkan
   pohon yang condong, dan kemiringan yang berbeda-beda itulah yang memecah
   barisan. Dua petak di sekitar menara (16,15) sengaja dikosongkan — pos
   pengawas berdiri di tanah lapang. */
const BURN_TREES=[
  {x:2,y:5,tgg:1,s:1,mr:-6},{x:3,y:11,tnk:1,s:2,mr:3},{x:2,y:13,tgg:1,s:3,mr:5},
  {x:6,y:4,tnk:1,s:4,mr:-2},{x:7,y:12,tgg:1,s:5,mr:8},{x:9,y:6,tnk:1,s:6,mr:-3},
  {x:8,y:16,tgg:1,s:7,mr:-7},{x:12,y:4,tgg:1,s:8,mr:4},{x:13,y:10,tnk:1,s:9,mr:2},
  {x:11,y:15,tnk:1,s:10,mr:-4},{x:15,y:6,tgg:1,s:11,mr:-9},{x:13,y:13,tnk:1,s:12,mr:3},
  {x:18,y:4,tnk:1,s:13,mr:-2},{x:21,y:10,tgg:1,s:14,mr:7},{x:21,y:6,tgg:1,s:15,mr:-5},
  {x:22,y:12,tnk:1,s:16,mr:4},{x:20,y:16,tgg:1,s:17,mr:6},{x:23,y:3,tgg:1,s:18,mr:-4},
  {x:14,y:17,tnk:1,s:19,mr:-3},{x:5,y:17,tnk:1,s:20,mr:2},
];
/* Batang rebah: {x,y,pjg} dalam petak, mendatar. Dipakai juga sebagai halangan. */
/* Letaknya dipilih DI LUAR jalur. Batang rebah yang melintang di tengah jalan
   memang pemandangan yang bagus, tapi ia juga tembok. */
const BURN_LOGS=[{x:5,y:6,pjg:3},{x:14,y:6,pjg:3},{x:9,y:13,pjg:2},{x:20,y:12,pjg:3}];
/* Bara yang masih menyala — titik pendar hangat di tanah abu. */
const BURN_EMBER=[{x:4,y:11},{x:10,y:9},{x:16,y:15},{x:21,y:8},{x:13,y:16},{x:7,y:3}];
/* papan info poktan — objek yang bisa "dibaca" (banner memutar pesan) */
const NOTICE_RECT={x:14,y:6,w:2,h:1};
const noticeBoard={id:'board',name:'PAPAN INFO POKTAN',color:'#e8c05a',btn:'BACA &#9656;',isBoard:true,idx:0,
  msgs:['JADWAL TANAM SERENTAK PEKAN DEPAN','RAPAT POKTAN JUMAT 15:30 DI BALAI',
        'BANTUAN BENIH PADI SUDAH TERSEDIA','WASPADA WERENG - LAPOR SEGERA','UBINAN KSA BLOK 3 HARI KAMIS']};
noticeBoard.desc=noticeBoard.msgs[0];
/* --- MUSIM: palet dedaunan bergeser tiap hari (semi → kemarau → gugur → peralihan) --- */
const SEASONS=[
  {id:'SEMI',    mass:'#1e4a1c',mid:'#2f6b28',hi:'#3f8a34',hi2:'#5cb04a',
   dots:['#2a5f24','#3f8a34','#57a048','#7cc45c'],
   jungle:['#0f2a14','#183c1a','#245222','#31682e','#43883a','#63ac52'],
   fern:'#33632c',grassA:'#41703a',grassB:'#48753f',floor:'#1e3320',leaf:'#7cc45c',
   wet:0.35,crops:[4,4,0,1,0]},                  // gerimis tipis · bunga & sayuran muda
  {id:'KEMARAU', mass:'#1c3f18',mid:'#2a5f24',hi:'#357a2c',hi2:'#4a9640',
   dots:['#22521e','#2f6a28','#3f8a34','#54a044'],
   jungle:['#0e2412','#163417','#20481f','#2c5e2b','#3a7a34','#57a048'],
   fern:'#2f5a28',grassA:'#3f6b39',grassB:'#456f3e',floor:'#1c2f1a',leaf:'#54a044',
   wet:0,crops:[0,1,2,3,4]},                     // kering · kebun paling beragam
  {id:'GUGUR',   mass:'#4a2a12',mid:'#7a4a18',hi:'#a86a1e',hi2:'#d9922c',
   dots:['#8a4a16','#b06820','#d98a28','#e8b040'],
   jungle:['#241505','#3a220a','#573312','#7a4a18','#a86a1e','#d9a03a'],
   fern:'#7a5218',grassA:'#5d6630',grassB:'#646a34',floor:'#3a3a1c',leaf:'#d9922c',
   wet:0,crops:[3,3,2,2,1]},                     // musim panen · labu & jagung mendominasi
  {id:'PERALIHAN',mass:'#20321c',mid:'#33502a',hi:'#456a34',hi2:'#5c8446',
   dots:['#2a4222','#3b5c2e','#4d7038','#6b9050'],
   jungle:['#101c10','#1a2c18','#26401f','#33522a','#456a34','#5f8a4a'],
   fern:'#2e4826',grassA:'#40603a',grassB:'#46653e',floor:'#182718',leaf:'#6b9050',
   wet:1,crops:[-1,0,-1,4,-1]},                  // musim hujan · banyak bedengan kosong
];
let forcedSeason=null;                                             // dipakai HQDBG untuk pratinjau
const curSeason=()=>forcedSeason!==null?forcedSeason
                    :Math.floor(Date.now()/864e5)%SEASONS.length;   // bergeser tiap hari
let season=curSeason();
const SN=()=>SEASONS[season];
/* --- kolam kecil di tengah lapangan: pantulan langit + ikan (padat, tak bisa dilewati).
       Dipilih karena terbuka (tak menempel bedengan), sepelemparan dari jalan utama,
       dinaungi pohon (14,11) di tepinya, dan lentera (13,13) memantul di air saat malam. --- */
const POND={x:14,y:12,w:3,h:2};
const PONDIN=[];        // [inset kiri, inset kanan] per baris piksel → tepi tak beraturan
/* Tiang lentera berdiri di tepi jalan. Dulu bisa ditembus karena tak pernah
   masuk peta kepadatan; posisinya diangkat ke sini supaya jadi rujukan bersama
   antara peta kepadatan dan pembuatan furniturnya di bawah. */
const LANTERNS=[{x:11,y:4},{x:12,y:9},{x:12,y:14}];
const DECOR3_SOLID=[
  ...OUT_TREES.map(t=>({x:t.x,y:t.y,w:1,h:1})),        // batang pohon = solid
  ...LANTERNS.map(L=>({x:L.x,y:L.y,w:1,h:1})),         // tiang lentera = solid
  {x:NOTICE_RECT.x,y:NOTICE_RECT.y,w:NOTICE_RECT.w,h:NOTICE_RECT.h},   // papan info
  POND,                                                 // air kolam
];

/* Jalur hutan: masuk dari gerbang barat di baris 8, meliuk ke timur lalu
   turun ke tanah lapang bekas kebakaran di tenggara. Dibangun dengan cara
   yang sama dengan OUT_PATH — murni kosmetik, bukan peta kepadatan. */
const BURN_PATH=new Set();
{
  const addB=(x,y)=>BURN_PATH.add(x+','+y);
  let pv=null;
  for(let x=1;x<=23;x++){
    const y=8+Math.round(1.3*Math.sin(x*0.42+0.6));
    addB(x,y);
    if(pv!==null&&y!==pv)for(let j=Math.min(y,pv);j<=Math.max(y,pv);j++)addB(x,j);
    pv=y;
  }
  pv=null;
  /* Berhenti di baris 13: jalur harus berakhir DI DEPAN menara, bukan
     menembusnya — petak di bawah menara padat, jadi sisa jalurnya akan jadi
     ruas buntu yang tak bisa diinjak. */
  for(let y=9;y<=13;y++){                       // cabang turun ke depan menara
    const x=17+Math.round(1.1*Math.sin(y*0.5+1.2));
    addB(x,y);
    if(pv!==null&&x!==pv)for(let i=Math.min(x,pv);i<=Math.max(x,pv);i++)addB(i,y);
    pv=x;
  }
}
/* Bercak besar bekas api. Letaknya dalam PIKSEL, bukan petak, dan sengaja
   tidak kelipatan 16 — itulah yang memutus kisi. */
const BURN_SCAR=[
  {x:58,y:40,w:74,h:46},{x:196,y:62,w:92,h:38},{x:300,y:118,w:68,h:54},
  {x:34,y:168,w:86,h:50},{x:150,y:196,w:104,h:44},{x:268,y:236,w:78,h:40},
  {x:110,y:92,w:52,h:34},{x:342,y:28,w:46,h:62},{x:206,y:142,w:58,h:30},
  {x:70,y:250,w:96,h:34},
];
/* =========================================================================
   CATATAN PEMAIN — satu-satunya tempat permainan ini mengingat sesuatu
   Disimpan di perangkat (localStorage), tak pernah dikirim ke mana pun. Kalau
   penyimpanannya ditolak (mode penyamaran, kuota penuh), permainan tetap jalan
   dan catatannya bertahan sampai halaman ditutup.
   Isi yang dibaca DISARING: angka rusak atau kunci asing tidak boleh masuk ke
   gambar maupun hitungan.
   ========================================================================= */
const CATATAN_KUNCI='hq-catatan-v1';
const catatan={ikan:{},bibit:{},cacat:{},babak:0,mutu:0,tingkat:0,stok:0,tanam:[],apiCek:0,hangus:0,
               sawah:[],panen:0,padi:{},
               kebun:[],koin:25,tas:{},benih:{TOMAT:2,PADI:1},pilih:'TOMAT',ayam:3,telur:[],mangga:[]};
/* --- BARANG: satu tabel untuk kebun, tas, dan pasar ----------------------
   jual  = koin per satuan        benih = harga satu benih (tanpa ini = tak dijual)
   tumbuh= menit sampai matang    hasil = jumlah yang dipetik dari satu petak
   kind  = nomor sprite di drawProduce(). Lima yang pertama URUT sesuai TANAM. */
const BARANG={
  KOL:   {nm:'KEMBANG KOL',kind:0, jual:10,benih:4, tumbuh:3, hasil:1,satuan:'buah'},
  TOMAT: {nm:'TOMAT',      kind:1, jual:3, benih:4, tumbuh:5, hasil:4,satuan:'buah'},
  JAGUNG:{nm:'JAGUNG',     kind:2, jual:5, benih:5, tumbuh:8, hasil:3,satuan:'tongkol'},
  LABU:  {nm:'LABU',       kind:3, jual:24,benih:8, tumbuh:12,hasil:1,satuan:'buah'},
  JAZZ:  {nm:'BUNGA JAZZ', kind:4, jual:5, benih:6, tumbuh:6, hasil:3,satuan:'tangkai'},
  PADI:  {nm:'PADI',       kind:12,jual:4, benih:15,satuan:'ikat'},
  MANGGA:{nm:'MANGGA',     kind:13,jual:4, hasil:6,satuan:'buah'},
  TELUR: {nm:'TELUR',      kind:5, jual:4, satuan:'butir'},
  WADER: {nm:'WADER',      kind:6, jual:5, satuan:'ekor'},
  NILA:  {nm:'NILA',       kind:7, jual:9, satuan:'ekor'},
  LELE:  {nm:'LELE',       kind:8, jual:13,satuan:'ekor'},
  GURAME:{nm:'GURAME',     kind:9, jual:22,satuan:'ekor'},
  MAS:   {nm:'IKAN MAS',   kind:10,jual:40,satuan:'ekor'},
};
const SAYUR=['KOL','TOMAT','JAGUNG','LABU','JAZZ'], BENIH_JUAL=[...SAYUR,'PADI'];
const KOIN_MAKS=999999, AYAM_MAKS=8, TELUR_JEDA=4*6e4, TELUR_MAKS=3, MANGGA_TUMBUH=30*6e4;
let catatanAman=true;                                      // false = tak bisa disimpan di perangkat ini
const bulat=(v,maks)=>Number.isFinite(v)&&v>0?Math.min(maks,Math.floor(v)):0;
function catatanMuat(){
  let d=null;
  try{d=JSON.parse(localStorage.getItem(CATATAN_KUNCI)||'null');}catch(e){catatanAman=false;}
  if(!d||typeof d!=='object')return;
  for(const k in (d.ikan||{})){const v=d.ikan[k]||{};
    if(bulat(v.n,1e6))catatan.ikan[k]={n:bulat(v.n,1e6),cm:bulat(v.cm,500)};}
  for(const k in (d.bibit||{}))if(bulat(d.bibit[k],1e6))catatan.bibit[k]=bulat(d.bibit[k],1e6);
  for(const k in (d.cacat||{}))if(bulat(d.cacat[k],1e6))catatan.cacat[k]=bulat(d.cacat[k],1e6);
  catatan.babak=bulat(d.babak,1e6);catatan.mutu=bulat(d.mutu,100);
  catatan.tingkat=bulat(d.tingkat,3);catatan.stok=bulat(d.stok,99);
  catatan.apiCek=bulat(d.apiCek,1e15);catatan.hangus=bulat(d.hangus,1e6);
  if(Array.isArray(d.sawah)&&d.sawah.length)catatan.sawah=Array.from({length:8},(_,i)=>bulat(d.sawah[i],Date.now()));
  catatan.panen=bulat(d.panen,1e6);
  for(const k in (d.padi||{}))if(bulat(d.padi[k],1e6))catatan.padi[k]=bulat(d.padi[k],1e6);
  if(Array.isArray(d.kebun))catatan.kebun=d.kebun.slice(0,99).map(q=>{const k=Array.isArray(q)?q[0]:-1;
    return Number.isInteger(k)&&SAYUR[k]&&bulat(q[1],1e15)?[k,bulat(q[1],Date.now())]:[-1,0];});
  if('koin' in d)catatan.koin=bulat(d.koin,KOIN_MAKS);
  if(d.tas&&typeof d.tas==='object')for(const k in BARANG)if(bulat(d.tas[k],999))catatan.tas[k]=bulat(d.tas[k],999);
  if(d.benih&&typeof d.benih==='object'){catatan.benih={};for(const k of BENIH_JUAL)if(bulat(d.benih[k],99))catatan.benih[k]=bulat(d.benih[k],99);}
  if(SAYUR.includes(d.pilih))catatan.pilih=d.pilih;
  if('ayam' in d)catatan.ayam=Math.max(1,bulat(d.ayam,AYAM_MAKS));      // seekor selalu ada: telur adalah modal terakhir
  if(Array.isArray(d.telur))catatan.telur=d.telur.slice(0,catatan.ayam).map(v=>bulat(v,Date.now())||Date.now());
  if(Array.isArray(d.mangga))catatan.mangga=d.mangga.slice(0,9).map(v=>bulat(v,Date.now()));
  if(Array.isArray(d.tanam))catatan.tanam=d.tanam.slice(0,LUBANG_DI.length).map(v=>bulat(v,1e15));
}
function catatanSimpan(){
  try{localStorage.setItem(CATATAN_KUNCI,JSON.stringify(catatan));catatanAman=true;}
  catch(e){catatanAman=false;}
}
/* --- LUBANG TANAM --------------------------------------------------------
   Dua puluh empat titik di hutan terbakar. Letaknya dicari dengan skrip:
   berjarak minimal tiga petak, tak di jalur, tak menghalangi menara, dan
   dengan semuanya padat setiap petak lapang tetap terjangkau dari gerbang. */
const LUBANG_DI=[[7,2],[10,2],[13,2],[20,2],[1,3],[4,4],[16,4],[23,5],[1,7],[19,7],[4,8],[10,8],
  [16,8],[23,10],[1,11],[13,6],[11,12],[4,14],[7,14],[22,14],[13,15],[3,17],[10,17],[22,17]];
/* w,h = kanvas pohon dewasa; perawakannya yang membedakan jenis */
const POHON=[{nm:'SENGON',w:36,h:58},{nm:'MAHONI',w:40,h:54},{nm:'TREMBESI',w:50,h:52},{nm:'JATI',w:34,h:52}];
const TAHAP_NM=['','TUNAS','MUDA','REMAJA','DEWASA'];
const TUMBUH=[0,10*6e4,3*36e5,24*36e5];                    // umur awal tiap tahap: 0 · 10 menit · 3 jam · 1 hari
const TAHAP_BOBOT=[0,0.35,0.55,0.8,1];
const tahapLubang=i=>{const t0=catatan.tanam[i];if(!t0)return 0;
  const u=Date.now()-t0;let s=1;while(s<4&&u>=TUMBUH[s])s++;return s;};
const pulih=()=>LUBANG_DI.reduce((n,_,i)=>n+TAHAP_BOBOT[tahapLubang(i)],0)/LUBANG_DI.length;
const lamaLagi=ms=>ms<36e5?Math.max(1,Math.ceil(ms/6e4))+' menit':Math.ceil(ms/36e5)+' jam';
/* nama, pesan & tombolnya dibaca banner setiap kali didekati, jadi selalu
   menurut keadaan lubang itu sekarang */
const LUBANG=LUBANG_DI.map(([x,y],i)=>({id:'lubang-'+i,i,isTanam:true,rect:{x,y,w:1,h:1},
  jenis:POHON[(i*7+(i>>2))%POHON.length],
  get color(){return tahapLubang(this.i)?'#7ee06a':catatan.stok?'#e8c05a':'#8f8478';},
  get name(){const s=tahapLubang(this.i);return s?this.jenis.nm+' · '+TAHAP_NM[s]:'LUBANG TANAM';},
  get btn(){return tahapLubang(this.i)?'LIHAT':'TANAM';},
  get desc(){const s=tahapLubang(this.i);
    if(s===4)return 'Sudah dewasa dan menaungi tanah di sekitarnya';
    if(s)return 'Jadi '+TAHAP_NM[s+1].toLowerCase()+' sekitar '+lamaLagi(TUMBUH[s]-(Date.now()-catatan.tanam[this.i]))+' lagi';
    return catatan.stok?'Bibit '+this.jenis.nm.toLowerCase()+' siap ditanam · sisa '+catatan.stok
                       :'Bibit pohon habis. Sortir bibit di rak pembibitan dulu';},
}));
/* --- API KEMBALI ---------------------------------------------------------
   Selama masih ada lubang kosong, sisa bara di sana bisa menyambar pohon yang
   sudah ditanam. Diundi sekali tiap 6 jam waktu asli, juga selama permainan
   ditutup: makin banyak lubang terisi, makin kecil peluangnya, dan begitu
   kedua puluh empatnya terisi hutannya aman seterusnya.
   Yang tersambar dipilih dari tiga pohon terdekat dengan lubang kosong — api
   datang dari tepi yang belum pulih. Sekali tinggal paling banyak tiga pohon,
   supaya libur panjang tidak menghapus semuanya. */
const API_JEDA=6*36e5, API_MAKS=3;
const jumlahTanam=()=>LUBANG_DI.reduce((n,_,i)=>n+(catatan.tanam[i]?1:0),0);
const peluangApi=()=>{const n=jumlahTanam(),N=LUBANG_DI.length;return !n||n>=N?0:0.05+0.15*(N-n)/N;};
const apiTunda=[];                                         // {i,s}: tersambar, tapi belum dipertunjukkan
function apiSambar(){
  const kosong=LUBANG_DI.filter((_,i)=>!catatan.tanam[i]);
  const calon=LUBANG_DI.map(([x,y],i)=>({i,d:Math.min(...kosong.map(([a,b])=>Math.hypot(a-x,b-y)))}))
    .filter(q=>catatan.tanam[q.i]).sort((a,b)=>a.d-b.d).slice(0,3);
  if(!kosong.length||!calon.length)return false;
  const i=calon[Math.floor(Math.random()*calon.length)].i;
  apiTunda.push({i,s:tahapLubang(i)});
  catatan.tanam[i]=0;catatan.hangus++;
  return true;
}
function apiPeriksa(){
  const kini=Date.now();
  if(!peluangApi()||!catatan.apiCek||catatan.apiCek>kini){catatan.apiCek=kini;return;}
  const n=Math.floor((kini-catatan.apiCek)/API_JEDA);if(n<1)return;
  let kena=0;
  for(let k=0;k<Math.min(n,400)&&kena<API_MAKS&&peluangApi();k++)if(Math.random()<peluangApi()&&apiSambar())kena++;
  catatan.apiCek+=n*API_JEDA;
  catatanSimpan();
}
catatanMuat();
const DECOR4_SOLID=[
  ...BURN_TREES.map(t=>({x:t.x,y:t.y,w:1,h:1})),      // batang berdiri = solid
  ...BURN_LOGS.map(l=>({x:l.x,y:l.y,w:l.pjg,h:1})),   // batang rebah = solid
  ...LUBANG.map(l=>l.rect),                           // lubang tanam & pohonnya
];
/* ---------- AREA 5: SAWAH --------------------------------------------------
   Huruf = petak sawah (satu huruf satu petak), '~' = saluran irigasi, '=' =
   jembatan, '+' = pagar kandang ayam, '.' = pematang. Semua petak persegi dan
   tepinya sejajar: kolom 12 poros jalan, sela petak lurus dari atas ke bawah.
   Tepi peta = sawah tetangga. */
const MAP5=[
'#########################',
'#########################',
'#AAAAAA.BBBB.CCCCC......#',
'#AAAAAA.BBBB.CCCCC......#',
'#AAAAAA.BBBB.CCCCC......#',
'#AAAAAA.BBBB.CCCCC......#',
'#.......................#',
'#~~~~=~~~~~~=~~~~~~=~~~~#',
'#.......................#',
'#.......DDDD.EEEE.......#',
'#+++++++DDDD.EEEE.......#',
'#+.....+DDDD.EEEE.......#',
'#+.....+DDDD.EEEE.......#',
'#+......................#',
'#+.....+FFFF.GGGGG.HHHHH#',
'#+.....+FFFF.GGGGG.HHHHH#',
'#+++++++FFFF.GGGGG.HHHHH#',
'########FFFF.GGGGG.HHHHH#',
'#########################',
];
const JEMBATAN=[5,12,19], SAUNG=TOOLS[0].rect, KANDANG_RUMAH={x:2,y:10,w:3,h:2}, PASAR_RECT={x:17,y:11,w:5,h:2};
const KELAPA=[{x:19,y:2,h:56},{x:23,y:2,h:56}];
const DECOR5_SOLID=[SAUNG,KANDANG_RUMAH,PASAR_RECT,...KELAPA.map(q=>({x:q.x,y:q.y,w:1,h:1}))];
/* ---------- peta kepadatan per-lantai ---------- */
function makeSolid(map,tools,decor){
  const sl=new Uint8Array(COLS*ROWS);
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)
    if(map[y][x]==='#')sl[y*COLS+x]=1;
  const mark=r=>{for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)sl[y*COLS+x]=1;};
  tools.forEach(t=>mark(t.rect)); decor.forEach(mark);
  return sl;
}
const onFloor=n=>TOOLS.filter(t=>(t.floor||0)===n);
const SOLIDS=[makeSolid(MAP,onFloor(0),DECOR_SOLID),
              makeSolid(MAP2,onFloor(1),DECOR2_SOLID),
              makeSolid(MAP3,onFloor(2),DECOR3_SOLID),    // area luar (sawah & desa)
              makeSolid(MAP4,onFloor(3),DECOR4_SOLID)];   // hutan terbakar
let solid=SOLIDS[0];                       // ditukar oleh setFloor()
const S=(x,y)=>solid[y*COLS+x];

/* ---------- LIFT: penghubung lantai 1 & 2 (posisi sama di kedua denah) ---------- */
const LIFT_RECT={x:2,y:1,w:2,h:1};
const LIFT_TOOL=[
  {id:'lift-up',  name:'LIFT — NAIK',  btn:'NAIK &#9650;', isLift:true, to:1, color:'#4cc9e0',
   desc:'Lantai 2 · ruang arsip — PROJEKT-FER & PROJECT ROPS'},
  {id:'lift-down',name:'LIFT — TURUN', btn:'TURUN &#9660;',isLift:true, to:0, color:'#e8c05a',
   desc:'Lantai 1 · lantai kerja utama & lounge'},
];

/* ---------- PINTU UTAMA: penghubung markas (lt.1) ↔ area luar (sawah & desa) ----------
   Pintu geser di dasar lorong lt.1 (kolom 12-13) menembus ke fasad markas di area luar
   (kolom 11-13, baris 1). Perpindahan pakai mekanisme fade yang sama dengan lift, tapi
   membawa titik-muncul (spawn) tujuan supaya dino keluar/masuk tepat di depan pintu. */
const PRIME_DOOR={x:12,y:18,w:2,h:1};      // pintu keluar lt.1 (sudah digambar di buildBG)
const OUT_DOOR ={x:11,y:1, w:3,h:1};       // pintu balik ke markas di fasad luar
const DOOR_OUT={id:'door-out',name:'MAIN GATE', btn:'KELUAR &#9660;', isPortal:true, to:2,
  spawn:{x:12.5*T,y:2*T+12,dir:'down'}, color:'#7ee06a', desc:''};   // tanpa subtitle
const DOOR_IN ={id:'door-in', name:'MAIN GATE',btn:'MASUK &#9650;',  isPortal:true, to:0,
  spawn:{x:12.5*T,y:17*T+12,dir:'up'},  color:'#4cc9e0', desc:''};   // tanpa subtitle

/* ---------- GERBANG HUTAN: area luar (timur) <-> hutan terbakar (barat) ----
   Jalur cabang kanan area luar berakhir di tiang COOPERSTOWN; gerbang ini
   meneruskannya. Pola rect-padat-plus-zona-di-sebelahnya sama persis dengan
   pintu utama markas, jadi tak ada aturan baru yang perlu diingat. */
/* Baris dipilih yang LAPANG. Versi pertama memakai baris 8 di sisi luar,
   padahal OUT_TREES punya pohon di (23,8): petaknya padat, zonanya tak pernah
   terdaftar, dan gerbangnya tak pernah bisa disentuh. */
const EAST_GATE={x:24,y:10,w:1,h:1};       // di pagar timur area luar
const BURN_GATE={x:0, y:9, w:1,h:1};       // di tepi barat hutan
const GATE_BURN={id:'gate-burn',name:'JALUR HUTAN',btn:'MASUK &#9656;',isPortal:true,to:3,rect:EAST_GATE,
  spawn:{x:1.5*T,y:9*T+12,dir:'right'},color:'#c98a4a',desc:'Bekas kebakaran · berkabut asap'};
const GATE_BACK={id:'gate-back',name:'JALUR PULANG',btn:'KEMBALI &#9666;',isPortal:true,to:2,rect:BURN_GATE,
  spawn:{x:23.5*T,y:10*T+12,dir:'left'},color:'#7ee06a',desc:''};
/* ---------- GERBANG SAWAH: area luar (barat) <-> sawah (timur) ----------
   Cabang kiri jalan luar diteruskan dua petak sampai menembus pagar barat. */
const WEST_GATE={x:0,y:9,w:1,h:1}, WEST_IN={x:24,y:9,w:1,h:1};
const GATE_SAWAH={id:'gate-sawah',name:'JALUR SAWAH',btn:'MASUK &#9666;',isPortal:true,to:4,floor:2,rect:WEST_GATE,
  spawn:{x:23.5*T,y:9*T+12,dir:'left'},color:'#b8d86a',desc:''};
const GATE_PULANG={id:'gate-pulang',name:'JALUR PULANG',btn:'KEMBALI &#9656;',isPortal:true,to:2,floor:4,rect:WEST_IN,
  spawn:{x:1.5*T,y:9*T+12,dir:'right'},color:'#7ee06a',desc:''};
/* zona interaksi = ring tile berjalan di sekeliling furnitur */
function makeZones(tools,sl,liftTool){
  const z={},free=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS&&!sl[y*COLS+x];
  tools.forEach(t=>{
    const r=t.rect;
    for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++){
      if(!free(x,y))continue;
      z[x+','+y]=t;
    }
  });
  const r=LIFT_RECT;                       // petak tepat di depan pintu lift -> milik lift
  for(let x=r.x;x<r.x+r.w;x++){const y=r.y+r.h;if(free(x,y))z[x+','+y]=liftTool;}
  return z;
}
const ZONES=[makeZones(onFloor(0),SOLIDS[0],LIFT_TOOL[0]),
             makeZones(onFloor(1),SOLIDS[1],LIFT_TOOL[1]),
             makeZones(onFloor(2),SOLIDS[2],null),        // area luar: tanpa lift
             makeZones(onFloor(3),SOLIDS[3],null)];       // hutan: tanpa lift
/* daftarkan petak di depan pintu utama sebagai zona portal (dua arah) */
// prime door (lt.1): petak tepat di atas ambang pintu
for(let x=PRIME_DOOR.x;x<PRIME_DOOR.x+PRIME_DOOR.w;x++){const y=PRIME_DOOR.y-1;
  if(!SOLIDS[0][y*COLS+x])ZONES[0][x+','+y]=DOOR_OUT;}
// pintu markas (luar): petak tepat di bawah fasad
for(let x=OUT_DOOR.x;x<OUT_DOOR.x+OUT_DOOR.w;x++){const y=OUT_DOOR.y+OUT_DOOR.h;
  if(!SOLIDS[2][y*COLS+x])ZONES[2][x+','+y]=DOOR_IN;}
// gerbang hutan: petak tepat di sebelah DALAM tiap gerbang
for(let y=EAST_GATE.y;y<EAST_GATE.y+EAST_GATE.h;y++){const x=EAST_GATE.x-1;
  if(!SOLIDS[2][y*COLS+x])ZONES[2][x+','+y]=GATE_BURN;}
for(let y=BURN_GATE.y;y<BURN_GATE.y+BURN_GATE.h;y++){const x=BURN_GATE.x+1;
  if(!SOLIDS[3][y*COLS+x])ZONES[3][x+','+y]=GATE_BACK;}
// papan info poktan (luar): petak tepat di bawah papan = zona baca
for(let x=NOTICE_RECT.x;x<NOTICE_RECT.x+NOTICE_RECT.w;x++){const y=NOTICE_RECT.y+NOTICE_RECT.h;
  if(!SOLIDS[2][y*COLS+x])ZONES[2][x+','+y]=noticeBoard;}
// lubang tanam: kedelapan petak di sekelilingnya (jaraknya minimal tiga, jadi tak bertumpuk)
for(const L of LUBANG)for(let y=L.rect.y-1;y<=L.rect.y+1;y++)for(let x=L.rect.x-1;x<=L.rect.x+1;x++){
  const k=x+','+y;if(!SOLIDS[3][y*COLS+x]&&!ZONES[3][k])ZONES[3][k]=L;}
/* Buku lapangan disimpan di rak besar dek arsip: berdiri di depannya untuk membaca. */
const bukuTool={id:'buku',name:'BUKU LAPANGAN',short:'BOOKs',color:'#e8905a',btn:'BACA &#9656;',isBuku:true,floor:1,
                rect:{x:21,y:2,w:2,h:1},lo:18,desc:'Catatan ikan, bibit, hutan, dan sawah'};
for(let x=21;x<=23;x++)if(!SOLIDS[1][3*COLS+x]&&!ZONES[1][x+',3'])ZONES[1][x+',3']=bukuTool;
const BERLABEL=[...TOOLS,bukuTool];                        // perabot bernama yang bisa dihampiri & diketuk
let zoneOf=ZONES[0];

/* ---------- kabut perang (mobile): cahaya mengikuti dino ----------
   Empat petak menutup peta tanpa celah. Tiap petak punya kadar gelap `a`
   (1 = pekat) yang bergerak halus ke 0 saat dino di dalamnya, dan kembali
   ke 1 setelah ia pergi — jadi meredup/menggelap bertahap, bukan seketika. */
const ROOMSETS=[
  [{x:0, y:0,w:10,h:19,a:1},   // kamar kiri
   {x:10,y:0,w:5, h:19,a:1},   // lorong tengah
   {x:15,y:0,w:10,h:9, a:1},   // kamar kanan-atas
   {x:15,y:9,w:10,h:10,a:1}],  // kamar kanan-bawah
  [{x:0, y:0,w:7, h:19,a:1},   // lt.2 - serambi lift
   {x:7, y:0,w:18,h:19,a:1}],  // lt.2 - aula arsip (satu ruangan terbuka, jangan dipotong)
  [{x:0, y:0,w:13,h:19,a:1},   // luar - paruh barat (sawah kiri)
   {x:13,y:0,w:12,h:19,a:1}],  // luar - paruh timur (desa & sawah kanan)
  [{x:0, y:0,w:25,h:19,a:1}],  // hutan - satu hamparan; kabut asapnya sendiri yang menutup
];
let ROOMS=ROOMSETS[0];
let fogOn=false;
const fogCv=document.createElement('canvas');   // lapisan gelap + lubang halo dino
/* sprite pendar dipanggang sekali — dulu createRadialGradient dialokasikan tiap frame
   (3 lentera + 1 halo kabut ≈ 240 objek/detik → GC sibuk di perangkat lemah) */
const mkGlow=(r,rgb)=>{const c=document.createElement('canvas');c.width=c.height=r*2;
  const g=c.getContext('2d'),gr=g.createRadialGradient(r,r,Math.max(1,r*0.08),r,r,r);
  gr.addColorStop(0,`rgba(${rgb},1)`);gr.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);return c;};
const LAMP_GLOW=mkGlow(13,'255,206,120');       // pendar lentera
const FOG_HALO=mkGlow(34,'0,0,0');              // lubang halo kabut-perang

/* ---------- jendela dinding luar ----------
   Kaca langit di dinding perimeter (barat/timur) + berkas cahaya siang
   yang tumpah ke lantai di dalamnya. `side` W=cahaya ke timur, E=ke barat. */
const WINDOWS=[
  {side:'W', ty0:12,ty1:15},   // dinding barat — sejajar tempat santai
  {side:'E', ty0:3, ty1:6},    // dinding timur — kamar kanan-atas
  {side:'E', ty0:9, ty1:12},   // dinding timur — kamar kanan-bawah
];
const WINDOWS2=[
  {side:'W', ty0:2, ty1:3},    // lt.2 — serambi lift
  {side:'E', ty0:4, ty1:7},    // lt.2 — aula arsip
];

/* ---------- siklus siang–malam ----------
   Langit di jendela, matahari/bulan, berkas cahaya, dan suasana interior
   bergeser mengikuti jam asli pengunjung. `tint` = warna suasana keseluruhan,
   `lamp` = seberapa hangat lampu interior menyala (paling terang saat gelap). */
const SKY_KF=[
  {h:0,   top:[8,10,26],   bot:[18,22,46],   beam:[150,172,212], bp:.06, star:.85, disc:[186,196,220], dyf:.30, tint:[12,18,46,.22], lamp:1},
  {h:5.5, top:[64,54,96],  bot:[210,126,110],beam:[232,150,120], bp:.12, star:.15, disc:[255,196,150], dyf:.66, tint:[70,44,58,.12], lamp:.6},
  {h:8,   top:[98,152,202],bot:[190,212,236],beam:[210,226,240], bp:.17, star:0,   disc:[255,244,214], dyf:.40, tint:[0,0,0,0],     lamp:.15},
  {h:13,  top:[120,178,216],bot:[196,224,240],beam:[206,230,246],bp:.20, star:0,   disc:[255,250,230], dyf:.22, tint:[0,0,0,0],     lamp:0},
  {h:17.5,top:[74,62,112], bot:[236,142,82], beam:[240,162,92],  bp:.14, star:.15, disc:[255,180,110], dyf:.66, tint:[96,48,18,.12], lamp:.6},
  {h:20,  top:[12,14,32],  bot:[24,30,54],   beam:[150,172,212], bp:.07, star:.7,  disc:[190,200,224], dyf:.32, tint:[12,18,46,.20], lamp:.9},
  {h:24,  top:[8,10,26],   bot:[18,22,46],   beam:[150,172,212], bp:.06, star:.85, disc:[186,196,220], dyf:.30, tint:[12,18,46,.22], lamp:1},
];
let forcedHour=null;                                   // override waktu untuk uji
const curHour=()=>forcedHour!=null?forcedHour:(d=>d.getHours()+d.getMinutes()/60)(new Date());
const lerp=(a,b,f)=>a+(b-a)*f;
const lerpA=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f));
function daylightAt(hh){
  let i=0;while(i<SKY_KF.length-1&&SKY_KF[i+1].h<=hh)i++;
  const a=SKY_KF[i],b=SKY_KF[Math.min(i+1,SKY_KF.length-1)];
  const f=b.h>a.h?(hh-a.h)/(b.h-a.h):0;
  return {top:lerpA(a.top,b.top,f),bot:lerpA(a.bot,b.bot,f),beam:lerpA(a.beam,b.beam,f),
    bp:lerp(a.bp,b.bp,f),star:lerp(a.star,b.star,f),disc:lerpA(a.disc,b.disc,f),
    dyf:lerp(a.dyf,b.dyf,f),tint:lerpA(a.tint,b.tint,f),lamp:lerp(a.lamp,b.lamp,f)};
}
let daylight=daylightAt(curHour());

/* =========================================================================
   FONT BITMAP 3x5 — label pixel-perfect di kanvas
   ========================================================================= */
const F3={A:[2,5,7,5,5],B:[6,5,6,5,6],C:[3,4,4,4,3],D:[6,5,5,5,6],E:[7,4,6,4,7],
F:[7,4,6,4,4],G:[3,4,5,5,3],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[1,1,1,5,2],K:[5,5,6,5,5],
L:[4,4,4,4,7],M:[5,7,5,5,5],N:[6,5,5,5,5],O:[2,5,5,5,2],P:[6,5,6,4,4],Q:[2,5,5,6,3],
R:[6,5,6,5,5],S:[3,4,2,1,6],T:[7,2,2,2,2],U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,5,7,5],
X:[5,5,2,5,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7],'0':[7,5,5,5,7],'1':[2,6,2,2,7],
'2':[6,1,2,4,7],'3':[6,1,2,1,6],'4':[5,5,7,1,1],'5':[7,4,6,1,6],'6':[3,4,6,5,2],
'7':[7,1,2,2,2],'8':[7,5,2,5,7],'9':[2,5,3,1,6],'-':[0,0,7,0,0],'.':[0,0,0,0,2],
'/':[1,1,2,4,4],':':[0,2,0,2,0],' ':[0,0,0,0,0],'+':[0,2,7,2,0],'%':[5,1,2,4,5],s:[0,3,4,1,6]};  // s huruf kecil (khusus label CPCLs)
function textW(s){return s.length*4-1;}
function drawText(g,s,x,y,color){
  g.fillStyle=color;
  for(const ch of s){
    const gl=F3[ch]||F3[ch.toUpperCase()]||F3[' '];   // huruf mentah dulu (dukung 's' kecil), lalu KAPITAL
    for(let r=0;r<5;r++)for(let c=0;c<3;c++)
      if(gl[r]>>(2-c)&1)g.fillRect(x+c,y+r,1,1);
    x+=4;
  }
}

/* =========================================================================
   SPRITE KARAKTER 12x16 — dinosaurus T-rex hijau, 4 arah x 3 frame
   ========================================================================= */
/* Palet dino: enam nada ungu yang ronanya bergeser — sorot ke merah muda,
   bayang ke biru. Terang-gelapnya ditulis langsung di kisi (cahaya kiri-atas,
   sama dengan seluruh permainan), bukan ditebak otomatis dari tepi badan:
   rim otomatis menerangi SEMUA tepi atas, termasuk yang membelakangi cahaya. */
const SPAL={k:'#1a0d2e',R:'#e4b4ff',r:'#c486f4',g:'#a05ae0',G:'#7434bd',D:'#4b1f88',
  l:'#f5e6ff',L:'#cdacea',p:'#f08fc4',e:'#160f1f',w:'#ffffff',t:'#fff4dc',s:'#f6d2ff'};
/* Delapan baris pertama = kepala utuh sampai dagu: dipotong persis segitu untuk
   emblem lorong dan favicon, dan 13 baris pertama untuk pose duduk. */
const TOP_DOWN=[            // menghadap depan (13 baris badan)
'....kkkk....',
'..kkRRrrkk..',
'.kRRrrrgggk.',
'.kgweggweGk.',
'.kgeeggeeGk.',
'.kpgDggDgpk.',
'.kGgkkkkgGk.',
'..kGGggGGk..',
'..krllllGk..',
'.krglllLgGk.',
'.kkkllLLkkk.',
'..kgllLLGk..',
'..kGglLGGk..'];
const LEGS_DOWN=[
 ['..kgGkkgGk..','.krgGkkrgGk.','.kkkk..kkkk.'],
 ['.krgGkkgGk..','.kkkk..kk...'],
 ['..kgGkkrgGk.','...kk..kkkk.']];
const TOP_UP=[              // membelakangi (duri punggung + ekor)
'....kkkk....',
'..kkRRrrkk..',
'.kRRrrrgggk.',
'.krrgssggGk.',
'.krggGGggGk.',
'.kgggssggGk.',
'.kGggGGgGGk.',
'..kGGggGGk..',
'..krgssgGk..',
'.krggGGggGk.',
'.kkggggGGkk.',
'..kggssgGk..',
'..kgGGGGGk..'];
const LEGS_UP=[
 ['..kgkrgkGk..','.krgkrgkgGk.','.kkk.kk.kkk.'],
 ['.krgkrgkGk..','.kkk.kk.kk..'],
 ['..kgkrgkgGk.','..kk.kk.kkk.']];
const TOP_SIDE=[            // profil hadap kanan (14px): moncong, pipi, duri tengkuk
'....kkkkk.....',
'...kRRrrrkk...',
'.ksRRrrrgggkk.',
'..kRrrgweggggk',
'.ksrrggeegDgGk',
'..krggggppgGGk',
'..kGgGkkkkkkk.',
'..ksGgggtGk...',
'kk..krggllLk..',
'kGgkrgggllLkk.',
'kgrrrggrkllLk.',
'.kkGGgggGllLk.',
'...kkGggGllk..'];
const LEGS_SIDE=[
 ['....kgGkgGk...','....kgGkrgGk..','....kkkkkkkk..'],
 ['...krgk.krgGk.','...kkk..kkkkk.'],
 ['.....krgGk....','.....kkkkk....']];

/* Pembangun frame untuk dino besar MAUPUN anak dino. Langkah berkaki dua baris
   diberi satu baris kosong di atas: badannya turun 1 piksel tiap kaki
   menapak, jadi jalannya memantul, bukan meluncur. */
function frameCanvas(rows,flip,tinggi=rows.length){
  while(rows.length<tinggi)rows=['.'.repeat(rows[0].length),...rows];
  const w=rows[0].length;                      // 12 (depan/belakang) atau 14 (samping)
  const c=document.createElement('canvas');c.width=w;c.height=rows.length;
  const g=c.getContext('2d');
  rows.forEach((row,y)=>{for(let x=0;x<w;x++){
    const col=SPAL[row[x]];if(!col)continue;
    g.fillStyle=col;g.fillRect(flip?w-1-x:x,y,1,1);
  }});
  return c;
}
const SPR={
  down :LEGS_DOWN.map(l=>frameCanvas([...TOP_DOWN,...l],false,16)),
  up   :LEGS_UP.map(l=>frameCanvas([...TOP_UP,...l],false,16)),
  right:LEGS_SIDE.map(l=>frameCanvas([...TOP_SIDE,...l],false,16)),
  left :LEGS_SIDE.map(l=>frameCanvas([...TOP_SIDE,...l],true,16)),
};

/* --- anak dino peliharaan: sprite mini 8x8, 2 frame (pakai pembangun yang sama) --- */
const miniCanvas=frameCanvas;
const PET_TOP=[
'..kkkk..',
'.kRrrgk.',
'.krgwegk',
'.kggeegk',
'kkpllGk.',
'kGgllGk.'];
const PET_LEGS=[['.kgkGk..','.kkkkk..'],['..kgGk..','..kkkk..']];
const PETSPR={
  r:PET_LEGS.map(l=>miniCanvas([...PET_TOP,...l],false)),
  l:PET_LEGS.map(l=>miniCanvas([...PET_TOP,...l],true)),
};

/* favicon: potret kepala dino saja (crop wajah sprite depan).
   Dibungkus try KARENA ini murni hiasan: dulu satu elemen <link rel=icon> yang
   hilang — atau toDataURL yang ditolak — melempar di tingkat modul dan
   mematikan SELURUH skrip sebelum permainan sempat dibangun. */
(function(){
  try{
    const c=document.createElement('canvas');c.width=48;c.height=48;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.drawImage(SPR.down[0],0,0,12,8,0,8,48,32);            // kepala + dagu, skala 4x
    const link=document.querySelector('link[rel=icon]');
    if(link)link.href=c.toDataURL();
  }catch(e){}
})();

/* =========================================================================
   LATAR: lantai, dinding, karpet, dekor dinding — digambar sekali
   ========================================================================= */
const bg=document.createElement('canvas');bg.width=W;bg.height=H;
const bgc=bg.getContext('2d');
const bg2=document.createElement('canvas');bg2.width=W;bg2.height=H;   // latar lantai 2
const bg2c=bg2.getContext('2d');
const bg3=document.createElement('canvas');bg3.width=W;bg3.height=H;   // latar area luar
const bg3c=bg3.getContext('2d');
const bg4=document.createElement('canvas');bg4.width=W;bg4.height=H;   // latar hutan terbakar
const bg4c=bg4.getContext('2d');
const bg5=document.createElement('canvas');bg5.width=W;bg5.height=H;   // latar sawah
const bg5c=bg5.getContext('2d');
function P(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h);}
const rnd=(x,y)=>((x*73856093)^(y*19349663))>>>0;
/* kolam cahaya di lantai — pita translusen yang memudar ke bawah */
function pool(g,x,y,w,h,rgb,peak){
  for(let i=0;i<h;i++)P(g,`rgba(${rgb},${(peak*(1-i/h)).toFixed(3)})`,x,y+i,w,1);
}

/* =========================================================================
   ALAT BANTU MUTU GAMBAR
   Yang membedakan objek game 2D dari gambar rata bukan jumlah warnanya, tapi
   enam hal: bayangan kontak, garis luar siluet, tiga bidang (atas/muka/bawah),
   arah cahaya seragam, limpahan cahaya dari benda menyala, dan detail tepi.
   Dibungkus di sini supaya seluruh perabot memakai bahasa yang sama — bukan
   tiap objek menebak sendiri tangga warnanya.
   ========================================================================= */
const _hx=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
function _toHsl(r,g,b){
  r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  if(mx===mn)return [0,0,l];
  const d=mx-mn, s=l>.5?d/(2-mx-mn):d/(mx+mn);
  const h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);
  return [h*60,s,l];
}
function _toHex(h,s,l){
  h=((h%360)+360)%360/360;
  if(s<=0){const v=Math.round(l*255);return _rgbHex(v,v,v);}
  const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q;
  const f=t=>{t=(t+1)%1;
    return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
  return _rgbHex(f(h+1/3)*255,f(h)*255,f(h-1/3)*255);
}
const _rgbHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
/* Rona digeser ke arah tetap: sorot condong ke kuning, bayang condong ke biru.
   Tangga yang cuma naik-turun terang — tanpa pergeseran rona — terbaca datar
   seperti plastik; inilah yang dulu membuat seluruh interior terasa mati. */
const _toward=(h,target,amt)=>h+((((target-h+540)%360)-180)*amt);
function ramp(base){
  const [r,g,b]=_hx(base), [H,S,L]=_toHsl(r,g,b);
  return {
    hi :_toHex(_toward(H,50,0.12),  Math.max(0,S*0.92), Math.min(.94,L+0.10)),
    base,
    lo :_toHex(_toward(H,240,0.14), Math.min(1,S*1.22), Math.max(.03,L*0.62)),
    out:_toHex(_toward(H,240,0.20), Math.min(1,S*1.32), Math.max(.02,L*0.34)),
  };
}
/* bayangan kontak dua lapis — tanpa ini perabot tampak mengambang di lantai */
function contact(g,x,y,w,s=1){
  P(g,`rgba(0,0,0,${(.34*s).toFixed(2)})`,x+2,y,Math.max(1,w-4),2);
  P(g,`rgba(0,0,0,${(.17*s).toFixed(2)})`,x,y+1,w,2);
}
/* kotak bermatra: garis luar, permukaan atas kena cahaya, muka depan, bayang bawah */
function box3(g,x,y,w,h,base,top=3){
  const R=ramp(base);
  P(g,R.out,x-1,y-1,w+2,h+2);
  P(g,R.base,x,y,w,h);
  P(g,R.hi,x,y,w,top);
  P(g,R.lo,x,y+h-2,w,2);
  P(g,R.lo,x+w-1,y+top,1,h-top-2);          // sisi kanan membayang
  return R;
}
/* limpahan cahaya benda menyala ke permukaan di bawahnya — sumber cahaya
   harus terasa mengenai sekitarnya, bukan berhenti di tepi bendanya */
function spill(g,x,y,w,h,rgb,a=.13){
  P(g,`rgba(${rgb},${a})`,x,y,w,h);
  P(g,`rgba(${rgb},${(a*.45).toFixed(3)})`,x-3,y,w+6,Math.max(1,h-1));
}

/* campur dua warna hex: k=0 → a, k=1 → b */
const campur=(a,b,k)=>{const p=_hx(a),q=_hx(b);
  return _rgbHex(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k);};
/* derau nilai yang mulus — dipakai membentuk BERCAK besar bertepi tegas,
   bukan bintik. Hash-nya 0..1 dan tetap, jadi peta selalu sama. */
const _acak=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,69069))|0;
  h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
function derau(x,y,sk,s){
  const gx=x/sk,gy=y/sk,ix=Math.floor(gx),iy=Math.floor(gy);
  let fx=gx-ix,fy=gy-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=_acak(ix,iy,s),b=_acak(ix+1,iy,s),c=_acak(ix,iy+1,s),d=_acak(ix+1,iy+1,s);
  return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;
}
/* --- HAMPARAN: tanah lapang tiga nada ------------------------------------
   Petak dua warna berselang-seling membuat rumput terbaca sebagai papan
   catur. Di sini nadanya mengikuti derau, jadi batasnya melengkung melintasi
   petak dan mata tak lagi menemukan kisinya. */
function petaHamparan(benih,lo,hi){
  const m=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const v=0.70*derau(x,y*1.35,38,benih)+0.30*derau(x,y*1.35,12,benih+5);
    m[y*W+x]=v<lo?0:v>hi?2:1;
  }
  return m;
}
function hamparan(g,peta,nada,x0,y0,w,h){
  P(g,nada[1],x0,y0,w,h);
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;){
    const n=peta[y*W+x];let e=x+1;
    while(e<x0+w&&peta[y*W+e]===n)e++;
    if(n!==1)P(g,nada[n],x,y,e-x,1);
    x=e;
  }
}
/* --- GUMPAL DAUN ---------------------------------------------------------
   Tajuk pohon, rimba di belakang gedung, dan semak hangus dibangun dari
   gumpal: tiap gumpal diarsir seperti bola (cahaya kiri-atas, arah yang sama
   dengan seluruh permainan) lalu dibulatkan ke tangga nada yang tegas. Yang
   lebih rendah digambar belakangan, jadi punggungnya yang terang menimpa
   perut gelap gumpal di atasnya — dari situlah datang volumenya.
   Tepi dan batas nadanya bergerigi mengikuti sudut supaya terbaca daun.
   gp: {x,y,r, p=pipih, k=geser terang, s=benih} · rata = beda terang atas-bawah
   seluruh tajuk · tajam = 0 daun membulat, 1 semak meranggas · mengembalikan kanvas. */
const GUMPAL_AMBANG=[-0.22,0.12,0.46,0.74,0.93];
function gumpalDaun(w,h,gp,nada,rata=0.45,tajam=0){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),img=g.createImageData(w,h),d=img.data,N=nada.map(_hx);
  for(const q of gp.slice().sort((a,b)=>a.y-b.y)){
    const ry=q.r*(q.p||0.86), n=Math.max(5,Math.round(q.r*(0.95+0.5*tajam))), f=(q.s||0)*1.7;
    for(let y=Math.max(0,Math.floor(q.y-ry-2));y<Math.min(h,q.y+ry+2);y++)
      for(let x=Math.max(0,Math.floor(q.x-q.r-2));x<Math.min(w,q.x+q.r+2);x++){
        const dx=(x+.5-q.x)/q.r, dy=(y+.5-q.y)/ry, j=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
        const geri=Math.sin(a*n+f);
        if(j>0.95-0.12*tajam+0.08*geri+0.14*tajam*Math.sin(a*(n+4)-f*2))continue;
        const nz=Math.sqrt(Math.max(0,1-j*j));
        const L=-0.45*dx-0.62*dy+0.62*nz+(0.10+0.10*tajam)*geri*j+(q.k||0)
                +rata*((h/2-y)/h*0.8+(w/2-x)/w*0.35);
        let t=0;while(t<GUMPAL_AMBANG.length&&L>GUMPAL_AMBANG[t])t++;
        const o=N[Math.min(t,N.length-1)],i=(y*w+x)*4;
        d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2];d[i+3]=255;
      }
  }
  g.putImageData(img,0,0);
  return c;
}

/* jendela dinding luar dipakai kedua lantai — daftar jendelanya yang berbeda */
function drawWindows(g,list){
  /* --- jendela dinding luar: langit ikut waktu + berkas cahaya masuk --- */
  const dl=daylight, ci=a=>`rgb(${a[0]|0},${a[1]|0},${a[2]|0})`;
  /* matahari/bulan cuma tampak di satu jendela sesuai arahnya —
     pagi terbit di timur (jendela timur), sore/malam di barat. */
  const hostWin = curHour()<12 ? (list.find(w=>w.side==='E')||list[0])
                               : (list.find(w=>w.side==='W')||list[0]);
  for(const wd of list){
    const rows=wd.ty1-wd.ty0+1, ww=12, wh=rows*T-4;
    const wx=wd.side==='W'?2:W-14, wy=wd.ty0*T+2;
    const kSh=wd.side==='W'?.55:-.55;                     // arah miring (di-swap) ikut sudut pandang
    /* gambar jendela LURUS ke kanvas kecil, lalu miringkan per-kolom:
       kusen + jeruji ikut miring jadi jajaran-genjang, garis tegak tetap tegak */
    const wc=document.createElement('canvas');wc.width=ww;wc.height=wh;
    const wg=wc.getContext('2d');
    P(wg,'#2b3340',0,0,ww,wh);                            // bingkai baja
    P(wg,'#3a4454',0,0,ww,1);P(wg,'#3a4454',0,0,1,wh);   // sorot kiri/atas
    P(wg,'#171d26',0,wh-1,ww,1);P(wg,'#171d26',ww-1,0,1,wh); // list bawah/kanan
    const gx=2,gy=2,gwd=ww-4,ght=wh-4;                    // kaca (koordinat lokal)
    for(let i=0;i<ght;i++)P(wg,ci(lerpA(dl.top,dl.bot,i/ght)),gx,gy+i,gwd,1); // kaca langit
    if(wd===hostWin){                                    // matahari / bulan (satu jendela saja)
      const dcx=gx+((gwd/2)|0),dcy=gy+Math.round(dl.dyf*ght);
      P(wg,`rgba(${dl.disc[0]|0},${dl.disc[1]|0},${dl.disc[2]|0},.18)`,dcx-3,dcy-3,7,7);
      P(wg,`rgba(${dl.disc[0]|0},${dl.disc[1]|0},${dl.disc[2]|0},.42)`,dcx-2,dcy-2,5,5);
      P(wg,ci(dl.disc),dcx-1,dcy-1,3,3);
    }
    if(dl.star>.02)for(let i=0;i<rows*3;i++){             // bintang (malam)
      const sx=gx+((rnd(wd.side==='W'?7:311,wd.ty0*3+i)>>>3)%gwd);
      const sy=gy+((rnd(wd.side==='W'?31:97,wd.ty0*5+i)>>>2)%ght);
      P(wg,`rgba(255,255,255,${(dl.star*.75).toFixed(3)})`,sx,sy,1,1);
    }
    P(wg,'#232a34',gx+((gwd/2)|0),gy,1,ght);              // jeruji tegak
    for(let r=1;r<rows;r++)P(wg,'#232a34',gx,gy+r*T-1,gwd,1); // jeruji datar
    P(wg,'rgba(206,230,246,.5)',gx,gy+ght-1,gwd,1);       // kilau ambang
    for(let x=0;x<ww;x++){                                // miringkan: geser tiap kolom
      const yo=Math.round((x-ww/2)*kSh);
      P(g,'#0a0d13',wx+x,wy+yo-1,1,wh+2);                 // relung gelap ikut miring
      g.drawImage(wc,x,0,1,wh,wx+x,wy+yo,1,wh);
    }
    /* berkas cahaya jatuh ke lantai — warna & kuat ikut waktu */
    const beamW=44, start=wd.side==='W'?wx+ww:wx-1, bc=dl.beam;
    const beamX0=wd.side==='W'?start:start-beamW+1;
    for(let b=0;b<beamW;b++){
      const fall=1-b/beamW, a=(dl.bp*fall*fall).toFixed(3);
      const X=wd.side==='W'?start+b:start-b;
      P(g,`rgba(${bc[0]|0},${bc[1]|0},${bc[2]|0},${a})`,X,wy,1,wh);
    }
    for(let ry=wy;ry<wy+wh;ry+=T)P(g,'rgba(10,14,20,.09)',beamX0,ry,beamW,2); // bayang jeruji
  }
}

/* jendela lantai 2 = jendela kapal ke luar angkasa: bintang + planet jauh */
function drawSpaceWindows(g,list){
  for(const wd of list){
    const rows=wd.ty1-wd.ty0+1, ww=12, wh=rows*T-4;
    const wx=wd.side==='W'?2:W-14, wy=wd.ty0*T+2;
    const kSh=wd.side==='W'?.55:-.55;
    const wc=document.createElement('canvas');wc.width=ww;wc.height=wh;
    const wg=wc.getContext('2d');
    P(wg,'#2b3340',0,0,ww,wh);P(wg,'#3a4454',0,0,ww,1);P(wg,'#3a4454',0,0,1,wh); // bingkai
    P(wg,'#171d26',0,wh-1,ww,1);P(wg,'#171d26',ww-1,0,1,wh);
    const gx=2,gy=2,gwd=ww-4,ght=wh-4;
    for(let i=0;i<ght;i++)P(wg,`rgb(${6+(i/ght*4)|0},${8+(i/ght*6)|0},${16+(i/ght*10)|0})`,gx,gy+i,gwd,1); // ruang angkasa
    for(let i=0;i<rows*8;i++){                                  // bintang
      const sx=gx+((rnd(wd.side==='W'?7:311,wd.ty0*3+i)>>>3)%gwd);
      const sy=gy+((rnd(wd.side==='W'?31:97,wd.ty0*5+i)>>>2)%ght);
      const br=(0.35+0.6*((rnd(i*13,wd.ty0*7)>>>2)%10)/10).toFixed(2);
      P(wg,`rgba(220,235,255,${br})`,sx,sy,1,1);
    }
    if(wd===list[0]){const pcx=gx+gwd-4,pcy=gy+6;              // planet jauh (satu jendela)
      P(wg,'#2a4568',pcx-3,pcy-3,7,7);P(wg,'#3a5a8a',pcx-2,pcy-3,5,5);
      P(wg,'#4a6f9f',pcx-1,pcy-3,3,1);P(wg,'#26507a',pcx-1,pcy+1,4,2);}
    P(wg,'#232a34',gx+((gwd/2)|0),gy,1,ght);                    // jeruji
    for(let r=1;r<rows;r++)P(wg,'#232a34',gx,gy+r*T-1,gwd,1);
    P(wg,'rgba(150,200,240,.35)',gx,gy+ght-1,gwd,1);           // kilau dingin
    for(let x=0;x<ww;x++){const yo=Math.round((x-ww/2)*kSh);
      P(g,'#0a0d13',wx+x,wy+yo-1,1,wh+2);
      g.drawImage(wc,x,0,1,wh,wx+x,wy+yo,1,wh);}
    const beamW=40,start=wd.side==='W'?wx+ww:wx-1;             // pendar dingin ke lantai
    for(let b=0;b<beamW;b++){const fall=1-b/beamW,a=(0.05*fall*fall).toFixed(3);
      const X=wd.side==='W'?start+b:start-b;
      P(g,`rgba(120,170,230,${a})`,X,wy,1,wh);}
  }
}

/* --- BAHAN LANTAI --------------------------------------------------------
   Tiap ruang punya bahannya sendiri, jadi pindah ruang terasa di kaki:
   batu di ruang kerja, papan di ruang rapat & lounge, beton di bengkel,
   parket tulang ikan di dek arsip. Aturannya satu untuk semua: selisih nada
   antar keping KECIL dan natnya lirih — lantai panggung, perabot pemainnya.
   Nada diurut [nat, gelap, dasar, terang, sorot]. */
const LANTAI={
  batu :['#212833','#2a313d','#2d3541','#313946','#384151'],
  aspal:['#1c212a','#242a34','#272d38','#2a313c','#303844'],
  kayu :['#261f22','#30282b','#342b2e','#392f32','#41363a'],
  beton:['#23252b','#2d2f36','#303239','#33363d','#3a3d45'],
  parket:['#26222a','#2e2930','#312b32','#352f36','#3c363d'],
};
/* ubin persegi panjang bw x bh yang tak perlu kelipatan petak: tiap petak
   hanya melukis bagian ubin yang jatuh di dalamnya. geser = susunan bata. */
function ubin(g,px,py,N,bw,bh,ox,oy,geser=0){
  const K=(c,x,y,w,h)=>{const a=Math.max(px,x),b=Math.max(py,y),r=Math.min(px+T,x+w),s=Math.min(py+T,y+h);if(r>a&&s>b)P(g,c,a,b,r-a,s-b);};
  for(let j=Math.floor((py-oy)/bh);oy+j*bh<py+T;j++){
    const sx=ox-(j&1?geser:0), y=oy+j*bh;
    for(let i=Math.floor((px-sx)/bw);sx+i*bw<px+T;i++){
      const x=sx+i*bw, v=_acak(i,j,41), d=v<.28?N[1]:v>.74?N[3]:N[2];
      K(d,x,y,bw,bh);
      K(campur(d,N[4],.55),x,y,bw-1,1);K(campur(d,N[4],.55),x,y,1,bh-1);   // bibir atas & kiri, lirih
      K(N[0],x,y+bh-1,bw,1);K(N[0],x+bw-1,y,1,bh);                         // nat
    }
  }
}
/* papan memanjang: bilah 4 px, sambungan bergeser tiap baris */
function papan(g,px,py,N,s=0){
  for(let j=0;j<4;j++){
    const y=py+j*4, k=y>>2, geser=Math.floor(_acak(k,s,61)*40);
    for(let x=px;x<px+T;){
      const n=Math.floor((x+geser)/40), akhir=Math.min(px+T,(n+1)*40-geser), v=_acak(n,k,62+s);
      const d=v<.33?N[1]:v>.70?N[3]:N[2];
      P(g,d,x,y,akhir-x,4);P(g,campur(d,N[4],.35),x,y,akhir-x,1);P(g,N[0],x,y+3,akhir-x,1);
      if((n+1)*40-geser===akhir&&akhir<=px+T)P(g,N[0],akhir-1,y,1,4);
      const sx=n*40-geser+6+Math.floor(v*14);                    // sehelai serat per papan
      const a=Math.max(x,sx), b=Math.min(akhir-1,sx+9);if(b>a)P(g,campur(d,N[0],.38),a,y+2,b-a,1);
      x=akhir;
    }
  }
}
/* parket tulang ikan 2:1 — berulang persis tiap 16 px, nadanya per bilah */
function parket(g,px,py,N){
  for(let v=py>>2;v<(py>>2)+4;v++)for(let u=px>>2;u<(px>>2)+4;u++){
    const k=(((u-v)%4)+4)%4, x=u*4, y=v*4, rebah=k<2;
    const bu=rebah?u-k:u, bv=rebah?v:v-(3-k), r=_acak(bu,bv,63);
    const d=campur(rebah?N[2]:N[1],N[3],r*.65);
    P(g,d,x,y,4,4);
    if(rebah){P(g,campur(d,N[4],.30),x,y,4,1);P(g,N[0],x,y+3,4,1);if(k===1)P(g,N[0],x+3,y,1,4);}
    else{P(g,campur(d,N[4],.22),x,y,1,4);P(g,N[0],x+3,y,1,4);if(k===2)P(g,N[0],x,y+3,4,1);}
  }
}
/* pelat bordes: tapak pendek berselang arah, hanya di depan tungku */
function bordes(g,px,py){
  P(g,'#2e3139',px,py,T,T);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=px+2+i*8,y=py+3+j*8;
    P(g,'#3f444f',x,y,4,1);P(g,'#24272e',x,y+1,4,1);            // tapak rebah
    P(g,'#3f444f',x+5,y+2,1,4);P(g,'#24272e',x+6,y+2,1,4);}     // tapak tegak
  P(g,'#3f444f',px,py,T,1);P(g,'#1d2026',px,py+T-1,T,1);P(g,'#1d2026',px+T-1,py,1,T);
}
/* --- DINDING -------------------------------------------------------------
   Muka dinding cuma setinggi satu petak, jadi tiap barisnya dipakai: lis
   mahkota, bidang berpanel, rel lampu, papan kaki. Bengkel memakai bata.
   Nada: [mahkota, tepi terang, bidang, tepi gelap, celah]. */
const DINDING={
  L :['#8593ad','#566379','#3a4558','#293242','#171c27'],
  C :['#7e8898','#515b6b','#363e4b','#272d38','#171b23'],
  RT:['#8ba8a2','#4f6b6a','#334a4c','#253638','#152022'],
  RB:['#8a8f9a','#5a5f6a','#5a3a34','#2a1f20','#161216'],
  A :['#8a93ad','#4c5674','#323a54','#252b40','#141826'],
};
function mukaDinding(g,px,py,tx,jns,strip,br){
  const N=DINDING[jns];
  P(g,N[2],px,py,T,T);
  if(jns==='RB'){                                                // bata bersusun setengah
    P(g,N[3],px,py+3,T,8);
    for(let b=0;b<3;b++)for(let x=px-(b&1?4:0);x<px+T;x+=8){
      const a=Math.max(px,x), e=Math.min(px+T,x+7), c=['#5e3b34','#6a443a','#533430'][Math.floor(_acak(x>>2,py+b,71)*3)];
      if(e<=a)continue;
      const h=b===2?2:2;P(g,c,a,py+3+b*3,e-a,h);P(g,campur(c,'#c08a70',.30),a,py+3+b*3,e-a,1);}
  }else{                                                         // panel cekung
    P(g,campur(N[2],N[1],.28),px+2,py+4,T-4,6);
    P(g,N[3],px+2,py+4,T-4,1);P(g,N[3],px+2,py+4,1,6);
    P(g,N[1],px+2,py+9,T-4,1);P(g,N[1],px+T-3,py+4,1,6);
    if(jns==='A'){P(g,'#6b4a34',px,py+8,T,3);P(g,'#8a6244',px,py+8,T,1);P(g,'#4a3224',px+7,py+9,1,2);P(g,'#4a3224',px+15,py+9,1,2);}  // lambris kayu
  }
  P(g,N[0],px,py,T,1);P(g,N[1],px,py+1,T,1);P(g,N[4],px,py+2,T,1);   // lis mahkota + bayangnya
  P(g,N[4],px,py+T-6,T,1);
  if(strip)P(g,`rgba(${strip.join(',')},${br})`,px,py+T-5,T,1);
  else for(let x=0;x<T;x+=8){P(g,`rgba(226,182,70,${br})`,px+x,py+T-5,4,1);P(g,'#16161a',px+x+4,py+T-5,4,1);}
  P(g,N[3],px,py+T-4,T,4);P(g,N[1],px,py+T-4,T,1);P(g,N[4],px,py+T-1,T,1);   // papan kaki
}
/* Puncak dinding dilihat dari atas: bidang gelap polos dengan bibir terang di
   sepanjang sisi yang menghadap ruangan. Garis-garis mendatar lamanya
   membuat seluruh luar ruangan terbaca sebagai kerai. */
function puncakDinding(g,peta,tx,ty,dasar,bibir,sorot){
  const px=tx*T,py=ty*T, sel=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS?peta[y][x]:'#';
  const lt=(x,y)=>sel(x,y)==='.', muka=(x,y)=>sel(x,y)==='#'&&y+1<ROWS&&sel(x,y+1)==='.', buka=(x,y)=>lt(x,y)||muka(x,y);
  P(g,dasar,px,py,T,T);
  const ki=lt(tx-1,ty),ka=lt(tx+1,ty),at=lt(tx,ty-1),ba=buka(tx,ty+1), mki=muka(tx-1,ty), mka=muka(tx+1,ty);
  if(ki||mki){P(g,bibir,px,py,3,T);P(g,sorot,px,py,1,T);}
  if(ka||mka){P(g,bibir,px+T-3,py,3,T);P(g,sorot,px+T-1,py,1,T);}
  if(at){P(g,bibir,px,py,T,3);P(g,sorot,px,py,T,1);}
  if(ba){P(g,bibir,px,py+T-3,T,3);P(g,sorot,px,py+T-1,T,1);}
  const pojok=(dx,dy,x,y)=>{if(buka(tx+dx,ty+dy)&&!buka(tx+dx,ty)&&!buka(tx,ty+dy)){
    P(g,bibir,px+x,py+y,3,3);P(g,sorot,px+x+(dx>0?2:0),py+y+(dy>0?2:0),1,1);}};
  pojok(-1,-1,0,0);pojok(1,-1,T-3,0);pojok(-1,1,0,T-3);pojok(1,1,T-3,T-3);
}
/* --- PERMADANI -----------------------------------------------------------
   Rumbai di kedua ujung, pinggiran bermotif tumpal, garis emas, lalu bidang
   bermotif batik: 'kawung' (empat kelopak) atau 'parang' (lereng miring).
   Nada: [celah, bidang, motif, pinggir, motif pinggir, emas]. */
function permadani(g,x,y,w,h,N,motif){
  P(g,'rgba(0,0,0,.30)',x+1,y+h,w,2);
  for(let j=1;j<h-1;j+=2){P(g,N[5],x-2,y+j,2,1);P(g,campur(N[5],N[0],.45),x+w,y+j,2,1);}   // rumbai
  P(g,N[3],x,y,w,h);P(g,campur(N[3],N[5],.30),x,y,w,1);P(g,N[0],x,y+h-1,w,1);
  const tb=h>30?6:4;                                             // tebal pinggiran
  for(let i=x+3;i<x+w-4;i+=6)for(const [yy,b] of [[y+1,0],[y+h-tb+1,1]]){   // tumpal: segitiga berderet
    if(tb<6){P(g,N[4],i,yy,3,1);P(g,N[4],i+1,yy+1,1,1);continue;}
    P(g,N[4],i+(b?0:2),yy,b?5:1,1);P(g,N[4],i+1,yy+1,3,1);P(g,N[4],i+(b?2:0),yy+2,b?1:5,1);}
  if(tb>4)for(let j=y+8;j<y+h-9;j+=6)for(const xx of [x+1,x+w-4]){P(g,N[4],xx+1,j,1,5);P(g,N[4],xx,j+1,3,3);}
  P(g,N[5],x+tb-1,y+tb-1,w-tb*2+2,1);P(g,N[5],x+tb-1,y+h-tb,w-tb*2+2,1);
  P(g,N[5],x+tb-1,y+tb-1,1,h-tb*2+2);P(g,N[5],x+w-tb,y+tb-1,1,h-tb*2+2);
  const fx=x+tb,fy=y+tb,fw=w-tb*2,fh=h-tb*2;
  P(g,N[1],fx,fy,fw,fh);
  g.save();g.beginPath();g.rect(fx,fy,fw,fh);g.clip();
  if(motif==='kawung'){
    const ox=fx+((fw%10)>>1)-5, oy=fy+((fh%10)>>1)-5;
    for(let b=0;b*10<fh+10;b++)for(let a=0;a*10<fw+10;a++){const cx0=ox+a*10+5,cy0=oy+b*10+5;
      for(const [dx,dy] of [[-3,-3],[1,-3],[-3,1],[1,1]]){P(g,N[2],cx0+dx,cy0+dy,3,3);
        g.fillStyle=N[1];g.fillRect(cx0+dx+(dx<0?0:2),cy0+dy+(dy<0?2:0),1,1);g.fillRect(cx0+dx+(dx<0?2:0),cy0+dy+(dy<0?0:2),1,1);}
      P(g,campur(N[2],N[5],.45),cx0,cy0,1,1);}
  }else{
    for(let k=-fh;k<fw+fh;k+=12)for(let j=0;j<fh;j++){
      P(g,N[2],fx+k+fh-j,fy+j,4,1);if(j%4===1)P(g,campur(N[2],N[5],.40),fx+k+fh-j+1,fy+j,2,1);}
  }
  P(g,'rgba(0,0,0,.20)',fx,fy,fw,1);
  g.restore();
}
/* cahaya lampu lantai lounge: tiga lonjong bertingkat, dijepit ke dalam ruang */
function cahayaLampu(g,cx0,cy0,a){
  for(const [rx,ry] of [[40,30],[29,21],[17,12]])for(let y=-ry;y<=ry;y++){
    if(cy0+y<13*T+3||cy0+y>=17*T)continue;
    const l=Math.round(rx*Math.sqrt(1-y*y/(ry*ry))), x1=Math.min(10*T,cx0+l);
    if(l>0)P(g,`rgba(255,216,146,${a.toFixed(3)})`,cx0-l,cy0+y,x1-cx0+l,1);}
}
function keset(g,x,y,w,h){                                       // keset sabut berpinggir
  P(g,'rgba(0,0,0,.30)',x+1,y+h,w,1);
  P(g,'#2f5444',x,y,w,h);P(g,'#3f6656',x,y,w,1);P(g,'#1b3329',x,y+h-1,w,1);
  P(g,'#213d33',x+2,y+2,w-4,h-4);
  for(let j=y+3;j<y+h-3;j+=2)P(g,'#28493d',x+3,j,w-6,1);
  const m=x+(w>>1);for(const [a,b,l,t] of [[-1,4,2,1],[-2,5,4,1],[-1,6,2,2]])P(g,'#557d6b',m+a,y+b,l,t);   // panah masuk
}
function buildBG(){
  const g=bgc;
  P(g,'#0c1016',0,0,W,H);
  const DATA_VENTS=new Set(['3,5','8,6']);                // panel ventilasi menyala
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(MAP[ty][tx]!=='.')continue;
    const px=tx*T,py=ty*T;
    const z=tx<10?(ty>=13?'S':'L'):tx<15?'C':(ty<9?'RT':'RB');
    if(z==='L'){                                          // ruang kerja: batu poles
      ubin(g,px,py,LANTAI.batu,18,18,T,2*T);
      if(DATA_VENTS.has(tx+','+ty)){                      // kisi udara, cahayanya merembes
        P(g,'#3b4555',px+2,py+3,12,10);P(g,'#0d1219',px+3,py+4,10,8);
        for(let a=0;a<5;a++){P(g,'#1b4656',px+4+a*2,py+5,1,6);P(g,'#2a6a80',px+4+a*2,py+5,1,2);}
        P(g,'#4a566a',px+2,py+3,12,1);}
    }else if(z==='S'){papan(g,px,py,LANTAI.kayu);         // lounge: papan kayu
    }else if(z==='C'){                                    // lorong: batu gelap, disusun bata
      ubin(g,px,py,LANTAI.aspal,16,10,11*T,2*T,8);
    }else if(z==='RT')papan(g,px,py,LANTAI.kayu,7);       // ruang rapat: papan kayu
    else if(tx>=17&&tx<=19&&ty>=11&&ty<=12)bordes(g,px,py); // depan tungku: pelat bordes
    else ubin(g,px,py,LANTAI.beton,18,18,15*T,9*T);       // bengkel: beton cor
  }
  for(const [cx0,cy0,n] of [[338,166,9],[246,236,8],[352,190,7]])   // retak rambut di beton
    for(let i=0;i<n;i++)P(g,LANTAI.beton[0],cx0+i,cy0+Math.round(Math.sin(i*1.1)*1.2)+(i>>1),1,1);
  P(g,'#1a1416',T,13*T-1,9*T,1);P(g,'#55443a',T,13*T,9*T,1);P(g,'#43362f',T,13*T+1,9*T,1);P(g,'#1a1416',T,13*T+2,9*T,1); // ambang batu → kayu
  /* tepi lorong: sepasang lis tembaga tua yang mengantar mata ke pintu */
  for(const x of [11*T+1,14*T-3]){P(g,'#37342f',x,2*T,2,15*T);P(g,'#48433a',x,2*T,1,15*T);}
  /* dinding: MUKA bila ada lantai tepat di bawahnya, selain itu PUNCAKNYA */
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(MAP[ty][tx]!=='#')continue;
    const px=tx*T,py=ty*T;
    if(ty+1<ROWS&&MAP[ty+1][tx]==='.'){
      const wz=tx<10?'L':tx<15?'C':((ty+1)<9?'RT':'RB');
      const br=(0.45+0.55*daylight.lamp).toFixed(2);     // kecerahan ikut jam
      const SC={L:[46,224,255],C:[219,176,63],RT:[110,224,168]};  // cyan · amber · hijau; bengkel pita hazard
      mukaDinding(g,px,py,tx,wz,SC[wz],br);
      P(g,'rgba(0,0,0,.34)',px,py+T,T,2);                // bayangan rapat di kaki dinding
      P(g,'rgba(0,0,0,.16)',px,py+T+2,T,3);              // lalu melunak ke lantai
      pool(g,px,py+T+4,T,7,(SC[wz]||[219,176,63]).join(','),(.05*daylight.lamp+.02).toFixed(3)); // cahaya meleleh ke lantai
    }else puncakDinding(g,MAP,tx,ty,'#12161e','#252d3b','#3d485c');
  }
  dindingGaris(g,MAP);                                   // denah diberi tepi
  /* pintu geser keluar (bawah, kolom 12) */
  P(g,'#07090d',12*T-2,18*T,T+4,T);
  P(g,'#2e3542',12*T-4,18*T,2,T);P(g,'#2e3542',13*T+2,18*T,2,T);
  P(g,'#4ce0ff',12*T+2,18*T+2,12,2);                     // cahaya lorong
  /* pad sensor pintu */
  P(g,'#1a212c',12*T+1,17*T+3,14,10);P(g,'#2ee0ff',12*T+1,17*T+3,14,1);
  P(g,'#1a7f99',12*T+4,17*T+7,8,2);
  /* --- marka lantai per-zona --- */
  (function(){
    /* lorong: garis pandu hijau putus-putus menuju pintu keluar (seperti semula) */
    for(let y=2*T;y<17*T;y+=12)P(g,'#173441',12*T+7,y,2,6);
    /* bengkel: garis hazard miring + gosong di depan tungku, + kisi drainase */
    P(g,'#17171a',17*T,11*T+1,3*T,3);
    for(let i=0;i<3*T;i+=6)for(let j=0;j<3;j++)P(g,j?'#7d6732':'#8f7840',17*T+Math.min(3*T-3,i+2-j),11*T+1+j,3,1);
    P(g,'rgba(10,6,4,.40)',17*T+7,11*T+5,22,4);P(g,'rgba(10,6,4,.24)',17*T+3,11*T+4,30,8);
    P(g,'#3a3f49',16*T+1,12*T+3,14,10);P(g,'#12151b',16*T+2,12*T+4,12,8);
    for(let i=0;i<12;i+=3){P(g,'#3a404b',16*T+3+i,12*T+4,1,8);}P(g,'#4a505c',16*T+1,12*T+3,14,1);
  })();
  /* --- aksen lantai lain: keset, noda oli --- */
  keset(g,2*T+2,2*T+2,28,12);                            // depan lift
  const oli=(x,y)=>{                                     // genangan oli: lonjong, dengan satu kilap
    P(g,'rgba(8,8,12,.50)',x+2,y,9,1);P(g,'rgba(8,8,12,.55)',x,y+1,13,3);P(g,'rgba(8,8,12,.50)',x+3,y+4,9,1);
    P(g,'rgba(130,150,190,.35)',x+3,y+1,4,1);P(g,'rgba(170,120,190,.25)',x+7,y+2,3,1);};
  oli(21*T+3,12*T+4);oli(16*T+1,15*T+3);
  permadani(g,4*T+1,14*T+2,6*T-4,3*T-5,['#17142a','#29253f','#332e4e','#352f52','#494169','#6d5f4c'],'kawung');  // lounge
  permadani(g,17*T+3,4*T+10,4*T+10,2*T+12,['#121e20','#20333a','#283f46','#2a444a','#3a5a5e','#66634f'],'kawung'); // ruang rapat
  cahayaLampu(g,120,262,.05);                                      // cahaya hangat lampu lantai
  /* (bekas planning bay dikosongkan — kini dipisah rak pembibitan row 9, lihat semaiRak) */
  /* ventilasi besar (dinding kanan-atas) */
  P(g,'#5f6877',21*T+1,8*T+2,26,9);P(g,'#8a94a6',21*T+1,8*T+2,26,1);P(g,'#0e1117',21*T+2,8*T+3,24,7);
  for(let j=0;j<3;j++){P(g,'#4a5260',21*T+2,8*T+4+j*2,24,1);}        // kisi ventilasi
  /* holo-pad di lorong tengah */
  const rx=11*T+2,ry=8*T+2,rw=3*T-4,rh=3*T-4;
  P(g,'#0d1118',rx-1,ry-2,rw+2,rh+4);P(g,'#0d1118',rx-2,ry-1,rw+4,rh+2);
  P(g,'#39424f',rx,ry-1,rw,rh+2);P(g,'#39424f',rx-1,ry,rw+2,rh);                    // bingkai baja, sudut tumpul
  P(g,'#505b6c',rx,ry-1,rw,1);P(g,'#505b6c',rx-1,ry,1,rh);P(g,'#252c39',rx,ry+rh,rw,1);P(g,'#252c39',rx+rw,ry,1,rh);
  P(g,'#141b28',rx+2,ry+2,rw-4,rh-4);P(g,'#0b1019',rx+2,ry+2,rw-4,1);
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){                                    // siku cahaya di tiap sudut
    const x=a?rx+rw-10:rx+4, y=b?ry+rh-5:ry+4;P(g,'#24566a',x,y,6,1);P(g,'#24566a',a?rx+rw-5:rx+4,b?ry+rh-10:ry+4,1,6);}
  for(let k=0;k<rw-8;k++){const y=Math.round(Math.sqrt(Math.max(0,1-Math.pow((k-(rw-9)/2)/((rw-9)/2),2)))*17);   // cincin lingkar
    P(g,'#223349',rx+4+k,ry+(rh>>1)-y,1,1);P(g,'#223349',rx+4+k,ry+(rh>>1)+y,1,1);}
  g.imageSmoothingEnabled=false;                                   // emblem kepala dino
  g.drawImage(SPR.down[0],0,0,12,8,rx+Math.floor(rw/2)-12,ry+Math.floor(rh/2)-8,24,16);
  /* --- dekor dinding --- */
  /* panel status (kolom 1) — LED dianimasikan */
  P(g,'#10141c',T+2,5,12,15);P(g,'#2e3542',T+2,5,12,2);
  P(g,'#1a7f99',T+4,15,8,1);P(g,'#1a7f99',T+4,17,6,1);
  /* emblem HQ (kolom 12, di atas lorong) */
  P(g,'#2e3542',12*T+2,4,12,16);P(g,'#0c1118',12*T+3,5,10,14);
  drawText(g,'HQ',12*T+4,8,'#4ce0ff');
  P(g,'#e8c05a',12*T+4,15,8,1);
  /* rak trofi logam (kolom 15) */
  P(g,'#99683f',15*T+1,15,14,2);P(g,'#c08a58',15*T+1,15,14,1);P(g,'#3a2418',15*T+1,17,14,1);
  gbr(g,15*T+4,5,['.hhggg.','gHhggdg','gHhggdg','.Hhggd.','..hgd..','...g...','..kkk..','.kKkkk.','.kkkkk.','.kkkkk.'],
    {h:'#fbe39a',H:'#fff6cf',g:'#e8c05a',d:'#a87c28',k:'#3a2a22',K:'#6b4a34'});     // piala
  /* --- kolam cahaya tiap stasiun jatuh ke lantai di depannya --- */
  pool(g, 4*T+4,3*T, 40, 9,'76,201,224', .10);   // papan EVIDENCE (cyan)
  pool(g,18*T+4,3*T, 40, 9,'224,122,208',.09);   // TV DIFFUSION (merah muda)
  pool(g,11*T+3,3*T, 42,10,'160,90,224', .12);   // lampu tumbuh hidroponik (ungu)
  pool(g,17*T+4,11*T,40,12,'224,124,58', .16);   // bara tungku ESC FORGE (oranye)
  pool(g,17*T+4,14*T,40,12,'159,184,208', .12);   // meja bengkel WORKSHOP (netral)
  drawWindows(g,WINDOWS);
  /* lampu interior menyala lebih hangat saat langit gelap */
  if(daylight.lamp>.02){
    cahayaLampu(g,120,262,.06*daylight.lamp);            // lampu lounge
  }
}
buildBG();

/* =========================================================================
   FURNITUR — kanvas statis + overlay animasi, digambar urut kedalaman
   ========================================================================= */
/* --- GARIS LUAR SILUET ---------------------------------------------------
   Dikerjakan SETELAH objek dicat: tiap piksel pekat yang bersinggungan dengan
   kekosongan digelapkan ke arah ungu-abu hangat. Inilah cara pixel art
   memisahkan benda dari latarnya, dan mengerjakannya terpusat di sini membuat
   SEMUA perabot dapat perlakuan yang sama. Sebelumnya tiap fungsi cat
   menggambar tepinya sendiri dan hasilnya timpang: pohon 88% tergariskan,
   tungku tempa cuma 13%.
   Warnanya DICAMPUR, bukan ditimpa, supaya warna asli bendanya tetap terbaca.
   Ambang 200 membuat bayangan kontak dan pendar yang memang semi-tembus tidak
   ikut digariskan — yang digariskan hanya badan bendanya. */
function outlineSilhouette(g,w,h,kuat=0.52,tinta=[36,31,48]){
  const img=g.getImageData(0,0,w,h), d=img.data;
  const pekat=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:d[(y*w+x)*4+3];
  const tepi=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4; if(d[i+3]<200)continue;
    if(pekat(x-1,y)<200||pekat(x+1,y)<200||pekat(x,y-1)<200||pekat(x,y+1)<200)tepi.push(i);
  }
  for(const i of tepi){
    for(let c=0;c<3;c++)d[i+c]=Math.round(d[i+c]*(1-kuat)+tinta[c]*kuat);
  }
  g.putImageData(img,0,0);
}
/* --- GARIS LUAR UNTUK BENDA TIPIS ---------------------------------------
   Saudara outlineSilhouette() untuk sprite yang terlalu tipis untuk
   digariskan dari dalam. Alih-alih mengecat kulitnya, ia mengisi piksel
   KOSONG yang bersinggungan dengan siluet, jadi tak satu pun piksel asli
   tersentuh - diukur 0 berubah, lawan 58-100% yang dicat ulang oleh
   outlineSilhouette pada semai (batang etiolasi selebar 1 px: 100% tepi).
   batasY menahan garis agar tak menetes ke bawah alas benda. */
function halo(g,w,h,warna,alfa,batasY){
  const [rr,gg,bb]=_hx(warna);
  const img=g.getImageData(0,0,w,h), d=img.data;
  const pekat=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:d[(y*w+x)*4+3];
  const sasar=[];
  for(let y=0;y<h;y++){
    if(batasY!==undefined&&y>batasY)break;
    for(let x=0;x<w;x++){
      const i=(y*w+x)*4; if(d[i+3]>=200)continue;
      if(pekat(x-1,y)>=200||pekat(x+1,y)>=200||pekat(x,y-1)>=200||pekat(x,y+1)>=200)
        sasar.push(i);
    }
  }
  const a=Math.round(255*alfa);
  for(const i of sasar){d[i]=rr;d[i+1]=gg;d[i+2]=bb;d[i+3]=a;}
  g.putImageData(img,0,0);
}
/* --- GARIS LUAR DINDING DENAH -------------------------------------------
   Saudara outlineSilhouette() untuk peta, bukan untuk sprite. Alat itu
   membaca tepi dari alfa kanvas; dinding dicat langsung ke latar yang pekat,
   jadi tepinya dibaca dari PETA.
   Garis dicat di sisi LANTAI karena dindingnya sendiri gelap — garis gelap di
   atas dinding gelap tak terlihat. Pola dua pitanya meniru bayangan kaki
   dinding yang sudah ada, supaya keempat tepi bicara dengan bahasa yang sama.
   Tepi bawah dilewati: di sana bayangan itu memang sudah ada. */
function dindingGaris(g,peta){
  const lantai=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS&&peta[y][x]==='.';
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(peta[ty][tx]!=='#')continue;
    const px=tx*T,py=ty*T;
    if(lantai(tx-1,ty)){
      P(g,'rgba(0,0,0,.30)',px-1,py,1,T);
      P(g,'rgba(0,0,0,.14)',px-2,py,1,T);
    }
    if(lantai(tx+1,ty)){
      P(g,'rgba(0,0,0,.30)',px+T,py,1,T);
      P(g,'rgba(0,0,0,.14)',px+T+1,py,1,T);
    }
    if(lantai(tx,ty-1)){
      P(g,'rgba(0,0,0,.22)',px,py-1,T,1);
      P(g,'rgba(0,0,0,.10)',px,py-2,T,1);
    }
  }
}
/* --- BAYANGAN JATUH BERARAH ---------------------------------------------
   contact() memberi bayangan tapak yang rapat di kaki benda - cukup untuk
   menempelkannya ke lantai, tapi tak menyatakan arah cahaya. Tanpa bayangan
   yang JATUH, tiap benda tampak diterangi dari segala arah sekaligus, dan
   itulah yang paling membuat pixel art terbaca datar dan tua.
   Arahnya tidak dikarang: box3() sudah menaruh sisi membayang di KANAN, jadi
   cahaya datang dari kiri - bayangan jatuh ke kanan-bawah. Panjangnya ikut
   oy, tinggi benda, jadi lemari melempar lebih jauh daripada pot.
   Warnanya tidak dicampur HITAM. Piksel lantai digelapkan lalu ronanya
   digeser ke biru - persis bahasa ramp().lo. Bayangan yang dicampur hitam
   terbaca sebagai kotoran; yang bergeser ke biru terbaca sebagai cahaya
   langit yang terhalang. Hasilnya PEKAT, bukan lapisan alfa, jadi paletnya
   tak melahirkan ratusan warna campuran seperti asap hutan dulu.
   TIDAK bisa dicat dari dalam buildBG*(): ketiganya dipanggil sebelum
   perabot lantainya dibuat, jadi benda yang menjatuhkan bayangan belum ada.
   Karena itu ini langkah tersendiri. */
const _memoBayang=[{},{}];
function _redup(r,g,b,tingkat){
  const kunci=(r<<16)|(g<<8)|b, memo=_memoBayang[tingkat];
  const ada=memo[kunci]; if(ada)return ada;
  const [H,S,L]=_toHsl(r,g,b);
  const gelap=tingkat===0?0.72:0.88,
        geser=tingkat===0?0.10:0.05,
        jen  =tingkat===0?1.12:1.06;
  /* Dari cokelat (rona ~30) jalan terpendek ke biru lewat MERAH: bayangan di
     jalan tanah jadi bercak kemerahan. Untuk warna hangat ronanya ditahan. */
  const hangat=H<75||H>330;
  const hasil=_hx(_toHex(hangat?H:_toward(H,240,geser),hangat?S*0.94:Math.min(1,S*jen),Math.max(0.02,L*gelap)));
  memo[kunci]=hasil; return hasil;
}
function bayangPerabot(n){
  if(n===3)return;                    /* hutan: cahayanya dari api, bukan matahari */
  const daftar=FURNS[n]; if(!daftar||!daftar.length)return;
  const kanvas=[bg,bg2,bg3,bg4,bg5][n], peta=[MAP,MAP2,MAP3,MAP4,MAP5][n];
  const inti=new Uint8Array(W*H);
  for(const f of daftar){
    if(!f||!f.canvas)continue;
    const tg=f.oy|0; if(tg<5)continue;            /* benda rata tak melempar apa-apa */
    const dx=Math.round(tg*0.34), dy=Math.round(tg*0.15);
    const cw=f.canvas.width, ch=f.canvas.height;
    const d=f.canvas.getContext('2d').getImageData(0,0,cw,ch).data;
    /* Yang melempar bayangan ke lantai hanya TAPAK benda - baris oy ke bawah.
       Percobaan pertama memakai SELURUH siluet, termasuk bagian tinggi yang
       digambar ke atas; bayangannya lalu mendarat di tempat PUNCAK benda
       berada, dan terbaca sebagai noda melayang, bukan bayangan.
       Bayangannya juga DISERET dari kaki benda sampai ujungnya, bukan
       dilompatkan sejauh dx sekaligus - kalau dilompatkan, ia putus dari
       benda yang menjatuhkannya. */
    const langkah=Math.max(Math.abs(dx),Math.abs(dy),1);
    for(let y=tg;y<ch;y++)for(let x=0;x<cw;x++){
      if(d[(y*cw+x)*4+3]<200)continue;            /* bayangan kontak & pendar dilewati */
      for(let s=1;s<=langkah;s++){
        const px=f.px+x+Math.round(dx*s/langkah),
              py=f.py+y+Math.round(dy*s/langkah);
        if(px<0||py<0||px>=W||py>=H)continue;
        if(peta[py>>4][px>>4]!=='.')continue;     /* jangan menetes ke dinding */
        inti[py*W+px]=1;
      }
    }
  }
  /* penumbra: cincin selebar 1 px di sekeliling inti supaya tepinya tak
     seperti digunting - tetap piksel pekat, bukan gradien */
  const tepi=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const p=y*W+x; if(inti[p])continue;
    if(peta[y>>4][x>>4]!=='.')continue;
    if((x>0&&inti[p-1])||(x<W-1&&inti[p+1])||
       (y>0&&inti[p-W])||(y<H-1&&inti[p+W]))tepi[p]=1;
  }
  const g2=kanvas.getContext('2d');
  const img=g2.getImageData(0,0,W,H), d=img.data;
  for(let p=0;p<W*H;p++){
    const t=inti[p]?0:(tepi[p]?1:-1); if(t<0)continue;
    const i=p*4, w=_redup(d[i],d[i+1],d[i+2],t);
    d[i]=w[0];d[i+1]=w[1];d[i+2]=w[2];
  }
  g2.putImageData(img,0,0);
}

/* Pudarkan sebuah sprite ke arang: warnanya dilunturkan dulu ke abu, lalu
   dicampur ke jelaga. Piksel yang MENYALA ditahan (k dikecilkan) — nyala itu
   yang membedakan pos yang masih dijaga dari reruntuhan. */
function gradeHangus(g,w,h,kuat=0.55){
  const img=g.getImageData(0,0,w,h), d=img.data;
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<8)continue;
    const l=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;
    const k=l>188?kuat*0.28:kuat;
    const JL=[46,39,35];
    for(let c=0;c<3;c++){
      const abu=d[i+c]*0.38+l*0.62;                   // lunturkan warnanya
      d[i+c]=Math.round(abu*(1-k)+JL[c]*k);           // lalu ke jelaga
    }
  }
  g.putImageData(img,0,0);
}
/* --- TIER SOROT ----------------------------------------------------------
   Diukur sebelum ditulis: di keempat area, 30% TERATAS rentang terang cuma
   berisi 0-0,5% piksel. Kosakata BAYANGAN proyek ini lengkap dan sistematis
   - contact() dipakai 38x, .lo 94x, .out 63x. Kosakata CAHAYA praktis tak
   ada: rimAtas() dipakai sekali, box3() sekali, mkGlow() sekali. ramp().hi
   pun cuma menambah 10% terang, jadi di atas warna dasar yang gelap ia
   mendarat di nada tengah, bukan sorot. Separuh bahasanya saja yang dipakai.

   Piksel TERATAS tiap kolom dicerahkan ke arah warna sumber cahayanya.
   Ronanya harus sewarna lampunya - rim yang tak sewarna sumbernya terbaca
   sebagai salah cetak, bukan sebagai cahaya (catatan yang sama sudah ada di
   rimAtas(), dan itu sebabnya tiap area punya ronanya sendiri).

   AMBANG-nya yang membuat ini bukan sekadar rimAtas() disebar rata: piksel
   yang MEMANG sudah terang dilewati. Tanpa itu layar monitor, nyala tungku
   dan pita hazard ikut tercuci, dan tiap benda jadi bergaris atas seragam
   tak peduli ia menghadap cahaya atau tidak - terbaca mekanis, bukan terang.

   Ronanya disimpan di objek perabotnya (rona), bukan dibaca ulang saat
   mengecat ulang: repaintSeasonal() dan repaintTrees() berjalan jauh
   belakangan, saat KILAU_KINI sudah menunjuk area lain. */
const KILAU_DINGIN=[150,186,212,0.34];   // strip lampu di dalam gedung
const KILAU_HANGAT=[255,238,196,0.28];   // matahari di area luar
const KILAU_BARA  =[196,120,58,0.26];    // hutan: cahayanya dari bara, bukan langit
let KILAU_KINI=KILAU_DINGIN;
/* Ambangnya DIUKUR, bukan dikira. Tebakan pertama 150 mati total: piksel
   tepi-atas paling terang di seluruh permainan cuma 129/134/93/45, karena
   benda yang menyala selalu duduk di TENGAH sprite - tepi atasnya hampir
   selalu punggung atau garis luar yang gelap. Pada 100, dek arsip
   melewatkan 20,8% tepi-atasnya (di sana memang ada panel terang yang akan
   tercuci), sementara ruang kerja cuma 0,9% dan area luar 0%. Jadi ia
   menyala persis di tempat yang perlu dilindungi, dan diam di tempat lain. */
const KILAU_AMBANG=100;
function kilau(g,w,h,rona){
  const [rr,gg,bb,k]=rona||KILAU_KINI;
  const img=g.getImageData(0,0,w,h), d=img.data;
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const i=(y*w+x)*4;
    if(d[i+3]<200)continue;                       /* cari piksel teratas kolom ini */
    const L=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;
    if(L<KILAU_AMBANG){                           /* yang sudah terang dibiarkan */
      d[i]  =Math.round(d[i]  *(1-k)+rr*k);
      d[i+1]=Math.round(d[i+1]*(1-k)+gg*k);
      d[i+2]=Math.round(d[i+2]*(1-k)+bb*k);
    }
    break;
  }
  g.putImageData(img,0,0);
}
/* Tepi pohon digariskan dengan hijau tergelapnya sendiri, tanpa rim: garis
   ungu-abu ditambah rim hangat membuat pinggir daun tampak berdebu. */
function tepiPohon(g,w,h){outlineSilhouette(g,w,h,0.62,_hx(nadaDaun(SN())[0]));}
/* daun pot cuma selebar 1-2 piksel: garis luar penuh akan menelannya */
function tepiPot(g,w,h){outlineSilhouette(g,w,h,0.24,[20,24,26]);}
/* sentuhan akhir sprite, dipakai saat pertama dicat DAN saat dicat ulang */
function poles(g,c,tepi,rona){
  if(tepi)tepi(g,c.width,c.height);
  else{outlineSilhouette(g,c.width,c.height);kilau(g,c.width,c.height,rona);}
}
function furn(rect,oy,paint,tepi){
  const c=document.createElement('canvas');
  c.width=rect.w*T;c.height=rect.h*T+oy;
  const g=c.getContext('2d');
  paint(g,c.width,c.height);
  poles(g,c,tepi,KILAU_KINI);
  return {rect,oy,canvas:c,px:rect.x*T,py:rect.y*T-oy,baseY:(rect.y+rect.h)*T,paint,
          rona:KILAU_KINI,tepi};
}
/* --- MUSIM DI DALAM GEDUNG --------------------------------------------------
   Kanvas furnitur dipanggang SEKALI, jadi perabot yang warnanya ikut musim
   (pot tanaman di kedua lantai) didaftarkan ke sini dan dicat ulang oleh
   repaintSeasonal() saat tickSky() melihat harinya berganti — pola yang sama
   dengan repaintTrees() di area luar. */
const SEASONAL=[];
const seasonal=f=>{SEASONAL.push(f);return f;};
function repaintSeasonal(){
  for(const f of SEASONAL){
    const c=f.canvas,g=c.getContext('2d');
    g.clearRect(0,0,c.width,c.height);
    f.paint(g,c.width,c.height);
    poles(g,c,f.tepi,f.rona);                /* kalau dilewati, tepinya hilang tiap ganti musim */
  }
}
let anims=[];     // {fn(g,t)} digambar tiap frame di atas furnitur (ditukar per lantai)
let FURN=[];

/* --- BAHASA BENTUK MEJA STASIUN -------------------------------------------
   Semua meja dulu baja abu-abu di depan dinding baja abu-abu: stasiunnya —
   justru hal terpenting di ruangan — tenggelam. Kini daun mejanya kayu walnut
   (satu-satunya bidang hangat di ruang dingin), badannya tetap baja, dan
   gagangnya kuningan. Satu fungsi dipakai semua stasiun supaya sekeluarga. */
const KAYU=['#c08a58','#99683f','#875a36','#5d3b24','#3a2418'];
function gbr(g,x,y,baris,pal){                                   // cap kisi huruf kecil
  baris.forEach((b,j)=>{for(let i=0;i<b.length;i++)if(pal[b[i]])P(g,pal[b[i]],x+i,y+j);});
}
function laci(g,x,y,w,h,gagang=1){
  P(g,'#1a202b',x,y,w,h);                                        // celah sekeliling
  P(g,'#4d5970',x+1,y+1,w-2,h-2);P(g,'#66748e',x+1,y+1,w-2,1);
  P(g,'#3c465a',x+1,y+h-2,w-2,1);
  if(gagang){const gw=Math.min(8,w-6),gx=x+((w-gw)>>1),gy=y+((h-1)>>1);
    P(g,'#d9ac5c',gx,gy,gw,1);P(g,'#f4d592',gx,gy,2,1);P(g,'#2a3140',gx,gy+1,gw,1);}
}
/* y = tepi belakang daun meja, d = dalamnya. Mengembalikan y badan meja. */
function meja(g,w,h,y,d){
  contact(g,1,h-3,w-2);
  const yb=y+d+2;
  P(g,'#39435a',3,yb,w-6,h-yb-3);                                // badan baja
  P(g,'#52607a',3,yb,1,h-yb-3);P(g,'#262d3b',w-5,yb,2,h-yb-3);
  P(g,'#1b212c',3,yb,w-6,2);                                     // daun meja menaungi badan
  P(g,'#1f2531',4,h-3,4,3);P(g,'#1f2531',w-8,h-3,4,3);           // kaki
  P(g,'#3b465a',4,h-3,1,3);P(g,'#3b465a',w-8,h-3,1,3);
  P(g,KAYU[1],1,y,w-2,d);P(g,KAYU[0],1,y,w-2,1);                 // permukaan
  for(let j=1,k=0;j<d;j++)for(let x=2+(j*7)%9;x<w-8;x+=13+((j*5+k++)%7))
    P(g,KAYU[2],x,y+j,6+(x%4),1);                                // serat memanjang
  P(g,KAYU[3],1,y+d,w-2,1);P(g,KAYU[4],1,y+d+1,w-2,1);           // tebal daun meja
  P(g,KAYU[0],1,y+d-1,w-2,1);P(g,'#dba873',2,y+d-1,(w>>1)-4,1);  // bibir depan menangkap cahaya
  return yb;
}
/* monitor: (x,y,w,h) = KACA; bingkai mengelilinginya 2 piksel */
function monitor(g,x,y,w,h,kaca,led){
  P(g,'#343c4c',x-2,y-2,w+4,h+4);
  P(g,'#5f6c84',x-1,y-2,w+2,1);P(g,'#4b566b',x-2,y-1,1,h+2);     // sisi kena cahaya
  P(g,'#1c212c',x+w+1,y-1,1,h+3);P(g,'#232a37',x-2,y+h+1,w+4,1);
  g.clearRect(x-2,y-2,1,1);g.clearRect(x+w+1,y-2,1,1);           // sudut tumpul
  P(g,kaca,x,y,w,h);
  for(let j=0;j<h-2;j++)P(g,'rgba(200,228,255,.09)',x+Math.max(1,(w>>1)-(j>>1)),y+j,3,1);
  P(g,led,x+w-1,y+h+1,1,1);
}
function kertas(g,x,y,w,n,aksen){                                // tumpukan lembar, y = alasnya
  P(g,'rgba(0,0,0,.30)',x+1,y,w,1);
  for(let i=0;i<n;i++){P(g,i%2?'#cfc8b4':'#b3ab98',x+(i%2),y-1-i,w,1);}
  P(g,'#f2ecdc',x,y-n-3,w,3);P(g,'#fffaf0',x,y-n-3,w,1);
  P(g,aksen,x+1,y-n-2,w>>1,1);P(g,'#a9a494',x+1,y-n-1,w-3,1);
}
/* --- PAPAN FOTO + KAMERA : EVIDEN LCS --- */
FURN.push(furn(TOOLS[1].rect,16,(g,w,h)=>{
  contact(g,1,h-3,w-2);
  P(g,'#39435a',4,24,3,h-25);P(g,'#52607a',4,24,1,h-25);         // kaki
  P(g,'#39435a',w-7,24,3,h-25);P(g,'#52607a',w-7,24,1,h-25);P(g,'#262d3b',5,h-4,w-10,1);
  P(g,KAYU[1],1,0,w-2,26);P(g,KAYU[0],1,0,w-2,1);P(g,KAYU[0],1,0,1,25);          // bingkai kayu
  P(g,KAYU[3],w-3,1,2,25);P(g,KAYU[3],1,24,w-2,2);P(g,KAYU[4],1,26,w-2,1);
  P(g,'#a87c50',4,3,w-8,20);P(g,'#5f4229',4,3,w-8,1);P(g,'#7d5a38',4,4,w-8,1);   // gabus + bayang bingkai
  P(g,'#5f4229',4,3,1,20);
  for(const [x,y,l] of [[6,20,4],[19,21,5],[17,6,2],[31,19,3],[43,8,1],[30,7,2]])P(g,'#94693f',x,y,l,1);
  /* tiga foto lapangan: sawah berteras, petani bercaping, saluran air */
  const foto=(x,y,b)=>{P(g,'rgba(40,22,8,.45)',x+1,y+1,10,13);P(g,'#f6f1e2',x,y,10,12);P(g,'#d5cdb8',x,y+11,10,1);
    gbr(g,x+1,y+1,b,{b:'#8fd3f0',B:'#c9ecfa',y:'#ffe58a',h:'#4f9a5a',H:'#2f7348',g:'#7fd05e',G:'#58a946',d:'#3d7f38',
      t:'#e3b36a',T:'#b57f3f',s:'#c98f66',m:'#d9563f',M:'#a83a2c',a:'#3f9fc4',A:'#7fd0e6',c:'#a9a292',C:'#7f7868'});};
  foto(6,5,['bbbbbbyb','bBBbbbbb','bbbhhbbb','hhhhHHhh','gggggggg','dGGGGGGd','gggggggg','dGGGGGGd']);
  foto(19,6,['bbbbbbbb','bbbttbbb','bbttTTbb','bttTTTTb','ggbssbgg','GgmmmMgG','GGmmmMGG','dGmmmMGd']);
  foto(32,5,['bbbBbbbb','hhhhhHHh','ggcaaCgg','ggcAaCgg','gcaaaaCg','gcaAaaCG','caaaaaaC','caaaAAaC']);
  const pin=(x,y)=>{P(g,'#8a2416',x,y+1,2,1);P(g,'#e8503c',x,y,2,1);P(g,'#ffb09c',x,y,1,1);};
  for(let i=0;i<=26;i++){const u=(i%13)/13,y=5+Math.round(3*4*u*(1-u))-(i>13?Math.round(1-u):Math.round(u*0));  // benang melendut
    P(g,'#d8402e',11+i,y,1,1);}
  pin(10,4);pin(23,5);pin(36,4);
  P(g,'rgba(40,22,8,.40)',8,19,8,5);P(g,'#f2dc58',7,18,8,5);P(g,'#fff3a0',7,18,8,1);  // catatan tempel
  P(g,'#a08c28',8,20,6,1);P(g,'#a08c28',8,21,4,1);
  /* kamera di ambang papan */
  P(g,'rgba(0,0,0,.35)',w-17,27,14,1);
  P(g,'#2b3242',w-16,20,12,7);P(g,'#55627a',w-16,20,12,1);P(g,'#8a6a48',w-16,22,12,3); // badan + kulit
  P(g,'#6f5236',w-16,24,12,1);P(g,'#3c465a',w-14,18,5,2);P(g,'#66748e',w-14,18,5,1);
  P(g,'#0e1118',w-12,21,5,5);P(g,'#7d8aa3',w-11,21,3,1);P(g,'#2f6f92',w-11,22,3,3);P(g,'#bfe6f7',w-11,22,1,1); // lensa
  P(g,'#ff5a5a',w-6,21,1,1);
}));
anims.push({f:FURN[0],fn:(g,t)=>{                              // blitz kamera
  if(t%5200<160){const f=FURN[0];
    P(g,'rgba(255,255,255,.85)',f.px+f.canvas.width-13,f.py+21,7,3);
    P(g,'rgba(255,255,255,.25)',f.px+f.canvas.width-19,f.py+16,17,13);}
}});

/* --- TV SIARAN + TOA : LAPORAN DISEMINASI --- */
FURN.push(furn(TOOLS[2].rect,20,(g,w,h)=>{
  const yb=meja(g,w,h,21,3);
  laci(g,5,yb+1,18,6);laci(g,24,yb+1,18,6);
  /* antena telinga kelinci: menyerong, ujungnya berbola */
  for(let i=0;i<4;i++){P(g,'#8a93a6',17-i,3-i,1,1);P(g,'#8a93a6',20+i,3-i,1,1);}
  P(g,'#dfe6f2',13,0,1,1);P(g,'#dfe6f2',24,0,1,1);
  /* TV: rumah kayu, panel tombol di kanan */
  P(g,KAYU[1],6,3,27,18);P(g,KAYU[0],7,3,25,1);P(g,KAYU[0],6,4,1,16);
  P(g,KAYU[3],32,4,1,17);P(g,KAYU[3],6,20,27,1);P(g,KAYU[2],7,19,25,1);
  g.clearRect(6,3,1,1);g.clearRect(32,3,1,1);
  P(g,'#1b2029',8,5,20,15);P(g,'#0b0d12',9,6,18,13);
  P(g,'#2b3242',29,5,3,15);P(g,'#d9ac5c',29,6,2,2);P(g,'#f4d592',29,6,1,1);     // kenop
  P(g,'#8fd45e',29,10,2,1);for(let i=0;i<3;i++)P(g,'#66748e',29,13+i*2,2,1);
  P(g,KAYU[4],9,21,3,1);P(g,KAYU[4],27,21,3,1);                                  // kaki TV
  spill(g,9,22,19,2,'150,190,255',.16);
  /* pelantang: corong menghadap kanan di atas penyangga */
  P(g,'rgba(0,0,0,.30)',35,23,10,1);
  P(g,'#2b3242',38,18,2,5);P(g,'#52607a',38,18,1,5);P(g,'#2b3242',36,22,6,1);
  gbr(g,34,9,['........hy','......hyyO','....hyyyOe','rryyyyyOee','rRyyyyyOee','.RoooooOee','....ooooOe','......oooO','........oo'],
    {h:'#fff0b8',y:'#f0c04e',o:'#c98d2c',O:'#94611c',e:'#4a2c12',r:'#f0705a',R:'#a83a2c'});
  P(g,'#1f2531',2,19,3,3);P(g,'#4b566b',2,19,3,1);P(g,'#8fd45e',2,20,1,1);P(g,'#4cc9e0',4,20,1,1);P(g,'#4b566b',2,16,1,3); // modem
}));
anims.push({f:FURN[1],fn:(g,t)=>{                              // siaran feed medsos
  const x=FURN[1].px+9,y=FURN[1].py+6;
  if(t%9000<420){                                              // sesekali "semut"
    /* rnd() mengembalikan 32-bit TAK BERTANDA. Dengan >> separuh nilainya
       ditafsirkan negatif, jadi (r>>4)%13 terukur 45% negatif sampai -12:
       hampir separuh "semut" digambar DI ATAS bidang layar, di luar bezel TV.
       >>> menjaganya di 0..12, tepat setinggi layarnya. */
    for(let i=0;i<40;i++){const r=rnd(i,Math.floor(t/60));
      P(g,(r%3)?'#5a5a66':'#c9c9d2',x+r%18,y+(r>>>4)%13,1,1);}
    return;
  }
  P(g,'#161a30',x,y,18,13);P(g,'#232a4a',x,y,18,1);
  const cols=['#e07ad0','#4cc9e0','#e8c05a','#7ee06a'];
  for(let i=0;i<4;i++){
    const yy=y+1+((i*3+Math.floor(t/450))%12);
    P(g,cols[i],x+1,yy,2,2);                                   // foto profil, lalu isi kiriman
    P(g,cols[i],x+4,yy,6+((i*5)%6),1);P(g,'#5b6688',x+4,yy+1,9-((i*3)%5),1);
  }
  if(Math.floor(t/800)%2)P(g,'#ff5a5a',x+15,y+1,2,2);          // titik LIVE
}});

/* AREA SAMPLING (KSA) & COOPERSTOWN kini berdiri di AREA LUAR (lihat bagian
   "AREA LUAR" di bawah) — furnitur & animasinya dibangun di sana. */

/* --- TUNGKU TEMPA : SKP FORGE --- */
FURN.push(furn(TOOLS[4].rect,22,(g,w,h)=>{
  contact(g,1,h-3,w-2);
  P(g,'#262d3b',1,h-6,w-2,5);P(g,'#4b566b',1,h-6,w-2,1);         // alas logam
  P(g,'#171c26',1,h-2,w-2,1);
  /* Batu disusun satu per satu: tiap balok punya punggung terang, dasar gelap
     dan nada sendiri. Dulu badan rata yang digarisi. */
  const NB=['#75685a','#695c4f','#7f7060','#5f5347'];
  const batu=(x0,y0,lb,tg,bw,bh,s)=>{
    P(g,'#2c241d',x0,y0,lb,tg);
    for(let j=0,y=y0;y<y0+tg;j++,y+=bh)for(let x=x0-(j%2?bw>>1:0),i=0;x<x0+lb;i++,x+=bw){
      const a=Math.max(x0,x),b=Math.min(x0+lb,x+bw-1),t=Math.min(bh-1,y0+tg-y); if(b-a<1)continue;
      const c=NB[Math.floor(_acak(i,j,s)*4)];
      P(g,c,a,y,b-a,t);P(g,campur(c,'#e8d4b4',0.28),a,y,b-a,1);
      if(t>2)P(g,campur(c,'#1a1410',0.35),a,y+t-1,b-a,1);
    }
    P(g,'rgba(18,12,10,.30)',x0+lb-3,y0,3,tg);                   // sisi kanan membayang
  };
  batu(9,3,12,11,6,4,3);                                         // cerobong
  P(g,'#3a4152',7,0,16,3);P(g,'#6d7a92',7,0,16,1);P(g,'#1c212c',8,3,14,1);      // tudung besi
  P(g,'rgba(12,8,6,.45)',13,4,3,8);                              // jelaga
  batu(2,13,26,h-19,8,5,7);
  for(let i=0;i<4;i++){P(g,campur('#75685a','#e8d4b4',.2),8-i,10+i,14+i*2,1);}   // bahu miring ke cerobong
  P(g,'#2c241d',4,13,22,1);
  const pita=y=>{P(g,'#3a4152',1,y,28,3);P(g,'#6d7a92',1,y,28,1);P(g,'#1c212c',1,y+2,28,1);
    for(let x=3;x<28;x+=6){P(g,'#a3b0c7',x,y+1,1,1);}};
  pita(19);
  /* mulut melengkung dari batu baji */
  P(g,'#1a120c',5,24,20,20);
  for(let i=0;i<20;i++){const hh=Math.round(3*Math.sin(Math.PI*(i+.5)/20)),c=i%4===3?'#3a2e24':(i>>2)%2?'#93826c':'#a39079';
    P(g,c,5+i,26-hh,1,4);if(i%4!==3)P(g,'#c9b496',5+i,26-hh,1,1);}
  P(g,'#c4ae8e',13,21,4,5);P(g,'#e6d2b2',13,21,4,1);P(g,'#8f7d66',16,22,1,4);    // batu kunci
  P(g,'#120c07',7,28,16,15);                                     // rongga (diisi anim)
  P(g,'#8b5a34',5,29,2,14);P(g,'#8b5a34',23,29,2,14);            // bibir batu memantulkan api
  P(g,'#4b566b',5,43,20,2);P(g,'#7d8aa3',5,43,20,1);for(let x=7;x<24;x+=3)P(g,'#1c212c',x,43,1,2); // ambang berkisi
  spill(g,5,h-6,20,4,'255,150,60',.24);                          // bara menyinari alas
  /* palu dan penjepit tergantung */
  P(g,'#a3b0c7',26,24,3,2);P(g,'#99683f',27,26,1,8);
  /* landasan: tanduk kiri, muka terang, pinggang ramping, tunggul berlingkar */
  P(g,KAYU[2],32,46,11,h-49);P(g,KAYU[0],32,46,11,1);P(g,KAYU[1],33,47,2,h-50);P(g,KAYU[3],40,47,3,h-50);
  P(g,'#1c212c',32,h-5,11,1);P(g,'#7d8aa3',32,48,11,1);
  gbr(g,27,39,['..hhhhhhhhhhhhhhhhh','hmmmmmmmmmmmmmmmmmd','.dmmmmmmmmmmmmmmmdd','...ddmmmmmmmmmdd...','.....dmmmmmmd......','......mmmmdd.......','....hmmmmmmmdd.....'],
    {h:'#a3b0c7',m:'#525e74',d:'#2b3242'});
  /* rangka palu tempa */
  P(g,'#39435a',30,22,2,17);P(g,'#66748e',30,22,1,17);P(g,'#39435a',43,22,2,17);P(g,'#66748e',43,22,1,17);
  P(g,'#434e64',28,18,19,4);P(g,'#7d8aa3',28,18,19,1);P(g,'#232a37',28,21,19,1);
  P(g,'#d9ac5c',30,19,2,1);P(g,'#d9ac5c',43,19,2,1);P(g,'#c8a838',34,19,7,1);
  for(let x=35;x<41;x+=2)P(g,'#1c212c',x,19,1,1);
}));
anims.push({f:FURN[2],fn:(g,t)=>{                              // api bernapas + tempa + asap (KSA & harian pindah luar → forge kini idx 2)
  const f=FURN[2], mx=f.px+7, my=f.py+28;
  const breath=0.55+0.45*Math.sin(t/480);
  P(g,'#160e07',mx,my,16,15);                                  // rongga gelap
  /* lidah api per kolom: tinggi tiap kolom bergerak sendiri, empat lapis nada.
     Dulu empat persegi bertumpuk yang bergeser kiri-kanan. */
  const kt=Math.floor(t/90);
  for(let i=0;i<16;i++){
    const lk=Math.sin(Math.PI*(i+.5)/16), ge=0.62+0.38*Math.sin(kt*0.9+i*1.3)*Math.sin(kt*0.37+i*0.7);
    const hh=lk*(9+5*ge);
    [['#8a2612',1],['#e0502a',.86],['#ff8c3a',.64],['#ffd05a',.42],['#fff3c0',.20]].forEach(([c,f],n)=>{
      const q=Math.round(hh*f-(n>2&&lk<0.6?3:0)); if(q>0)P(g,c,mx+i,my+13-q,1,q);});
  }
  P(g,'#5a1c0e',mx,my+13,16,2);                                  // hamparan bara
  for(let i=0;i<8;i++)P(g,(i+kt)%3?'#e0502a':'#ffb04a',mx+i*2,my+12+(i%2),1+(i%2),1);
  P(g,`rgba(255,150,60,${(0.14*breath).toFixed(3)})`,mx-3,my-3,22,22); // pendar bata
  const r=rnd(Math.floor(t/150),3);
  // >>> bukan >>: dengan >> nilainya 40% negatif, dan "my-2-(negatif)" membuat
  // percikan turun ke bawah mulut tungku, padahal bara memercik NAIK.
  if(r%2===0)P(g,'#ffd75e',mx+2+r%12,my-2-(r>>>3)%5,1,1);      // percikan naik
  /* palu-tempa VERTIKAL: kepala besi jatuh lurus dalam rangka ke billet panas */
  const cyc=(t%1300)/1300;
  let s; if(cyc<0.58)s=0; else if(cyc<0.66)s=(cyc-0.58)/0.08;    // tahan terangkat → jatuh cepat
    else if(cyc<0.74)s=1; else s=1-(cyc-0.74)/0.26;             // hantam (tahan) → naik lagi
  const cxh=f.px+36, topY=f.py+20+Math.round(11*s);             // kepala turun saat s→1
  const shH=topY-(f.py+21); if(shH>0)P(g,'#8a8a94',cxh-1,f.py+21,2,shH); // batang shaft
  P(g,'#4a4a54',cxh-3,topY,6,8);P(g,'#6a6a72',cxh-3,topY,6,1);  // kepala besi (vertikal)
  P(g,'#2f2f37',cxh-3,topY,1,8);P(g,'#5a5a64',cxh+2,topY,1,8);  // sisi gelap/terang
  P(g,'#33333d',cxh-3,topY+7,6,1);                              // muka pemukul (bawah)
  const hit=s>0.85, wx=f.px+32, wy=f.py+37;                      // billet panas di landasan
  P(g,hit?'#fff3c0':'#ff9a3a',wx,wy,6,2);P(g,hit?'#ffd75e':'#e0641a',wx,wy+1,6,1);
  if(hit){for(let i=0;i<7;i++){const a=rnd(i,Math.floor(t/40));
    P(g,'#ffd75e',wx+3+(a%9)-4,wy-1-(a>>>3)%5,1,1);}           // >>> : lihat catatan di atas
    P(g,'rgba(255,220,120,.55)',wx-2,wy-2,10,3);}               // dentum → kilau + percikan
  /* asap cerobong — tiga kepul naik memudar */
  const puff=(o,al,sz)=>{const yy=f.py-3-((t/45+o)%20);
    P(g,`rgba(200,200,210,${al})`,f.px+13+(Math.sin((t+o*400)/500)*2|0),yy,sz,sz-1);};
  puff(0,.28,6);puff(600,.19,8);puff(1200,.11,10);
}});

/* COOPERSTOWN (FARM AXIS) dipindah ke AREA LUAR — dibangun di bagian bawah. */

/* --- MEJA BENGKEL UMUM : WORKSHOP (isi menyusul, tak khusus drum seeder) --- */
FURN.push(furn(TOOLS[6].rect,8,(g,w,h)=>{
  /* papan alat berdiri di atas dua tiang yang menyatu dengan mejanya */
  P(g,'#39435a',5,16,2,10);P(g,'#66748e',5,16,1,10);P(g,'#39435a',w-7,16,2,10);P(g,'#66748e',w-7,16,1,10);
  P(g,KAYU[1],2,1,w-4,16);P(g,KAYU[0],2,1,w-4,1);P(g,KAYU[0],2,1,1,15);P(g,KAYU[3],w-3,2,1,15);P(g,KAYU[3],2,16,w-4,1);
  P(g,'#4a566c',4,3,w-8,12);P(g,'#2b3343',4,3,w-8,1);P(g,'#2b3343',4,3,1,12);
  for(let y=6;y<14;y+=3)for(let x=7;x<w-6;x+=3)P(g,'#333d50',x,y,1,1);           // lubang papan
  const AL={h:'#eef3fb',s:'#b4c0d4',S:'#74829b',k:'#c08a58',K:'#7d5232',r:'#e8604a',R:'#a83a2c',c:'#4cc9e0',C:'#2a86a0'};
  gbr(g,6,4,['.hsssS','SsssSS','..kK..','..kK..','..kK..','..kK..','..kK..','..kK..','..kK..'],AL);   // palu
  gbr(g,14,4,['h.S','hsS','.s.','.s.','.s.','.s.','.s.','hsS','h.S'],AL);         // kunci pas
  gbr(g,18,4,['rR','rR','rR','.s','.s','.s','.s','.S'],AL);gbr(g,21,4,['cC','cC','cC','.s','.s','.s','.S'],AL); // obeng
  P(g,'rgba(0,0,0,.35)',26,5,12,10);P(g,'#1f5a8a',25,4,12,10);P(g,'#4a90c4',25,4,12,1);                 // cetak biru
  gbr(g,27,6,['..ww....','.w..www.','.w..w.w.','..ww..w.','wwwwwwww'],{w:'#bfe4fa'});
  P(g,'#e8503c',30,3,2,2);
  gbr(g,38,5,['kkS..','k.Ss.','kkSss','..Sss','..Sss','...ss','...s.'],AL);     // gergaji
  /* meja kerja: papan kayu tebal, laci, rak bawah */
  const yb=meja(g,w,h,24,4);
  laci(g,5,yb+1,13,6);laci(g,19,yb+1,13,6);laci(g,33,yb+1,9,6);
  /* ragum merah menjepit benda kerja */
  gbr(g,3,18,['...ss....','rrrssrrr.','rRRssRRrh','rRRRRRRR.','..rRRr...','.rrRRRr..'],{...AL,s:'#d3dcec'});
  P(g,'#74829b',14,24,6,2);P(g,'#b4c0d4',14,24,6,1);                              // nampan baut
  P(g,'#f0c04e',15,24,1,1);P(g,'#f0c04e',17,24,1,1);P(g,'#eef3fb',18,25,1,1);
  gbr(g,22,21,['.sSs.','sS.Ss','S.k.S','sS.Ss','.sSs.'],AL);                      // roda gigi
  gbr(g,29,19,['..S.','.SS.','rrrR','rhrR','rrrR','rrRR'],AL);                    // kaleng oli
  spill(g,w-20,25,14,3,'255,214,140',.16);
}));

/* --- BAHASA BENTUK PERABOT PENGISI ----------------------------------------
   Sekeluarga dengan meja stasiun: baja biru-abu, kayu walnut, kuningan.
   Nada diurut [kilau, atas, sisi terang, badan, sisi gelap, celah]. */
const BAJA=['#8794ae','#5f6c86','#52607a','#39435a','#293142','#171c26'];
const PUTIH=['#ffffff','#e6ecf4','#dbe3ee','#c2ccdb','#93a0b5','#5b667a'];
function lemari(g,x,y,w,h,N=BAJA){
  P(g,N[3],x,y,w,h);
  P(g,N[1],x,y,w,3);P(g,N[0],x,y,w,1);                           // bidang atas
  P(g,N[5],x,y+3,w,1);                                           // bayang di bawah bibirnya
  P(g,N[2],x,y+4,1,h-5);
  P(g,N[4],x+w-2,y+4,2,h-4);P(g,N[4],x,y+h-1,w,1);
}
/* tabung tegak: terang-gelapnya melengkung mendatar, sudutnya tumpul */
function silinder(g,x,y,w,h,N){                                  // N = [paling terang .. paling gelap], 5 nada
  for(let i=0;i<w;i++){
    const u=(i+.5)/w, r=i===0||i===w-1?1:0;
    P(g,N[u<.14?2:u<.26?1:u<.40?0:u<.56?1:u<.74?2:u<.89?3:4],x+i,y+r,1,h-2*r);
  }
}
/* peti kayu berpapan: tiga bilah mendatar dijepit dua tiang berpaku */
function petiKayu(g,x,y,w,h){
  P(g,KAYU[4],x,y,w,h);
  const n=Math.max(2,Math.round((h-1)/4)), t=(h-1)/n;
  for(let k=0;k<n;k++){const a=y+Math.round(k*t),b=y+Math.round((k+1)*t);
    P(g,KAYU[2],x,a,w,b-a-1);P(g,KAYU[1],x,a,w,1);
    P(g,KAYU[3],x+4+(k*5)%Math.max(1,w-9),a+1,3,1);}             // serat
  for(const q of [x+1,x+w-4]){P(g,KAYU[1],q,y,3,h-1);P(g,KAYU[0],q,y,1,h-1);P(g,KAYU[3],q+3,y,1,h-1);
    for(let k=0;k<n;k++)P(g,'#e6c58e',q+1,y+Math.round(k*t)+1,1,1);}
  P(g,'#d6a26c',x,y,w,1);P(g,KAYU[4],x,y+h-1,w,1);
}
/* --- dekor berdiri: rak server & peti logam --- */
const rackPaint=(g)=>{
  contact(g,1,17,14);
  lemari(g,2,0,12,20);
  P(g,'#0d1119',3,4,10,14);                                      // rongga di balik pintu kaca
  for(const y of [4,9,14]){                                      // tiga modul server
    P(g,'#2a3448',4,y,8,4);P(g,'#4a5872',4,y,8,1);P(g,'#1a2130',4,y+3,8,1);
    P(g,'#0b0f16',5,y+1,6,1);                                    // jalur LED (diisi anim)
    P(g,'#6f7f9c',5,y+2,2,1);P(g,'#6f7f9c',8,y+2,2,1);           // laci cakram
  }
  P(g,'#3f8fb0',12,5,1,12);                                      // pita cahaya sisi
  P(g,'#8fd45e',10,5,1,1);P(g,'#4cc9e0',10,10,1,1);P(g,'#e8c05a',10,15,1,1);};
const rackA=furn({x:1,y:2,w:1,h:1},4,g=>{rackPaint(g);});
const rackB=furn({x:23,y:2,w:1,h:1},4,g=>{rackPaint(g);});
const crates=furn({x:19,y:15,w:2,h:1},8,(g,w,h)=>{
  contact(g,1,h-3,30);
  const kotak=(x,y,w2,h2,N)=>{
    lemari(g,x,y,w2,h2,N);
    for(let i=x+3;i<x+w2-3;i+=3)P(g,N[4],i,y+h2-4,1,2);          // rusuk penguat
    P(g,N[1],x+1,y+4,2,2);P(g,N[1],x+w2-4,y+4,2,2);              // siku sudut
    P(g,'#d9ac5c',x+(w2>>1)-2,y+4,4,2);P(g,'#f4d592',x+(w2>>1)-2,y+4,4,1);  // kunci kuningan
    P(g,'#7a5526',x+(w2>>1)-2,y+6,4,1);
  };
  kotak(16,12,14,11,['#a9bd86','#7a9160','#6a8052','#506442','#364730','#1c2719']);
  kotak(1,7,15,16,BAJA);
  P(g,'#1a202b',5,16,7,4);P(g,'#5f6c86',5,16,7,1);P(g,'#c9d3e2',6,18,5,1);  // pegangan
});
FURN.push(rackA,rackB,crates);

/* --- dekor pengisi ruangan: pot, bangku, drum, kabinet, rak alat, tong --- */
/* daun pot ikut palet musim yang sedang berjalan di luar — di dalam gedung pun
   terasa musimnya bergeser (dicat ulang lewat SEASONAL saat harinya berganti) */
const nadaPot=S=>[S.mass,campur(S.mass,'#0a1420',0.38),S.mass,S.mid,S.hi,S.hi2];
const potPaint=g=>{
  const S=SN();
  const R=ramp('#9a4a34');
  contact(g,2,17,12,.8);
  P(g,R.base,4,14,8,5);P(g,R.lo,9,14,3,5);P(g,R.hi,4,14,1,5);                // badan pot
  P(g,R.base,3,12,10,2);P(g,R.hi,3,12,8,1);P(g,R.lo,11,13,2,1);              // bibir
  P(g,R.lo,4,14,8,1);P(g,R.lo,5,19,6,1);                                     // bayang di bawah bibir
  /* daun lebar melengkung keluar, bukan dua kotak di atas tangkai */
  const N=nadaPot(S);
  ['..45....4.....','.4455..455.44.','453.45455.4553','3...2454.4532.','..444243453...','.45532433.443.','4532.23332.453','3...12332...32','.....1231.....','......12......']
    .forEach((b,y)=>{for(let x=0;x<b.length;x++)if(b[x]!=='.')P(g,N[+b[x]],x+1,y+2);});
  if(season===2){P(g,S.hi2,2,10,1,1);P(g,S.hi,12,11,1,1);}                   // gugur: sehelai daun luruh
  if(season===3){P(g,S.hi2,5,2,1,1);P(g,S.hi2,11,5,1,1);}                    // peralihan: pucuk basah baru
};
const potA=seasonal(furn({x:7, y:2, w:1,h:1},4,potPaint,tepiPot));
const potB=seasonal(furn({x:1, y:7, w:1,h:1},4,potPaint,tepiPot));
const potC=seasonal(furn({x:17,y:2, w:1,h:1},4,potPaint,tepiPot));
const bench=furn({x:8,y:16,w:2,h:1},6,(g,w,h)=>{
  contact(g,1,h-3,w-2);
  for(const x of [4,w-7]){                                       // kaki besi tempa
    P(g,BAJA[3],x,13,3,h-15);P(g,BAJA[1],x,13,1,h-15);P(g,BAJA[4],x-1,h-3,5,1);}
  P(g,BAJA[4],7,h-6,w-14,1);                                     // palang pengaku
  for(const [y,t] of [[6,2],[9,2],[12,2]]){                      // tiga bilah kayu
    P(g,KAYU[1],1,y,w-2,t);P(g,KAYU[0],1,y,w-2,1);P(g,KAYU[4],1,y+t,w-2,1);
    P(g,'#dba873',3,y,9,1);P(g,KAYU[2],14+(y%5),y+1,8,1);
    P(g,'#4a566c',5,y,1,1);P(g,'#4a566c',w-6,y,1,1);             // baut
  }
});
const drum=furn({x:9,y:11,w:1,h:1},6,(g,w,h)=>{
  contact(g,1,h-3,14);
  silinder(g,2,3,12,18,['#a8cdf0','#6c9ccf','#4676ac','#305485','#213c62']);
  P(g,'#7fb0de',4,2,8,1);P(g,'#5a8cc0',3,3,10,2);P(g,'#a8cdf0',4,3,5,1);   // tutup
  P(g,'#2a4a76',3,5,10,1);P(g,'#213c62',9,3,2,1);                // bibir + lubang tuang
  for(const y of [9,15]){P(g,'#8dbbe6',3,y,9,1);P(g,'#22406a',2,y+1,12,1);}  // gelang
  P(g,'#f4d592',6,11,4,3);P(g,'#c8953f',6,13,4,1);P(g,'#5a3d14',7,11,1,2); // label
});
const kabinet=furn({x:15,y:2,w:1,h:1},10,(g,w,h)=>{
  contact(g,1,h-3,14);
  lemari(g,2,1,12,24);
  for(const y of [5,11,17]){laci(g,3,y,10,6);P(g,'#eef2f8',4,y+1,3,1);}   // tiga laci berlabel
});
const toolRack=furn({x:20,y:9,w:1,h:1},12,(g,w,h)=>{
  contact(g,1,h-3,14);
  P(g,KAYU[2],1,1,14,16);P(g,KAYU[0],1,1,14,1);P(g,KAYU[3],1,16,14,1);
  P(g,'#465069',2,2,12,14);P(g,'#363f55',2,2,12,1);              // papan gantung berbingkai kayu
  gbr(g,3,3,['.hHHh.....','.hHHd..s.s','...w...sSs','...w....S.','...w....S.','...w....S.','...w....S.','...W...sSs','.......s.s'],
    {h:'#8f9bb0',H:'#c9d3e2',d:'#6b778d',w:'#c08a58',W:'#875a36',s:'#c9d3e2',S:'#9aa7bc'});
  P(g,'#c9d3e2',4,13,8,1);for(let x=4;x<12;x+=2)P(g,'#7b879c',x,14,1,1);P(g,'#c0503a',11,12,2,2); // gergaji
  P(g,KAYU[1],1,17,14,2);P(g,KAYU[0],1,17,14,1);P(g,KAYU[4],1,19,14,1);   // daun meja kecil
  P(g,BAJA[3],2,20,12,6);P(g,BAJA[4],12,20,2,6);laci(g,3,20,10,5);
});
/* lampu lantai — penyatu pojok santai + aksen hangat di kamar kanan */
const lampPaint=(g,w,h)=>{
  contact(g,3,h-3,10,.7);
  P(g,'#8a6432',7,11,2,h-14);P(g,'#d9ac5c',7,11,1,h-14);         // tiang kuningan
  P(g,'#f4d592',6,19,4,1);P(g,'#8a6432',6,20,4,1);               // cincin
  P(g,'#d9ac5c',5,h-4,6,1);P(g,'#a87c3a',4,h-3,8,1);P(g,'#5d4020',4,h-2,8,1);  // alas
  for(let j=0;j<9;j++){                                          // kap kain, melebar ke bawah
    const r=3+(j>>1), x=8-r;
    P(g,'#f2c878',x,2+j,r*2,1);P(g,'#ffe6a8',x+1,2+j,r+1,1);P(g,'#fff6d6',x+2,2+j,Math.max(1,r-2),1);
    P(g,'#d99e4a',x+r*2-1,2+j,1,1);
  }
  P(g,'#c98a3a',5,2,6,1);P(g,'#c98a3a',1,10,14,1);P(g,'#8f5c22',2,11,12,1);  // pelipit atas & bawah
  spill(g,3,12,10,3,'255,214,140',.20);
};
const lamp=furn({x:7,y:16,w:1,h:1},20,lampPaint);
/* dispenser air (pengisi dinding kiri, bawah rak server) */
const coolerPaint=(g,w,h)=>{
  contact(g,2,h-3,12,.8);
  silinder(g,4,0,8,8,['#e8fbff','#b5e6f7','#7fc4e4','#569cc6','#3f7ba6']);
  P(g,'#d8f4fd',5,1,6,1);P(g,'#4a88b4',5,3,6,1);P(g,'#ffffff',6,4,1,2);    // galon + garis air
  P(g,'#8fa0b8',5,7,6,1);
  lemari(g,3,8,10,h-10,PUTIH);
  P(g,'#2a3344',5,13,6,4);P(g,'#161c28',5,13,6,1);               // ceruk
  P(g,'#3aa8e0',6,13,1,2);P(g,'#e0604a',9,13,1,2);               // keran dingin & panas
  P(g,'#7f8ca2',5,16,6,1);P(g,'#6b778d',3,h-3,10,1);
};
const cooler=furn({x:1,y:4,w:1,h:1},6,coolerPaint);
/* tumpukan peti kayu (pengisi dinding kiri bawah) */
const boxes=furn({x:1,y:12,w:1,h:1},7,(g,w,h)=>{
  contact(g,1,h-3,14,.9);
  petiKayu(g,1,10,14,11);
  petiKayu(g,2,3,12,8);
  gbr(g,3,0,['.gog..gg..','gOooORroG.','oOooRRroOo'],                // isi peti atas: panen
    {g:'#4f9a3c',G:'#3a7a30',o:'#e8902e',O:'#ffbe5c',r:'#b8352a',R:'#ee6a52'});
});
/* loker dua pintu (pengisi dinding pembatas, dekat AREA SAMPLING) */
const locker=furn({x:9,y:6,w:1,h:1},8,(g,w,h)=>{
  contact(g,1,h-3,14);
  lemari(g,2,1,12,h-3);
  for(const x of [3,8]){                                         // dua pintu
    P(g,'#1a202b',x,5,5,h-8);P(g,'#46536b',x,5,4,h-9);P(g,'#60708c',x,5,4,1);P(g,'#5a6985',x,5,1,h-9);
    for(const y of [7,9])P(g,'#222a38',x+1,y,2,1);               // kisi angin
    P(g,'#f4d592',x+3,12,1,2);P(g,'#a87c3a',x+3,14,1,1);         // gagang
  }
  P(g,'#8fd45e',4,16,2,2);P(g,'#e07ad0',9,15,2,2);P(g,'#f2ecdc',9,18,2,1); // stiker
});
/* LIFT — elevator menempel dinding di samping EVIDENCE; kabinnya menghubungkan
   lantai 1 (ruang kerja) dengan lantai 2 (ruang arsip). Posisi sama di kedua denah.
   Pintu KACA semi-transparan yang menggeser buka-tutup; interior kabin terlihat. */
const liftPaint=(g,w,h)=>{
  P(g,'#141a23',5,6,w-10,h-6);
  for(let i=0;i<3;i++){const x=6+i*7,lw=i===2?6:7;               // tiga panel dinding kabin
    P(g,'#3b4a5e',x,8,lw,h-13);P(g,'#52657e',x,8,1,h-13);P(g,'#2a3646',x+lw-1,8,1,h-13);
    P(g,'#4a5c74',x+1,8,lw-2,4);P(g,'#2f3c4e',x+1,h-9,lw-2,4);}
  P(g,'#e8f7ff',9,7,w-18,1);P(g,'rgba(214,240,255,.30)',7,8,w-14,2);P(g,'rgba(214,240,255,.13)',7,10,w-14,3); // lampu plafon
  P(g,'#c9ac74',6,18,w-12,1);P(g,'#5f4a2a',6,19,w-12,1);         // pegangan kuningan
  P(g,'#1d2531',6,h-6,w-12,1);                                   // lantai kabin
  P(g,'#56657c',6,h-5,w-12,5);P(g,'#7485a0',6,h-5,w-12,1);
  for(let x=9;x<w-8;x+=5)P(g,'#465369',x,h-4,1,4);
  P(g,'#c2ccdb',w-10,11,3,7);P(g,'#eef2f8',w-10,11,3,1);         // panel kendali
  P(g,'#3fae8a',w-9,13,1,1);P(g,'#e0a53a',w-9,15,1,1);
  const J=(x,hx)=>{P(g,BAJA[3],x,0,5,h);P(g,BAJA[0],hx,0,1,h);P(g,BAJA[1],hx+1,0,1,h);P(g,BAJA[4],x+4,0,1,h);};
  J(0,0);J(w-5,w-5);                                             // kusen baja
  P(g,BAJA[3],0,0,w,6);P(g,BAJA[0],0,0,w,1);P(g,BAJA[1],0,1,w,1);P(g,BAJA[5],5,5,w-10,1);
  P(g,'#0d1117',5,6,1,h-6);P(g,'#0d1117',w-6,6,1,h-6);
  P(g,'#d9ac5c',w-4,15,2,4);P(g,'#f4d592',w-4,15,2,1);P(g,'#4cc9e0',w-4,17,1,1);  // tombol panggil
  P(g,'#0a0e13',8,1,16,4);                                       // rumah indikator (anim)
};
/* pasang lift di daftar furnitur lantai yang sedang dibangun.
   `up` = arah tujuan kabin (true di lt.1 → naik, false di lt.2 → turun). */
function mkLift(up){
  const f=furn(LIFT_RECT,16,liftPaint);
  FURN.push(f);
  anims.push({f,fn:(g,t)=>{                                    // pintu kaca geser + indikator
    const px=f.px, py=f.py, Wc=f.canvas.width, Hc=f.canvas.height;
    const ox=px+5, oyd=py+6, ow=Wc-10, oh=Hc-6, half=ow>>1;
    const p=(t%6000)/6000;                                     // siklus buka-tutup
    let op; if(p<0.15)op=p/0.15; else if(p<0.55)op=1; else if(p<0.70)op=1-(p-0.55)/0.15; else op=0;
    const cover=Math.round(half*(1-op));
    const leaf=(lx,lw)=>{ if(lw<=0)return;
      g.fillStyle='rgba(150,182,208,0.32)';g.fillRect(lx,oyd,lw,oh);       // kaca semi-transparan
      g.fillStyle='rgba(205,228,245,0.20)';g.fillRect(lx,oyd,lw,1);        // kilau atas
      g.fillStyle='rgba(96,126,156,0.55)';g.fillRect(lx,oyd,1,oh); };      // rangka tepi daun
    leaf(ox, cover);                                           // daun kiri (menempel jamb)
    leaf(ox+ow-cover, cover);                                  // daun kanan
    if(op<0.12)P(g,'rgba(40,50,62,.85)',ox+half-1,oyd,2,oh);   // celah tengah saat tertutup
    if(op>0.6)P(g,`rgba(150,200,230,${(0.12*op).toFixed(3)})`,px+6,py+Hc,Wc-12,6); // cahaya tumpah ke lantai
    /* indikator lantai */
    const ix=px+8, iy=py+1, open=op>0.5, col=open?'#7ee06a':(up?'#e8c05a':'#a78bfa');
    P(g,'#0a0e13',ix,iy,16,4);
    if(open)P(g,col,ix+7,iy+1,2,2);                            // dot menyala (kabin tiba)
    else if(up){P(g,col,ix+7,iy,1,1);P(g,col,ix+6,iy+1,3,1);P(g,col,ix+6,iy+2,3,1);}   // panah naik
    else{P(g,col,ix+6,iy,3,1);P(g,col,ix+6,iy+1,3,1);P(g,col,ix+7,iy+2,1,1);}          // panah turun
    if(p>0.13&&p<0.22)P(g,'rgba(255,220,120,.5)',ix,iy,16,4); // "ding" saat tiba
  }});
  return f;
}
const lift=mkLift(true);
/* partisi separator — batas kaca-logam antara ruang kerja & lounge (celah masuk di kanan, kolom 8-9) */
const partPaint=(g,w,h)=>{
  const yt=4, yb=h-3, hk=yb-yt-5;
  P(g,'rgba(0,0,0,.22)',1,yb+2,w-2,3);
  P(g,'rgba(120,170,205,.17)',1,yt+3,w-2,hk);                    // kaca
  P(g,'rgba(150,195,225,.16)',1,yb-8,w-2,6);                     // separuh bawah diburamkan
  P(g,'rgba(210,235,250,.20)',1,yb-8,w-2,1);
  for(let x=0;x<w;x+=15)for(let j=0;j<hk;j++){                   // pantulan miring tiap bidang
    const a=x+11-Math.round(j*.55);
    P(g,'rgba(225,243,255,.20)',a,yt+3+j,2,1);if(a-3>x+2)P(g,'rgba(225,243,255,.10)',a-3,yt+3+j,1,1);}
  P(g,BAJA[1],0,yt,w,1);P(g,'#4cc9e0',0,yt+1,w,1);P(g,BAJA[4],0,yt+2,w,1);  // rel atas + garis neon
  P(g,'rgba(76,201,224,.12)',0,yt+3,w,3);
  P(g,BAJA[1],0,yb,w,1);P(g,BAJA[3],0,yb+1,w,1);P(g,BAJA[5],0,yb+2,w,1);
  for(let x=0;x<w;x+=15){                                        // tiang
    P(g,BAJA[3],x,yt-1,3,yb-yt+4);P(g,BAJA[0],x,yt-1,1,yb-yt+4);P(g,BAJA[4],x+2,yt-1,1,yb-yt+4);
    P(g,'#d9ac5c',x,yt-1,3,1);
  }
};
const divider=furn({x:4,y:13,w:4,h:1},10,partPaint);
FURN.push(divider);
/* --- RAK PEMBIBITAN (baris 9) --------------------------------------------
   Dulu di sini berdiri partisi kaca kedua. Masalahnya bukan bentuknya: ia
   memisahkan dua ruang yang SAMA-SAMA KOSONG, jadi terbaca sebagai bidang
   menggantung tanpa pekerjaan. Bangku semai memikul tugas yang persis sama —
   jejak padatnya tidak berubah sedikit pun, celah lewat tetap di kolom 8-9 —
   tapi ia perabot yang punya alasan berdiri, dan tepat untuk kantor penyuluh.

   Dibuat berbeda dari rak hidroponik di lorong dengan sengaja: hidroponik itu
   rak TEGAK, empat tanaman berbeda yang tumbuh sendiri-sendiri dan dianimasi.
   Ini bangku MENDATAR, puluhan semai seragam dalam tray sel. Dua benda yang
   tak akan tertukar walau sekilas.

   Tiga tray lalu satu karung media: pengulangan membangun polanya, satu
   patahan di ujung menghidupkannya. Didaftarkan lewat seasonal(), jadi isinya
   bercerita sepanjang tahun. */
const TRAYX=[8,30,52];                                        // tiga tray, lebar 20
/* tinggi semai & kerapatannya per musim — urut SEASONS */
const SEMAI=[{t:3,penuh:1},   // SEMI      : tunas muda sudah serempak
             {t:5,penuh:1},   // KEMARAU   : siap tanam, paling rimbun
             {t:4,penuh:0},   // GUGUR     : sebagian sudah diangkat ke lapangan
             {t:1,penuh:1}];  // PERALIHAN : baru disemai, hampir semua masih tanah
const semaiPaint=(g,w,h)=>{
  const S=SN(), M=SEMAI[season], Rk=ramp('#3d4657'), Tr=ramp('#262a33');
  contact(g,2,h-3,w-4);

  /* --- batang lampu tumbuh, digantung pada dua tiang --- */
  P(g,Rk.out,2,0,w-4,4);
  P(g,Rk.base,3,1,w-6,2);P(g,Rk.hi,3,1,w-6,1);                // rangka + tepi atas kena cahaya
  P(g,'#c9a0f0',4,3,w-8,1);                                   // muka lampu menyala
  for(const px of [4,w-6]){
    P(g,Rk.base,px,4,2,12);P(g,Rk.hi,px,4,1,12);              // tiang turun ke papan
  }

  /* --- kolong: kaki, pot tanah liat bertumpuk, gembor --- */
  for(const lx of [4,46,w-7]){P(g,BAJA[3],lx,19,3,8);P(g,BAJA[1],lx,19,1,8);}
  P(g,BAJA[4],7,24,w-14,1);
  for(const [px,n] of [[14,3],[23,2],[58,3]])for(let k=0;k<n;k++){
    const yy=24-k*2;P(g,'#a04f36',px,yy,7,3);P(g,'#d07a56',px-1,yy,9,1);P(g,'#6a2f22',px+5,yy+1,2,2);}
  gbr(g,70,19,['..aaaa....','.a....a..b','.abbbba.bb','..bBBbbbb.','..bBBbb...','..bBBbb...','..dddd....'],
    {a:'#8fa0b8',b:'#4a8a9c',B:'#7cc0cc',d:'#2c5a68'});           // gembor

  /* --- papan bangku, kayu yang sama dengan meja stasiun --- */
  P(g,KAYU[1],1,15,w-2,2);P(g,KAYU[0],1,15,w-2,1);
  for(let x=5;x<w-12;x+=17)P(g,'#dba873',x,15,9,1);
  P(g,KAYU[3],1,17,w-2,1);P(g,KAYU[4],1,18,w-2,1);

  /* --- tray sel + semainya: tiap semai batang + sepasang daun membuka --- */
  for(const tx of TRAYX){
    P(g,'#1a202b',tx,11,20,5);
    P(g,'#4d5970',tx,12,20,3);P(g,'#66748e',tx,12,20,1);P(g,'#2e3749',tx,14,20,1);
    P(g,'#33201a',tx+1,11,18,2);P(g,'#54382a',tx+1,11,18,1);     // media semai
    for(let c=0;c<4;c++){
      const cx=tx+3+c*5;
      P(g,'#4d5970',cx+2,11,1,2);                                // sekat sel
      if(!M.penuh&&(rnd(tx+c*13,season*7+3)>>>2)%3===0)continue;  // gugur: sel yang sudah diangkat
      const th=M.t+((rnd(tx+c*7,season*11)>>>3)%2), yy=11-th;
      P(g,S.mass,cx,yy,1,th);                                    // batang
      const D1=campur(S.hi2,'#f0ffb8',.42), D2=campur(S.hi2,'#c8f090',.12);   // daun muda di bawah lampu
      if(th<3){P(g,D1,cx-1,yy,1,1);P(g,D2,cx+1,yy,1,1);continue;}
      P(g,D1,cx-2,yy-1,2,1);P(g,D2,cx+1,yy-1,2,1);               // pucuk terbuka
      P(g,D2,cx-1,yy,1,1);P(g,S.hi,cx+1,yy,1,1);
      if(th>=5){P(g,D2,cx-2,yy+2,2,1);P(g,S.hi,cx+1,yy+2,2,1);}
    }
  }

  /* --- karung media tanam: satu patahan dari pola tray --- */
  gbr(g,75,4,['...rr.rr...','..krrrrrd..','...abbbd...','..abbbbcd..','.aabbbbbcd.','.abgggbbcd.','.abgGgbbcd.','.abgggbbcd.','.abbbbbbcd.','.abbbbbccd.','..bccccdd..'],
    {r:'#b8543a',k:'#e0855e',a:'#ecd6a0',b:'#cdb078',c:'#a98a56',d:'#7a6039',g:'#4f8a4a',G:'#9ad47a'});

  /* Pendar lampu: dua pita yang melebar sambil memudar, bukan satu hamparan
     rata — hamparan beralfa tunggal punya tepi bawah lurus selebar benda, dan
     itu terbaca sebagai PANEL ungu, bukan cahaya yang jatuh.
     Pitanya BERHENTI di udara kosong dan tidak menyelimuti semai, tray, atau
     karungnya. Alasannya terukur: tiap pita tembus pandang melahirkan satu
     warna campuran BARU untuk setiap warna yang dilewatinya, dan versi
     bertiga-pita-selebar-benda membengkak jadi 55 warna — padahal partisi kaca
     di sebelahnya 17 dan rak hidroponik 21. Cahaya yang jatuh ke tanaman
     DICAT (pucuk S.hi / S.hi2 di atas), tidak ditimpakan. */
  P(g,'rgba(160,90,224,.17)',5,4,w-10,2);
  P(g,'rgba(160,90,224,.10)',4,6,w-8,2);
};
const semaiRak=seasonal(furn({x:2,y:9,w:6,h:1},14,semaiPaint,tepiPot));   // garis penuh menelan daun 1-2 px
FURN.push(semaiRak);
/* Raknya memisahkan dua ruang, jadi zonanya dipasang di KEDUA sisi: dari
   lorong EVIDENCE di atas dan dari lounge di bawah. Petak yang sudah punya
   zona lain tidak ditimpa — aturan yang sama dipakai zona kolam. */
const semaiTool={id:'semai',name:'PEMBIBITAN',short:'SEMAI',color:'#7fd46a',
                 btn:'LIHAT &#9656;',isSemai:true,desc:''};
for(const zy of [8,10])for(let zx=2;zx<=7;zx++){
  const k=zx+','+zy;
  if(SOLIDS[0][zy*COLS+zx]||ZONES[0][k])continue;
  ZONES[0][k]=semaiTool;
}
/* --- pengisi kamar kanan-atas (pelaporan) --- */
const rackC=furn({x:23,y:4,w:1,h:1},4,g=>{rackPaint(g);});   // rak data (dinding kanan)
const potRA=seasonal(furn({x:21,y:2,w:1,h:1},4,potPaint,tepiPot));             // pasangan potC, mengapit TV
/* --- pengisi kamar kanan-bawah (bengkel) --- */
const shelfR=furn({x:23,y:10,w:1,h:1},8,(g,w,h)=>{           // rak besi suku cadang
  contact(g,1,h-3,14);
  P(g,'#10141c',2,2,12,h-5);
  const bak=(x,y,w2,a,b,c)=>{P(g,b,x,y,w2,4);P(g,a,x,y,w2,1);P(g,c,x,y+3,w2,1);P(g,'#eef2f8',x+1,y+1,2,1);};
  bak(3,3,5,'#f08a6a','#cc4f38','#7c2a22');bak(8,3,5,'#8dbbe6','#4676ac','#284a76');
  bak(3,9,5,'#f8dc8a','#dba53a','#8a6220');
  gbr(g,9,9,['.hHh','hH.H','H..s','.Hs.'],{h:'#eef2f8',H:'#a9b5c8',s:'#6b778d'});   // roda gigi
  silinder(g,3,15,3,4,['#e8fbff','#b8c4d6','#8f9bb0','#667288','#4a5468']);           // kaleng
  silinder(g,7,15,3,4,['#c9f0a8','#8fd45e','#5fa83c','#427c2c','#2f5a20']);
  P(g,'#c08a58',10,17,4,2);P(g,'#875a36',10,18,4,1);
  for(const y of [1,7,13,19]){P(g,BAJA[1],2,y,12,1);P(g,BAJA[0],2,y,5,1);P(g,BAJA[4],2,y+1,12,1);}  // ambalan
  for(const x of [1,13]){P(g,BAJA[3],x,1,2,h-3);P(g,BAJA[0],x,1,1,h-3);}
});
const gasCyl=furn({x:15,y:10,w:1,h:1},8,(g,w,h)=>{           // tabung gas
  contact(g,2,h-3,12,.9);
  P(g,'#d9ac5c',7,0,2,3);P(g,'#f4d592',7,0,1,3);P(g,'#c9d3e2',5,1,2,1);P(g,'#8f9bb0',9,1,2,1); // katup
  P(g,'#ee8a6a',6,3,4,1);P(g,'#d9603f',5,4,6,1);                 // bahu membulat
  silinder(g,3,4,10,h-6,['#ffab8a','#ee7a58','#cc4f38','#963628','#66241f']);
  P(g,'#66241f',5,4,1,1);P(g,'#ee8a6a',5,4,6,1);
  P(g,'#f2ecdc',4,11,7,4);P(g,'#c2bca8',9,11,2,4);P(g,'#e0803a',6,12,2,2);P(g,'#ffd166',6,13,1,1); // label api
  P(g,'#4a1a18',3,h-4,10,1);
});
const BAN=['...aaaaaa...','.aabbbbbbcc.','abbdeeeedbbc','abdeeeeeedbc','abbdddddddbc','bbbbbbbbbbcc','ddbddbddbddc','.dddddddddd.'];
const tires=furn({x:15,y:16,w:1,h:1},6,(g,w,h)=>{           // tumpukan ban
  contact(g,1,h-3,14,.9);
  const N={a:'#747d90',b:'#4a5160',c:'#333945',d:'#1f242d',e:'#0c0f14'};
  gbr(g,2,11,BAN,N);gbr(g,1,6,BAN,N);gbr(g,2,1,BAN,N);
});
/* --- jukebox (lounge, samping sofa) --- */
const jukebox=furn({x:4,y:16,w:1,h:1},14,(g,w,h)=>{          // h=30
  contact(g,1,h-3,14);
  P(g,KAYU[2],4,0,8,1);P(g,KAYU[2],3,1,10,1);P(g,KAYU[2],2,2,12,1);
  P(g,KAYU[2],1,3,14,h-6);P(g,KAYU[1],1,4,1,h-8);P(g,KAYU[4],13,4,2,h-7);   // badan melengkung
  P(g,'#ffc2ee',4,0,8,1);P(g,'#e07ad0',3,1,10,2);                // busur neon (berdenyut di anim)
  const NE=['#ffa0dc','#f58ab0','#f8a878','#f8d070','#c8e070','#7ee09a','#5ad0e0'];
  for(let j=0;j<21;j++){const c=NE[Math.min(6,j/3|0)];P(g,c,2,3+j,1,1);P(g,campur(c,'#3a1830',.35),13,3+j,1,1);}
  P(g,'#1a2030',3,5,10,6);P(g,'#c9d3e2',3,4,10,1);P(g,'#08131c',4,6,8,4);    // layar berbingkai krom
  P(g,'#241610',4,12,8,8);                                       // kisi pengeras suara
  for(let i=0;i<4;i++){const q=5+i*2;P(g,'#d9ac5c',q,12+(i===0||i===3?1:0),1,8-(i===0||i===3?1:0));P(g,'#8a6432',q+1,13,1,7);}
  P(g,'#f4d592',4,12,8,1);
  for(const [x,a,b] of [[4,'#ffd98a','#c8953f'],[7,'#a8f090','#4a9a3f'],[10,'#8fe4f4','#2f8fa5']]){P(g,a,x,21,2,1);P(g,b,x,22,2,2);}
  P(g,KAYU[1],1,h-5,14,1);P(g,KAYU[3],1,h-4,14,2);P(g,KAYU[4],1,h-2,14,1);
});
FURN.push(potA,potB,potC,bench,drum,kabinet,toolRack,lamp,cooler,boxes,locker,
          rackC,potRA,shelfR,gasCyl,tires,jukebox);
anims.push({fn:(g,t)=>{                                       // layar & equalizer jukebox
  const jx=jukebox.px,jy=jukebox.py,dx=jx+4,dy=jy+6;
  if(music.on){
    g.fillStyle='#04121a';g.fillRect(dx,dy,8,4);
    const cols=['#4cc9e0','#7ee06a','#e8c05a','#e07ad0','#7ec8ff','#ffa0d8'];
    for(let i=0;i<6;i++){let bh=1+Math.round((Math.sin(t/80+i*1.3)+Math.sin(t/47+i)+2)*.85);
      bh=Math.max(1,Math.min(4,bh));g.fillStyle=cols[i];g.fillRect(dx+1+i,dy+4-bh,1,bh);}
    const gl=(Math.sin(t/220)+1)/2;                            // busur neon berdenyut
    g.fillStyle='rgba(224,122,208,'+(0.25+gl*0.4).toFixed(2)+')';g.fillRect(jx+3,jy+1,10,2);
    for(let k=0;k<2;k++){const p=((t/750)+k*.5)%1,ny=jy-1-p*16,nx=jx+11+Math.round(Math.sin(t/140+k*3)*3);
      g.fillStyle='rgba(126,224,106,'+(1-p).toFixed(2)+')';g.fillRect(nx,ny,2,2);g.fillRect(nx+1,ny+2,1,2);}
  }else{g.fillStyle='#06171f';g.fillRect(dx,dy,8,4);
    if(Math.floor(t/700)%2){g.fillStyle='#0a3a2a';g.fillRect(dx+1,dy+3,2,1);}}
}});

/* --- kebun hidroponik: rak tanam 2 tingkat + lampu tumbuh + tandon air --- */
const hydro=furn({x:11,y:2,w:3,h:1},12,(g,w,h)=>{
  contact(g,2,h-3,w-4);
  P(g,'#3a4458',5,0,w-10,1);P(g,'#c9a0f0',5,1,w-10,1);           // lampu tumbuh
  for(const x of [2,w-5]){P(g,BAJA[3],x,0,3,h-3);P(g,BAJA[0],x,0,1,h-3);P(g,BAJA[4],x+2,0,1,h-3);}
  for(const y of [3,13]){                                        // talang pipa putih: permukaannya di y
    P(g,'#ffffff',3,y,w-6,1);P(g,'#dbe3ee',3,y+1,w-6,1);P(g,'#aab6c8',3,y+2,w-6,1);P(g,'#66738a',3,y+3,w-6,1);
    for(const x of [2,w-5]){P(g,'#c2ccdb',x,y-1,3,5);P(g,'#ffffff',x,y-1,1,5);P(g,'#7b879c',x+2,y-1,1,5);}   // sambungan
    for(const x of [9,18,27,36]){P(g,'#39435a',x-2,y,5,2);P(g,'#1f2531',x-1,y,3,1);}  // lubang netpot
  }
  P(g,'#aab6c8',w-4,17,1,5);P(g,'#aab6c8',4,7,1,6);              // pipa balik
  P(g,'#1a202b',2,h-8,w-4,6);
  P(g,'#3f74a8',3,h-7,w-6,4);P(g,'#8fd0ee',3,h-7,w-6,1);P(g,'#5a9acb',3,h-6,w-6,1);P(g,'#2a5480',3,h-4,w-6,1); // tandon
  for(let x=8;x<w-8;x+=11)P(g,'#d8f4fd',x,h-7,4,1);
});
/* kebun tumbuh: tiap slot melewati benih→tunas→muda→berbuah→panen,
   distaggered sehingga rak selalu menampilkan campuran tahap tumbuh. */
const windGust=t=>Math.max(0,Math.sin(t/5200));               // 0..1: angin berhembus lalu reda
const SLOTX=[9,18,27,36], GROW_DUR=36000, GROW=[];
const SPECIES=['selada','tomat','cabai','bayam'];             // ragam tanaman per slot
[{ly:4,maxH:4},{ly:14,maxH:8}].forEach((sh,s)=>SLOTX.forEach((lx,c)=>{
  const idx=s*SLOTX.length+c;
  GROW.push({wx:hydro.px+lx, wy:hydro.py+sh.ly, maxH:sh.maxH,
    off:idx/(SLOTX.length*2), sp:SPECIES[idx%4]});
}));
/* selada = roset, bayam = daun lebar bertingkat, tomat & cabai = batang +
   buah. Tiap daun dua nada: sisi kiri kena cahaya, sisi kanan membayang. */
function drawPlant(ctx,wx,wy,maxH,gp,sp,sway){
  P(ctx,'#54382a',wx-1,wy-1,3,1);                                 // media tanam
  if(gp<0.06||gp>=0.9)return;                                   // benih / sudah dipanen
  const gr=Math.min(1,(gp-0.06)/0.74), sw=gr>0.45?sway:0, y0=wy-1;
  if(sp==='selada'){
    if(gr<0.35){P(ctx,'#a8e078',wx-1,y0-1,1,1);P(ctx,'#5fa83c',wx+1,y0-1,1,1);P(ctx,'#3f7a3a',wx,y0-1,1,1);return;}
    const r=gr>0.7?3:2;
    P(ctx,'#3a7a34',wx-r+1,y0-1,r*2-1,1);
    P(ctx,'#8fd45e',wx-r+sw,y0-2,r,1);P(ctx,'#5fa83c',wx+1+sw,y0-2,r,1);P(ctx,'#3a7a34',wx+sw,y0-2,1,1);
    if(gr>0.6){P(ctx,'#c9f0a0',wx-1+sw,y0-3,2,1);P(ctx,'#8fd45e',wx+1+sw,y0-3,1,1);}
    return;
  }
  const hgt=Math.max(1,Math.round(maxH*(sp==='bayam'?0.85:1)*gr));
  P(ctx,'#3a7a34',wx+sw,y0-hgt+1,1,hgt);
  const lebar=sp==='bayam'?2:1;
  for(let l=0;l<hgt-1;l+=2){const ly=y0-hgt+2+l;
    P(ctx,'#8fd45e',wx-lebar+sw,ly,lebar,1);P(ctx,'#4f9a3c',wx+1+sw,ly+(sp==='bayam'?0:1),lebar,1);}
  P(ctx,'#c9f0a0',wx+sw,y0-hgt,1,1);
  if(gr>0.75){
    if(sp==='tomat'){P(ctx,'#c23a28',wx-2+sw,y0-hgt+3,2,2);P(ctx,'#ff9070',wx-2+sw,y0-hgt+3,1,1);
      if(maxH>5){P(ctx,'#e0503a',wx+1+sw,y0-1,2,2);P(ctx,'#ff9070',wx+1+sw,y0-1,1,1);}}
    else if(sp==='cabai'){P(ctx,'#e8402c',wx+2+sw,y0-hgt+2,1,2);if(maxH>5)P(ctx,'#ff7a5a',wx-1+sw,y0-hgt+5,1,3);}}
}
anims.push({fn:(g,t)=>{
  const gust=windGust(t);
  for(const p of GROW){const gp=((t/GROW_DUR)+p.off)%1;
    const sway=Math.round(Math.sin(t/1500+p.wx*0.25)*gust);    // goyang angin per tanaman
    drawPlant(g,p.wx,p.wy,p.maxH,gp,p.sp,sway);}
  const gl=Math.floor(t/700)%2;                                 // pendar lampu tumbuh (ungu)
  P(g,gl?'rgba(160,90,224,.20)':'rgba(160,90,224,.10)',hydro.px+3,hydro.py+4,hydro.canvas.width-6,11);
  P(g,'#4cc9e0',hydro.px+9,hydro.py+16+(Math.floor(t/300)%4)*2,1,2);   // tetes air
}});

/* --- pojok santai: TV menghadap sofa ungu --- */
const tvset=furn({x:5,y:14,w:2,h:1},8,(g,w,h)=>{
  contact(g,2,h-3,w-4);
  P(g,KAYU[1],1,16,w-2,2);P(g,KAYU[0],1,16,w-2,1);P(g,'#dba873',3,16,11,1);   // bufet rendah
  P(g,KAYU[4],1,18,w-2,1);
  P(g,KAYU[3],2,19,w-4,3);P(g,KAYU[2],3,19,8,3);P(g,KAYU[2],w-11,19,8,3);
  P(g,'#d9ac5c',6,20,2,1);P(g,'#d9ac5c',w-8,20,2,1);
  P(g,'#141922',12,19,8,3);P(g,'#8fd45e',18,20,1,1);             // pemutar di tengah
  P(g,KAYU[4],4,22,2,1);P(g,KAYU[4],w-6,22,2,1);
  P(g,'#2a3140',12,15,8,1);P(g,'#4b566b',12,15,5,1);             // kaki TV
  P(g,'#232a37',4,2,w-8,13);P(g,'#5f6c84',5,2,w-10,1);P(g,'#46526a',4,3,1,11);P(g,'#12161e',w-5,3,1,11);
  P(g,'#0b0d12',6,4,w-12,9);                                     // layar (diisi anim)
  P(g,'#4cc9e0',w-8,13,1,1);
  spill(g,5,16,w-10,2,'150,200,240',.16);
});
anims.push({fn:(g,t)=>{                                          // TV: tiga saluran bergantian
  const x=tvset.px+6,y=tvset.py+4,ch=Math.floor(t/5200)%3,k=t%5200;
  if(k<180){for(let j=0;j<9;j+=2){P(g,'#c9d3e2',x,y+j,20,1);P(g,'#4b566b',x,y+j+1,20,j<8?1:0);}return;}  // ganti saluran
  if(ch===0){                                                    // alam: matahari di atas sawah
    P(g,'#7cc4ee',x,y,20,5);P(g,'#b8e4f8',x,y+3,20,2);P(g,'#ffe08a',x+13,y+1,3,3);
    P(g,'#5a8a6a',x+2,y+3,6,2);P(g,'#5a8a6a',x+3,y+2,3,1);
    P(g,'#5fa83c',x,y+5,20,4);P(g,'#8fd45e',x,y+5,20,1);P(g,'#3f7a30',x,y+7,20,1);
    P(g,'#ffffff',x+Math.floor(k/260)%20,y+1,2,1);
  }else if(ch===1){                                              // bola
    P(g,'#3f9a48',x,y,20,9);for(let i=0;i<20;i+=8)P(g,'#4fb058',x+i,y,4,9);
    P(g,'#dff4e0',x+10,y,1,9);P(g,'#dff4e0',x,y+3,2,3);P(g,'#dff4e0',x+18,y+3,2,3);
    P(g,'#e0503a',x+4+Math.round(2*Math.sin(t/500)),y+5,1,2);P(g,'#4676ac',x+14+Math.round(2*Math.sin(t/430)),y+2,1,2);
    P(g,'#ffffff',x+10+Math.round(7*Math.sin(t/620)),y+4+Math.round(2*Math.sin(t/310)),1,1);
  }else{                                                         // warta: penyiar + pita berita
    P(g,'#27406a',x,y,20,9);P(g,'#3a5f96',x+11,y+1,8,5);P(g,'#8fd45e',x+12,y+4,2,2);P(g,'#ffd166',x+14,y+3,2,3);P(g,'#e07ad0',x+16,y+2,2,4);
    P(g,'#3a2418',x+4,y+1,4,1);P(g,'#e8b48a',x+4,y+2,4,2);P(g,'#dfe6ee',x+3,y+4,6,3);P(g,'#c23a28',x+5,y+4,1,2);
    P(g,'#c23a28',x,y+7,20,2);for(let i=0;i<4;i++){const q=(i*6-Math.floor(k/140)%6+24)%24;if(q<17)P(g,'#fff6ea',x+q,y+8,3,1);}
  }
  P(g,'rgba(255,255,255,.10)',x+12,y,3,9);
}});
const sofa=furn({x:5,y:16,w:2,h:1},10,(g,w,h)=>{                 // sofa menghadap UTARA (ke TV), tampak dari belakang
  const N=['#c79af6','#a56ae6','#8a4fd0','#6c39ab','#4c2680','#2e1552'];
  P(g,'rgba(0,0,0,.30)',1,23,w-2,3);
  P(g,KAYU[3],3,23,2,2);P(g,KAYU[3],w-5,23,2,2);                 // kaki kayu
  const lengan=(x,kiri)=>{                                       // lengan bergulung
    P(g,N[3],x,9,6,14);P(g,N[1],x+1,8,4,1);P(g,N[1],x,9,6,2);P(g,N[0],x+1,8,3,1);
    P(g,N[2],x,11,kiri?2:1,11);P(g,N[4],x+(kiri?5:4),11,kiri?1:2,12);P(g,N[4],x,22,6,1);};
  P(g,N[2],5,6,w-10,17);P(g,N[1],6,5,w-12,1);                    // sandaran penuh, punggung membulat
  P(g,N[1],5,6,w-10,2);P(g,N[0],7,5,w-18,1);
  P(g,N[3],5,9,w-10,1);P(g,N[1],5,10,w-10,1);                    // pipa jahitan
  P(g,N[3],5,18,w-10,4);P(g,N[4],5,22,w-10,1);
  P(g,N[4],(w>>1)-1,10,1,12);P(g,N[1],w>>1,11,1,7);              // sambungan dua bantal
  for(const x of [10,21]){P(g,N[4],x,14,1,1);P(g,N[0],x-1,13,1,1);}   // kancing
  lengan(0,1);lengan(w-6,0);
  P(g,'#f0c25a',19,5,6,11);P(g,'#ffe09a',19,5,6,1);P(g,'#c8923a',24,6,1,10);   // selimut tersampir
  for(const y of [8,12]){P(g,'#d9603f',19,y,6,1);P(g,'#fff0cc',19,y+1,6,1);}
  for(let x=19;x<25;x+=2)P(g,'#f0c25a',x,16,1,1);
});
sofa.baseY=1e6;                                                  // selalu di DEPAN dino: dino menghadap TV, punggung ke kita
FURN.push(hydro,tvset,sofa);

/* --- kursi yang bisa diduduki: sofa & bangku di pojok santai ---
   sofa: dino menghadap UTARA (ke TV), punggung ke kita, badan bawah ketutup sofa.
   bangku: dino menghadap kita, kaki disembunyikan di balik dudukan. */
const SEATS=[{rect:{x:5,y:16,w:2,h:1},dir:'up'},{rect:{x:8,y:16,w:2,h:1},dir:'down'}];
const seatFront={};                       // tile berdiri di depan kursi → kursinya
SEATS.forEach(s=>{
  const r=s.rect;
  s.sx=(r.x+r.w/2)*T;
  s.sy = s.dir==='up' ? r.y*T+6 : (r.y+r.h)*T+1;   // hadap utara: duduk lebih tinggi, kepala nyembul
  const ty=r.y-1;
  for(let x=r.x;x<r.x+r.w;x++)
    if(ty>=0&&!S(x,ty))seatFront[x+','+ty]=s;
});

/* --- meja rapat + proyektor hologram (kamar kanan-atas) --- */
const meetTable=furn({x:18,y:5,w:3,h:1},4,(g,w,h)=>{
  contact(g,4,h-3,w-8);
  for(const x of [8,w-11]){P(g,BAJA[3],x,14,3,h-16);P(g,BAJA[1],x,14,1,h-16);P(g,BAJA[4],x-2,h-3,7,1);}
  P(g,KAYU[1],3,6,w-6,6);P(g,KAYU[1],2,7,w-4,4);                 // daun meja lonjong
  P(g,KAYU[0],4,6,w-8,1);P(g,'#dba873',5,11,15,1);P(g,KAYU[0],2,11,w-4,1);
  for(let x=5;x<w-10;x+=11)P(g,KAYU[2],x,8+(x%3),7,1);
  P(g,KAYU[3],2,12,w-4,1);P(g,KAYU[4],3,13,w-6,1);
  P(g,'#1c2331',14,7,20,4);P(g,'#31405a',14,7,20,1);             // alur kaca di tengah
  P(g,'#f2ecdc',5,8,6,3);P(g,'#4cc9e0',6,9,3,1);P(g,'#f2ecdc',w-11,8,6,3);P(g,'#e07ad0',w-10,9,3,1);  // berkas rapat
  P(g,'#232a37',(w>>1)-5,2,10,6);P(g,BAJA[1],(w>>1)-5,2,10,1);P(g,BAJA[0],(w>>1)-4,2,5,1);           // proyektor
  P(g,BAJA[4],(w>>1)+4,3,1,5);P(g,'#0b0d12',(w>>1)-3,3,6,2);
  P(g,'#2ee0ff',(w>>1)-2,3,4,1);P(g,'#c8f8ff',(w>>1)-1,3,2,1);
  spill(g,(w>>1)-8,8,16,3,'46,224,255',.18);
});
FURN.push(meetTable);
/* kursi rapat mengelilingi meja (sisi depan + dua ujung) */
const KURSI_B=['..hhhhhhhh..','.hbbbbbbbbl.','.hbbbbbbbbl.','.hbbccccbbl.','.hbbbbbbbbl.','.lbbbbbbbll.','..llllllll..','ahssssssssla','a.llllllll.a','.....pq.....','...pppqqq...','..w..ww..w..'];
const KURSI_P=['hhb.........','hbbl........','hbbl........','hbbl........','hbblaaaaa...','lbbl....a...','.bhssssssss.','..lssssssll.','...llllll...','.....pq.....','...pppqqq...','..w..ww..w..'];
const KURSI_W={h:'#86c8d2',b:'#4a94a4',c:'#5fabba',l:'#2c6272',s:'#6cb6c4',a:'#5f6c86',p:'#7e8ca6',q:'#39435a',w:'#171c26'};
const chairPaint=(g,w,h,dir)=>{                                  // S = tampak punggung, W/E = tampak samping
  contact(g,3,h-3,10,.7);
  gbr(g,2,h-14,dir==='S'?KURSI_B:dir==='W'?KURSI_P:KURSI_P.map(b=>[...b].reverse().join('')),KURSI_W);
};
FURN.push(
  furn({x:18,y:6,w:1,h:1},3,(g,w,h)=>chairPaint(g,w,h,'S')),
  furn({x:19,y:6,w:1,h:1},3,(g,w,h)=>chairPaint(g,w,h,'S')),
  furn({x:20,y:6,w:1,h:1},3,(g,w,h)=>chairPaint(g,w,h,'S')),
  furn({x:17,y:5,w:1,h:1},3,(g,w,h)=>chairPaint(g,w,h,'W')),
  furn({x:21,y:5,w:1,h:1},3,(g,w,h)=>chairPaint(g,w,h,'E')));
anims.push({fn:(g,t)=>{                                         // globe hologram berputar
  const cxp=meetTable.px+(meetTable.canvas.width>>1),cyp=meetTable.py-7;
  P(g,'rgba(46,224,255,.10)',cxp-3,cyp,7,9);                    // sinar proyektor
  P(g,Math.floor(t/450)%2?'rgba(46,224,255,.6)':'rgba(46,224,255,.4)',cxp-1,cyp-2,2,2);
  for(let i=0;i<10;i++){
    const a=t/600+i*0.6283;
    P(g,'rgba(46,224,255,.4)',cxp+Math.round(Math.cos(a)*7),cyp-2+Math.round(Math.sin(a)*3),1,1);
    P(g,'rgba(160,90,224,.38)',cxp+Math.round(Math.cos(a+1)*4),cyp-2+Math.round(Math.sin(a+1)*5),1,1);
  }
}});

/* --- animasi ambience HQ: LED panel, rak server, holo-pad --- */
anims.push({fn:(g,t)=>{
  const LC=['#46d160','#e8c05a','#ff5a5a','#2ee0ff'];
  for(let i=0;i<6;i++)
    P(g,LC[(Math.floor(t/350)+i)%4],T+4+(i%3)*3,8+((i/3)|0)*3,2,2);
  const bl=Math.floor(t/450)%2;
  [rackA,rackB].forEach((r,i)=>{
    P(g,(bl^(i&1))?'#46d160':'#0d3a1c',r.px+6,r.py+5,1,1);
    P(g,((bl+1+i)&1)?'#e8c05a':'#5a4a16',r.px+9,r.py+10,1,1);
    P(g,(bl^(i&1))?'#ff5a5a':'#4a1616',r.px+6,r.py+15,1,1);
  });
}});

/* --- jendela: pantulan cahaya luar bergerak turun di kaca --- */
function winShimmer(g,t,list){
  for(const wd of list){
    const rows=wd.ty1-wd.ty0+1;
    const wx=wd.side==='W'?2:W-14, gx=wx+2, gy=wd.ty0*T+4;
    const gwd=8, ght=rows*T-8;
    const ph=((t/2600)+(wd.side==='W'?0:.5))%1;      // kilau meluncur (miring ikut jeruji)
    const kSh=wd.side==='W'?.55:-.55, by=gy+Math.round(ph*(ght-2));
    g.fillStyle='rgba(255,255,255,.14)';
    for(let x=0;x<gwd;x++){let y=by+Math.round((x-gwd/2)*kSh);
      y=Math.max(gy,Math.min(gy+ght-2,y));g.fillRect(gx+x,y,1,2);}
    if(Math.floor(t/540+wd.ty0)%3===0){              // bintik berkedip
      g.fillStyle='rgba(255,255,255,.55)';
      g.fillRect(gx+(wd.side==='W'?2:5),gy+rows*3,1,1);
    }
    const pulse=(0.05+0.03*Math.sin(t/900+wd.ty0)).toFixed(3);  // berkas lantai bernapas
    g.fillStyle=`rgba(206,230,246,${pulse})`;
    if(wd.side==='W')g.fillRect(wx+12,wd.ty0*T+2,10,rows*T-4);
    else g.fillRect(wx-11,wd.ty0*T+2,10,rows*T-4);
  }
}
anims.push({fn:(g,t)=>winShimmer(g,t,WINDOWS)});

/* --- cuaca: sesekali hujan di kaca & kawanan burung lewat --- */
const weather={mode:'clear',next:9000,bird:null,flashT0:-1e9,flashNext:1e12,rainbowT0:-1e9,star:null};
const winGlass=wd=>{const rows=wd.ty1-wd.ty0+1,wx=wd.side==='W'?2:W-14;
  return {gx:wx+2,gy:wd.ty0*T+4,gw:8,gh:rows*T-8};};
/* dipakai kedua lantai — daftar jendela & ketinggian pita kabut yang berbeda */
function drawWeather(g,t,list,mistY){
  if(weather.bird&&list.indexOf(weather.bird.wd)<0)weather.bird=null;   // jendela milik lantai lain
  if(weather.star&&list.indexOf(weather.star.wd)<0)weather.star=null;
  if(t>weather.next){                                    // ganti cuaca tiap ~20–50 dtk
    const wasRain=weather.mode==='rain';
    weather.next=t+18000+Math.random()*30000;
    weather.mode=Math.random()<.30?'rain':'clear';
    weather.flashNext=weather.mode==='rain'?t+5000+Math.random()*10000:1e12; // jadwal petir
    if(wasRain&&weather.mode==='clear')weather.rainbowT0=t;   // pelangi sehabis hujan
  }
  if(weather.mode==='rain'){                             // tetes air mengalir turun di kaca
    for(const wd of list){const q=winGlass(wd);
      g.fillStyle='rgba(120,150,180,.10)';g.fillRect(q.gx,q.gy,q.gw,q.gh); // kaca basah
      g.fillStyle='rgba(206,228,246,.55)';
      for(let k=0;k<7;k++){
        const seed=k*97+wd.ty0*13, x=q.gx+((seed*7)%q.gw);
        const y=q.gy+((t*.12+seed*23)%(q.gh+6))-3;
        for(let s=0;s<3;s++){const yy=(y+s)|0;if(yy>=q.gy&&yy<q.gy+q.gh)g.fillRect(x,yy,1,1);}
      }
    }
  }
  if(!weather.bird&&daylight.star<.25&&Math.random()<.0009){ // kawanan burung (siang, sesekali)
    const wd=list[(Math.random()*list.length)|0];
    weather.bird={wd,t0:t,dur:4200,dir:Math.random()<.5?1:-1};
  }
  if(weather.bird){
    const b=weather.bird,p=(t-b.t0)/b.dur;
    if(p>=1){weather.bird=null;}
    else{const q=winGlass(b.wd);
      g.fillStyle='rgba(18,24,32,.85)';
      for(let n=0;n<3;n++){                               // tiga burung beriringan
        const pn=p-n*.12;if(pn<0||pn>1)continue;
        const bx=Math.round(q.gx+(b.dir>0?pn*q.gw:(1-pn)*q.gw));
        const by=Math.round(q.gy+pn*q.gh);
        if(bx>=q.gx&&bx<q.gx+q.gw&&by>=q.gy+1&&by<q.gy+q.gh){
          g.fillRect(bx,by,1,1);g.fillRect(bx-1,by-1,1,1);g.fillRect(bx+1,by-1,1,1); // ^ sayap
        }
      }
    }
  }
  /* petir: sesekali menyambar saat hujan — jendela silau + ruang terang sekejap */
  if(weather.mode==='rain'&&t>weather.flashNext){
    weather.flashT0=t; weather.flashNext=t+9000+Math.random()*16000;
  }
  const fdt=t-weather.flashT0;
  if(fdt>=0&&fdt<440){                                    // amplop kilat: sambaran ganda cepat
    const flash=Math.min(1,Math.exp(-(((fdt-40)/40)**2))+.7*Math.exp(-(((fdt-230)/70)**2)));
    if(flash>.01){
      for(const wd of list){const q=winGlass(wd);         // langit jendela menyilau
        g.fillStyle='rgba(228,238,255,'+(flash*.72).toFixed(3)+')';g.fillRect(q.gx,q.gy,q.gw,q.gh);}
      g.fillStyle='rgba(200,218,255,'+(flash*.16).toFixed(3)+')';g.fillRect(0,0,W,H); // ruang terang sekejap
    }
  }
  /* pelangi samar sehabis hujan — lengkung tipis di jendela timur (siang) */
  const rdt=t-weather.rainbowT0;
  if(rdt>=0&&rdt<9000&&daylight.star<.25){
    const fade=Math.min(1,rdt/1200)*Math.min(1,(9000-rdt)/1200), q=winGlass(list.find(w=>w.side==='E')||list[0]);
    const cols=['232,96,96','240,180,90','120,200,120','96,170,236'];
    for(let b=0;b<4;b++)for(let i=0;i<q.gw;i++){
      const yy=q.gy+2+b+Math.round(2*Math.sin((i/q.gw)*Math.PI));
      if(yy>=q.gy&&yy<q.gy+q.gh){g.fillStyle='rgba('+cols[b]+','+(fade*.35).toFixed(3)+')';g.fillRect(q.gx+i,yy,1,1);}
    }
  }
  /* bintang jatuh — sesekali di malam cerah, melesat di kaca */
  if(!weather.star&&daylight.star>.5&&weather.mode==='clear'&&Math.random()<.0016){
    weather.star={wd:list[(Math.random()*list.length)|0],t0:t,dur:700,dir:Math.random()<.5?1:-1};
  }
  if(weather.star){
    const s=weather.star,p=(t-s.t0)/s.dur;
    if(p>=1){weather.star=null;}
    else{const q=winGlass(s.wd),hx=q.gx+(s.dir>0?p*q.gw:(1-p)*q.gw),hy=q.gy+p*q.gh*.55+1;
      g.fillStyle='rgba(255,255,255,'+(1-p*0.8).toFixed(2)+')';
      for(let k=0;k<4;k++){const bx=Math.round(hx-(s.dir>0?k:-k)),by=Math.round(hy-k*.6);
        if(bx>=q.gx&&bx<q.gx+q.gw&&by>=q.gy&&by<q.gy+q.gh)g.fillRect(bx,by,1,1);}
    }
  }
  /* kabut pagi tipis (jam ~5.5–8) menghanyut rendah di ruangan */
  const hr=curHour(), mist=(hr>5&&hr<8)?Math.min(1,Math.min(hr-5,8-hr)/1.2):0;
  if(mist>.02)for(let i=0;i<8;i++){
    const px=((t/50+i*150)%(W+140))-70, py=mistY-((i*43)%78)+Math.round(Math.sin(t/2000+i)*3);
    g.fillStyle='rgba(210,222,236,'+(mist*.14).toFixed(3)+')';g.fillRect(px,py,64,12);
  }
}
anims.push({fn:(g,t)=>drawWeather(g,t,WINDOWS,H-26)});

/* --- debu melayang: butir halus hanyut pelan, hanya di atas lantai terbuka --- */
anims.push({fn:(g,t)=>{
  for(let i=0;i<16;i++){
    const x=(i*163)%(W-48)+24+Math.sin(t/2400+i*1.7)*7;
    const y=((t/26+i*97)%(H-72))+36;
    const tx=Math.floor(x/T),ty=Math.floor(y/T);
    if(tx<0||ty<0||tx>=COLS||ty>=ROWS||MAP[ty][tx]!=='.')continue;
    P(g,`rgba(205,228,246,${(.09+.05*Math.sin(t/650+i*1.3)).toFixed(3)})`,
      Math.round(x),Math.round(y),1,1);
  }
}});

/* =========================================================================
   LANTAI 2 — DEK ARSIP
   Set furnitur & latar terpisah; setFloor() menukar rujukan FURN/anims/bg.
   ========================================================================= */
const FURNS=[FURN], ANIMS=[anims];              // indeks = nomor lantai
/* Hutan tak punya perabot: seluruh isinya terpanggang ke latar, dan yang
   hidup di sana (asap, abu, bara) digambar per bingkai, bukan sebagai
   furnitur. Daftarnya tetap ada supaya setFloor() tidak perlu penjaga. */
FURN=[];anims=[];                               // mulai daftar lantai 2

/* --- jendela intip ke lantai 1 (dilihat dari dek lt.2, di balik railing) ---
   Baris 8 denah lt.2 terbuka ke rongga; di baliknya kita tembuskan potongan
   lantai kerja di bawah. PEEK_HH = seberapa dalam pandangan turun (makin besar
   = makin panjang). Konstanta ini dipakai bersama oleh buildBG2 (latar dipanggang)
   dan drawPeekLife (animasi tiap frame) supaya keduanya sejajar. */
const PEEK_Y0=9*T, PEEK_HH=84;                  // dulu 52 — diperpanjang
const PEEK_AX0=8*T, PEEK_AX1=23*T;              // rentang aula (jendela lebar)
const PEEK_MOTES=16;
const PEEK_COLS=[];
for(let tx=0;tx<COLS;tx++)if(MAP2[8][tx]==='.')PEEK_COLS.push(tx);

function buildBG2(){
  const g=bg2c;
  P(g,'#05070b',0,0,W,H);                                      // rongga gelap di luar dek
  /* lantai: serambi lift = pelat beton · aula arsip = papan kayu hangat */
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(MAP2[ty][tx]!=='.')continue;
    if(tx<6)ubin(g,tx*T,ty*T,LANTAI.batu,18,18,T,2*T);          // serambi lift
    else parket(g,tx*T,ty*T,LANTAI.parket);                    // aula arsip
  }
  /* dinding — muka berpanel dengan lambris kayu, sisanya puncak dinding */
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(MAP2[ty][tx]!=='#')continue;
    const px=tx*T,py=ty*T;
    if(ty+1<ROWS&&MAP2[ty+1][tx]==='.'){
      const br=(0.45+0.55*daylight.lamp).toFixed(2);
      const c=tx<7?[76,201,224]:[90,176,242];                   // strip lampu (cyan · biru)
      mukaDinding(g,px,py,tx,'A',c,br);
      P(g,'rgba(0,0,0,.34)',px,py+T,T,2);                       // bayangan rapat di kaki dinding
      P(g,'rgba(0,0,0,.16)',px,py+T+2,T,3);
      pool(g,px,py+T+4,T,7,c.join(','),(.05*daylight.lamp+.02).toFixed(3));
    }else puncakDinding(g,MAP2,tx,ty,'#0e1219','#222838','#3a435a');
  }
  dindingGaris(g,MAP2);                                  // denah diberi tepi
  /* di balik tepi dek: sepotong lantai kerja di bawah.
     `bg` hanya berisi lantai & dinding — perabot lt.1 hidup di kanvas terpisah,
     jadi disusun dulu jadi satu potret utuh supaya yang terlihat dari atas
     bukan lantai kosong. Latar lt.1 selalu dipanggang lebih dulu (tickSky). */
  const bawah=document.createElement('canvas');
  bawah.width=W;bawah.height=H;
  const bg1=bawah.getContext('2d');
  bg1.imageSmoothingEnabled=false;
  bg1.drawImage(bg,0,0);
  FURNS[0].forEach(f=>bg1.drawImage(f.canvas,f.px,f.py));
  for(let tx=0;tx<COLS;tx++){
    if(MAP2[8][tx]!=='.')continue;
    const px=tx*T,y0=PEEK_Y0,hh=PEEK_HH;
    g.save();
    g.beginPath();g.rect(px,y0,T,hh);g.clip();
    g.imageSmoothingEnabled=false;
    g.drawImage(bawah,px,y0,T,hh,px,y0,T,hh);                   // petak lt.1 tepat di bawahnya
    P(g,'rgba(18,28,44,.18)',px,y0,T,hh);                       // kabut jarak
    for(let i=0;i<hh;i++)                                       // makin jauh ke bawah makin gelap
      P(g,`rgba(5,7,12,${(0.05+0.80*i/hh).toFixed(3)})`,px,y0+i,T,1);
    P(g,'rgba(0,0,0,.5)',px,y0,T,3);                            // bayangan tepat di bawah tepi dek
    g.restore();
    P(g,'rgba(255,214,140,.06)',px,y0,T,12);                    // cahaya lt.1 merembes naik
  }
  /* railing tepi dek: pagar logam bervolume di atas rongga lantai bawah */
  for(let tx=0;tx<COLS;tx++){
    if(MAP2[8][tx]!=='.')continue;
    P(g,'rgba(0,0,0,.5)',tx*T,9*T,T,3);                         // bayang tepi lantai (kuat)
  }
  drawDeckRail(g);
  /* ambang pintu serambi → aula (kolom 6) */
  P(g,'#171c24',6*T,4*T,T,2);P(g,'#4cc9e0',6*T+3,4*T,10,1);
  /* karpet lorong pamer di depan dua stasiun */
  (function(){
    permadani(g,8*T,3*T+2,13*T,T+6,['#1a1218','#37252d','#432e37','#46303a','#5f434c','#705d4a'],'parang');
  })();
  /* kolam cahaya tiap stasiun jatuh ke karpet */
  pool(g, 9*T+4,3*T,40,10,'194,242,74', .12);                   // PROJEKT-FER (hijau limau)
  pool(g,13*T+4,3*T,40,10,'90,176,242', .12);                   // CPCL STATION (biru langit)
  pool(g,17*T+4,3*T,40,10,'167,139,250',.12);                   // PROJECT ROPS (ungu)
  /* keset di depan lift */
  keset(g,2*T+2,2*T+2,28,12);
  /* jendela ke luar angkasa + cahaya kabin dingin */
  drawSpaceWindows(g,WINDOWS2);
  P(g,'rgba(120,170,230,.05)',7*T,2*T,17*T,7*T);              // ambience kabin biru dingin
}

/* railing dek digambar ULANG di depan pemain (render) supaya dino tampak BERDIRI
   DI BALIK pagar saat di tepi dek — versi terpanggang di bg2 tetap ada untuk sela. */
function drawDeckRail(g){
  for(let tx=0;tx<COLS;tx++){
    if(MAP2[8][tx]!=='.')continue;
    const px=tx*T,py=9*T;
    for(let x=1;x<T;x+=5){                                       // jeruji ramping
      P(g,'#39435a',px+x,py-8,2,8);P(g,'#66748e',px+x,py-8,1,8);}
    if(tx%3===0){P(g,'#1b212c',px,py-11,4,12);P(g,'#52607a',px,py-11,3,12);P(g,'#8794ae',px,py-11,1,12);  // tiang utama
      P(g,'#f4d592',px,py-13,3,1);P(g,'#d9ac5c',px,py-12,3,1);}
    P(g,KAYU[0],px,py-11,T,1);P(g,KAYU[1],px,py-10,T,1);P(g,KAYU[3],px,py-9,T,1);P(g,'#141922',px,py-8,T,1); // pegangan kayu
    if(tx%3===0){P(g,'#d9ac5c',px,py-11,3,3);P(g,'#f4d592',px,py-11,3,1);}   // cincin kuningan
    P(g,'#66748e',px,py-1,T,1);P(g,'#39435a',px,py,T,1);P(g,'#1b212c',px,py+1,T,1);   // rel bawah
  }
}

/* --- animasi hidup di jendela intip lantai 1 ---
   Latar lt.1 di jendela ini dipanggang statis (potret perabot), jadi supaya
   terasa "ada kehidupan di bawah" kita timpakan tiap frame: pendar hangat yang
   bernapas, debu naik dalam berkas cahaya, dan satu robot layanan yang meluncur
   pelan di lorong. Semuanya dijepit ke kolom terbuka baris 8 supaya rapi di
   dalam railing, dan diredupkan sesuai kedalaman agar menyatu dengan latarnya. */
function drawPeekLife(t){
  const y0=PEEK_Y0, hh=PEEK_HH, yb=y0+hh;
  cx.save();
  cx.beginPath();
  for(const tx of PEEK_COLS)cx.rect(tx*T,y0,T,hh);
  cx.clip();

  /* pendar hangat naik dari lantai bawah — bernapas pelan */
  cx.fillStyle=`rgba(255,206,132,${(0.06+0.035*Math.sin(t/1100)).toFixed(3)})`;
  cx.fillRect(0,y0,W,18);

  /* robot pembersih lt.1 dilihat dari atas — GAYA SAMA dgn lt.1 (badan pipih +
     bayangan menempel lantai, tanpa halo) supaya tak tampak mengambang */
  const span=PEEK_AX1-PEEK_AX0-24;
  const bx=Math.round(PEEK_AX0+12+(0.5+0.5*Math.sin(t/3400))*span);
  const by=y0+Math.round(hh*0.44);
  const dk=1-(by-y0)/hh*0.35;                       // makin dalam makin redup (halus)
  const C=(r,gg,b)=>`rgb(${Math.round(r*dk)},${Math.round(gg*dk)},${Math.round(b*dk)})`;
  cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(bx-5,by+3,11,2);   // bayangan di lantai
  cx.fillStyle=C(27,34,48);cx.fillRect(bx-6,by-2,12,5);cx.fillRect(bx-4,by-4,8,8);
  cx.fillStyle=C(150,160,176);cx.fillRect(bx-5,by-2,10,3);cx.fillRect(bx-4,by-3,8,5);   // cakram, sama dengan lt.1
  cx.fillStyle=C(200,208,220);cx.fillRect(bx-4,by-3,6,1);
  cx.fillStyle=Math.floor(t/400)%2?C(46,224,255):C(26,127,153);
  cx.fillRect(bx-1,by-2,2,1);                                   // lampu kedip

  /* debu naik dalam berkas cahaya */
  const inner=PEEK_AX1-PEEK_AX0-12;
  for(let i=0;i<PEEK_MOTES;i++){
    const sp=7+(i%4)*3, prog=(t/1000*sp+i*53.7)%hh, my=yb-prog;
    const mx=PEEK_AX0+6+((i*97)%inner)+Math.round(3*Math.sin(t/1300+i));
    let a=0.6*(1-(my-y0)/hh);
    if(prog<10)a*=prog/10; else if(prog>hh-10)a*=(hh-prog)/10;
    if(a<=0.01)continue;
    cx.fillStyle=`rgba(255,228,176,${a.toFixed(3)})`;
    cx.fillRect(Math.round(mx),Math.round(my),1,1);
  }
  cx.restore();
}

buildBG2();

/* --- LIFT lantai 2 (kabin yang sama, indikator menunjuk turun) --- */
mkLift(false);   // kabin lift lantai 2 (furnitur di-push di dalam mkLift)

/* --- MEJA ARSIP e-RDKK : PROJEKT-FER (satu ruangan dgn forge & bengkel) --- */
const rdkkT=furn(TOOLS[7].rect,14,(g,w,h)=>{
  const yb=meja(g,w,h,14,4);
  laci(g,5,yb+1,18,6);laci(g,24,yb+1,18,6);
  P(g,'#2a3140',20,14,8,2);P(g,'#4b566b',20,14,8,1);P(g,'#1c212c',17,16,14,1);
  monitor(g,12,2,24,10,'#0d1218','#c2f24a');
  P(g,'#243039',12,2,24,2);P(g,'#7f9e2e',13,2,5,1);              // baris judul lembar kerja
  for(let x=18;x<36;x+=8)P(g,'#1b262f',x,2,1,10);
  for(let y=5;y<12;y+=3)P(g,'#151e26',12,y+1,24,1);
  spill(g,11,14,26,3,'194,242,74',.15);                          // layar menyinari kayu
  kertas(g,1,16,8,1,'#5ab0f2');
  /* karung pupuk: mulut terikat, badan menggembung */
  P(g,'rgba(0,0,0,.30)',39,16,8,1);
  gbr(g,38,5,['..hhs...','..tTt...','.hhsss..','hhssssd.','hsssssd.','ggGGGGG.','gwGwGwG.','ggGGGGG.','hssssdd.','.sssdd..'],
    {h:'#f8f0da',s:'#ddd0ac',d:'#a8986e',t:'#c24a36',T:'#8a2f22',g:'#8fc62e',G:'#5f9414',w:'#f4ffd8'});
});
FURN.push(rdkkT);
anims.push({f:rdkkT,fn:(g,t)=>{                                // baris lembar kerja terisi satu per satu
  const x=rdkkT.px+13,y=rdkkT.py+5,n=Math.floor(t/430)%4;
  for(let i=0;i<n;i++){
    P(g,'#c2f24a',x,y+i*3,2,2);
    P(g,'#7f9e2e',x+3,y+i*3,10+((i*5)%8),2);
  }
  if(n<3&&Math.floor(t/500)%2)P(g,'#c2f24a',x+3,y+n*3,2,2);    // kursor kedip
  if(t%6400<220)P(g,'rgba(194,242,74,.16)',rdkkT.px+12,rdkkT.py+2,24,11); // kilat simpan
}});

/* badan meja arsip dipakai dua stasiun (ROPS & CPCLs) — satu bahasa bentuk,
   jadi keduanya tidak menebak sendiri tebal meja & kedalaman lacinya */
function arsipDesk(g,w,h){
  const yb=meja(g,w,h,13,4);
  laci(g,5,yb+1,18,5);laci(g,24,yb+1,18,5);
  laci(g,5,yb+5,18,5);laci(g,24,yb+5,18,5);
}

/* --- MEJA PROPOSAL & PENJILIDAN : PROJECT ROPS --- */
const ropsT=furn(TOOLS[8].rect,16,(g,w,h)=>{
  /* mesin cetak: rumah terang supaya tak kembar dengan monitor stasiun lain */
  const M=['#f0f3f9','#c6cedd','#96a1b6','#5d6880'];
  P(g,M[1],5,0,26,14);P(g,M[0],6,0,24,1);P(g,M[0],5,1,1,12);P(g,M[3],30,1,1,13);P(g,M[2],28,1,2,13);
  P(g,M[2],5,9,26,1);g.clearRect(5,0,1,1);g.clearRect(30,0,1,1);
  P(g,'#141a26',9,3,18,6);P(g,'#2a3350',9,3,18,1);               // panel layar
  P(g,'#1a2030',8,11,20,2);P(g,'#0a0d14',9,12,18,1);             // celah kertas
  P(g,'#a78bfa',6,3,2,1);P(g,'#4cc9e0',6,5,2,1);P(g,'#f0c04e',6,7,2,1);          // tombol
  /* cap kayu di atas bantalan tinta */
  gbr(g,0,6,['.kk..','.kK..','.kK..','kkKK.','rrrrR','bbbbb','BBBBB'],{k:'#c08a58',K:'#7d5232',r:'#e8604a',R:'#a83a2c',b:'#3c465a',B:'#1f2531'});
  /* tiga proposal terjilid, bertumpuk tak rata */
  const jilid=(x,y,c,d)=>{P(g,'#f6f1e2',x+2,y,11,3);P(g,'#bdb49c',x+2,y+2,11,1);P(g,c,x,y,3,3);P(g,d,x,y+2,3,1);P(g,c,x,y,13,1);};
  jilid(33,10,'#a78bfa','#6d4fc4');jilid(34,7,'#5ab0f2','#2f78b4');jilid(32,4,'#c9b6ff','#8a6ee0');
  arsipDesk(g,w,h);                                            // badan meja arsip (dipakai dua stasiun)
});
FURN.push(ropsT);
anims.push({f:ropsT,fn:(g,t)=>{                                // naskah tersusun lalu tercetak
  const x=ropsT.px,y=ropsT.py;
  const n=Math.floor(t/380)%5;
  for(let i=0;i<n;i++)P(g,'#a78bfa',x+11,y+5+i,7+((i*3)%8),1); // baris naskah di panel
  if(Math.floor(t/500)%2)P(g,'#c9b6ff',x+26,y+4,1,1);          // LED daya kedip
  const cyc=t%3400,out=cyc<2200?Math.round(cyc/2200*6):0;      // lembar keluar dari celah
  if(out>0){
    P(g,'#f0ead8',x+12,y+13,12,out);
    P(g,'#cfcabb',x+12,y+12+out,12,1);
    for(let i=2;i<out;i+=2)P(g,'#9aa0aa',x+14,y+13+i,8,1);
  }
  if(cyc>2200&&cyc<2420)P(g,'rgba(167,139,250,.18)',x+9,y+3,18,6); // kilat selesai cetak
}});

/* --- MEJA CPCL PM AAS : daftar calon petani calon lokasi --- */
const cpclT=furn(TOOLS[9].rect,16,(g,w,h)=>{
  /* papan daftar berbingkai kayu, penjepit di atasnya */
  P(g,KAYU[1],4,0,26,14);P(g,KAYU[0],4,0,26,1);P(g,KAYU[0],4,0,1,13);P(g,KAYU[3],29,1,1,13);
  P(g,'#f4efe0',6,2,22,11);P(g,'#cfc7b2',6,12,22,1);
  P(g,'#3f93d6',6,2,22,2);P(g,'#8fcdfa',6,2,22,1);               // kepala tabel
  P(g,'#d6cfbc',16,4,1,8);
  for(let i=0;i<3;i++){P(g,'#b4bac4',9,6+i*2,6-i%2,1);P(g,'#b4bac4',18,6+i*2,5+i,1);P(g,'#d6cfbc',7,6+i*2,1,1);}
  P(g,'#96a1b6',14,0,6,2);P(g,'#f0f3f9',14,0,6,1);
  /* dua karung benih, mulut terikat */
  P(g,'rgba(0,0,0,.30)',33,13,14,1);
  gbr(g,33,1,['...hhs.......','...rR........','..hhss.......','.hhsssd......','.hssssd.hhs..','hhssssd..rR..','hsssssd.hhss.','hbbbbsdhhsssd','hssssddhbbbsd','hsbbsddhssssd','.ssssd.hbbsdd','.sdddd..sddd.'],
    {h:'#f6e6bc',s:'#d6bd86',d:'#9c8250',r:'#e8604a',R:'#a83a2c',b:'#3f93d6'});
  /* timbangan jarum */
  gbr(g,0,6,['ssss','.S..','rrrR','rwwR','rwkR','rrrR','RRRR'],{s:'#dfe6f2',S:'#96a1b6',r:'#e8604a',R:'#a83a2c',w:'#fffaf0',k:'#2b3242'});
  arsipDesk(g,w,h);                                            // badan meja arsip (dipakai dua stasiun)
});
FURN.push(cpclT);
anims.push({f:cpclT,fn:(g,t)=>{                                // daftar terisi baris demi baris lalu dicap sah
  const x=cpclT.px,y=cpclT.py;
  const n=Math.floor(t/430)%4;
  for(let i=0;i<n;i++){
    P(g,'#5ab0f2',x+7,y+6+i*2,1,1);                            // centang di kolom nama
    P(g,'#7f8790',x+8,y+6+i*2,7+((i*5)%6),1);                  // baris terisi
    P(g,'#7f8790',x+18,y+6+i*2,5+((i*3)%5),1);                 // angka luas
  }
  if(n===3&&Math.floor(t/215)%2)
    P(g,'rgba(90,176,242,.5)',x+19,y+9,7,4);                   // cap berkedip
  if(Math.floor(t/620)%2)P(g,'#9ad4ff',x+28,y+3,1,1);          // LED papan
}});

/* --- rak arsip: punggung ordner warna acak tapi teredam (seed beda tiap rak) --- */
const ORD2=['#c9604a','#5a8cc0','#d9ac5c','#5f9a6a','#8f78b8','#7f8ca2'];
/* Kedua rak memakai rangka kayu yang sama. Isinya berjajar dalam KELOMPOK
   sewarna — seri ordner, jilid buku — jadi terbaca sebagai arsip yang ditata,
   bukan taburan warna satu-satu piksel. */
function rakKayu(g,w,h,isi){
  contact(g,0,h-3,w);
  P(g,KAYU[2],0,0,w,h-2);
  P(g,'#1a1210',2,3,w-4,h-7);
  for(let r=0;r<4;r++){const y=3+r*7;
    P(g,'#2a1c16',2,y,w-4,6);                                    // rongga
    isi(r,y);
    P(g,'rgba(10,6,6,.42)',2,y,w-4,1);                           // papan di atas menaungi isinya
    P(g,KAYU[0],2,y+6,w-4,1);
  }
  P(g,KAYU[1],0,0,w,2);P(g,'#dba873',0,0,w,1);P(g,KAYU[4],2,2,w-4,1);     // tajuk
  P(g,KAYU[1],0,2,2,h-4);P(g,KAYU[0],0,2,1,h-4);P(g,KAYU[3],w-2,2,2,h-4);  // tiang
  P(g,KAYU[3],0,h-3,w,1);P(g,KAYU[4],0,h-2,w,2);
}
const arsipPaint=seed=>(g,w,h)=>rakKayu(g,w,h,(r,y)=>{           // ordner: punggung 3 px berlabel putih
  let x=2,k=0;
  while(x+3<=w-2){
    const C=ramp(ORD2[(rnd(seed*31+k,r*17)>>>4)%ORD2.length]), n=3+(rnd(seed+k,r*5)>>>3)%2;
    for(let i=0;i<n&&x+3<=w-2;i++,x+=3){
      P(g,C.base,x,y+1,3,5);P(g,C.hi,x,y+1,1,5);P(g,C.lo,x+2,y+1,1,5);
      P(g,'#f2ecdc',x+1,y+2,1,2);P(g,C.lo,x+1,y+5,1,1);
    }
    k++;
  }
});
const BUKU=['#b8543a','#3f7a6a','#4676ac','#c8953f','#7a5a9a','#8a4a56'];
const bukuPaint=seed=>(g,w,h)=>rakKayu(g,w,h,(r,y)=>{            // buku: seri 3-4 jilid, tinggi per seri
  let x=2,k=0;
  while(x+2<=w-2){
    const C=ramp(BUKU[(seed+r*2+k)%BUKU.length]), n=2+(rnd(seed*7+k,r*11)>>>3)%2, t=(r+k)%2;
    for(let i=0;i<n&&x+2<=w-2;i++,x+=2){
      P(g,C.base,x,y+1+t,2,5-t);P(g,C.lo,x+1,y+1+t,1,5-t);P(g,C.hi,x,y+1+t,1,5-t);
      if(i===0)P(g,'#f0d59a',x,y+3,2,1);                         // pita emas di jilid pertama
    }
    k++;
  }
});
const arsipA=furn({x:8,y:2,w:1,h:1},18,bukuPaint(3));
const arsipB=furn({x:21,y:2,w:2,h:1},18,(g,w,h)=>{
  arsipPaint(11)(g,w,h);
  /* buku lapangan: satu-satunya yang dipajang menghadap depan */
  P(g,'#1a1210',9,10,14,6);
  gbr(g,11,9,['kkkkkkkkkk','kbaaaaaaak','kbayyyyaak','kbaaaaaaak','kbayyyaaak','kcccccccck','kkkkkkkkkk'],
    {k:'#1c0f0a',a:'#c0633a',b:'#7a3a20',y:'#ffdf9a',c:'#efe2bf'});
});
FURN.push(arsipA,arsipB);

/* --- mesin pemindai & penggandaan berkas (pengganti meja sortir) --- */
const kopirT=furn({x:7,y:2,w:1,h:1},12,(g,w,h)=>{
  contact(g,1,h-3,w-2);
  P(g,PUTIH[3],1,5,w-2,h-7);P(g,PUTIH[1],1,5,1,h-8);P(g,PUTIH[4],w-3,5,2,h-7);   // badan
  P(g,PUTIH[4],1,0,w-2,6);P(g,PUTIH[1],1,0,w-2,1);P(g,PUTIH[3],1,1,w-3,4);        // tutup pemindai
  P(g,'#10151d',3,2,w-6,2);                                      // kaca pemindai (anim menyapu)
  P(g,PUTIH[5],1,6,w-2,1);
  P(g,'#39435a',3,7,7,3);P(g,'#5f6c86',3,7,7,1);P(g,'#c9d3e2',6,8,1,1);P(g,'#c9d3e2',8,8,1,1); // panel
  P(g,'#1c3a52',11,7,3,3);P(g,'#4cc9e0',11,7,3,1);               // layar kecil
  P(g,'#2a3344',3,12,w-6,4);P(g,'#161c28',3,12,w-6,1);           // baki keluaran
  P(g,'#f2ecdc',4,14,w-8,1);
  for(const y of [17,21]){P(g,PUTIH[4],2,y,w-4,4);P(g,PUTIH[2],2,y,w-5,3);P(g,PUTIH[0],2,y,w-5,1);P(g,'#5b667a',6,y+2,4,1);}
  P(g,'#4676ac',2,24,3,1);
  P(g,'#39435a',2,h-2,w-4,1);
});
FURN.push(kopirT);
anims.push({f:kopirT,fn:(g,t)=>{
  const x=kopirT.px,y=kopirT.py,gw=kopirT.canvas.width-6;
  const cyc=t%4200;
  if(cyc<1600){                                                // berkas lama dipindai
    P(g,'rgba(120,180,220,.16)',x+3,y+2,gw,2);
    P(g,'rgba(186,222,245,.55)',x+3+Math.round(cyc/1600*(gw-2)),y+2,2,2);
  }
  if(Math.floor(t/760)%2)P(g,'#7d8a68',x+4,y+8,1,1);           // LED siap
  if(cyc>1750&&cyc<3200){                                      // lembar hasil menumpuk di baki
    const n=Math.min(2,Math.floor((cyc-1750)/700)+1);
    for(let i=0;i<n;i++)P(g,'#f0ead8',x+4,y+14-i,gw-4,1);
  }
}});

/* --- troli dokumen, diparkir merapat sekat barat --- */
const troliT=furn({x:7,y:6,w:1,h:1},10,(g,w,h)=>{
  contact(g,2,h-3,12,.8);
  for(const x of [2,13]){P(g,BAJA[3],x,3,1,18);P(g,BAJA[0],x,3,1,3);}     // rangka
  P(g,BAJA[1],1,4,1,5);P(g,BAJA[0],1,3,2,1);
  gbr(g,3,1,['.RRrrrrr..','.rwwwwwd..','bBBbbbbbb.','bwwwwwwwd.'],{R:'#f08a6a',r:'#cc4f38',w:'#f2ecdc',d:'#b3ab98',B:'#8dbbe6',b:'#4676ac'});
  const papan=y=>{P(g,KAYU[1],2,y,12,2);P(g,KAYU[0],2,y,12,1);P(g,KAYU[4],2,y+2,12,1);};
  papan(5);
  gbr(g,3,9,['gGgyYyrRrp','gGgyYyrRrp','gwgywyrwrp','gGgyYyrRrp','gGgyYyrRrp'],
    {g:'#427c5a',G:'#6cb08a',y:'#c8953f',Y:'#f4d592',r:'#963628',R:'#d9603f',w:'#f2ecdc',p:'#6b4f92'});  // ordner berdiri
  papan(14);
  P(g,BAJA[4],3,17,10,1);
  for(const x of [2,11]){P(g,'#1f242d',x,20,3,3);P(g,'#7e8ca6',x+1,21,1,1);}   // roda
});
FURN.push(troliT);

/* --- dispenser & pot merapat dinding timur --- */
const airT=furn({x:23,y:2,w:1,h:1},8,coolerPaint);
const potHall=seasonal(furn({x:23,y:7,w:1,h:1},4,potPaint,tepiPot));
FURN.push(airT,potHall);

/* --- serambi lift: pot & peti kayu di sudut kanan pintu kabin --- */
const potU=seasonal(furn({x:1,y:5,w:1,h:1},4,potPaint,tepiPot));
const petiU=furn({x:5,y:2,w:1,h:1},6,(g,w,h)=>{
  contact(g,1,h-3,14,.9);
  petiKayu(g,1,3,14,h-5);
  P(g,'#f2ecdc',6,8,4,4);P(g,'#c23a28',7,9,2,1);P(g,'#8a8470',6,11,4,1);  // label kirim
});
FURN.push(potU,petiU);

/* --- robot arsiparis: menyusuri lorong depan rak, sesekali menarik ordner ---
   Digambar di lapisan anims (paling atas) supaya lengannya tetap terlihat saat
   menjulur ke dalam rak. Gerak & keadaannya dimajukan arcbotUpdate() di update(). */
const ARC_Y=3*T+8, ARC_X0=8*T+8, ARC_X1=22*T, ARC_STOPS=[8*T+8,22*T];  // ulang-alik antar dua rak buku (arsipA x8 · arsipB x21-22)
const arcbot={x:9*T,dir:1,state:'run',t:0,cool:0,ord:0};
function arcbotUpdate(dt){
  const a=arcbot;
  if(a.cool>0)a.cool=Math.max(0,a.cool-dt);
  if(a.state==='run'){
    a.x+=a.dir*24*dt;
    if(a.x>=ARC_X1){a.x=ARC_X1;a.dir=-1;}
    else if(a.x<=ARC_X0){a.x=ARC_X0;a.dir=1;}
    if(a.cool<=0)for(const st of ARC_STOPS)
      if(Math.abs(a.x-st)<2){a.x=st;a.state='pick';a.t=0;a.ord=(a.ord+1)%ORD2.length;break;}
  }else{
    a.t+=dt;
    if(a.t>3.4){a.state='run';a.t=0;a.cool=4;}                  // jeda sebelum berhenti lagi
  }
}
anims.push({fn:(g,t)=>{                                         // robot arsiparis gaya UFO (piring melayang)
  const a=arcbot,ax=Math.round(a.x),bob=Math.round(3*Math.sin(t/560)),ay=ARC_Y-12+bob; // melayang lebih tinggi
  if(a.state==='pick'){                                         // sinar penarik ke rak (ambil buku)
    const prog=Math.min(1,Math.min(a.t,3.4-a.t)/1.1);
    if(prog>0){
      const bh=Math.round(15*prog);
      for(let i=0;i<bh;i++){const wr=1+Math.round((i/bh)*3);     // kerucut melebar ke arah rak
        P(g,`rgba(150,230,255,${(0.07+0.12*prog).toFixed(3)})`,ax-wr,ay-4-i,wr*2,1);}
      if(a.t>1.4){const desc=Math.max(0,1-(a.t-1.4)/1.3);        // buku melayang turun ke piring
        P(g,BUKU[a.ord%BUKU.length],ax-2,ay-6-Math.round(bh*desc),4,4);}
    }
  }
  P(g,'rgba(0,0,0,.16)',ax-5,ARC_Y+12,10,2);                    // bayangan di lantai (jauh di bawah = mengapung tinggi)
  P(g,'#1b2230',ax-6,ay-6,12,1);P(g,'#1b2230',ax-8,ay-2,16,5);P(g,'#1b2230',ax-5,ay+3,10,2);   // garis luar
  P(g,'#1b2230',ax-4,ay-7,8,6);
  P(g,'#7fd0ee',ax-3,ay-6,6,4);P(g,'#c8f4ff',ax-2,ay-6,3,1);P(g,'#ffffff',ax-2,ay-5,1,2);P(g,'#4a94bc',ax+2,ay-5,1,3); // kubah
  P(g,'#1f3a50',ax-1,ay-4,1,1);P(g,'#1f3a50',ax+1,ay-4,1,1);      // sepasang mata
  P(g,'#e6ecf4',ax-6,ay-2,11,1);P(g,'#aab6c8',ax-7,ay-1,14,1);P(g,'#ffffff',ax-5,ay-2,5,1);
  P(g,'#7485a0',ax-7,ay,14,2);P(g,'#52607a',ax-6,ay+2,12,1);P(g,'#39435a',ax-4,ay+3,8,1);
  for(let k=0;k<3;k++)P(g,(Math.floor(t/240)+k)%3===0?'#c2f24a':'#4d5866',ax-4+k*4,ay+2,1,1); // lampu rim
  P(g,Math.floor(t/500)%2?'#8fd4e8':'#3a4a52',ax,ay+3,1,1);     // emitter tengah
}});

/* --- ambience lantai 2: kilau jendela & debu (tanpa cuaca bumi — jendela ke
   luar angkasa, jadi hujan/burung/kabut drawWeather tak dipakai di sini) --- */
anims.push({fn:(g,t)=>winShimmer(g,t,WINDOWS2)});
anims.push({fn:(g,t)=>{                                        // debu di atas lantai dek
  for(let i=0;i<12;i++){
    const x=(i*151)%(W-48)+24+Math.sin(t/2400+i*1.7)*7;
    const y=((t/26+i*89)%(7*T))+2*T+4;
    const tx=Math.floor(x/T),ty=Math.floor(y/T);
    if(tx<0||ty<0||tx>=COLS||ty>=ROWS||MAP2[ty][tx]!=='.')continue;
    P(g,`rgba(226,214,190,${(.09+.05*Math.sin(t/650+i*1.3)).toFixed(3)})`,
      Math.round(x),Math.round(y),1,1);
  }
}});

/* selesai — simpan set lantai 2 */
FURNS.push(FURN);ANIMS.push(anims);

/* =========================================================================
   AREA LUAR (indeks 2) — sawah & desa poktan di balik pintu utama
   ========================================================================= */
/* Jalan tanah BERKELOK — dulu tiga garis lurus sempurna sehingga terasa kaku.
   OUT_PATH murni kosmetik (dipakai untuk menggambar & jenis bunyi langkah, bukan
   petak padat), jadi kelokan ini tidak mengubah keterjangkauan peta sama sekali.

   Angka-angka di bawah adalah bentuk ASLI jalan ini. Sempat diundi ulang lalu
   dikembalikan atas permintaan. Dua hal yang TERUKUR tentang bentuk ini,
   dicatat supaya tidak hilang dari ingatan dan supaya tidak "diperbaiki"
   tanpa sengaja oleh siapa pun yang menyentuh angkanya nanti:
     - satu petak jalurnya jatuh di petak padat (jalan menembus benda);
     - cabang kirinya berakhir di baris 9, sedangkan cincin zona COOPERSTOWN
       ada di baris 10-12 — jadi jalannya berhenti satu petak sebelum tiangnya.
   Keduanya bisa dibereskan tanpa mengubah bentuk jalannya sama sekali. */
const OUT_PATH=new Set(), SPINE={}, BR_L={}, BR_R={};
const addP=(x,y)=>OUT_PATH.add(x+','+y);
let pv=null;
for(let y=2;y<=16;y++){                                   // tulang tengah: meliuk antar kolom 11-13
  const ease=Math.min(1,(y-2)/3);                         // berangkat LURUS dari pintu, baru meliuk
  const x=12+Math.round(1.4*ease*Math.sin(y*0.55+0.7));
  SPINE[y]=x; addP(x,y);
  if(pv!==null&&x!==pv)for(let i=Math.min(x,pv);i<=Math.max(x,pv);i++)addP(i,y); // sambung saat bergeser
  pv=x;
}
pv=null;
for(let x=3;x<=12;x++){                                   // cabang kiri → AREA SAMPLING
  const y=10+Math.round(1.1*Math.sin(x*0.62+2.1));
  BR_L[x]=y; addP(x,y);
  if(pv!==null&&y!==pv)for(let j=Math.min(y,pv);j<=Math.max(y,pv);j++)addP(x,j);
  pv=y;
}
pv=null;
for(let x=12;x<=19;x++){                                  // cabang kanan → tiang COOPERSTOWN
  const y=8+Math.round(1.1*Math.sin(x*0.5-1.2));
  BR_R[x]=y; addP(x,y);
  if(pv!==null&&y!==pv)for(let j=Math.min(y,pv);j<=Math.max(y,pv);j++)addP(x,j);
  pv=y;
}
/* Sambungan dari ujung cabang kanan ke gerbang timur. Jalan yang berhenti di
   tengah lapangan membuat gerbangnya muncul entah dari mana; jalur inilah
   yang memberi tahu pemain bahwa ada ke mana lagi dari sini. */
{
  let pv=BR_R[19];
  for(let x=20;x<=23;x++){
    const y=Math.round(9+(x-19)*0.34);                    // melandai dari baris 9 ke 10
    addP(x,y);
    if(pv!==null&&y!==pv)for(let j=Math.min(y,pv);j<=Math.max(y,pv);j++)addP(x,j);
    pv=y;
  }
  addP(23,10);
}
addP(2,WEST_GATE.y);addP(1,WEST_GATE.y);                  // cabang kiri diteruskan ke gerbang sawah
/* Sudut jalan sengaja dibiarkan KOTAK. Sempat ada jalanMulus() yang memahat
   sudut luar dan mengisi sudut dalam supaya tikungannya melandai; dibuang
   karena bukan itu yang dikehendaki — siku petak demi petak memang bagian
   dari bahasa rupa permainan ini. */
const RUMPUT=petaHamparan(11,0.40,0.60);
const nadaRumput=S=>[campur(S.grassA,S.mass,0.30),S.grassA,campur(S.grassB,S.hi2,0.20)];
/* --- BEDENG TINGGI --------------------------------------------------------
   Tiap baris petak = satu GULUDAN: parit gelap di belakang, punggung bulat
   yang menangkap cahaya, lereng depan meredup. Punggungnya digoyang derau
   yang dibaca dari koordinat peta, jadi guludan menyambung mulus antarpetak.
   Kelembapannya ikut musim: gelap saat hujan, pucat saat kemarau. */
const TANAH=['#2f1e12','#442c1a','#5b3d25','#745033','#8e6743','#a98056'];
function nadaTanah(S){
  return TANAH.map(c=>S.wet>=1?campur(c,'#1c1a22',.26):S.id==='KEMARAU'?campur(c,'#c29a68',.15):c);
}
function guludan(g,px,py,N){
  for(let i=0;i<T;i++){
    const x=px+i, v=derau(x,py,6,91)*2.4+derau(x,py,2.5,92)*1.2, a=3+Math.round(v);   // awal punggung
    for(let j=0;j<T;j++){
      const k=j-a;
      P(g,N[j<a-2?0:k<0?1:k<1?4:k<3?(derau(x,py+j,3,93)>.62?5:4):k<7?3:k<10?2:1],x,py+j);
    }
  }
  for(let n=0;n<3;n++){                                            // bongkah tanah, tiap satu bervolume
    const x=px+1+Math.floor(_acak(px+n,py,94)*12), y=py+7+Math.floor(_acak(px,py+n,95)*6);
    P(g,N[5],x,y,2,1);P(g,N[3],x,y+1,2,1);P(g,N[1],x+1,y+2,2,1);
  }
  if(season===3)for(let n=0;n<2;n++)                               // air tertahan di parit
    P(g,'rgba(150,196,216,.42)',px+2+Math.floor(_acak(px,py+n,96)*8),py+1,4,1);
}
/* Pematang sawah: gundukan tanah di tepi petak. Lebarnya digoyang derau yang
   dibaca dari koordinat peta, jadi menyambung antarpetak. */
const lebarPematang=(u,v,a,b)=>a+Math.floor(derau(u,v,4,98)*(b-a+.99));
const lebarSela=(u,v)=>derau(u,v,2.6,99)>.60?1:0;
function rumputPematang(g,x,y,S){P(g,S.mid,x,y,1,2);P(g,S.hi,x+1,y-1,1,3);P(g,S.mid,x+2,y,1,2);}
/* Papan bedeng dipasang SETELAH semua petak dicat, hanya di sisi yang
   berbatasan dengan lapangan. Sisi depan paling tebal karena kita melihat
   mukanya; sisi belakang hanya bibir atasnya. */
function papanBedeng(g,px,py,a,b,l,r){                              // a/b/l/r = sisi atas/bawah/kiri/kanan terbuka
  if(b){                                                            // papan depan di LUAR petak: tanamannya berdiri di tanah
    const y=py+T-1;
    P(g,'rgba(12,24,14,.34)',px+(l?1:0),y+5,T+(r?1:0),2);P(g,'rgba(12,24,14,.16)',px+(l?2:0),y+7,T,1);
    P(g,KAYU[1],px,y,T,5);P(g,KAYU[0],px,y,T,1);P(g,'#d6a26c',px+2,y,6,1);
    P(g,KAYU[2],px,y+3,T,1);P(g,KAYU[3],px,y+4,T,1);
    P(g,KAYU[3],px+3+Math.floor(_acak(px,py,97)*6),y+2,5,1);        // serat kayu
    P(g,TANAH[0],px,y-1,T,1);                                       // tanah merapat ke papan
  }
  if(a){P(g,KAYU[0],px,py,T,1);P(g,KAYU[2],px,py+1,T,1);P(g,'rgba(20,10,4,.45)',px,py+2,T,1);}
  if(l){P(g,KAYU[0],px,py,1,T-(b?1:0));P(g,KAYU[1],px+1,py,1,T-(b?1:0));P(g,'rgba(20,10,4,.35)',px+2,py+(a?2:0),1,T-(b?1:0)-(a?2:0));}
  if(r){P(g,KAYU[2],px+T-2,py,1,T-(b?1:0));P(g,KAYU[3],px+T-1,py,1,T-(b?1:0));P(g,'rgba(12,24,14,.26)',px+T,py+2,2,T-2);}
  const pasak=(x,y,h)=>{P(g,KAYU[3],x,y,3,h);P(g,KAYU[1],x,y,2,h);P(g,'#d6a26c',x,y,2,1);P(g,KAYU[4],x,y+h-1,3,1);};
  if(b&&l)pasak(px,py+T-3,7);if(b&&r)pasak(px+T-3,py+T-3,7);        // pasak sudut
  if(a&&l)pasak(px,py-1,4);if(a&&r)pasak(px+T-3,py-1,4);
}
const nadaDaun=S=>[campur(S.mass,'#0a1420',0.38),S.mass,S.mid,S.hi,S.hi2,S.dots[3]];
/* satu petak jalan tanah; dipakai area luar dan sawah */
function catJalan(g,tx,ty,jalan,NR,SS,peta){
  const px=tx*T, py=ty*T, r=rnd(tx,ty)%16, warnaRumput=(x,y)=>NR[peta[y*W+x]];
  /* Jalan yang sering dilewati punya LAJUR terpadatkan di tengah (sedikit
     lebih terang, tanahnya mampat) dan TEPI yang lebih gelap karena rumput
     di sisinya menaunginya. Tanpa dua hal itu jalan terbaca sebagai pita
     warna rata memanjang. Arah lajur ikut arah jalannya. */
  P(g,'#7a5c3a',px,py,T,T);P(g,'#6e5233',px,py+T-2,T,2);           // jalan tanah
  const pv=jalan.has(tx+','+(ty-1))||jalan.has(tx+','+(ty+1));
  const ph2=jalan.has((tx-1)+','+ty)||jalan.has((tx+1)+','+ty);
  if(pv)P(g,'#886847',px+4,py,T-8,T);                              // lajur terpadatkan (membujur)
  if(ph2)P(g,'#886847',px,py+4,T,T-8);                             // lajur terpadatkan (melintang)
  if(r<4)P(g,'#96744c',px+(r%12),py+((r*3)%12),2,1);               // kerikil kena cahaya
  if(r===6)P(g,'#654b2d',px+2+((r*5)%9),py+4+((r*3)%8),4,1);       // cekungan bekas roda
  if(r===11)P(g,'#8f6f49',px+5+((r*3)%6),py+2+((r*7)%11),1,2);     // butiran pasir
  if(!jalan.has((tx-1)+','+ty))P(g,'#62482b',px,py,2,T);        // tepi ternaungi rumput
  if(!jalan.has((tx+1)+','+ty))P(g,'#62482b',px+T-2,py,2,T);
  if(!jalan.has(tx+','+(ty-1)))P(g,'#62482b',px,py,T,2);
  if(!jalan.has(tx+','+(ty+1)))P(g,'#62482b',px,py+T-2,T,2);
  // batu pijakan PIPIH tertanam rata (flush) di tanah — pijakan, bukan penghalang.
  // Kontrasnya sengaja DITAHAN tetap rendah: begitu batunya menonjol, ia
  // langsung terbaca sebagai penghalang, bukan pijakan.
  const sn=rnd(tx+7,ty+2)%16;
  const stone=(sx,sy)=>{
    P(g,'#5f482e',sx,sy+1,8,3);P(g,'#5f482e',sx+1,sy,6,5);        // tanah merapat di sekelilingnya
    P(g,'#8f887e',sx+1,sy+1,6,2);P(g,'#8f887e',sx+2,sy,4,4);      // badan bersudut tumpul
    P(g,'#a8a094',sx+2,sy,3,1);P(g,'#a8a094',sx+1,sy+1,2,1);      // punggung kiri-atas
    P(g,'#787167',sx+3,sy+3,3,1);P(g,'#787167',sx+6,sy+2,1,1);};  // sisi membayang
  if(sn<9){stone(px+3+(sn%3),py+4);                               // pijakan utama (di tengah lajur)
    if(sn<4)stone(px+5+(sn%2),py+9);}                            // pijakan ke-2
  /* tepi jalan BERGERIGI: rumput menjorok masuk di sisi yang berbatasan rumput */
  /* lebar juluran dipegang per 3 piksel: rumpun, bukan gergaji acak */
  const nz=(a,b)=>[1,2,1,3,2][Math.floor(_acak(Math.floor(a/3),b,9)*5)];
  const helai=(x,y)=>P(g,warnaRumput(x,y),x,y);
  if(!jalan.has((tx-1)+','+ty))for(let j=0;j<T;j++){const n=nz(py+j,tx);
    for(let i=0;i<n;i++)helai(px+i,py+j);}
  if(!jalan.has((tx+1)+','+ty))for(let j=0;j<T;j++){const n=nz(py+j,tx+99);
    for(let i=0;i<n;i++)helai(px+T-1-i,py+j);}
  if(!jalan.has(tx+','+(ty-1)))for(let i=0;i<T;i++){const n=nz(px+i,ty+200);
    for(let j=0;j<n;j++)helai(px+i,py+j);
    P(g,'#4f391f',px+i,py+n);}                                    // rumput menaungi bibir jalan
  if(!jalan.has(tx+','+(ty+1)))for(let i=0;i<T;i++){const n=nz(px+i,ty+300);
    for(let j=0;j<n;j++)helai(px+i,py+T-1-j);
    P(g,campur(NR[1],SS.hi2,0.22),px+i,py+T-n);}                  // ujung helai kena cahaya
}
let RIMBA={id:'',c:null};                                  // rimba terpanggang, per musim
function catRimba(g,SS){
  /* --- tepi HUTAN HUJAN di sepanjang atas (backdrop berlapis) --- */
  const J=SS.jungle;
  /* Tiga baris gumpal, dari jauh-gelap ke dekat-terang. Dipanggang sekali
     per musim: buildBG3 dipanggil tiap ~6 menit, rimbanya tidak berubah. */
  if(RIMBA.id!==SS.id){
    const gp=[];
    for(const [y,r,jr,k,b] of [[5,11,13,-0.42,1],[12,10,12,-0.16,2],[18,8,11,0.02,3]])
      for(let i=0,x=-4;x<W+8;i++,x+=jr)
        gp.push({x:x+(_acak(i,b,31)-.5)*6,y:y+(_acak(i,b,32)-.5)*5,r:r*(0.85+0.35*_acak(i,b,33)),k,s:i*3+b});
    RIMBA={id:SS.id,c:gumpalDaun(W,30,gp,J,0.25)};
  }
  P(g,J[0],0,0,W,30);
  for(let x=6;x<W;x+=17){const o=Math.floor(_acak(x,1,34)*8);        // batang di sela rimba
    P(g,campur(J[0],'#4a3222',0.55),x+o,20,3,11);P(g,campur(J[0],'#7a5636',0.55),x+o,20,1,11);}
  g.drawImage(RIMBA.c,0,0);
  P(g,'rgba(6,14,10,.40)',0,30,W,2);P(g,'rgba(6,14,10,.20)',T,32,W-2*T,3);  // bayang dasar hutan

}
function buildBG3(){
  const g=bg3c, SS=SN();                                  // SS = palet musim aktif
  const NT=nadaTanah(SS), NR=nadaRumput(SS), warnaRumput=(x,y)=>NR[RUMPUT[y*W+x]];
  P(g,SS.floor,0,0,W,H);                                  // dasar rumput gelap
  hamparan(g,RUMPUT,NR,T,2*T,W-2*T,(ROWS-3)*T);           // lapangan sekali cat, tanpa kisi petak
  /* tanah & sawah (baris 0-1 = fasad, digambar terpisah setelah ini) */
  for(let ty=2;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    const px=tx*T,py=ty*T,r=rnd(tx,ty)%16,cell=MAP3[ty][tx];
    if(cell==='#'&&(tx===0||tx===COLS-1||ty>=ROWS-1)){     // PINGGIR peta = PAGAR KAYU (menghadap ke dalam)
      const PD='#3f2a1a',PB='#7a5233',PR='#8d6340',PH='#bf9060';
      P(g,SS.floor,px,py,T,T);                                         // tanah gelap di luar pagar
      /* GERBANG HUTAN: pagar DIBUKA di sini. Tanpa bukaan yang kelihatan,
         pemain cuma mendapat spanduk di depan pagar yang utuh — ia tak punya
         cara tahu bahwa ada jalan keluar di situ. */
      if(tx===COLS-1&&ty===EAST_GATE.y){
        P(g,'#7a5c3a',px,py,T,T);P(g,'#6e5233',px,py+T-2,T,2);         // jalur menembus
        P(g,'#886847',px,py+4,T,T-8);                                  // lajur terpadatkan
        P(g,PD,px+1,py-2,8,5);P(g,PB,px+2,py-2,5,4);P(g,PH,px+2,py-2,5,1);   // tiang atas
        P(g,PD,px+1,py+T-3,8,5);P(g,PB,px+2,py+T-3,5,4);P(g,PH,px+2,py+T-3,5,1); // tiang bawah
        continue;
      }
      if(tx===0&&ty===WEST_GATE.y){                                    // gerbang sawah: cermin gerbang hutan
        P(g,'#7a5c3a',px,py,T,T);P(g,'#6e5233',px,py+T-2,T,2);
        P(g,'#886847',px,py+4,T,T-8);
        P(g,PD,px+7,py-2,8,5);P(g,PB,px+9,py-2,5,4);P(g,PH,px+9,py-2,5,1);
        P(g,PD,px+7,py+T-3,8,5);P(g,PB,px+9,py+T-3,5,4);P(g,PH,px+9,py+T-3,5,1);
        continue;
      }
      if(ty>=ROWS-1){                                                  // BAWAH: rel mendatar, sorot di sisi ATAS
        P(g,PD,px,py+3,T,4);P(g,PR,px,py+2,T,4);P(g,PH,px,py+2,T,1);
        P(g,PD,px,py+10,T,4);P(g,PR,px,py+9,T,4);P(g,PH,px,py+9,T,1);
        P(g,PB,px+2+(tx*5)%7,py+4,6,1);P(g,PB,px+4+(tx*3)%6,py+11,5,1);              // serat
        if(tx%2===0){                                                  // tiang bertudung, berpaku
          P(g,'rgba(10,20,12,.30)',px+10,py+1,2,T-1);
          P(g,PD,px+4,py-1,6,T+1);P(g,PB,px+5,py,4,T);P(g,PH,px+5,py,1,T);P(g,PR,px+6,py,1,T);
          P(g,'#d9ab78',px+4,py-1,6,1);P(g,PH,px+5,py,4,1);
          P(g,'#c9d3e2',px+7,py+4,1,1);P(g,'#c9d3e2',px+7,py+11,1,1);}
      }else if(tx===0){        // KIRI: pagar membujur → dari atas hanya SATU rel tipis; muka kanan (ke lapangan) membayang
        P(g,PD,px+8,py,5,T);                                           // massa rel (tipis, 5px)
        P(g,PH,px+8,py,1,T);                                           // kilau tepi luar
        P(g,'#8d6a44',px+9,py,2,T);                                    // permukaan atas kena cahaya
        P(g,'#5f4128',px+11,py,2,T);                                   // muka menghadap lapangan (membelakangi cahaya)
        if(ty%2===0){                                                  // tiang: tutup atas sedikit lebih lebar
          P(g,PD,px+7,py+4,7,8);P(g,PB,px+8,py+4,4,7);
          P(g,PH,px+8,py+4,4,1);P(g,'#5f4128',px+11,py+5,2,6);}
      }else{                   // KANAN: cermin — muka kiri (ke lapangan) justru kena cahaya, sisi luar gelap
        P(g,PD,px+3,py,5,T);                                           // massa rel (tipis, 5px)
        P(g,'#7a5636',px+3,py,2,T);                                    // muka menghadap lapangan (kena cahaya)
        P(g,'#8d6a44',px+5,py,2,T);P(g,PH,px+5,py,1,T);                // permukaan atas
        P(g,'#3a2817',px+7,py,1,T);                                    // sisi luar gelap
        if(ty%2===0){
          P(g,PD,px+2,py+4,7,8);P(g,PB,px+5,py+4,3,7);
          P(g,'#7a5636',px+3,py+4,2,7);P(g,PH,px+4,py+4,4,1);}
      }
    }else if(cell==='#'){                                  // bedengan: tanah dibajak & disiram (tanaman = animasi di atasnya)
      guludan(g,px,py,NT);
    }else if(OUT_PATH.has(tx+','+ty)){
      catJalan(g,tx,ty,OUT_PATH,NR,SS,RUMPUT);
    }else{
      /* rumpun rumput: lima helai pendek, sama ukurannya di seluruh lapangan */
      const gr=_acak(tx,ty,21), bx=px+2+Math.floor(_acak(tx,ty,22)*9), by=py+4+Math.floor(_acak(tx,ty,23)*8);
      if(gr<0.30){
        P(g,NR[0],bx,by+3,6,1);
        P(g,SS.mid,bx,by+1,1,2);P(g,SS.mid,bx+2,by,1,3);P(g,SS.mid,bx+4,by+1,1,2);
        P(g,SS.hi2,bx+2,by-1,1,1);P(g,SS.hi,bx+1,by+2,1,1);P(g,SS.hi,bx+3,by+1,1,2);P(g,SS.hi2,bx+5,by,1,1);
      }else if(gr>0.93&&season!==3){                                   // bunga padang, bertiga
        const bw=gr>0.965?'#efe9d2':'#e8c552';
        for(const [ox,oy] of [[0,0],[4,2],[1,5]]){
          P(g,SS.mid,bx+ox,by+oy+1,1,2);P(g,bw,bx+ox-1,by+oy,3,1);P(g,bw,bx+ox,by+oy-1,1,1);
          P(g,'#c98a2e',bx+ox,by+oy,1,1);}
      }
      // dekor tepi jalur: batu kecil acak + jamur mungil (hanya petak bersebelahan jalan)
      if(OUT_PATH.has((tx-1)+','+ty)||OUT_PATH.has((tx+1)+','+ty)||
         OUT_PATH.has(tx+','+(ty-1))||OUT_PATH.has(tx+','+(ty+1))){
        const d=rnd(tx+2,ty+9)%12;
        if(d<3){                                                       // batu kecil bulat
          const sx=px+3+((d*4)%9),sy=py+7+((d*3)%6);
          P(g,'#43403a',sx,sy+3,3,1);P(g,'#787e84',sx,sy+1,3,2);
          P(g,'#787e84',sx+1,sy,1,1);P(g,'#9aa0a5',sx,sy+1,1,1);P(g,'#565c62',sx,sy+2,3,1);
        }else if(d<5){                                                 // jamur mungil
          const sx=px+4+((d*5)%8),sy=py+5+((d*2)%8);
          P(g,'#25321d',sx,sy+3,3,1);                                  // bayang
          P(g,'#efe7d2',sx+1,sy+2,1,2);                                // batang
          P(g,'#b7362a',sx,sy,3,2);P(g,'#df5648',sx,sy,3,1);          // tudung merah
          P(g,'#f0ead8',sx+1,sy,1,1);                                  // bintik putih
        }
      }
    }
  }
  /* papan bedeng, di sisi yang berbatasan dengan lapangan */
  for(let ty=2;ty<ROWS-1;ty++)for(let tx=1;tx<COLS-1;tx++){
    if(MAP3[ty][tx]!=='#')continue;
    papanBedeng(g,tx*T,ty*T,MAP3[ty-1][tx]!=='#',MAP3[ty+1][tx]!=='#',MAP3[ty][tx-1]!=='#',MAP3[ty][tx+1]!=='#');
  }
  /* --- KOLAM: tepian membulat TAK BERATURAN (bukan segi empat).
         Lebar tiap baris = profil oval + deviasi acak deterministik. --- */
  (function(){
    const px=POND.x*T, py=POND.y*T, pw=POND.w*T, ph=POND.h*T;
    const cxp=(pw-1)/2, cyp=(ph-1)/2;
    /* radius berubah menurut SUDUT → tepi bergelombang di seluruh keliling,
       bukan sekadar persegi yang dibulatkan sudutnya */
    const wob=a=>1+0.13*Math.sin(a*3+1.3)+0.08*Math.sin(a*5-0.6)+0.05*Math.sin(a*7+2.1);
    const rel=(x,y)=>{const dx=(x-cxp)/(pw/2), dy=(y-cyp)/(ph/2);
      return Math.hypot(dx,dy)/wob(Math.atan2(dy,dx));};
    const spanAt=(j,lim)=>{let l=-1,r=-1;
      for(let i=0;i<pw;i++)if(rel(i,j)<=lim){if(l<0)l=i;r=i;}
      return l<0?null:[l,r-l+1];};
    /* Dicat per piksel menurut jarak ke tepi. Airnya kini MAKIN GELAP KE
       TENGAH: tepi dangkal memperlihatkan pasir, tengahnya dalam — dulu
       terbalik, sehingga kolamnya terbaca cembung. Tepi atas berupa dinding
       tanah yang menaungi air; bibir bawah menangkap buih. */
    const AIR=['#5fb3a8','#3f97a0','#2c7d92','#226782','#1b5470','#174862'];
    const lm=(x,y)=>rel(x,y)+(derau(px+x,py+y,7,83)-.5)*0.07;
    for(let y=-7;y<ph+7;y++)for(let x=-8;x<pw+8;x++){
      const d=lm(x,y); if(d>1.24)continue;
      let c;
      if(d>1.17)c=campur(warnaRumput(px+x,py+y),'#4a3a22',.45);          // rumput basah
      else if(d>1.00)c=y<cyp?(d>1.09?'#80633d':'#66492b'):(d>1.09?'#80633d':'#93744a');
      else{
        c=AIR[d>.92?0:d>.80?1:d>.62?2:d>.42?3:d>.22?4:5];
        if(lm(x,y-2)>1)c='#3b2c1e';                                      // dinding tanah tepi atas
        else if(lm(x,y-5)>1)c='#1c4a5c';                                 // bayangan tepi di air
        else if(lm(x,y+1)>1)c='#a8dcd2';                                 // buih di bibir bawah
      }
      P(g,c,px+x,py+y);
    }
    PONDIN.length=0;                                                    // buildBG3 bisa dipanggil ulang
    for(let j=0;j<ph;j++)PONDIN.push(spanAt(j,0.88));                    // batas air utk ikan & pantulan
    for(const [x,y,l] of [[9,21,3],[35,22,4],[22,26,3],[40,13,2],[7,13,2]])  // pasir & kerikil dasar
      if(lm(x,y)<.9){P(g,'#6fbfae',px+x,py+y,l,1);P(g,'#2f7f8c',px+x+1,py+y+1,l,1);}
    /* batu tepi: bulat, empat nada, ukuran berselang, sebagian berlumut */
    const BT={h:'#c3cad2',m:'#939ba6',d:'#666e7a',o:'#3f4651',l:SS.hi2,L:SS.hi};
    const BB=[['.hhm..','hhmmd.','hmmmdd','mmdddo','.oooo.'],['.hm.','hmmd','mddo','.oo.'],['.llhm.','lLmmd.','Lmmmdd','mmdddo','.oooo.']];
    for(const [a,b] of [[.15,0],[.62,1],[1.0,2],[1.75,1],[2.25,0],[2.8,1],[3.25,2],[3.8,1],[4.45,1],[5.05,0],[5.45,1],[5.95,1]]){
      const w=wob(a)*1.08, x=px+Math.round(cxp+Math.cos(a)*w*pw/2), y=py+Math.round(cyp+Math.sin(a)*w*ph/2);
      const q=BB[b];P(g,'rgba(12,24,20,.35)',x-(q[0].length>>1)+1,y+(q.length>>1)+1,q[0].length,1);
      gbr(g,x-(q[0].length>>1),y-(q.length>>1),q,BT);
    }
    /* gelagah: helai melengkung bertangkai cokelat, ikut warna musim */
    const gelagah=(x,y,n)=>{for(let i=0;i<n;i++){
      const tg=7+((i*5+x)%5), ar=i<n/2?-1:1;
      for(let k=0;k<tg;k++)P(g,k>tg-3?SS.hi2:k>2?SS.hi:SS.mid,x+i*2+Math.round(ar*(k/tg)*(k/tg)*2),y-k);
      if(i%2){const xx=x+i*2+Math.round(ar*((tg-1)/tg)*((tg-1)/tg)*2);P(g,'#8a5a30',xx,y-tg-2,1,3);P(g,'#c08a58',xx,y-tg-2,1,1);}}};
    gelagah(px+1,py+7,4);gelagah(px+pw-8,py+7,3);gelagah(px+8,py+ph+1,3);gelagah(px+pw-14,py+ph+1,4);
  })();
  /* kaki pagar: bayangan tipis ke arah lapangan + rumput liar, agar pagar membumi */
  for(let tx=1;tx<COLS-1;tx++){
    P(g,'rgba(0,0,0,.18)',tx*T,(ROWS-1)*T-2,T,2);                     // bayang pagar bawah
    if(tx%3===0)P(g,SS.dots[1],tx*T+3+((tx*5)%8),(ROWS-1)*T-4,3,3);   // rumput liar
    if(tx%4===1)P(g,SS.dots[2],tx*T+7+((tx*3)%5),(ROWS-1)*T-3,2,2);}
  for(let ty=2;ty<ROWS-1;ty++){
    P(g,'rgba(0,0,0,.18)',T,ty*T,2,T);                                // bayang pagar kiri
    P(g,'rgba(0,0,0,.18)',(COLS-1)*T-2,ty*T,2,T);                     // bayang pagar kanan
    if(ty%3===0){P(g,SS.dots[1],T+1,ty*T+5+((ty*3)%6),3,3);
                 P(g,SS.dots[1],(COLS-1)*T-4,ty*T+4+((ty*5)%7),3,3);}}
  catRimba(g,SS);
  /* --- GEDUNG markas modern: berdiri di lapangan (± kolom 8-16) --- */
  (function(){
    const bx=8*T, bw=9*T, right=bx+bw;
    P(g,'rgba(0,0,0,.32)',bx+4,31,bw-2,3);                            // bayang rapat di kaki gedung
    P(g,'rgba(0,0,0,.15)',bx+1,34,bw+4,3);                            // lalu melunak ke tanah
    const B=ramp('#5c6470');
    P(g,B.base,bx,4,bw,28);                                          // badan beton
    P(g,campur(B.base,B.hi,0.35),bx,7,bw,9);                         // atas menangkap langit
    P(g,campur(B.base,B.lo,0.35),bx,25,bw,4);P(g,B.lo,bx,29,bw,3);   // pangkal meredup bertahap
    for(let x=bx+15;x<right;x+=14){P(g,campur(B.base,B.lo,0.45),x,7,1,22);P(g,campur(B.base,B.hi,0.55),x+1,7,1,22);} // nat panel
    P(g,campur(B.base,B.lo,0.45),bx,17,bw,1);P(g,campur(B.base,B.hi,0.5),bx,18,bw,1);
    P(g,'#474e58',right,5,4,27);P(g,'#3a404a',right,5,4,1);          // sisi kanan (kesan 3D)
    P(g,'#2f353d',right+3,6,1,26);                                   // tepi terjauh
    P(g,'#3c424b',bx-2,0,bw+6,5);P(g,'#6a737f',bx-2,0,bw+6,1);P(g,'#525a65',bx-2,1,bw+6,2);
    P(g,'#2b3038',bx-2,5,bw+6,1);P(g,'rgba(12,16,26,.30)',bx,6,bw,2); // parapet + bayangnya di dinding
    const kaca=(x,y)=>{
      P(g,'#2a303a',x-1,y-1,13,10);                                  // kusen
      for(let j=0;j<8;j++)P(g,['#6fa9c9','#5f9abd','#4f89ae','#43799d','#3a6b8d','#335f7f','#2d5471','#284a65'][j],x,y+j,11,1);
      for(let j=0;j<8;j++){P(g,'rgba(214,238,250,.42)',x+7-j+(j>6?1:0),y+j,j>6?1:2,1);  // pantulan miring
        if(j<6)P(g,'rgba(214,238,250,.22)',x+10-j,y+j,1,1);}
      P(g,'#2a303a',x+5,y,1,8);                                      // palang tengah
      P(g,'#8a929c',x-2,y+8,15,1);P(g,'rgba(12,16,26,.30)',x-1,y+9,13,1);};  // ambang + bayang
    [bx+3,bx+18,right-29,right-14].forEach(x=>{kaca(x,8);kaca(x,20);});
    const dx=11*T+8, dw=2*T, dm=dx+(dw>>1);                           // pintu kaca modern tengah, dua petak
    P(g,'#3a414b',dx-2,4,dw+4,28);P(g,'#23272e',dx,10,dw,22);        // portal + kaca abu gelap
    P(g,'rgba(88,98,110,0.30)',dx+2,12,dw-4,18);                     // pantulan kaca abu transparan (bukan lampu terang)
    for(let x=dx+2;x<dx+dw-2;x+=5)P(g,'rgba(150,170,190,.10)',x,12,1,18);
    P(g,'#20242b',dm-1,10,2,22);P(g,'#8f9aa8',dm-4,20,2,3);P(g,'#8f9aa8',dm+3,20,2,3); // pembagi + gagang abu
    P(g,'#9aa2ac',dx-4,4,dw+8,2);P(g,'#8a929c',dx-4,6,dw+8,1);       // kanopi beton datar
    P(g,'#6e7680',dx-4,7,dw+8,1);
    P(g,'rgba(0,0,0,.28)',dx-3,8,dw+6,2);                            // kanopi menaungi pintu
    P(g,'#8a929c',dx-6,32,dw+12,4);P(g,'#9aa2ac',dx-6,32,dw+12,1);   // teras/apron beton
    P(g,'#5f666f',dx-6,35,dw+12,1);
    /* selubung gelap: gedungnya beton tua, tetap redup di siang hari */
    const redup='rgba(14,20,32,'+(0.24-0.14*daylight.lamp).toFixed(3)+')';
    P(g,redup,bx-2,0,bw+6,6);P(g,redup,bx,6,bw+4,26);P(g,redup,dx-6,32,dw+12,4);
  })();
}
buildBG3();

/* --- perabot & animasi AREA LUAR --- */
FURN=[];anims=[];
/* AREA SAMPLING — menara pengawas kebakaran (fire lookout): rangka kayu tinggi + kabin kaca */
KILAU_KINI=KILAU_BARA;                       /* menara ini hidup di hutan terbakar */
const ksaT=furn(TOOLS[3].rect,44,(g,w,h)=>{
  const yTop=27, yBot=h-2;
  contact(g,8,h-3,28);
  const lx=y=>Math.round(16-(16-10)*(y-yTop)/(yBot-yTop));    // kaki kiri 16→10
  const rx=y=>Math.round(32+(38-32)*(y-yTop)/(yBot-yTop));    // kaki kanan 32→38
  for(let y=yTop;y<h;y++){const f=(y-yTop)/(h-yTop);          // kawat penambat (guy wires)
    P(g,'rgba(50,42,32,.35)',Math.round(15-15*f),y,1,1);P(g,'rgba(50,42,32,.35)',Math.round(33+14*f),y,1,1);}
  const yb0=yTop,step=(yBot-yb0)/3;                            // silang penguat 3 panel
  for(let p=0;p<3;p++){const ya=Math.round(yb0+p*step),yc=Math.round(yb0+(p+1)*step);
    for(let y=ya;y<=yc;y++){const f=(y-ya)/(yc-ya);
      P(g,KAYU[4],Math.round(rx(ya)+(lx(yc)-rx(ya))*f),y,2,1);   // yang di belakang lebih gelap
      P(g,KAYU[3],Math.round(lx(ya)+(rx(yc)-lx(ya))*f),y,2,1);}}
  P(g,KAYU[3],21,yTop,6,yBot-yTop);P(g,'#1f1510',22,yTop,4,yBot-yTop);   // tangga
  for(let y=yTop+2;y<yBot;y+=3){P(g,KAYU[0],22,y,4,1);}
  for(let p=0;p<3;p++){const ya=Math.round(yb0+p*step);
    P(g,KAYU[1],lx(ya),ya,rx(ya)-lx(ya)+3,1);P(g,KAYU[4],lx(ya),ya+1,rx(ya)-lx(ya)+3,1);}  // pengikat mendatar
  for(let y=yTop;y<=yBot;y++)for(const q of [lx(y),rx(y)]){
    P(g,KAYU[2],q,y,3,1);P(g,KAYU[0],q,y,1,1);P(g,KAYU[4],q+2,y,1,1);}   // kaki utama 3 px
  P(g,'#7f8896',lx(yBot)-1,yBot-1,5,3);P(g,'#7f8896',rx(yBot)-1,yBot-1,5,3);  // umpak batu
  /* --- KABIN --- */
  P(g,KAYU[1],6,21,36,1);P(g,KAYU[2],6,22,36,2);P(g,KAYU[4],6,24,36,2);  // balkon
  for(let x=9;x<42;x+=5)P(g,KAYU[3],x,22,1,2);
  P(g,KAYU[2],11,9,26,12);P(g,KAYU[3],11,18,26,1);P(g,KAYU[4],35,9,2,12); // dinding papan
  P(g,'#1f2a36',13,10,22,8);
  P(g,'#7fb0cc',14,10,20,4);P(g,'#b5dcee',14,10,20,1);P(g,'#ffd98a',14,14,20,3);P(g,'#fff0c0',14,14,20,1);  // kaca: langit di atas, lampu di bawah
  P(g,'#5a4030',19,13,3,4);P(g,'#5a4030',28,14,4,3);             // siluet meja & teropong
  for(const x of [13,18,23,24,29,34])P(g,KAYU[1],x,10,1,8);
  for(let x=6;x<43;x+=5){P(g,KAYU[1],x,17,1,5);}
  P(g,KAYU[0],6,16,36,1);P(g,KAYU[3],6,19,36,1);                 // pagar balkon
  spill(g,10,20,28,2,'255,221,150',.18);
  for(let yy=0;yy<9;yy++){const hw=4+yy*2.2, x0=Math.round(24-hw), lw=Math.round(hw*2);   // atap sirap limas
    P(g,yy%3===2?'#5a2c22':'#96503a',x0,yy,lw,1);P(g,yy%3===2?'#7a3d2e':'#c47a58',x0,yy,Math.round(lw*.42),1);
    if(yy%3!==2)for(let x=x0+2+(yy>>1)%3;x<x0+lw-1;x+=5)P(g,'#6e3a2c',x,yy,1,1);}
  P(g,'#2e1712',5,9,38,1);
  /* --- kotak alat di antara kakinya --- */
  P(g,BAJA[3],17,h-12,14,11);P(g,BAJA[1],17,h-12,14,2);P(g,BAJA[0],17,h-12,14,1);P(g,BAJA[4],29,h-10,2,9);
  P(g,'#d9ac5c',19,h-8,4,3);P(g,'#141a24',25,h-8,3,4);P(g,'#8fd45e',20,h-7,1,1);
  gradeHangus(g,w,h,0.42);   // kayu segar di hutan hangus = benda dari dunia lain
});
/* Menara berdiri di HUTAN, bukan di area luar: pendaftarannya menyusul di
   FURNS[3]/ANIMS[3], bukan ke daftar area luar ini. */
KILAU_KINI=KILAU_HANGAT;                     /* sisa area luar: matahari */
const ksaAnim={fn:(g,t)=>{                                  // beacon atap + jendela kabin berdenyut
  if(Math.floor(t/600)%2)P(g,'#ff5a4a',ksaT.px+23,ksaT.py-1,2,2);                        // beacon merah puncak
  P(g,`rgba(255,221,150,${(0.22+0.18*Math.sin(t/1400)).toFixed(2)})`,ksaT.px+14,ksaT.py+14,20,3); // jendela
}};
/* COOPERSTOWN — tiang papan-nama jalan (kompak, tiap papan beda warna) */
const navT=furn(TOOLS[5].rect,24,(g,w,h)=>{
  const cxp=24;
  const sign=(cy,dir,label,col,hi)=>{                       // papan panah kecil berwarna
    const bw2=17,tip=4;
    if(dir<0){
      P(g,'#12222a',cxp-bw2-tip-1,cy-1,bw2+tip+2,8);        // outline gelap
      for(let i=0;i<tip;i++){const hh=Math.round((i+1)/tip*3);P(g,col,cxp-bw2-tip+i,cy+3-hh,1,2*hh+1);}
      P(g,col,cxp-bw2,cy,bw2,6);P(g,hi,cxp-bw2,cy,bw2,1);P(g,campur(col,'#0a1420',.35),cxp-bw2-2,cy+5,bw2+2,1);
      drawText(g,label,cxp-bw2+1,cy+1,'#f2fbff');
    }else{
      P(g,'#12222a',cxp-1,cy-1,bw2+tip+2,8);
      for(let i=0;i<tip;i++){const hh=Math.round((tip-i)/tip*3);P(g,col,cxp+bw2+i,cy+3-hh,1,2*hh+1);}
      P(g,col,cxp,cy,bw2,6);P(g,hi,cxp,cy,bw2,1);P(g,campur(col,'#0a1420',.35),cxp,cy+5,bw2+2,1);
      drawText(g,label,cxp+1,cy+1,'#f2fbff');
    }
  };
  P(g,'rgba(0,0,0,.28)',19,h-3,10,2);                      // bayangan kontak
  silinder(g,21,3,6,h-5,['#8fd0b0','#4f9a7c','#33725c','#235242','#17382e']);   // tiang besi
  P(g,'#f4d592',22,0,4,1);P(g,'#d9ac5c',21,1,6,2);P(g,'#8a6432',21,3,6,1);     // mahkota kuningan
  P(g,'#4f9a7c',20,h-7,8,1);P(g,'#235242',20,h-6,8,2);
  sign(6, +1,'TOWN','#1f7d86','#2fa1ab');                  // teal
  sign(14,-1,'CAFE','#b5643a','#d1834f');                  // cokelat-oranye
  sign(22,+1,'FARM','#4a8f3a','#67b04c');                  // hijau
  P(g,'#8f97a4',18,h-4,12,1);P(g,'#6c7482',17,h-3,14,2);P(g,'#4a5160',17,h-1,14,1);   // alas batu
  P(g,'#4a5160',22,h-3,1,2);P(g,'#4a5160',27,h-3,1,2);
});
FURN.push(navT);
anims.push({fn:(g,t)=>{                                     // lampu surya kecil di puncak tiang
  P(g,`rgba(255,224,150,${(0.5+0.5*(0.5+0.5*Math.sin(t/700))).toFixed(2)})`,navT.px+23,navT.py+2,2,2);
}});
/* orang-orangan sawah (dekor, berdiri di petak sawah tengah-bawah) */
const scarecrow=furn({x:11,y:13,w:1,h:1},14,(g,w,h)=>{
  contact(g,4,h-3,8,.8);
  P(g,KAYU[2],7,15,2,h-17);P(g,KAYU[0],7,15,1,h-17);           // tiang
  gbr(g,1,0,['.....aabb.....','....aaabbc....','....rrrrrr....','.aaabbbbbbccc.','...cffffffc...','....fkffkg....','....ffffgg....','.....fmmg.....',
             's.RRrRRRrRrr.s','sSRRrRRRrRrrSs','SsrrrrrrrrrrsS','s..RRrRRrRr..s','...RRrRRrRr...','...rrrrrrrr...','...uuuyyuuu...','...uUuuuUuu...','...s.sSs.Ss...'],
    {a:'#ffe09a',b:'#e0b45a',c:'#a87c3a',r:'#a83a30',R:'#dd6a52',f:'#f0dcae',g:'#cbb080',k:'#3a2418',m:'#a0503a',
     s:'#e8c56a',S:'#c09a48',u:'#3f5f8a',U:'#5a80b0',y:'#f4d592'});
});
FURN.push(scarecrow);
/* pepohonan mengisi lapangan (furnitur, urut kedalaman) — kanopi menyesuaikan ukuran kanvas */
const treePaint=(seed,opt)=>(g,w,h)=>{
  const S=SN(), o=opt||{};                                           // palet ikut musim
  const th=o.trunk||14, ch=h-th;                                     // tinggi batang · tinggi tajuk
  const ac=n=>_acak(seed,n,77), cx=w>>1;
  /* BATANG: masuk ke dalam tajuk (bukan berhenti di tepinya, yang dulu membuat
     tajuk tampak melayang), sedikit melengkung, dan mekar menjadi akar. */
  const tw=o.trunk<14?2:w>40?6:4, lg=((seed%5)-2)*(o.trunk<14?0.5:1);
  const K={hi:'#8f6a46',b:'#6a4a30',lo:'#4a3222',out:'#33221a'};
  P(g,'rgba(0,0,0,.18)',cx-(w>>2)-1,h-3,(w>>1)+2,3);                 // bayang akar
  const mula=ch-Math.round(ch*0.30), pj=h-1-mula;
  for(let j=0;j<=pj;j++){
    const t=j/pj, off=Math.round(lg*(1-t)*(1-t)*1.6);
    const mekar=t>0.82?Math.round((t-0.82)*(tw>4?16:11)):0;          // pangkal melebar
    const l=cx-(tw>>1)+off-mekar, lb=tw+mekar*2;
    P(g,K.b,l,mula+j,lb,1);
    P(g,K.hi,l,mula+j,Math.max(1,(tw>>2)+(mekar>1?1:0)),1);          // sisi kena cahaya
    P(g,K.lo,l+lb-Math.max(1,(tw>>1)-1),mula+j,Math.max(1,(tw>>1)-1),1);
  }
  if(tw>2)for(let k=0;k<(tw>4?3:2);k++)                              // alur kulit kayu
    P(g,K.lo,cx-(tw>>1)+1+(k%2),ch+2+k*4,1,2);
  P(g,K.lo,cx-(tw>>1)-1,ch-1,tw+3,2);P(g,K.out,cx-(tw>>1)-1,ch-2,tw+3,1);   // tajuk menaungi batang
  /* TAJUK: gumpal pinggir melingkar, lalu isi. Jumlah & sudutnya dari benih,
     jadi tiap pohon berbeda bentuk tanpa menyimpan satu pun gambar. */
  const gp=[], rx=w/2, ry=ch/2, nk=w>40?8:w>20?6:4;
  const rr=w>40?rx*0.42:w>20?rx*0.46:rx*0.56;
  for(let i=0;i<nk;i++){
    const a=(i+ac(i)*0.55)/nk*6.283+seed, r=rr*(0.86+0.24*ac(i+20));
    gp.push({x:rx+Math.cos(a)*(rx-r-0.5),y:ry+Math.sin(a)*(ry-r*0.86-0.5),r,s:seed+i});
  }
  gp.push({x:rx,y:ry*0.98,r:rx*0.56,s:seed+31});                     // inti: menutup lubang
  if(w>20)gp.push({x:rx*0.74,y:ry*0.72,r:rr*0.92,k:0.12,s:seed+41},  // bahu tersorot
                  {x:rx*1.24,y:ry*1.12,r:rr*0.86,k:-0.04,s:seed+43});
  if(w<=20){gp.length=0;                                             // anakan: tiga gumpal bertumpuk
    gp.push({x:7+ac(1)*2,y:6.5,r:5.6,s:seed},{x:5.8,y:12.5,r:5.4,s:seed+1},{x:10,y:14,r:5.6,s:seed+2});}
  const daun=gumpalDaun(w,ch,gp.map(q=>({...q,k:(q.k||0)-0.13})),nadaDaun(S),0.95);
  g.drawImage(daun,0,0);
  /* MANGGA berbuah saat kemarau & musim panen (di luar itu hanya berdaun) */
  if(o.mangga&&!o.petik&&(season===1||season===2)){
    const isi=daun.getContext('2d').getImageData(0,0,w,ch).data;
    const buah=[];                                                   // tersebar, tak pernah berdempet
    for(let k=0;k<60&&buah.length<6;k++){
      const x=5+Math.floor(ac(100+k)*(w-11)), y=8+Math.floor(ac(200+k)*(ch-15));
      if(isi[((y+4)*w+x+3)*4+3]<200||isi[(y*w+x-1)*4+3]<200)continue;
      if(buah.some(b=>Math.hypot(b[0]-x,b[1]-y)<7))continue;
      buah.push([x,y]);
      const M=S.id==='GUGUR'?['#7d9a35','#b7c24e','#e6e59a','#4d6522']   // di tajuk jingga buahnya hijau
                            :['#d8922c','#f0b944','#fbe6a0','#8f5a16'];
      P(g,S.mass,x+1,y-2,1,2);P(g,S.mass,x+1,y+4,3,1);P(g,S.mass,x+3,y+2,1,2);  // tangkai + bayang di daun
      P(g,M[0],x,y,3,3);P(g,M[1],x,y,2,2);P(g,M[2],x,y,1,1);
      P(g,M[0],x+1,y+3,1,1);P(g,M[3],x+2,y+2,1,1);}
  }
};
const TREEF=[];
OUT_TREES.forEach(t=>{                    // besar: 3 petak · biasa: 2 petak · anakan: 1 petak & pendek
  const rect=t.sap?{x:t.x,y:t.y,w:1,h:1}
            :t.big?{x:t.x-1,y:t.y,w:3,h:1}:{x:t.x,y:t.y,w:2,h:1};
  const oy=t.sap?14:t.big?42:28;
  const opt={trunk:t.sap?8:14, mangga:!!t.mangga};
  const f=furn(rect,oy,treePaint(t.s,opt),tepiPohon);
  FURN.push(f);TREEF.push({f,s:t.s,opt});
});
function catPohon(T){const c=T.f.canvas,g=c.getContext('2d');
  g.clearRect(0,0,c.width,c.height);treePaint(T.s,T.opt)(g,c.width,c.height);
  poles(g,c,T.f.tepi,T.f.rona);}
function repaintTrees(){TREEF.forEach(catPohon);}                    // gambar ulang kanopi saat musim berganti
/* --- pohon mangga bisa dipetik; buahnya kembali setelah setengah jam --- */
const MANGGA=TREEF.filter(T=>T.opt.mangga).map((T,i)=>({id:'mangga-'+i,i,T,isMangga:true,name:'POHON MANGGA',color:'#f0b944',rect:{x:T.f.rect.x,y:T.f.rect.y,w:1,h:1},
  get kunci(){return this.ada+'';},
  get ada(){return (season===1||season===2)&&!this.T.opt.petik;},
  get btn(){return this.ada?'PETIK &#9656;':'LIHAT';},
  get desc(){return this.ada?'Dapat '+BARANG.MANGGA.hasil+' mangga':this.T.opt.petik?'Berbuah lagi dalam '+lamaLagi(MANGGA_TUMBUH-(Date.now()-catatan.mangga[this.i])):'Berbuah saat kemarau dan gugur';},
  get ajakan(){return this.ada?'[ENTER] UNTUK MEMETIK':'';},
  get label(){return ['MANGGA',this.ada?'PETIK':'BELUM BERBUAH'];}}));
OUT_TREES.filter(t=>t.mangga).forEach((t,i)=>{
  for(let y=t.y-1;y<=t.y+1;y++)for(let x=t.x-1;x<=t.x+1;x++){const k=x+','+y;
    if(!SOLIDS[2][y*COLS+x]&&!ZONES[2][k]&&!OUT_PATH.has(k))ZONES[2][k]=MANGGA[i];}});
let manggaCek=0;
function segarkanMangga(){
  for(const m of MANGGA){const p=Date.now()-(catatan.mangga[m.i]||0)<MANGGA_TUMBUH;
    if(p!==!!m.T.opt.petik){m.T.opt.petik=p;catPohon(m.T);}}
}
segarkanMangga();
function petikMangga(m){
  if(!m.ada){beep(300,.07,.035,'sine');return;}
  const n=BARANG.MANGGA.hasil, f=m.T.f;
  catatan.mangga=MANGGA.map((_,i)=>i===m.i?Date.now():catatan.mangga[i]||0);tambahTas('MANGGA',n);catatanSimpan();segarkanMangga();
  player.pick={kind:13,t0:performance.now(),fx:f.px+(f.canvas.width>>1),fy:f.py+14,teks:['+'+n+' MANGGA']};
  beep(880,.06,.05);beep(1320,.09,.05,'square',.07);
}
/* --- F: goyangan angin. Pohon dipanggang ke kanvas (statis), jadi kilau daun
       digambar per-frame di atasnya supaya kanopi terasa bergerak. --- */
function drawTreeShimmer(g,t){
  const S=SN();
  for(const T of TREEF){
    const f=T.f, w=f.canvas.width, ch=f.canvas.height-(T.opt.trunk||14);
    if(ch<8)continue;
    const sw=Math.round(1.4*Math.sin(t/1500+T.s));                   // hembusan pelan
    for(let k=0;k<3;k++){
      const a=0.14+0.16*Math.sin(t/760+k*2.1+T.s); if(a<0.18)continue;
      const rx=f.px+3+((k*37+T.s*11)%Math.max(1,w-7));
      const ry=f.py+3+((k*53+T.s*7)%Math.max(1,ch-6));
      g.globalAlpha=a;P(g,S.hi2,rx+sw,ry,2,1);g.globalAlpha=1;
    }
  }
}
/* lentera jalan — menyala saat gelap (glow di anims) */
const lanternPaint=(g,w,h)=>{
  contact(g,2,h-3,11,.8);
  const R=ramp('#3a424f');
  P(g,R.base,6,8,3,h-11);P(g,R.hi,6,8,1,h-11);P(g,R.lo,8,8,1,h-11);  // tiang
  P(g,R.base,5,14,5,1);P(g,R.hi,5,14,2,1);                           // cincin tiang
  P(g,R.base,5,h-6,5,2);P(g,R.hi,5,h-6,2,2);                         // alas bertingkat
  P(g,R.base,4,h-4,7,3);P(g,R.hi,4,h-4,7,1);P(g,R.lo,4,h-2,7,1);
  P(g,R.base,4,7,7,1);P(g,R.hi,4,7,3,1);                             // dudukan lampu
  P(g,'#e9c878',5,2,5,5);P(g,'#fbeab2',5,2,2,4);P(g,'#c8953f',9,3,1,4); // kaca
  P(g,R.lo,4,2,1,5);P(g,R.lo,10,2,1,5);P(g,R.lo,7,2,1,5);            // rangka kaca
  P(g,R.base,3,1,9,1);P(g,R.hi,4,0,5,1);P(g,R.base,9,0,2,1);         // tudung
};
/* Lampu jalan HARUS bersisian dengan jalur, tidak di atasnya. Kelokan jalan
   sempat menaruh (13,13) tepat di tengah jalan dan membuat (13,9) terlantar. */
const lanterns=LANTERNS.map(L=>{
  const f=furn({x:L.x,y:L.y,w:1,h:1},14,lanternPaint);FURN.push(f);return f;});
/* papan info poktan (bisa dibaca — banner memutar pesan) */
const boardF=furn(NOTICE_RECT,14,(g,w,h)=>{
  contact(g,3,h-3,w-6,.9);
  for(const x of [4,w-7]){P(g,KAYU[2],x,17,3,h-18);P(g,KAYU[0],x,17,1,h-18);P(g,KAYU[4],x+2,17,1,h-18);}   // dua tiang
  P(g,KAYU[3],7,22,w-14,2);P(g,KAYU[1],7,22,w-14,1);             // palang
  P(g,KAYU[1],1,4,w-2,15);P(g,KAYU[0],1,4,1,15);P(g,KAYU[3],1,18,w-2,1);P(g,KAYU[3],w-2,4,1,15);          // bingkai
  P(g,'#b98d5c',3,5,w-6,12);P(g,'#8a6238',3,5,w-6,1);P(g,'#cba272',3,16,w-6,1);                            // gabus
  const lbr=(x,y,w2,h2,c,c2)=>{P(g,'rgba(50,28,12,.40)',x+1,y+1,w2,h2);P(g,c,x,y,w2,h2);P(g,c2,x,y+h2-1,w2,1);P(g,'#d9482f',x+(w2>>1),y-1,1,1);P(g,'#ff8a6a',x+(w2>>1),y-1,1,1);};
  lbr(5,7,8,9,'#fffaf0','#cfc8b4');P(g,'#c23a28',6,8,6,1);for(let i=0;i<3;i++)P(g,'#8a8470',6,10+i*2,i===2?4:6,1);
  lbr(15,7,6,6,'#d8f0c0','#a8c890');P(g,'#5fa83c',15,10,6,2);P(g,'#4a94bc',17,7,1,5);P(g,'#c23a28',19,9,1,1);   // peta lapang
  lbr(23,8,5,7,'#dcecfa','#a9bdd2');P(g,'#4676ac',24,9,3,2);P(g,'#7d889b',24,12,3,1);
  P(g,'#ffd98a',15,14,6,2);P(g,'#c8953f',16,15,3,1);
  for(let j=0;j<4;j++){                                          // atap genting
    P(g,['#d98a64','#bf6a48','#a85638','#8a4230'][j],3-j,j,w-6+j*2,1);
    if(j)for(let x=3-j+(j%2)*2;x<w-3+j;x+=4)P(g,'#7a3626',x,j,1,1);}
  P(g,'#f0b48e',4,0,10,1);P(g,'rgba(40,20,10,.45)',2,4,w-4,1);
});
FURN.push(boardF);
/* --- ambience: kupu-kupu, kawanan burung, kabut tipis --- */
anims.push({fn:(g,t)=>{                                     // kupu-kupu + kawanan burung
  const CB=[[5,12,'#f2c94c'],[9,14,'#f2a2c9'],[14,12,'#a2d4f2'],[20,13,'#f0ead8']];
  CB.forEach((b,i)=>{const x=b[0]*T+Math.round(18*Math.sin(t/1400+i*2)),
    y=b[1]*T+Math.round(10*Math.sin(t/900+i)),fl=Math.floor(t/120+i)%2;
    P(g,b[2],x,y,1,1);P(g,b[2],x-1,y-(fl?1:0),1,1);P(g,b[2],x+1,y-(fl?1:0),1,1);
    P(g,'#3a2a20',x,y,1,1);});
  const bp=(t%16000)/16000;                                // kawanan burung lewat tiap ~16 dtk
  if(bp<0.5){const bx=Math.round(bp*2*W),by=3*T+Math.round(6*Math.sin(t/600));
    for(let n=0;n<4;n++){const x=bx-n*10;if(x<0||x>=W)continue;const fl=Math.floor(t/160+n)%2;
      P(g,'rgba(20,26,32,.7)',x,by,1,1);P(g,'rgba(20,26,32,.7)',x-1,by-(fl?1:0),1,1);
      P(g,'rgba(20,26,32,.7)',x+1,by-(fl?1:0),1,1);}}
}});
anims.push({fn:(g,t)=>{                                     // berkas sinar matahari menembus pohon (siang)
  const day=1-daylight.lamp; if(day<0.15)return;
  for(let i=0;i<4;i++){const x0=36+i*92+Math.round(6*Math.sin(t/4200+i));
    const a=(0.045*day*(0.7+0.3*Math.sin(t/2600+i))).toFixed(3);
    g.fillStyle=`rgba(255,246,205,${a})`;
    for(let yy=0;yy<110;yy+=2)g.fillRect(x0+Math.round(yy*0.55),yy,9,2);}
}});
anims.push({fn:(g,t)=>{                                     // daun & kelopak melayang turun
  const LC=['#6fae52','#c9a24a','#e88fb0','#d8c48a'];
  for(let i=0;i<9;i++){const sp=8+(i%4)*3, y=(t/1000*sp+i*61)%(H+20)-10;
    const x=((i*137)%W)+Math.round(11*Math.sin(t/700+i));
    g.fillStyle=LC[i%4];g.fillRect(Math.round(x),Math.round(y),2,1);
    g.fillRect(Math.round(x)+(Math.floor(t/200+i)%2?1:0),Math.round(y)-1,1,1);}
}});
const kunangAnim={fn:(g,t)=>{                               // kunang-kunang saat senja/malam
  const night=Math.min(1,daylight.lamp*1.1); if(night<0.2)return;
  for(let i=0;i<12;i++){
    const x=((i*89)%(W-40))+20+Math.round(16*Math.sin(t/1300+i*1.7));
    const y=5*T+Math.round(5*T*(0.5+0.5*Math.sin(t/900+i)))+Math.round(4*Math.sin(t/400+i));
    const a=night*(0.5+0.5*Math.sin(t/300+i*2)); if(a<0.06)continue;
    g.fillStyle=`rgba(190,240,120,${(0.9*a).toFixed(3)})`;g.fillRect(Math.round(x),Math.round(y),1,1);
    g.fillStyle=`rgba(190,240,120,${(0.28*a).toFixed(3)})`;
    g.fillRect(Math.round(x)-1,Math.round(y),3,1);g.fillRect(Math.round(x),Math.round(y)-1,1,3);}
}};
anims.push(kunangAnim);
/* tanaman tumbuh di bedengan: siklus tumbuh→matang→tanam ulang, daun bertambah, pucuk & buah goyang */
const BED=[];
for(let by=2;by<ROWS-1;by++)for(let bx=1;bx<COLS-1;bx++)
  if(MAP3[by][bx]==='#')BED.push({i:BED.length,x:bx*T,y:by*T,tx:bx,ty:by,s:rnd(bx+1,by+3)});
/* Kunjungan pertama: kebun sudah ditanami menurut musim, umurnya berbeda-beda. */
if(catatan.kebun.length!==BED.length)catatan.kebun=BED.map(b=>{const CS=SN().crops,k=CS[b.s%CS.length];
  return k<0?[-1,0]:[k,Date.now()-Math.round((0.25+(b.s%97)/97*1.3)*BARANG[SAYUR[k]].tumbuh*6e4)];});
/* Umur dihitung dari waktu asli, jadi kebun tetap tumbuh selama permainan ditutup.
   0,9 = ambang sprite matang & bintang panen. Sesudah matang ia menunggu dipetik. */
const bedKind=b=>b?catatan.kebun[b.i][0]:-1;                              // -1 = kosong
const bedGrow=b=>{const [k,t]=catatan.kebun[b.i];return k<0?0:Math.min(1,0.9*(Date.now()-t)/(BARANG[SAYUR[k]].tumbuh*6e4));};

/* --- KEBUN interaktif: berdiri di sisi bedengan lalu tekan aksi. Yang matang
   dipetik ke tas, yang kosong ditanami benih pilihan. Sasarannya petak yang
   dihadapi dino; kalau di sana tak ada pekerjaan, petak terdekat yang matang. --- */
const benihPilih=()=>catatan.benih[catatan.pilih]?catatan.pilih:SAYUR.find(k=>catatan.benih[k])||'';
function bedTuju(){
  const [px,py]=ptile(), [hx,hy]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[player.dir]||[0,0];
  let best=null,bn=-1;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const b=BED_AT[(px+dx)+','+(py+dy)];if(!b)continue;
    const n=(bedKind(b)<0?20:bedGrow(b)>=.9?30:0)+(dx===hx&&dy===hy?15:0)+(dx&&dy?0:2);
    if(n>bn){bn=n;best=b;}}
  return best;
}
const bedKeadaan=b=>!b?'':bedKind(b)<0?'kosong':bedGrow(b)>=.9?'matang':'tumbuh';
const BED_AT={};for(const b of BED)BED_AT[b.tx+','+b.ty]=b;
const bedTool={id:'bed',color:'#7cc45c',isBed:true,
  get kunci(){const b=bedTuju();return b?b.i+bedKeadaan(b)+benihPilih():'';},
  get name(){const b=bedTuju(),s=bedKeadaan(b);return s==='matang'?BARANG[SAYUR[bedKind(b)]].nm+' · SIAP PANEN':s==='tumbuh'?BARANG[SAYUR[bedKind(b)]].nm+' · TUMBUH':'BEDENGAN KOSONG';},
  get btn(){return {matang:'PANEN',tumbuh:'LIHAT'}[bedKeadaan(bedTuju())]||'TANAM';},
  get desc(){const b=bedTuju(),s=bedKeadaan(b),B=BARANG[SAYUR[bedKind(b)]],k=benihPilih();
    return s==='matang'?'Dapat '+B.hasil+' '+B.satuan
      :s==='tumbuh'?'Siap panen sekitar '+lamaLagi(B.tumbuh*6e4-(Date.now()-catatan.kebun[b.i][1]))+' lagi'
      :k?'Tanam '+BARANG[k].nm.toLowerCase()+' · sisa '+catatan.benih[k]+' benih':'Benih habis. Beli di pasar tani, di area sawah';},
  get ajakan(){const s=bedKeadaan(bedTuju());return s==='matang'?'[ENTER] UNTUK MEMANEN':s==='kosong'&&benihPilih()?'[ENTER] UNTUK MENANAM':'';},
  get label(){const b=bedTuju(),s=bedKeadaan(b),k=benihPilih();
    return s==='matang'?[BARANG[SAYUR[bedKind(b)]].nm,'SIAP PANEN']:s==='tumbuh'?[BARANG[SAYUR[bedKind(b)]].nm,'TUMBUH']
      :k?['TANAM',BARANG[k].nm+' X'+catatan.benih[k]]:['BENIH HABIS','BELI DI PASAR'];}};
for(const b of BED)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ // petak di sisi bedengan
  const nx=b.tx+dx,ny=b.ty+dy,k=nx+','+ny;
  if(nx<1||ny<2||nx>=COLS-1||ny>=ROWS-1)continue;
  if(SOLIDS[2][ny*COLS+nx])continue;
  if(!ZONES[2][k])ZONES[2][k]=bedTool;                               // jangan timpa zona pintu/papan/alat
}
function garapBedeng(){
  const b=bedTuju(), s=bedKeadaan(b), now=performance.now(), k=benihPilih();
  if(!b||s==='tumbuh'||(s==='kosong'&&!k)){beep(220,.09,.045,'sine');return;}   // belum matang / benih habis: nada rendah
  const bx=b.x+8, by=b.y+7, fx=bx-player.x, fy=by-player.y;
  player.dir=Math.abs(fx)>Math.abs(fy)?(fx>0?'right':'left'):(fy>0?'down':'up');
  if(s==='matang'){const K=SAYUR[bedKind(b)],B=BARANG[K];
    tambahTas(K,B.hasil);catatan.kebun[b.i]=[-1,0];
    player.pick={kind:B.kind,t0:now,fx:bx,fy:by,teks:['+'+B.hasil+' '+B.nm]};
    beep(880,.06,.05);beep(1320,.09,.05,'square',.07);
  }else{catatan.benih[k]--;catatan.kebun[b.i]=[SAYUR.indexOf(k),Date.now()];
    beep(392,.07,.05,'sine');beep(523,.1,.05,'sine',.08);}
  catatanSimpan();
  for(const d of [-3,0,3])stepFx.push({x:Math.round(bx)+d,y:Math.round(by)+5,t0:now,c:'#8d6a44',s:'tanah'});
}
/* sprite hasil panen yang dijinjing dino (6x6-an, dipusatkan di x,y) */
/* =========================================================================
   IKAN — satu sumber kebenaran untuk bentuk, warna, dan watak tiap jenis.
   Dipakai di DUA tempat: berenang di minigame bawah air, dan terangkat di
   atas kepala dino setelah berhasil ditarik. Satu fungsi gambar untuk
   keduanya, jadi ikan yang dikejar di dalam air PERSIS ikan yang didapat —
   kalau digambar dua kali, cepat atau lambat keduanya melenceng.

   hb  = setengah tinggi badan per kolom, dari pangkal ekor ke kepala. Profil
         meruncing inilah yang membuat badan terbaca sebagai ikan; lebar
         seragam terbaca sebagai balok.
   langka  = peluang muncul (dijumlahkan 1,00)
   malu    = makin tinggi, makin jarang ia mau mendekati umpan
   jendela = lebar jendela tarik (ms); makin berharga ikannya, makin sempit
   lawan   = berapa kali zona hijau harus kena sebelum ia menyerah.
   ========================================================================= */
const IKAN=[
  {nm:'WADER', hb:[1,2,2,2,2,1,1],       c:'#9ec4d4',d:'#44707f',p:'#e8f2f6',
   laju:40,dalam:[0.06,0.34],malu:0.26,jendela:1000,langka:0.34,lawan:5},
  {nm:'NILA',  hb:[1,2,3,3,3,2,2,1],     c:'#a3ad72',d:'#55602f',p:'#e6e2bc',
   laju:30,dalam:[0.24,0.58],malu:0.44,jendela:880, langka:0.26,lawan:5},
  {nm:'LELE',  hb:[2,3,3,3,3,3,2,2,2,1], c:'#6a605c',d:'#2b2625',p:'#c3b4a6',
   laju:17,dalam:[0.70,0.95],malu:0.24,jendela:920, langka:0.20,lawan:6,sungut:1},
  {nm:'GURAME',hb:[2,4,5,5,5,4,3,2],     c:'#c08a4a',d:'#70461c',p:'#f2d6a8',
   laju:21,dalam:[0.34,0.68],malu:0.64,jendela:760, langka:0.13,lawan:6},
  {nm:'MAS',   hb:[1,3,4,4,4,4,3,2],     c:'#e0a53a',d:'#8e5a0c',p:'#ffe9a8',
   laju:26,dalam:[0.42,0.82],malu:0.82,jendela:640, langka:0.07,lawan:7},
];
/* rentang panjang (cm) tiap jenis; undiannya condong ke tengah-bawah, jadi rekor
   makin lama makin sulit dipecahkan */
const IKAN_CM={WADER:[6,15],NILA:[14,38],LELE:[20,62],GURAME:[18,55],MAS:[20,68]};
function ikanCatat(sp){                                    // → baris keterangan di atas kepala dino
  const [lo,hi]=IKAN_CM[sp.nm], u=(Math.random()+Math.random())/2;
  const cm=Math.round(lo+(hi-lo)*Math.pow(u,1.25)), v=catatan.ikan[sp.nm]||{n:0,cm:0};
  const teks=[sp.nm+' '+cm+' CM'];
  if(!v.n)teks.push('JENIS BARU');else if(cm>v.cm)teks.push('REKOR BARU');
  catatan.ikan[sp.nm]={n:v.n+1,cm:Math.max(v.cm,cm)};tambahTas(sp.nm,1);catatanSimpan();
  return teks;
}
IKAN.forEach(sp=>{sp.hi=ramp(sp.c).hi;sp.tinggi=Math.max(...sp.hb);});
/* Kibasan dikerjakan dengan MENGGESER ekor 1 px, badannya diam. Itu cukup
   untuk terbaca sebagai berenang, dan jauh lebih murah daripada menyiapkan
   beberapa frame sprite untuk lima jenis ikan. */
function ikanCat(g,cx,cy,sp,dir,kib){
  const hb=sp.hb, n=hb.length, sg=dir<0?-1:1, d=sp.d, c=sp.c, p=sp.p;
  /* +1,5 kolom: ekor digambar di indeks -3..-1, jadi tanpa geseran ini titik
     tengah jatuh di tengah BADAN, bukan di tengah siluet — ikannya terlihat
     melenceng ke kanan dan ekornya mepet tepi panel tangkapan. */
  const col=i=>Math.round(cx+sg*(i-(n-1)/2+1.5));
  const sirip=campur(c,d,.55), punggung=campur(c,d,.40), rusuk=campur(c,p,.45);
  for(let k=1;k<=3;k++){                                   // ekor bercabang dua
    const hh=hb[0]+k, y=Math.round(cy-hh+kib*k/3), cb=k===3?2:k===2?1:0;
    P(g,sirip,col(-k),y,1,hh*2);P(g,c,col(-k),y,1,Math.max(1,hh-1));
    if(cb)g.clearRect(col(-k),y+hh-(cb>>1),1,cb);
  }
  const fa=Math.max(1,Math.round(n*0.25)), fb=Math.max(fa+1,Math.round(n*0.66));
  for(let i=fa;i<=fb;i++)                                  // sirip punggung: rendah, tertinggi di tengah
    P(g,campur(c,d,.80),col(i),cy-hb[i]-1,1,1);
  P(g,sirip,col(fa),cy+hb[fa],1,2);P(g,sirip,col(fa+1),cy+hb[fa+1],1,1);
  for(let i=0;i<n;i++){                                    // badan: punggung gelap, sorot, rusuk, perut pucat
    const hh=hb[i], x=col(i);
    for(let r=0;r<hh*2;r++){
      const u=(r+.5)/(hh*2);
      P(g,u<.22?punggung:u<.42?sp.hi:u<.64?c:u<.84?rusuk:p,x,cy-hh+r,1,1);
    }
  }
  const lajur=(i,w2)=>{if(i>0&&i<n-2)P(g,w2,col(i),cy-hb[i]+1,1,Math.max(1,hb[i]*2-3));};
  if(sp.nm==='NILA')for(let i=1;i<n-2;i+=2)lajur(i,campur(c,d,.50));       // belang tegak
  else if(sp.nm==='GURAME'){lajur(2,campur(c,d,.42));lajur(4,campur(c,d,.42));P(g,d,col(0),cy,1,1);}
  else if(sp.nm==='WADER')for(let i=0;i<n-2;i++)P(g,'#4f8fb0',col(i),cy,1,1);  // garis rusuk biru
  else if(sp.nm==='LELE')for(let i=1;i<n-3;i+=3)P(g,campur(c,d,.55),col(i),cy-1,1,2);
  else if(sp.nm==='MAS')for(let i=1;i<n-2;i+=2)P(g,'#fff0b8',col(i),cy-1,1,1); // sisik berkilat
  if(n>6)P(g,campur(c,d,.60),col(n-3),cy-1,1,2);           // tutup insang
  P(g,sirip,col(n-4),cy+1,1,1);                            // sirip dada
  if(sp.sungut){                                           // sungut lele, dua pasang
    P(g,d,col(n-1)+sg,cy+1,1,1);P(g,d,col(n-1)+sg*2,cy+2,1,1);
    P(g,d,col(n-1)+sg,cy-1,1,1);P(g,d,col(n-1)+sg*2,cy-2,1,1);
  }
  P(g,'#f6fbff',col(n-2),cy-2,1,2);P(g,'#0b141b',col(n-2),cy-1,1,1);  // mata + kilaunya
}
/* Empat fase kibasan, dipanggang sekali lalu disimpan. 5 jenis x 2 arah x 4
   fase = 40 kanvas kecil, semuanya di bawah 24x24 — dibangun saat pertama
   dipakai, bukan saat muat halaman. */
const KIBAS=[0,1.5,0,-1.5];
const IKAN_SPR=new Map();
/* Piksel TERATAS tiap kolom dicerahkan ke arah biru pucat: cahaya datang dari
   permukaan. Tanpa ini ikan cuma punya cincin gelap di atas air gelap, dan di
   pita terdalam lele praktis lenyap — diuji berdampingan, garis luar saja
   tidak memisahkan apa-apa. Teknik yang sama dipakai sprite dino sejak v1.77.0. */
/* Rona bawaan biru pucat: cahaya bawah air. Pemanggil lain boleh memberi rona
   sendiri — semai disinari lampu tumbuh ungu, dan rim yang tak sewarna sumber
   cahayanya terbaca sebagai salah cetak, bukan sebagai cahaya. */
function rimAtas(g,w,h,rr=170,gg=214,bb=232,k=0.52){
  const img=g.getImageData(0,0,w,h), d=img.data;
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const i=(y*w+x)*4;
    if(d[i+3]<200)continue;
    d[i]  =Math.round(d[i]  *(1-k)+rr*k);
    d[i+1]=Math.round(d[i+1]*(1-k)+gg*k);
    d[i+2]=Math.round(d[i+2]*(1-k)+bb*k);
    break;
  }
  g.putImageData(img,0,0);
}
function ikanSprite(sp,dir,fr){
  const kunci=sp.nm+(dir<0?'L':'R')+fr;
  let c=IKAN_SPR.get(kunci); if(c)return c;
  const w=sp.hb.length+12, h=sp.tinggi*2+12;
  c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  ikanCat(g,w>>1,h>>1,sp,dir,KIBAS[fr]);
  outlineSilhouette(g,w,h,0.34);        // alat yang sama dengan seluruh perabot
  rimAtas(g,w,h);                       // lalu tepi atasnya menangkap cahaya
  IKAN_SPR.set(kunci,c);
  return c;
}
function drawIkan(g,cx,cy,sp,dir,fase){
  const fr=fase===undefined?0:((Math.floor(fase/1.5708)%4)+4)%4;
  const c=ikanSprite(sp,dir<0?-1:1,fr);
  g.drawImage(c,Math.round(cx-c.width/2),Math.round(cy-c.height/2));
}
function drawProduce(g,x,y,kind){
  P(g,'rgba(0,0,0,.18)',x-3,y+3,6,1);
  if(kind===0){        P(g,'#3f7a34',x-4,y+1,8,2);P(g,'#c9cdaa',x-3,y-2,6,4);   // kembang kol
                       P(g,'#eaeed2',x-3,y-3,5,3);P(g,'#fbfde9',x-2,y-3,2,1);}
  else if(kind===1){   P(g,'#3f7a34',x-1,y-5,2,2);P(g,'#5a1410',x-3,y-3,6,6);   // tomat
                       P(g,'#b0271d',x-3,y-3,5,5);P(g,'#e0453a',x-2,y-2,3,3);
                       P(g,'#ff9070',x-2,y-2,1,1);}
  else if(kind===2){   P(g,'#357a2c',x-3,y-4,2,7);P(g,'#c9a03a',x-2,y-4,4,7);   // jagung
                       P(g,'#e8c94a',x-2,y-4,3,6);P(g,'#f7e37a',x-1,y-3,1,4);}
  else if(kind===3){   P(g,'#8a3f14',x-4,y-3,8,6);P(g,'#d97a28',x-3,y-3,6,5);   // labu
                       P(g,'#f0973a',x-3,y-3,5,3);P(g,'#ffc46a',x-2,y-2,2,1);
                       P(g,'#5a3f24',x-1,y-5,2,2);P(g,'#4fa03c',x+1,y-5,1,1);}
  else if(kind===4){   P(g,'#357a2c',x,y-1,1,4);P(g,'#4a6fca',x-2,y-3,5,1);     // bunga Blue Jazz
                       P(g,'#4a6fca',x,y-5,1,5);P(g,'#88a6ef',x-1,y-3,1,1);
                       P(g,'#f2d24a',x,y-3,1,1);}
  else if(kind===5){   P(g,'#c2b697',x-2,y-4,5,7);P(g,'#efe7d2',x-2,y-4,4,6);   // telur ayam
                       P(g,'#fbf7ea',x-1,y-4,2,2);P(g,'#d8cdb2',x+1,y,2,2);}
  else if(kind===12){ P(g,'#7a5a24',x-1,y-1,3,4);P(g,'#c39a3e',x-1,y-1,1,4);            // seikat padi
                      for(let i=-3;i<=3;i++){const j=Math.abs(i);P(g,'#cda640',x+i,y-6+j,1,5-(j>>1));P(g,'#efd578',x+i,y-6+j,1,2);}
                      P(g,'#a33a26',x-1,y,3,1);P(g,'#8a6a2a',x-2,y+2,1,1);P(g,'#8a6a2a',x+2,y+2,1,1);}
  else if(kind===13){ P(g,'#8f5a16',x-3,y-2,6,5);P(g,'#e0942c',x-3,y-3,5,5);P(g,'#f4bc4a',x-2,y-3,3,3);   // mangga
                      P(g,'#fbe6a0',x-2,y-2,1,1);P(g,'#5a3f24',x,y-5,1,2);P(g,'#4fa03c',x+1,y-5,3,1);P(g,'#357a2c',x+2,y-4,2,1);}
  else if(kind===11){ P(g,'#1c2028',x-5,y-2,10,5);P(g,'#2f3540',x-4,y-2,8,4);    // tray semai lolos sortir
                      P(g,'#2a1c12',x-3,y-1,6,2);
                      for(let i=0;i<3;i++){P(g,'#3f8a34',x-3+i*3,y-5,1,4);
                                           P(g,'#7cc45c',x-3+i*3,y-5,1,1);
                                           P(g,'#5cb04a',x-4+i*3,y-4,1,1);
                                           P(g,'#5cb04a',x-2+i*3,y-3,1,1);} }
  else{                                                                          // ikan hasil pancingan
    /* Bentuknya diambil dari tabel IKAN, bukan digambar ulang di sini: yang
       terangkat di atas kepala dino harus jenis yang persis sama dengan yang
       barusan digiring umpannya di bawah air. */
    drawIkan(g,x,y,IKAN[Math.max(0,Math.min(IKAN.length-1,kind-6))],1);
  }
}
/* gerakan panen: tanaman melengkung dari bedengan ke tangan dino, lalu diangkat di atas kepala */
/* Dulu 1150. Dinaikkan supaya hadiah minigame sempat terbaca: ikan datang
   tepat setelah 2,1 detik animasi angkat di bawah air dan 0,5 detik tirai,
   saat perhatian pemain sedang menata diri kembali. Satu angka untuk semua
   hadiah — panen, telur, ikan, tray semai. */
const PICK_DUR=1600;
function drawPick(g,t){
  const p=player.pick; if(!p)return;
  const a=(t-p.t0)/(p.dur||PICK_DUR);
  if(!(a>=0&&a<1)){player.pick=null;return;}
  const hx=Math.round(player.x), hy=Math.round(player.y)-21;         // tepat di atas kepala
  let x,y;
  if(a<0.3){                                                         // fase 1: dipetik, melengkung naik
    const k=a/0.3;
    x=p.fx+(hx-p.fx)*k;
    y=p.fy+(hy-p.fy)*k-Math.sin(k*Math.PI)*9;
  }else{                                                             // fase 2: diangkat, sedikit memantul
    const k=(a-0.3)/0.7;
    x=hx; y=hy-Math.round(2*Math.sin(k*Math.PI*3));
    /* Pudar ditunda sampai 82%, bukan 72%: dengan durasi 1,6 detik, mulai
       memudar di 72% berarti lenyap sebelum mata sempat berpindah dari kolam
       ke dino. */
    if(k>0.82)g.globalAlpha=1-(k-0.82)/0.18;
  }
  drawProduce(g,Math.round(x),Math.round(y),p.kind);
  if(a>=0.3&&a<0.55){                                                // kilau "dapat!" sesaat
    const s=(a-0.3)/0.25;g.globalAlpha=(1-s)*0.9;
    P(g,'#fff3b0',hx-6,hy-1,1,1);P(g,'#fff3b0',hx+6,hy-2,1,1);P(g,'#fff3b0',hx,hy-8,1,1);
  }
  if(p.teks&&a>=0.3){                                                // nama, ukuran, rekor
    const w=Math.max(...p.teks.map(textW))+6, h=p.teks.length*7+3;
    const kx=Math.round(cam.x), tx=Math.max(kx+2,Math.min(kx+cv.width-w-2,hx-(w>>1))), ty=Math.max(2,hy-11-h);
    P(g,'rgba(6,14,20,.88)',tx,ty,w,h);P(g,'#5ab0f2',tx,ty+h-1,w,1);
    p.teks.forEach((s,i)=>drawText(g,s,tx+((w-textW(s))>>1),ty+2+i*7,i?'#ffd23a':'#dcecfa'));
  }
  g.globalAlpha=1;
}
/* --- sprite tanaman gaya "farm-sim" (outline selektif + shading 4-tingkat) --- */
const GO='#1f3d1a',GD='#357a2c',GM='#4fa03c',GL='#79c94f',GH='#a6e46a';
function pShadow(g,ax,ay,w){P(g,'rgba(30,18,8,.28)',ax-(w>>1),ay,w,2);P(g,'rgba(30,18,8,.16)',ax-(w>>1)-1,ay+1,w+2,1);}
/* Tanaman digambar tangan sebagai kisi huruf, empat tahap: kecambah, muda,
   berbuah mentah, matang. Dulu tubuhnya persegi yang membesar piksel demi
   piksel — tomat selalu terbaca sebagai kotak hijau. Tahap matang sengaja
   baru muncul pada 0,9: ambang yang sama dengan bintang panen, jadi tanaman
   yang TAMPAK matang memang sudah bisa dipetik. */
const TANAM_W={o:GO,d:GD,m:GM,l:GL,h:GH,k:'#6b4a2e',K:'#9a7550',
  w:'#d3d8b4',W:'#f4f6df',c:'#aeb48e',
  r:'#8e1d18',R:'#d23c30',P:'#ff9a78', u:'#4c8a3a',U:'#8fc65a',
  g:'#c08a26',G:'#eec64a',Y:'#fbeb96', b:'#d9c26a',
  a:'#8a3f14',A:'#d97a28',B:'#f39c3c',C:'#ffcb78',
  i:'#3450a8',I:'#5f86e0',J:'#a5c0fb',y:'#f6d64e'};
const KECAMBAH=['..l.l..','.lhmhl.','..dmd..','...d...'];
const TANAM=[
  {n:'kol',muda:['....l...l....','..lhm.l.mhl..','.lmmdmhmdmml.','.dmdmmlmmdmd.','..oddmmmddo..','....ooooo....'],
   buah:['.....www.....','...lwWWwcl...','.lhmwwwccmhl.','lmmlmmccmlmml','dmdmmlmlmmdmd','.oddmmmmmddo.','...ooooooo...'],
   matang:['.....WWWW......','...wWWWwWWw....','..wWWwWWWwWWc..','.lwWWWWwWWwwcl.','lhmwWwWWwwwcmhl','lmmlwwwwcccmlml','dmmhmlmmmlmhmmd','odmmmmlmlmmmmdo','.oddmmmmmmmddo.','...oooooooo....']},
  {n:'tomat',muda:['.....K...','..l..k...','.lhl.kl..','..mdmkhl.','.lmmmmmd.','lhmldmlm.','.dmmmmdo.','..oddoo..'],
   buah:['......K....','..lh..kl...','.lhmmlkhl..','lmmdmmkmml.','.dmuUmmdmh.','.lmUumlmml.','lhmmmmuUmd.','dmmlmdUumo.','.dmuUmmmdo.','.odUumlmo..','..ooddoo...'],
   matang:['......K....','..lh..kl...','.lhmmlkhl..','lmmRRmkmml.','.dRPRrmdmh.','.lRRrrRRml.','lhmrrRPRrd.','dmRRmdRrro.','.RPRrmmmdo.','.oRrrmlmo..','..ooddoo...']},
  {n:'jagung',muda:['....l....','.l..h..l.','..l.m.l..','l..lmh..l','.mldm.lm.','..dmmmd..','...odo...'],
   buah:['.....b.....','....b.b....','.....b.....','.ll..m..ll.','l..l.mhl..l','....lml....','.lhl.muU...','l..mlmuUhl.','....dmu...l','.lmldmlm...','l..ddmd.m..','....odo....'],
   matang:['.....b.....','...b.b.b...','....bbb....','.ll..m..ll.','l..l.mhl..l','....lmYG...','.lhl.mGGg..','l.YGmmYGghl','..GGgmGg..l','.lmGdmlm...','l..ddmd.m..','....odo....']},
  {n:'labu',muda:['...l.....l...','..lhm...mhl..','.lmmdl.lmmdl.','..dm.mhm.md..','.lmddmmmddml.','..oo.ooo.oo..'],
   buah:['.....kl......','..lh.uU.hl...','.lmmuUUumml..','lmmduUuUudmml','.dmuuUuuUumd.','..oduuuuudo..','...ooooooo...'],
   matang:['......Kml......','.lh..kK..hl....','lmmaABAABAammhl','.maBCBABBABAmm.','lmABCBABBABAaml','.dABBBABBABAad.','.oAABAAABAAaao.','..aaAAaAAaaao..','...ooooooooo...']},
  {n:'jazz',muda:['....i....','..l.m.l..','.lh.m.hl.','..mlmlm..','...dmd...','....o....'],
   buah:['...i...i...','...m.i.m...','.l.m.m.m.l.','.hl.mmm.lh.','..mmlmlmm..','...dmmmd...','....ooo....'],
   matang:['..I....J...','.IyJ..IyI..','..I.J..I...','..mIyJ.m...','..m.I..m...','.l.mm.m..l.','.hl.mmm.lh.','..mmlmlmm..','...dmmmd...','....ooo....']},
];
function tanamSprite(baris){
  const w=Math.max(...baris.map(b=>b.length)),c=document.createElement('canvas');
  c.width=w;c.height=baris.length;const g=c.getContext('2d');
  baris.forEach((b,y)=>{for(let x=0;x<b.length;x++)if(TANAM_W[b[x]])P(g,TANAM_W[b[x]],x,y);});
  return c;
}
const TANAM_SPR=TANAM.map(k=>[KECAMBAH,k.muda,k.buah,k.matang].map(tanamSprite));
function gambarTanam(g,kind,ax,ay,sway,gr){
  const s=TANAM_SPR[kind][gr<0.25?0:gr<0.6?1:gr<0.9?2:3], x=ax-(s.width>>1), y=ay+1-s.height;
  pShadow(g,ax+1,ay,Math.max(5,s.width-2));
  const pk=Math.floor(s.height*0.45);                              // hanya pucuk yang bergoyang
  g.drawImage(s,0,0,s.width,pk,x+(gr>0.25?sway:0),y,s.width,pk);
  g.drawImage(s,0,pk,s.width,s.height-pk,x,y+pk,s.width,s.height-pk);
}
function drawGardenPlants(g,t){                                   // 1 tanaman per petak
  for(const b of BED){
    const ax=b.x+8, ay=b.y+14, kind=bedKind(b);
    if(kind<0)continue;                                            // kosong: tanahnya saja
    const gr=bedGrow(b);
    const sway=Math.round(gr*Math.sin(t/900+b.s));
    gambarTanam(g,kind,ax,ay,sway,gr);
  }
  /* penanda SIAP PANEN: bintang berkedip, digambar setelah semua tanaman agar tak tertutup */
  for(const b of BED){
    if(bedGrow(b)<0.9)continue;
    const sx=b.x+13, sy=b.y+3;                                    // pojok kanan-atas petak
    const ph=(b.s%997)/997, k=((t/1600)+ph)%1;                     // berkedip berkala, fase per petak
    if(k>0.40)continue;                                            // padam 60% siklus → tidak ramai
    const s=Math.sin((k/0.40)*Math.PI);                            // 0→1→0
    g.globalAlpha=0.5+0.5*s;
    P(g,'#fff6c0',sx,sy,1,1);                                     // inti
    if(s>0.30){P(g,'#ffe98a',sx-1,sy,1,1);P(g,'#ffe98a',sx+1,sy,1,1);
               P(g,'#ffe98a',sx,sy-1,1,1);P(g,'#ffe98a',sx,sy+1,1,1);}   // 4 arah
    if(s>0.70){P(g,'#fff6c0',sx-2,sy,1,1);P(g,'#fff6c0',sx+2,sy,1,1);
               P(g,'#fff6c0',sx,sy-2,1,1);P(g,'#fff6c0',sx,sy+2,1,1);}   // puncak kilau
    g.globalAlpha=1;
  }
}
/* --- KOLAM: pantulan langit ikut waktu, kilau, ikan berenang, riak melingkar --- */
/* Teratai digambar DI ATAS ikan dan pantulan: dulu dipanggang ke latar, jadi
   ikan berenang melintasi daunnya. */
const TERATAI=[
  {x:9,y:8,b:['..hggg.','hgggggd','ggg.ggd','gggg..d','.dgggd.','..ddd..']},
  {x:30,y:19,b:['.hgg.','hgggd','gg.gd','.gdd.']},
  {x:36,y:14,b:['.hg.','hggd','.dd.']}];
const BUNGA=['..w..','p.P.p','pPyPp','.ppp.'];
const KOI=[['.oOOw.t','oOwwOot','.oooo.t'],['.rRwR.t','rRRwRrt','.rrrr.t'],['.yYYY.t','yYwYYyt','.yyyy.t']];
const KOI_W={o:'#c4581e',O:'#ff9a48',w:'#fff6ea',r:'#a8321f',R:'#ef5b41',y:'#b98420',Y:'#ffd666',t:'#f7d9b8'};
function drawPond(g,t){
  const px=POND.x*T, py=POND.y*T, pw=POND.w*T, ph=POND.h*T;
  const lamp=daylight.lamp;                                    // 0 siang .. 1 malam
  const sky=a=>`rgba(${Math.round(158-78*lamp)},${Math.round(205-125*lamp)},${Math.round(238-120*lamp)},${a.toFixed(3)})`;
  /* batas air per baris — ikut tepi tak beraturan, bukan kotak */
  const air=(j,pad)=>{const p=PONDIN[Math.max(0,Math.min(PONDIN.length-1,j))];
    if(!p)return null;
    const w=p[1]-pad*2; return w>0?[px+p[0]+pad,w]:null;};
  for(let i=0;i<7;i++){                                        // riak pendek melengkung, muncul-tenggelam
    const f=(t/2600+i*0.37)%1, a=Math.sin(f*Math.PI); if(a<.15)continue;
    const j=7+((i*11)%(ph-12)), s=air(j,6); if(!s||s[1]<10)continue;
    const l=4+(i%3)*2, x=s[0]+((i*17+Math.floor(t/2600+i*0.37)*13)%Math.max(1,s[1]-l));
    g.fillStyle=sky(0.42*a);
    g.fillRect(x+1,py+j,l-2,1);g.fillRect(x,py+j+1,1,1);g.fillRect(x+l-1,py+j+1,1,1);
  }
  for(let i=0;i<4;i++){                                        // kilau bintang di permukaan
    const a=Math.sin(t/620+i*1.9); if(a<.55)continue;
    const j=8+((i*7)%(ph-14)), s=air(j,6); if(!s||s[1]<4)continue;
    const x=s[0]+((i*19)%s[1]);
    g.fillStyle=`rgba(236,250,255,${((a-.4)*(1-.45*lamp)).toFixed(3)})`;g.fillRect(x,py+j,1,1);
    if(a>.85){g.fillRect(x-1,py+j,3,1);g.fillRect(x,py+j-1,1,3);}
  }
  /* ikan buyar saat dino mendekat: terdorong menjauh + ekor mengibas lebih cepat */
  const ccx=px+pw/2, ccy=py+ph/2;
  const ddx=player.x-ccx, ddy=player.y-ccy, dd=Math.hypot(ddx,ddy);
  const flee=floor===2?Math.max(0,Math.min(1,(58-dd)/40)):0;
  const ux=dd>1?ddx/dd:0, uy=dd>1?ddy/dd:1;
  for(let i=0;i<3;i++){                                        // ikan kecil hilir-mudik
    const per=9000+i*2600, k=((t+i*3000)%per)/per, dir=i%2?1:-1;
    const push=flee*9;
    const j=Math.max(3,Math.min(ph-4,9+i*6+Math.round(2*Math.sin(t/600+i*2)-uy*push)));
    const s=air(j,3)||air(Math.round(ph/2),3);                 // ikan tetap di dalam air, ikut lekuk
    const aw=Math.max(2,s[1]-3);
    const fx=Math.max(s[0],Math.min(s[0]+aw,
              s[0]+Math.round(aw*(dir>0?k:1-k)-ux*push)));
    const fy=py+j;
    const wig=Math.sin(t/(180-flee*110)+i)>0?1:0;
    /* koi 7 piksel: badan berbelang, ekor mengibas, bayangannya jatuh di dasar */
    const kx=Math.max(s[0]+2,Math.min(s[0]+s[1]-9,fx-3));
    P(g,'rgba(8,28,42,.38)',kx+2,fy+4,5,1);P(g,'rgba(8,28,42,.38)',kx+1,fy+3,6,1);
    KOI[i].forEach((b,yy)=>{for(let q=0;q<7;q++){const c=KOI_W[b[q]];if(!c)continue;
      P(g,c,kx+(dir>0?6-q:q),fy-1+yy+(q===6?(wig?0:-1)+(yy===0?1:0):0));}});
  }
  const rp=6500, rt=(t%rp)/rp;                                 // riak melingkar sesekali
  if(rt<0.5){const r=1+rt*13, a=0.34*(1-rt/0.5);
    const cxp=px+Math.round(pw*0.62), cyp=py+Math.round(ph*0.45);
    g.fillStyle=`rgba(205,238,248,${a.toFixed(3)})`;
    for(let k=0;k<10;k++){const an=k/10*6.283;
      g.fillRect(Math.round(cxp+Math.cos(an)*r),Math.round(cyp+Math.sin(an)*r*0.5),1,1);}}
  const S=SN();
  for(const q of TERATAI){
    const y=py+q.y+(Math.sin(t/1300+q.x)>.6?1:0);
    P(g,'rgba(8,28,42,.40)',px+q.x+1,y+q.b.length,q.b[0].length-1,1);
    gbr(g,px+q.x,y,q.b,{h:S.dots[3],g:S.hi,d:S.mass});
    if(q.x===9)gbr(g,px+q.x+1,y-2,BUNGA,{w:'#fff2f8',p:'#e2709c',P:'#ffb3d0',y:'#ffe07a'});
  }
}
/* --- CUACA MUSIMAN: genangan di jalur batu (lapisan tanah) + gerimis (lapisan depan) --- */
/* genangan mengikuti jalur yang berkelok (bukan kolom tetap), pada petak yang tak tertutup sprite */
const PUDDLE=[[SPINE[4],4],[SPINE[9],9],[SPINE[12],12],[SPINE[14],14],
              [5,BR_L[5]],[7,BR_L[7]],[11,BR_L[11]],[15,BR_R[15]]];
function drawPuddles(g,t){
  const w=SN().wet; if(!w)return;
  for(const [ptx,pty] of PUDDLE){
    const x=ptx*T+3,y=pty*T+7;
    P(g,`rgba(70,95,115,${(0.30*w).toFixed(3)})`,x,y,10,4);          // cekungan basah
    P(g,`rgba(150,190,220,${(0.22*w).toFixed(3)})`,x+1,y+1,8,2);     // air
    const sh=0.10+0.12*Math.sin(t/520+ptx*2);                        // pantulan langit bergoyang
    P(g,`rgba(215,238,255,${(sh*w).toFixed(3)})`,x+2,y+1,6,1);
  }
}
function drawRain(g,t){
  const w=SN().wet; if(!w)return;
  const n=Math.round(40*w);
  g.fillStyle=`rgba(190,215,235,${(0.15+0.10*w).toFixed(3)})`;
  for(let i=0;i<n;i++){                                              // garis gerimis miring tipis
    const sp=0.34+((i*7)%5)*0.04;
    const x=((i*53)%(W+30))-15+Math.round(((t*sp/9)%20));
    const y=(((i*89)+t*sp)%(H+26))-13;
    g.fillRect(x|0,y|0,1,4);
  }
  for(let i=0;i<Math.round(12*w);i++){                               // percik saat menyentuh tanah
    const k=((t/300+i*0.83)%1);
    if(k>=0.4)continue;
    const x=(i*97+31)%W, y=(i*61+17)%H, r=1+Math.round(k*5);
    g.fillStyle=`rgba(205,230,250,${(0.24*(1-k/0.4)).toFixed(3)})`;
    g.fillRect(x-r,y,r*2,1);
  }
}
/* --- JEJAK LANGKAH: debu/percik berbeda per permukaan --- */
const stepFx=[];let stepDist=0;
const STEP_C={batu:'#bdb7aa',tanah:'#8d6a44',rumput:'#6f9a52',lantai:'#8f9aa8'};
function surfaceAt(tx,ty){
  if(floor===3)return 'tanah';          // abu: langkahnya teredam, sepola tanah
  if(floor===4)return TANAH5.has(tx+','+ty)?'tanah':MAP5[ty][tx]==='='?'lantai':'rumput';
  if(floor!==2)return 'lantai';
  if(OUT_PATH.has(tx+','+ty))return 'batu';
  if(MAP3[ty]&&MAP3[ty][tx]==='#')return 'tanah';
  return 'rumput';
}
function emitStep(){
  const [tx,ty]=ptile(), s=surfaceAt(tx,ty);
  stepFx.push({x:Math.round(player.x)+((stepDist|0)%2?-3:3),y:Math.round(player.y)+2,
               t0:performance.now(),c:STEP_C[s],s});
  if(AC){                                                            // bunyi hanya bila audio sudah hidup
    if(s==='batu')beep(1500,.025,.012,'square');
    else if(s==='tanah')beep(180,.05,.016,'sine');
    else if(s==='rumput')beep(2600,.018,.008,'square');
    else beep(900,.025,.010,'square');
  }
}
function drawStepFx(g,t){
  for(let i=stepFx.length-1;i>=0;i--){const p=stepFx[i],a=(t-p.t0)/520;
    if(!(a>=0&&a<1)){stepFx.splice(i,1);continue;}
    g.globalAlpha=(1-a)*0.55;
    if(p.s==='rumput')P(g,p.c,p.x,p.y-Math.round(a*3),1,2);          // helai rumput tersibak
    else{const r=1+Math.round(a*2);P(g,p.c,p.x-(r>>1),p.y-Math.round(a*2),r,1);} // debu memuai
    g.globalAlpha=1;}
}

/* =========================================================================
   MEMANCING — lempar umpan, lalu MENYELAM ke minigame bawah air
   Petak di tepi kolam jadi zona pancing (petak yang sudah jadi zona bedengan
   atau pintu dibiarkan). Dulu menunggu di permukaan: lama penantian diundi,
   lalu satu tarikan tepat waktu. Sekarang begitu umpan menyentuh air, layar
   pindah KE DALAM KOLAM — pemain melihat ikannya dan menuntun umpan sendiri.
   Bagian di bawah ini hanya mengurus lemparannya; minigamenya ada di bab
   BAWAH AIR setelah ini.
   ========================================================================= */
const fishTool={id:'fish',name:'KOLAM',short:'KOLAM',color:'#5ab0f2',
                btn:'PANCING &#9656;',isFish:true,desc:''};
for(let y=POND.y-1;y<=POND.y+POND.h;y++)for(let x=POND.x-1;x<=POND.x+POND.w;x++){
  if(x<1||y<2||x>=COLS-1||y>=ROWS-1)continue;
  const k=x+','+y;
  if(SOLIDS[2][y*COLS+x]||ZONES[2][k])continue;                 // jangan timpa zona bedengan/pintu
  ZONES[2][k]=fishTool;
}
const CAST_DUR=520, FISH_END=760;
function fishStart(){
  if(dive.on||player.fish)return;
  const now=performance.now();
  const cx0=POND.x*T+POND.w*T/2, cy0=POND.y*T+POND.h*T/2;
  const dx=cx0-player.x, dy=cy0-player.y;
  player.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  player.fish={t0:now, bx:Math.round(cx0-dx*0.16), by:Math.round(cy0-dy*0.16),
               done:0, endT:0, menyelam:false};
  beep(300,.07,.045,'sine');beep(460,.09,.035,'sine',.06);
}
/* Namanya dipertahankan: tombol BUKA, tombol ENTER, dan uji otomatis sama-sama
   memanggil fishHook(). Di alur baru ia cuma meneruskan tarikan ke minigame. */
function fishHook(){ if(dive.on)diveTarik(); }
/* umpan & joran digambar sebidang dengan drawPick (di depan dino) */
function drawFishing(g,t){
  const f=player.fish; if(!f)return;
  const el=t-f.t0, px=Math.round(player.x), py=Math.round(player.y);
  const side=f.bx>=px?1:-1;
  const hx=px+side*4, hy=py-10;                                 // tangan dino
  const tipx=hx+side*7, tipy=hy-8;                              // ujung joran
  for(let i=0;i<=7;i++){                                        // joran bambu (pangkal gelap, ujung pucat)
    const k=i/7;
    P(g,i>5?'#d8c48a':'#8a6a3a',hx+Math.round(side*7*k),hy-Math.round(8*k),1,1);
  }
  let bx,by;
  if(el<CAST_DUR){                                              // umpan melayang ke air
    const k=el/CAST_DUR;
    bx=Math.round(tipx+(f.bx-tipx)*k);
    by=Math.round(tipy+(f.by-tipy)*k-Math.sin(k*Math.PI)*14);
  }else{bx=f.bx;by=f.by+Math.round(Math.sin(t/620));}           // mengapung — sambarannya di bawah air
  if(f.done!==1){                                               // senar dari ujung joran ke umpan
    const n=Math.max(1,Math.round(Math.hypot(bx-tipx,by-tipy)/3));
    g.globalAlpha=0.55;
    for(let i=1;i<n;i++){const k=i/n;
      P(g,'#cfe0ee',Math.round(tipx+(bx-tipx)*k),Math.round(tipy+(by-tipy)*k+Math.sin(k*Math.PI)*3),1,1);}
    g.globalAlpha=1;
    P(g,'#1b2b33',bx-1,by-1,3,3);                               // pelampung
    P(g,'#e04a3a',bx-1,by-1,3,1);P(g,'#f7f2e4',bx-1,by,3,1);
  }
  if(el>=CAST_DUR&&!f.done){                                    // riak di tempat umpan mendarat
    const r=1+((el-CAST_DUR)/150)%3;
    g.fillStyle='rgba(205,238,248,.28)';
    for(let k=0;k<8;k++){const an=k/8*6.283;
      g.fillRect(Math.round(bx+Math.cos(an)*r),Math.round(by+2+Math.sin(an)*r*0.5),1,1);}
  }
  if(f.done===-1){                                              // percik kecil: ikan lepas
    const k=Math.min(1,(t-f.endT)/380);
    g.globalAlpha=(1-k)*0.7;
    const r=2+k*7;
    g.fillStyle='rgba(190,225,240,1)';
    for(let i=0;i<8;i++){const an=i/8*6.283;
      g.fillRect(Math.round(f.bx+Math.cos(an)*r),Math.round(f.by+Math.sin(an)*r*0.5),1,1);}
    g.globalAlpha=1;
  }
}

/* =========================================================================
   BAWAH AIR — minigame memancing
   Begitu umpan menyentuh air, dunia atas DIBEKUKAN (tidak di-update, tidak
   digambar) dan layar berpindah ke penampang kolam. Pemain menuntun umpan
   dengan arah yang sama seperti berjalan; ikan punya watak sendiri.

   Aturannya tiga, dan ketiganya bisa dipelajari pemain tanpa dijelaskan:
   1. Tiap jenis punya kedalaman jelajah sendiri. Mau lele, turun ke dasar;
      wader selalu di permukaan.
   2. Umpan yang DIAM menarik minat dua setengah kali lebih cepat daripada
      umpan yang sedang digerakkan — jadi menuntun lalu berhenti itu siasat,
      bukan sekadar menunggu.
   3. Begitu ikan menggigit, umpan tidak boleh digerakkan sama sekali. Satu
      sentakan dan ia lepas. Yang ditekan hanya tombol tarik.
   Menarik saat tak ada yang menggigit memboroskan umpan DAN mengagetkan ikan
   di sekitarnya, jadi menekan tombol terus-menerus bukan siasat.
   ========================================================================= */
const DIVE_SISA=34, DIVE_DENDA=6;          // detik umpan bertahan · denda tiap tarikan kosong
const UMPAN_VX=54, UMPAN_VY=42;            // laju umpan dituntun, piksel/detik
/* Tujuh pita, bukan gradien halus: sama seperti lantai digambar di seluruh
   permainan, dan paletnya tetap rapat. */
const AIR=['#2f6d86','#27607a','#20536a','#1a465a','#14394b','#0e2d3c','#09212d'];
/* --- LAWAN ---------------------------------------------------------------
   Menyambar bukan lagi akhir cerita. Begitu kail menancap, ikannya dilawan:
   penanda menyapu bar merah, dan tiap kali ditekan tepat di zona hijau di
   tengah, zona itu MENYEMPIT dan sapuannya mempercepat. Lima sampai tujuh kena
   menurut jenisnya; tiga meleset dan ia lepas kembali ke kolam.
   Lebarnya 34% bar di kena pertama, 11% di kena terakhir — jadi pukulan
   terakhir melawan MAS benar-benar sempit, dan itu disengaja. */
/* Angka ini DIHITUNG, bukan dikira. Jendela tekan = lebar zona / laju sapuan.
   Versi pertama memakai H1=0,11 DAN sapuan yang ikut mempercepat tiap kena:
   pukulan terakhir melawan MAS jadi 57 ms — di bawah waktu reaksi manusia
   (~200 ms), jadi mustahil, bukan sulit. Sekarang sapuan TETAP sepanjang satu
   pertarungan dan hanya zonanya yang menyempit, persis seperti yang diminta.
   Jendela terukur: kena ke-1 ~290 ms, kena terakhir ~132-155 ms. */
const LAWAN_H0=0.34, LAWAN_H1=0.14;     // lebar zona hijau: awal -> akhir
const LAWAN_LUPUT=3;                    // meleset sebanyak ini, ikan lepas
const dive={on:false,fase:'',ft:0,t:0,bx:0,by:0,laju:0,
            ikan:[],sisa:0,pesan:'',kedipT:0,dapat:null,gigit:null,lawan:null};
/* Tinggi kanvas berubah antara desktop dan layar sentuh, jadi batas permukaan
   dan dasar dihitung ulang tiap frame alih-alih dipaku. */
const diveRuang=()=>{
  const W2=Math.max(1,cv.width), H2=cv.height;
  const SURF=Math.max(18,Math.round(H2*0.12));
  /* BED dijaga SELALU di bawah SURF. Saat panel peramban tersembunyi,
     innerWidth jadi 0, fit() memberi kanvas 0x0, dan tanpa penjaga ini dasar
     kolam jatuh di ATAS permukaan — ruang terbalik. Diukur: aritmetikanya
     kebetulan masih terhingga, tapi itu kebetulan, bukan jaminan. */
  return {W2,H2,SURF,BED:Math.max(SURF+24,H2-Math.max(13,Math.round(H2*0.10)))};};

function diveIkanBaru(){
  const {W2,SURF,BED}=diveRuang();
  let r=Math.random(), sp=IKAN[IKAN.length-1];
  for(const k of IKAN){if(r<k.langka){sp=k;break;}r-=k.langka;}
  const d=sp.dalam[0]+Math.random()*(sp.dalam[1]-sp.dalam[0]);
  return {sp,x:Math.random()*W2,y:SURF+d*(BED-SURF),
          dir:Math.random()<0.5?-1:1,fase:Math.random()*6.283,
          mode:'jelajah',waspadaT:0,gigitT:0};
}
function diveStart(){
  dive.on=true;pasLayar();
  const {W2,SURF,BED}=diveRuang();
  dive.fase='masuk';dive.ft=0;dive.t=0;
  dive.bx=Math.round(W2*0.5);dive.by=Math.round(SURF+(BED-SURF)*0.32);
  dive.laju=0;dive.sisa=DIVE_SISA;dive.dapat=null;dive.gigit=null;
  dive.pesan='';dive.kedipT=0;
  dive.lawan=null;
  dive.ikan=[];for(let i=0;i<9;i++)dive.ikan.push(diveIkanBaru());
  keys.clear();banner.classList.remove('show');
  diveTombol('ROLL');diveAnalog(true);
  beep(520,.09,.05,'sine');beep(330,.16,.05,'sine',.08);
}
/* Tombol kiri berganti tugas selama menyelam. Dicari saat dipakai, bukan
   disimpan: kalau elemennya tidak ada, permainan tetap jalan. */
function diveTombol(teks){
  const b=document.getElementById('btnJump');
  if(b)b.textContent=teks;
}
/* Analog dipadamkan selama battle: ia tak dipakai di sana, dan di layar kecil
   ia menutupi bar-nya. display='' mengembalikannya ke aturan CSS, bukan
   memaksanya tampil — di desktop ia memang harus tetap tersembunyi. */
function diveAnalog(tampak){
  const st=document.getElementById('stick');
  if(st)st.style.display=tampak?'':'none';
}
function diveKabur(f,pesan){
  f.mode='kabur';f.waspadaT=3.0;
  if(dive.gigit===f)dive.gigit=null;
  if(pesan){dive.pesan=pesan;beep(200,.12,.045,'sine');}   // pesan cuma dicatat, tak ditampilkan
}
/* Lebar zona hijau pada hitungan kena ke-n. Dipakai saat menggambar DAN saat
   memeriksa tekanan, supaya yang dilihat pemain persis yang dihitung. */
const lawanLebar=L=>LAWAN_H0+(LAWAN_H1-LAWAN_H0)*(L.kena/L.perlu);
/* Letak zona hijau diundi ulang tiap kali kena. Dijaga dua hal: tepinya tidak
   menempel ujung bar (di ujung penanda berbalik arah, jadi waktu yang dihabiskan
   di sana tidak sama dengan di tengah), dan pusat barunya melompat minimal
   seperempat bar dari yang lama — tanpa itu undian sering jatuh dekat tempat
   semula dan perpindahannya tak terasa. */
function lawanUndi(L){
  const lb=lawanLebar(L), tepi=lb/2+0.05, lama=L.pusat;
  for(let c=0;c<24;c++){
    const u=tepi+Math.random()*(1-tepi*2);
    if(lama===undefined||Math.abs(u-lama)>=0.25){L.pusat=u;return;}
  }
  L.pusat=lama===undefined?0.5:(lama<0.5?1-tepi:tepi);
}
function diveLawanMulai(f){
  dive.fase='lawan';dive.ft=0;
  diveTombol('HIT');diveAnalog(false);        // analog menutupi bar di layar kecil
  dive.lawan={sp:f.sp,ikan:f,perlu:f.sp.lawan,kena:0,luput:0,
              laju:0.86+0.06*f.sp.lawan,          // jenis yang lebih berharga menyapu lebih cepat
              pos:0.5,arah:Math.random()<0.5?-1:1,kilatT:0,gagalT:0,pusat:undefined};
  lawanUndi(dive.lawan);
  beep(620,.07,.05,'square');beep(420,.1,.045,'square',.06);
}
function diveLawanTekan(){
  const L=dive.lawan; if(!L)return;
  if(Math.abs(L.pos-L.pusat)<=lawanLebar(L)/2){
    L.kena++;L.kilatT=0.22;
    beep(720+L.kena*120,.05,.045,'square');
    if(L.kena>=L.perlu){diveAngkatMulai(L.sp,L.ikan);return;}
    lawanUndi(L);                                 // zona pindah tiap kali kena
  }else{
    L.luput++;L.gagalT=0.30;
    beep(170,.12,.05,'sine');
    if(L.luput>=LAWAN_LUPUT){                     // senar kendur, ikan lepas
      const f=L.ikan;dive.lawan=null;dive.fase='main';dive.ft=0;dive.gigit=null;
      diveTombol('ROLL');diveAnalog(true);
      diveKabur(f,'LEPAS');
    }
  }
}
/* --- ANGKAT: ikan diseret ke permukaan di ujung senar --------------------
   Dulu battle yang dimenangkan langsung disambut tirai, jadi hadiahnya baru
   terlihat setelah layar berganti. Fase ini mengisi jarak itu.
   Dua ketukan, bukan satu laju. Versi 1,0 detik berakhir PERSIS saat ikan
   menyentuh permukaan, jadi tak ada bingkai yang memperlihatkan ikan sudah
   terangkat — hadiahnya cuma lewat. NAIK menyeretnya dari kedalaman; TAHAN
   menggantungnya di ujung joran, berayun dan meniriskan air. Ketukan kedua
   itulah yang terbaca sebagai memancing yang SELESAI. */
const ANGKAT_NAIK=1.15, ANGKAT_TAHAN=0.95, ANGKAT_DUR=ANGKAT_NAIK+ANGKAT_TAHAN;
function diveAngkatMulai(sp,f){
  dive.fase='angkat';dive.ft=0;
  dive.lawan=null;dive.gigit=null;
  dive.angkat={sp:sp,x0:dive.bx,y0:dive.by};
  diveTombol('ROLL');diveAnalog(true);
  for(const o of dive.ikan)                       // yang lain kabur dari keriuhan
    if(o!==f&&Math.hypot(dive.bx-o.x,dive.by-o.y)<64)o.mode='kabur';
  beep(300,.09,.05,'sine');beep(420,.09,.05,'sine',.07);beep(560,.12,.05,'sine',.15);
  /* Byur dijadwalkan lewat parameter delay beep(), supaya ia jatuh tepat di
     bingkai permukaan pecah tanpa perlu penjadwal bunyi tersendiri. */
  const dp=ANGKAT_NAIK-0.06;
  beep(1500,.05,.030,'square',dp);     beep(900, .07,.035,'sine',    dp+.03);
  beep(1900,.04,.022,'square',dp+.07); beep(1150,.14,.030,'triangle',dp+.10);
}
function diveTarik(){
  if(!dive.on)return;
  if(dive.fase==='lawan'){diveLawanTekan();return;}
  if(dive.fase!=='main')return;
  const f=dive.gigit;
  if(f&&f.mode==='gigit'){diveLawanMulai(f);return;}
  /* Tarikan kosong tidak gratis: umpan berkurang DAN ikan di sekitarnya kaget.
     Tanpa ini pemain cukup menekan tombol terus-menerus. */
  dive.sisa=Math.max(0,dive.sisa-DIVE_DENDA);
  for(const o of dive.ikan)
    if(o.mode!=='kabur'&&Math.hypot(dive.bx-o.x,dive.by-o.y)<40)diveKabur(o,'');
  dive.pesan='TERLALU CEPAT';dive.kedipT=0.55;             // bilah umpan berkedip: 6 detik hangus
  beep(160,.14,.05,'sine');
}
function diveSelesai(sp,pesan){
  if(!dive.on||dive.fase==='keluar')return;
  dive.lawan=null;
  dive.dapat=sp||null;dive.pesan=pesan||'';
  dive.fase='keluar';dive.ft=0;
  if(sp){beep(880,.06,.05);beep(1320,.09,.05,'square',.07);beep(1760,.1,.04,'square',.15);}
  else beep(240,.16,.05,'sine');
}
function diveUpdate(dt){
  const {W2,SURF,BED}=diveRuang();
  dive.t+=dt;dive.ft+=dt;
  if(dive.fase==='masuk'){if(dive.ft>=0.45){dive.fase='main';dive.ft=0;}return;}
  if(dive.fase==='keluar'){
    if(dive.ft<0.50)return;
    dive.on=false;
    const f=player.fish, now=performance.now();
    if(f){
      f.endT=now;
      if(dive.dapat){f.done=1;
        player.pick={kind:6+IKAN.indexOf(dive.dapat),t0:now,fx:f.bx,fy:f.by,
          dur:2600,teks:ikanCatat(dive.dapat)};}
      else f.done=-1;
    }
    /* Banner dilupakan supaya pemeriksaan zona di update() memunculkannya lagi;
       tanpa menihilkan activeTool, setBanner() keluar lebih awal dan ajakan
       "[ENTER] UNTUK MEMANCING" tak pernah kembali. */
    activeTool=null;lastZone=null;keys.clear();
    diveTombol('JUMP');diveAnalog(true);
    return;
  }
  if(dive.fase==='angkat'){
    const A=dive.angkat;
    if(!A){diveSelesai(null,'');return;}
    for(const f of dive.ikan){                    // kolam tetap hidup
      f.fase+=dt*5;
      f.x+=f.dir*f.sp.laju*(f.mode==='kabur'?2.2:1)*dt;
      if(f.mode!=='kabur'){
        f.y+=Math.sin(dive.t*1.5+f.fase)*6*dt;
        if(f.x<8){f.x=8;f.dir=1;}else if(f.x>W2-8){f.x=W2-8;f.dir=-1;}
      }
    }
    if(dive.kedipT>0)dive.kedipT-=dt;
    if(dive.ft>=ANGKAT_DUR)diveSelesai(A.sp,'DAPAT');
    return;
  }
  if(dive.fase==='lawan'){
    const L=dive.lawan;
    if(!L){dive.fase='main';return;}               // tak mungkin, tapi jangan menggantung
    L.pos+=L.arah*L.laju*dt;                     // laju tetap; yang berubah lebar zonanya
    if(L.pos>1){L.pos=1;L.arah=-1;}else if(L.pos<0){L.pos=0;L.arah=1;}
    if(L.kilatT>0)L.kilatT-=dt;
    if(L.gagalT>0)L.gagalT-=dt;
    /* Ikan lain TETAP berenang. Membekukan seluruh kolam selama battle membuat
       layarnya terbaca macet, bukan tegang. */
    for(const f of dive.ikan){
      f.fase+=dt*(f===L.ikan?16:5);
      if(f===L.ikan)continue;
      if(f.mode==='gigit'||f.mode==='tertarik')f.mode='jelajah';
      f.x+=f.dir*f.sp.laju*(f.mode==='kabur'?2.2:1)*dt;
      if(f.mode!=='kabur'){
        f.y+=Math.sin(dive.t*1.5+f.fase)*6*dt;
        if(f.x<8){f.x=8;f.dir=1;}else if(f.x>W2-8){f.x=W2-8;f.dir=-1;}
      }
    }
    if(dive.kedipT>0)dive.kedipT-=dt;
    return;                                        // umpan tak dituntun, waktu tak berkurang
  }
  /* --- umpan dituntun --- */
  let ax=0,ay=0;
  if(keys.has('left'))ax=-1;else if(keys.has('right'))ax=1;
  if(keys.has('up'))ay=-1;else if(keys.has('down'))ay=1;
  if(!ax&&!ay&&joy.on){
    if(Math.abs(joy.x)>0.3)ax=Math.sign(joy.x);
    if(Math.abs(joy.y)>0.3)ay=Math.sign(joy.y);
  }
  const nx=Math.max(6,Math.min(W2-6,dive.bx+ax*UMPAN_VX*dt));
  const ny=Math.max(SURF+8,Math.min(BED-4,dive.by+ay*UMPAN_VY*dt));
  dive.laju=Math.hypot(nx-dive.bx,ny-dive.by)/Math.max(dt,1e-4);
  dive.bx=nx;dive.by=ny;
  /* --- ikan --- */
  const now=performance.now();
  for(const f of dive.ikan){
    f.fase+=dt*(f.mode==='jelajah'?5:9);
    if(f.waspadaT>0)f.waspadaT-=dt;
    const jar=Math.hypot(dive.bx-f.x,dive.by-f.y);
    if(f.mode==='gigit'){
      /* Inilah tempat aturan "jangan disentak" benar-benar menggigit: saat ikan
         sudah di mata kail. Menaruhnya di fase mendekat membuat seluruh
         permainan jadi menunggu, karena arah digital tak punya "pelan". */
      if(dive.laju>8)diveKabur(f,'LEPAS');
      else if(now-f.gigitT>f.sp.jendela)diveKabur(f,'LEPAS');
      continue;                                        // menggigit: diam di tempat
    }
    if(f.mode==='kabur'){
      f.x+=f.dir*f.sp.laju*2.2*dt;
      if(f.x<-30||f.x>W2+30){const b=diveIkanBaru();b.waspadaT=2.2;Object.assign(f,b);}
      continue;
    }
    if(f.mode==='tertarik'){
      const dx=dive.bx-f.x,dy=dive.by-f.y,m=Math.max(1,Math.hypot(dx,dy));
      f.dir=dx>=0?1:-1;
      const v=f.sp.laju*0.95*dt;
      f.x+=dx/m*v;f.y+=dy/m*v;
      if(m<5){f.mode='gigit';f.gigitT=now;dive.gigit=f;
        beep(1180,.05,.04,'square');beep(880,.08,.04,'square',.05);}
      else if(jar>60)f.mode='jelajah';
      continue;
    }
    /* jelajah */
    f.x+=f.dir*f.sp.laju*dt;
    f.y+=Math.sin(dive.t*1.5+f.fase)*6*dt;
    if(f.x<8){f.x=8;f.dir=1;}else if(f.x>W2-8){f.x=W2-8;f.dir=-1;}
    f.y=Math.max(SURF+6,Math.min(BED-3,f.y));
    /* Laju 2,4/dtk dan radius 42 membuat tangkapan pertama jatuh dalam 1,5-3
       detik — diukur dengan bot, bukan dikira. Angka ini memberi 6-15 detik
       per tangkapan, dan jenis yang pemalu benar-benar terasa pemalu. */
    if(f.waspadaT<=0&&jar<34&&
       Math.random()<(1-f.sp.malu)*dt*0.9*(dive.laju<8?1:0.4))f.mode='tertarik';
  }
  dive.sisa-=dt;
  if(dive.kedipT>0)dive.kedipT-=dt;
  if(dive.sisa<=0)diveSelesai(null,'UMPAN HABIS');
}
/* --- LATAR TERPANGGANG ---------------------------------------------------
   Air digelapkan lewat lima belas pita yang selisih warnanya kecil dan
   tepinya BERGELOMBANG. Tanpa dither: titik selang-seling selebar layar
   terbaca sebagai renda, sedangkan lengkung pelan terbaca sebagai lapisan air.
   Dari jauh ke dekat: dua lapis bukit (yang jauh lebih TERANG — air menelan
   kontras), batu besar, lalu dasar berpasir. Kunci cache ikut musim dan
   gelapnya langit, karena tepian di atas air mengikuti keduanya. */
let diveBG=null, diveBGKunci='';
function batuAir(g,x,y,rw,rh,N){                             // y = alas; N = [sorot, terang, badan, gelap]
  for(let j=0;j<rh;j++){
    const u=(j+.5)/rh, lb=Math.max(2,Math.round(rw*Math.sqrt(1-(1-u)*(1-u)))), x0=x+((rw-lb)>>1);
    P(g,N[3],x0,y-rh+j,lb,1);
    P(g,N[2],x0,y-rh+j,Math.max(1,Math.round(lb*(.86-u*.16))),1);
    if(u<.62)P(g,N[1],x0+1,y-rh+j,Math.max(1,Math.round(lb*(.62-u*.55))),1);
    if(u<.26)P(g,N[0],x0+1,y-rh+j,Math.max(1,Math.round(lb*.34)),1);
  }
}
function diveLatar(W2,H2,SURF,BED){
  const L=Math.round(daylight.lamp*4)/4;
  const kunci=W2+'x'+H2+'x'+SURF+'x'+BED+'x'+season+'x'+L;
  if(diveBG&&diveBGKunci===kunci)return diveBG;
  const span=BED-SURF, S=SN(), M=c=>campur(c,'#0d1626',L*.68);
  const c=document.createElement('canvas');c.width=W2;c.height=H2;
  const g=c.getContext('2d');
  /* --- di atas air: langit, deretan pohon, tepian berumput --- */
  ['#6fa9c9','#86bcd6','#a3cfe0','#c2e0e6'].forEach((q,i)=>P(g,M(q),0,Math.round(SURF*i/5),W2,SURF));
  for(const [amp,dsr,sk,s,w2] of [[9,9,13,201,campur(S.mid,'#8fb8c4',.42)],[7,6,9,202,S.mass]])
    for(let x=0;x<W2;x++){const t2=dsr+Math.round(derau(x,3,sk,s)*amp);P(g,M(w2),x,SURF-t2,1,t2);
      if(s===202)P(g,M(S.mid),x,SURF-t2,1,2);}
  P(g,M(S.mid),0,SURF-4,W2,4);P(g,M(S.hi),0,SURF-4,W2,1);P(g,M('#5d4530'),0,SURF-2,W2,3);
  for(let x=2;x<W2;x+=9){const t2=2+Math.floor(_acak(x,1,203)*4), q=x+Math.floor(_acak(x,2,204)*5);
    P(g,M(S.hi2),q,SURF-4-t2,1,t2);P(g,M(S.hi),q+1,SURF-3-t2,1,t2);}
  /* --- badan air --- */
  const NP=15;
  for(let i=0;i<NP;i++){
    const f=i/(NP-1)*(AIR.length-1), a=Math.min(AIR.length-2,Math.floor(f)), y0=SURF+span*i/NP;
    g.fillStyle=campur(AIR[a],AIR[a+1],f-a);
    if(!i){g.fillRect(0,SURF,W2,H2);continue;}
    for(let x=0;x<W2;x+=2){
      const y=Math.round(y0+Math.sin(x/31+i*1.9)*2.2+Math.sin(x/13+i*4.1)*1.1);
      g.fillRect(x,y,2,H2-y);}
  }
  /* --- bukit jauh & dekat --- */
  for(const [tg,sk,s,w2] of [[.17,38,211,'#113646'],[.10,24,212,'#0b2733']])
    for(let x=0;x<W2;x++){const t2=Math.round(span*tg*(.35+derau(x,1,sk,s)*.9+derau(x,2,sk/4,s)*.12));
      P(g,w2,x,BED-t2,1,t2);P(g,campur(w2,'#2f6d86',.28),x,BED-t2,1,1);}
  const NB=['#5f8794','#41636f','#2b4550','#1a2d37'];
  for(const [fx,fw,fh] of [[.10,.085,.075],[.155,.05,.045],[.44,.07,.055],[.90,.10,.085],[.845,.05,.045]])
    batuAir(g,Math.round(W2*fx),BED+2,Math.max(9,Math.round(W2*fw)),Math.max(6,Math.round(H2*fh)),NB);
  /* --- dasar berpasir --- */
  const PS=['#8a7452','#6b5840','#524331','#3b3024','#2a221a'];
  for(let x=0;x<W2;x++){
    const o=Math.round(derau(x,1,17,221)*3), y=BED-o;
    P(g,PS[1],x,y,1,H2-y);P(g,PS[0],x,y,1,1);
    const y2=BED+4+Math.round(derau(x,2,21,222)*3);P(g,PS[2],x,y2,1,H2-y2);
    const y3=BED+10+Math.round(derau(x,3,15,223)*4);P(g,PS[3],x,y3,1,Math.max(0,H2-y3));
    const y4=BED+18+Math.round(derau(x,4,19,224)*4);P(g,PS[4],x,y4,1,Math.max(0,H2-y4));
  }
  for(let x=5;x<W2-6;x+=19){                                 // kerikil & cangkang, tiap satu bervolume
    const q=x+Math.floor(_acak(x,3,225)*11), y=BED+3+Math.floor(_acak(x,4,226)*7);
    if(_acak(x,5,227)>.72){P(g,'#e8d0b8',q,y,3,1);P(g,'#c49a86',q,y+1,3,1);P(g,'#fff0e0',q+1,y-1,1,1);}
    else{P(g,'#8f9a96',q,y,3,1);P(g,'#5f6a68',q,y+1,4,1);P(g,'#c0cac4',q,y,1,1);P(g,PS[3],q+1,y+2,4,1);}
  }
  {const lw=Math.max(22,Math.round(W2*.17)), lx=Math.round(W2*.60), y=BED-6;   // kayu tenggelam
   const K=KAYU.map(q=>campur(q,'#14394b',.38));
   P(g,PS[4],lx+2,y+7,lw,2);
   P(g,K[2],lx,y,lw,7);P(g,K[0],lx,y,lw,1);P(g,K[1],lx,y+1,lw,2);P(g,K[3],lx,y+5,lw,1);P(g,K[4],lx,y+6,lw,1);
   for(let x=lx+5;x<lx+lw-9;x+=11)P(g,K[3],x,y+3,6,1);
   P(g,K[4],lx+lw-3,y-1,5,8);P(g,K[1],lx+lw-2,y,4,6);P(g,K[3],lx+lw-1,y+1,2,4);P(g,K[0],lx+lw-1,y+2,1,2);  // lingkar tahun
   P(g,K[2],lx+(lw>>2),y-5,3,5);P(g,K[0],lx+(lw>>2),y-5,1,5);  // cabang patah
   P(g,'#4e8a4a',lx+3,y-1,6,2);P(g,'#7cb86a',lx+3,y-1,4,1);P(g,'#4e8a4a',lx+lw-12,y-1,5,1);}
  {const jx=Math.round(W2*.30), y=BED+1;                      // guci tanah liat setengah terbenam
   gbr(g,jx,y-10,['..kkkkk..','..haaad..','...haD...','.hhaaaDd.','hhaaaaaDd','hzzzzzzzd','haaaaaaDd','.haaaaDd.','.haaaDDd.','..aaaDd..'],
     {k:'#5f3a30',h:'#c08a72',a:'#96604e',D:'#754638',d:'#4f302a',z:'#d0b48a'});}
  diveBG=c;diveBGKunci=kunci;return c;
}
/* Kaustik: jaring cahaya yang bergoyang di sepertiga atas. Dibuat dari garis
   pendek yang terang-redup sendiri-sendiri, bukan satu hamparan beralfa —
   hamparan rata selalu terbaca sebagai kaca, bukan cahaya. */
function diveKaustik(g,t,W2,SURF,span){
  for(let i=0;i<70;i++){
    const r=rnd(i,11);
    const d=(r%100)/100;
    const ph=(r%628)/100;
    const a=Math.sin(t/900+ph);
    if(a<0.25)continue;
    const bx=(r>>>5)%W2, lb=2+((r>>>9)&3);
    const dx=Math.round(Math.sin(t/1700+ph)*3);
    g.fillStyle='rgba(190,238,250,'+(0.11*((a-0.25)/0.75)*(1-d)).toFixed(3)+')';
    g.fillRect(bx+dx,Math.round(SURF+2+d*span*0.44),lb,1);
  }
}
function diveDraw(g,t){
  const {W2,H2,SURF,BED}=diveRuang(), span=BED-SURF;
  g.setTransform(1,0,0,1,0,0);
  g.globalAlpha=1;
  g.drawImage(diveLatar(W2,H2,SURF,BED),0,0);
  diveKaustik(g,t,W2,SURF,span);
  /* Berkas cahaya memudar menurut kedalaman. Beralfa rata ia terbaca sebagai
     BILAH miring yang memotong pita air — bukan cahaya yang menembus. */
  for(let k=0;k<3;k++){
    const x0=Math.round(W2*(0.17+k*0.32)+Math.sin(t/2600+k)*7);
    const lb=6-k*2;
    for(let y=0;y<span;y+=2){
      const sisa=Math.max(0,1-y/(span*0.78));
      if(sisa<=0.02)break;
      g.fillStyle='rgba(185,232,246,'+(0.050*sisa*sisa).toFixed(4)+')';
      g.fillRect(x0+Math.round(y*0.40),SURF+y,Math.max(2,lb),2);
    }
  }
  for(let i=4;i<W2;i+=26){                                     // rumpun ganggang, ikut arus
    const r=rnd(i,9), px=i+(r>>>5)%9;
    for(let b=0;b<3;b++){                                      // tiga helai pita per rumpun
      const hgt=[15,22,11][b]+(r>>>(2+b*3))%8, sw=Math.sin(t/1100+i+b*.8)*3.2, x0=px+b*3-3;
      for(let k=0;k<hgt;k+=2){
        const u=k/hgt, x=Math.round(x0+sw*u*u+(b-1)*u*3);
        P(g,u>.72?'#6cb45c':u>.35?'#418a48':'#2a6238',x,BED-k-1,u>.85?1:2,2);
        if(u<=.85)P(g,u>.5?'#94d47a':'#4f9a50',x,BED-k-1,1,2);
      }
    }
  }
  for(let i=0;i<5;i++){                                        // gelembung besar bercincin
    const r=rnd(i,55), per=5200+(r%2600), k=((t+r%9000)/per)%1, by=Math.round(BED-k*span), bx=(r>>>4)%Math.max(1,W2)+Math.round(Math.sin(t/500+i)*2);
    if(by<SURF+6)continue;
    g.globalAlpha=.55;P(g,'#a8dcec',bx,by-1,2,1);P(g,'#a8dcec',bx,by+2,2,1);P(g,'#a8dcec',bx-1,by,1,2);P(g,'#a8dcec',bx+2,by,1,2);P(g,'#ffffff',bx,by,1,1);g.globalAlpha=1;
  }
  g.fillStyle='rgba(205,238,248,.32)';                         // gelembung naik
  for(let i=0;i<14;i++){
    const r=rnd(i,21), bx=(r>>>4)%Math.max(1,W2), per=2600+(r%1800);
    const by=BED-((t/per*span*1.3+(r%span))%span);
    if(by>SURF+3)g.fillRect(bx,Math.round(by),1,1);
  }
  /* permukaan air di muka tepian; langit dan pohonnya sudah terpanggang */
  for(let x=0;x<W2;x++){const y=SURF+Math.round(Math.sin(x/9+t/700)*1.2);
    P(g,'#d8f6ff',x,y,1,1);P(g,'#7cc4d8',x,y+1,1,1);}
  g.fillStyle='rgba(143,212,232,.26)';g.fillRect(0,SURF+2,W2,2);
  /* Dinonya kini sprite yang sama dengan di dunia atas, bukan siluet hitam:
     pemain langsung mengenali siapa yang sedang memegang joran. */
  const dx0=Math.round(W2*0.17);
  P(g,'rgba(10,20,14,.35)',dx0-8,SURF-3,14,2);
  g.drawImage(SPR.right[0],dx0-9,SURF-18);
  for(let i=0;i<=9;i++){const yj=SURF-8-Math.round(i*1.2);     // joran
    P(g,i<3?'#5d3b24':'#c08a58',dx0+4+i,yj,1,2);}
  const tx0=dx0+13, ty0=SURF-19;
  /* --- ikan --- */
  for(const f of dive.ikan){
    const dep=Math.max(0,Math.min(1,(f.y-SURF)/span));
    g.globalAlpha=0.70+0.30*(1-dep);                           // makin dalam makin samar
    /* Yang sedang dilawan digoyang 2 px tiap sumbu: ia meronta di ujung senar. */
    const dilawan=dive.fase==='lawan'&&dive.lawan&&f===dive.lawan.ikan;
    const ox=dilawan?Math.round(Math.sin(t/55)*2):0;
    const oy=dilawan?Math.round(Math.cos(t/41)*2):0;
    drawIkan(g,Math.round(f.x)+ox,Math.round(f.y)+oy,f.sp,f.dir,f.fase);
    g.globalAlpha=1;
    /* Tanpa penanda apa pun untuk 'tertarik': ikan yang berminat berbalik dan
       berenang lurus ke umpan, dan itu sudah terbaca. Tanda seru disimpan
       khusus untuk saat yang benar-benar menuntut tindakan. */
    if(f.mode==='gigit'&&dive.fase==='main'){
      const ey=Math.round(f.y)-f.sp.tinggi-12-(Math.floor(t/110)%2);
      P(g,'#101820',Math.round(f.x)-2,ey-1,5,10);
      P(g,'#ffd23a',Math.round(f.x)-1,ey,3,5);P(g,'#ffd23a',Math.round(f.x)-1,ey+7,3,2);
      const r=1+((t-f.gigitT)/110)%4;
      g.fillStyle='rgba(205,238,248,.45)';
      for(let k=0;k<8;k++){const an=k/8*6.283;
        g.fillRect(Math.round(dive.bx+Math.cos(an)*r),Math.round(dive.by+Math.sin(an)*r*0.6),1,1);}
    }
  }
  /* --- senar & umpan. Selama fase angkat keduanya dilewati: senar dan ikan
     digambar oleh blok ANGKAT di bawah, dan dua senar sekaligus di layar
     terbaca sebagai kesalahan gambar. --- */
  const bx=Math.round(dive.bx), by=Math.round(dive.by);
  if(dive.fase!=='angkat'){
  const nseg=Math.max(2,Math.round(Math.hypot(bx-tx0,by-ty0)/3));
  g.globalAlpha=.5;g.fillStyle='#cfe0ee';
  for(let i=1;i<nseg;i++){const k=i/nseg;
    g.fillRect(Math.round(tx0+(bx-tx0)*k),Math.round(ty0+(by-ty0)*k),1,1);}
  g.globalAlpha=1;
  /* Umpan dibuat lebih besar dan diberi kerlip melingkar. Versi pertama cuma
     3 px merah tua: inilah benda yang dituntun pemain, dan di antara tujuh pita
     air yang gelap ia hilang. Kerlipnya sekaligus menandai jangkauan yang
     menarik ikan. Dibuat sebagai CINCIN TITIK, bukan kotak beralfa: kotak
     beralfa di atas air gelap terbaca sebagai peti abu-abu, bukan pendar —
     galat yang sama persis dengan lampu rak pembibitan. */
  const rr=5+Math.sin(t/420);
  g.fillStyle='rgba(255,214,140,.32)';
  for(let k=0;k<10;k++){const an=k/10*6.283+t/900;
    g.fillRect(Math.round(bx+Math.cos(an)*rr),Math.round(by+Math.sin(an)*rr*0.8),1,1);}
  P(g,'#c3cfdb',bx+1,by-5,1,5);P(g,'#c3cfdb',bx,by,2,1);       // batang & lengkung kail
  P(g,'#7d8794',bx+1,by-5,1,1);
  P(g,'#7a2414',bx-4,by-3,5,5);                                // garis luar cacing
  P(g,'#d4512f',bx-4,by-3,4,4);P(g,'#f2855f',bx-4,by-3,2,2);   // badan + sisi tersinari
  P(g,'#ffd0b0',bx-4,by-3,1,1);
  }
  /* --- RUMPUT DEPAN: digambar SETELAH ikan, jadi ikan bisa lewat di
     belakangnya. Satu lapis di depan kamera inilah yang mengubah layar dari
     "gambar datar" jadi "ruang yang punya jarak". --- */
  for(let i=5;i<W2;i+=17){
    const r=rnd(i,33), hgt=9+(r>>>2)%10, sw=Math.sin(t/900+i)*2.4;
    for(let k=0;k<hgt;k++){
      g.fillStyle=k>hgt-3?'#1f4a28':'#132c19';
      g.fillRect(Math.round(i+sw*k/hgt),BED+1-k,2,1);
    }
  }
  for(let k=0;k<8;k++){                                        // vinyet tepi
    g.fillStyle='rgba(2,10,16,'+(0.085*(1-k/8)).toFixed(3)+')';
    g.fillRect(k,SURF,1,H2-SURF);g.fillRect(W2-1-k,SURF,1,H2-SURF);
  }
  /* --- bilah umpan: satu-satunya HUD yang tersisa, dan ia tanpa kata ---
     Berkedip kuning sesaat setiap tarikan kosong menghanguskan 6 detik. Dulu
     itu diumumkan lewat tulisan; tanpa penggantinya denda jadi tak kasatmata. */
  const barW=Math.max(20,W2-16), k2=Math.max(0,dive.sisa/DIVE_SISA);
  const kedip=dive.kedipT>0&&Math.floor(dive.kedipT*14)%2===0;
  if(kedip){g.fillStyle='#ffd23a';g.fillRect(7,3,barW+2,7);}
  g.fillStyle='rgba(6,12,18,.78)';g.fillRect(8,4,barW,5);
  g.fillStyle=kedip?'#ffd23a':(k2<0.25?'#e0552f':'#4ce0ff');
  g.fillRect(9,5,Math.round((barW-2)*k2),3);
  /* --- IKAN DIANGKAT ---------------------------------------------------- */
  if(dive.fase==='angkat'&&dive.angkat){
    const A=dive.angkat;
    const k=Math.min(1,dive.ft/ANGKAT_NAIK);                   // ketukan NAIK saja
    const e=k*k*(3-2*k);                                       // pelan-cepat-pelan
    const th=Math.max(0,Math.min(1,(dive.ft-ANGKAT_NAIK)/ANGKAT_TAHAN));
    /* Selama TAHAN ikan BERAYUN DI SEKITAR UJUNG JORAN, bukan bergeser lurus:
       benda yang tergantung pada senar adalah bandul, dan senarnya ikut
       miring. Simpangannya ditambahkan pada posisi lerp, bukan menggantinya,
       supaya tak ada lompatan di perbatasan dua ketukan — amplitudonya nol
       sampai e=0,85 lalu menanjak, jadi di titik sambung keduanya sama. */
    const tali=(SURF-7)-ty0;                                   // panjang senar saat tergantung
    const amp=Math.max(0,(e-0.85)/0.15)*Math.pow(1-th,0.6);
    const sw=Math.sin(dive.ft*5.2)*0.30*amp;
    const fx=Math.round(A.x0+(tx0-A.x0)*e+Math.sin(sw)*tali);
    const fy=Math.round(A.y0+((SURF-7)-A.y0)*e-(1-Math.cos(sw))*tali);
    const nk=Math.max(2,Math.round(Math.hypot(fx-tx0,fy-ty0)/3));
    g.globalAlpha=.55;g.fillStyle='#cfe0ee';                   // senar ikut memendek
    for(let i=1;i<nk;i++){const q=i/nk;
      g.fillRect(Math.round(tx0+(fx-tx0)*q),Math.round(ty0+(fy-ty0)*q),1,1);}
    g.globalAlpha=1;
    for(let i=0;i<5;i++){                                      // jejak gelembung di bawahnya
      const q=(i+1)/6, by2=fy+Math.round((A.y0-fy)*q*0.8);
      if(by2>SURF+2){g.fillStyle='rgba(205,238,248,'+(0.30*(1-q)).toFixed(2)+')';
        g.fillRect(fx+((i%2)?2:-2),by2,1,1);}
    }
    if(th>0){                                                  // air menitik dari ikan
      for(let i=0;i<4;i++){
        const r=rnd(i,91), q=(dive.ft*1.7+((r>>>4)%100)/100)%1;
        const ty2=fy+4+Math.round(q*Math.max(4,SURF+5-fy));
        g.fillStyle='rgba(205,238,248,'+(0.55*(1-q)).toFixed(2)+')';
        g.fillRect(fx-4+((r>>>9)%9),ty2,1,2);
      }
    }
    /* meronta: digoyang, dimiringkan moncong ke atas, lalu ikut arah ayunan.
       Goyangannya diredam separuh selama TAHAN — kalau getar 2 px dan ayunan
       3 px jalan sekencang-kencangnya bersamaan, yang terbaca cuma ribut. */
    g.setTransform(1,0,0,1,0,0);
    g.translate(fx+Math.round(Math.sin(t/38)*2*(1-th*0.5)),fy);
    g.rotate(-0.62*e+sw);
    drawIkan(g,0,0,A.sp,1,dive.ft*16);
    g.setTransform(1,0,0,1,0,0);
    /* Cincin permukaan dihitung dari WAKTU, bukan dari jarak ikan ke
       permukaan. Rumus jarak dulu memaku radiusnya begitu ikan berhenti di
       permukaan; dengan fase yang kini hampir dua kali lebih panjang, cincin
       diam sedetik akan terbaca sebagai lingkaran yang digambar, bukan air
       yang pecah. Sekarang ia melebar lalu pudar habis. */
    const pk=(dive.ft-(ANGKAT_NAIK-0.10))/0.60;
    if(pk>0&&pk<1){
      const r=3+pk*28;
      g.fillStyle='rgba(225,245,252,'+(0.55*(1-pk)).toFixed(2)+')';
      for(let i=0;i<14;i++){const an=i/14*6.283;
        g.fillRect(Math.round(tx0+Math.cos(an)*r),Math.round(SURF+Math.sin(an)*r*0.33),1,1);}
    }
  }
  /* --- BAR LAWAN ---------------------------------------------------------
     Panel hasil tangkapan dulu berdiri di sini. Dibuang: ia menutupi persis
     momen yang jadi hadiahnya — ikan yang terangkat di atas kepala dino begitu
     dino muncul lagi di tepi kolam. Satu hadiah, bukan dua. */
  if(dive.fase==='lawan'&&dive.lawan){
    const L=dive.lawan;
    const bw=Math.min(W2-24,150), bh=9;
    const bx0=Math.round((W2-bw)/2), by0=Math.round(H2*0.74);
    P(g,'#0a0e14',bx0-2,by0-3,bw+4,bh+6);                      // bingkai
    P(g,'#7a2420',bx0,by0,bw,bh);P(g,'#a33228',bx0,by0,bw,1);  // bidang merah
    P(g,'#541715',bx0,by0+bh-1,bw,1);
    const gw=Math.max(3,Math.round(bw*lawanLebar(L)));         // zona hijau menyempit
    const gx=Math.round(bx0+(L.pusat-lawanLebar(L)/2)*bw);     // ...dan berpindah tiap kena
    P(g,'#1d6a2e',gx,by0,gw,bh);
    P(g,'#4fd468',gx,by0,gw,1);P(g,'#35a84a',gx,by0+1,gw,1);
    P(g,'#144a20',gx,by0+bh-1,gw,1);
    const mx=Math.round(bx0+L.pos*(bw-2));                     // penanda menyapu
    P(g,'#0a0e14',mx-1,by0-3,4,bh+6);
    P(g,L.kilatT>0?'#ffffff':'#ffe9a8',mx,by0-2,2,bh+4);
    for(let i=0;i<L.perlu;i++){                                // kemajuan: satu titik per kena
      const px=bx0+Math.round(i*(bw-3)/Math.max(1,L.perlu-1));
      P(g,i<L.kena?'#4fd468':'#2a3340',px,by0+bh+3,3,3);
    }
    for(let i=0;i<LAWAN_LUPUT;i++){                            // sisa kesempatan
      P(g,i<LAWAN_LUPUT-L.luput?'#e0552f':'#32282a',bx0+bw-3-i*5,by0-9,3,3);
    }
    if(L.kilatT>0){g.fillStyle='rgba(120,255,160,'+(L.kilatT*0.45).toFixed(3)+')';g.fillRect(0,0,W2,H2);}
    if(L.gagalT>0){g.fillStyle='rgba(255,70,50,'+(L.gagalT*0.40).toFixed(3)+')';g.fillRect(0,0,W2,H2);}
  }
  /* Tirai HANYA untuk dua fase yang memang berpindah layar. Dulu syaratnya
     fase!=='main', dan 'lawan' ikut tertangkap: begitu battle dimulai dive.ft
     dinolkan lalu menanjak, jadi tirai keluar membesar sampai pekat dan
     SELURUH LAYAR BATTLE menghitam 0,5 detik setelah ikan tersambar.
     Diukur: warna rata-rata layar jatuh dari (32,67,81) ke (4,10,16). */
  if(dive.fase==='masuk'||dive.fase==='keluar'){
    const kk=Math.min(1,dive.ft/(dive.fase==='masuk'?0.45:0.50));
    const a=dive.fase==='masuk'?1-kk:kk;
    g.fillStyle='rgba(4,10,16,'+a.toFixed(3)+')';g.fillRect(0,0,W2,H2);
  }
}

/* Ayam: dua pose (tegak, mematuk) x dua arah, dipanggang sekali per warna. */
const AYAM=[
 ['......rR...','......hbk..','.t....bbyy.','tt...hbbr..','tthhhhbbb..','.hbwwwbbl..','.lbbwwbbl..','..llbbll...','...y..y....'],
 ['...........','...........','.t.........','tt.........','tthhhhh.r..','.hbwwwbbRr.','.lbbwwbhbk.','..llbblbbyy','...y..y....']];
function ayamSprite(ch,pose,kiri){
  ch.spr=ch.spr||{};const kn=pose+(kiri?'L':'R');
  if(ch.spr[kn])return ch.spr[kn];
  const c=document.createElement('canvas');c.width=13;c.height=11;
  const g=c.getContext('2d'),C=ramp(ch.c);
  const b=kiri?AYAM[pose].map(q=>[...q].reverse().join('')):AYAM[pose];
  gbr(g,1,1,b,{h:C.hi,b:C.base,l:campur(C.base,C.lo,.55),w:campur(C.base,C.lo,.30),t:campur(C.base,C.lo,.75),
    r:'#c23a28',R:'#ff6a52',y:'#f0a530',k:'#1a120c'});
  halo(g,13,11,'#3a2014',.78);                                  // garis luar di LUAR badan: bulunya tetap utuh
  return ch.spr[kn]=c;
}
anims.push({fn:(g,t)=>{                                     // pendar lentera saat gelap
  const lamp=daylight.lamp; if(lamp<0.08)return;
  for(const f of lanterns){const cx0=f.px+7,cy0=f.py+2,fl=0.85+0.15*Math.sin(t/300+cx0);
    g.globalAlpha=Math.min(1,0.5*lamp*fl);g.drawImage(LAMP_GLOW,cx0-13,cy0-12);g.globalAlpha=1;
    g.fillStyle=`rgba(255,224,150,${(0.9*lamp).toFixed(3)})`;g.fillRect(cx0-2,cy0-1,4,4); // bola cahaya
    g.fillStyle=`rgba(255,214,140,${(0.10*lamp).toFixed(3)})`;g.fillRect(f.px+1,f.py+13,13,6);} // kolam cahaya
}});
FURNS.push(FURN);ANIMS.push(anims);

/* Hutan terbakar: daftarnya KOSONG tapi harus ADA. Seluruh isi hutan
   terpanggang ke latar, dan yang hidup di sana (asap, abu, bara) digambar per
   bingkai — bukan sebagai furnitur. Tanpa entri kosong ini setFloor(3) memberi
   FURN = undefined dan render() mati di FURN.map(). */
FURNS.push([ksaT]);ANIMS.push([ksaAnim]);

/* kembalikan rujukan aktif ke lantai 1 */
FURN=FURNS[0];anims=ANIMS[0];

/* Ketiga latar dalam/luar sudah dipanggang jauh di atas, saat perabotnya
   belum ada. Baru di sini daftarnya lengkap, jadi di sini bayangannya dicat. */
[0,1,2].forEach(bayangPerabot);

/* =========================================================================
   PEMAIN
   ========================================================================= */
const player={x:12.5*T,y:17*T+12,dir:'down',frame:0,animT:0,moving:false,path:null,
              pendTool:null,jumpT:0,sitting:null,pendSeat:null,pendJuke:null,pendLift:false,pendPortal:null,
              pick:null,                                    // hasil panen yang sedang dijinjing
              fish:null};                                   // keadaan pancing (umpan di air)
const SPEED=62, JUMP_DUR=.45;
const cam={x:0,y:0};
const keys=new Set();
const KEYMAP={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
              w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};

/* anak dino peliharaan — berkeliaran acak antar tile bebas.
   `floor` menandai ia sedang di lantai mana: ia ikut berpindah bila kebetulan
   berada di dekat dino utama saat pintu/lift dipakai (lihat petArrive). */
const pet={x:6*T+8,y:15*T+12,floor:0,tx:null,ty:null,timer:1,dir:1,frame:0,hopT:0,reactCd:0,
           mode:'wander',followT:0,repathT:0,path:null,moving:false,sleepT:0};
/* dipanggil tepat setelah setFloor(): taruh anak dino di petak kosong terdekat
   dari titik-muncul dino utama, lalu paksa mode membuntuti sebentar supaya ia
   tidak langsung berkeliaran ke sudut asing. */
function petArrive(){
  const px=Math.floor(player.x/T), py=Math.floor(player.y/T);
  let spot=null;
  for(const [dx,dy] of [[0,1],[-1,0],[1,0],[0,0],[-1,1],[1,1],[0,2],[-1,2],[1,2]]){
    const nx=px+dx,ny=py+dy;
    if(nx<1||ny<1||nx>=COLS-1||ny>=ROWS-1||S(nx,ny))continue;
    spot=[nx,ny];break;
  }
  if(!spot)spot=[px,py];
  pet.floor=floor;
  pet.x=spot[0]*T+8;pet.y=spot[1]*T+12;
  pet.tx=null;pet.ty=null;pet.path=null;pet.repathT=0;pet.sleepT=0;
  pet.hopT=.4;pet.mode='follow';pet.followT=9;pet.timer=1;
  beep(1180,.05,.035,'square',.02);beep(1560,.07,.03,'square',.08);
}
function petUpdate(dt){
  pet.reactCd=Math.max(0,pet.reactCd-dt);
  if(pet.hopT>0)pet.hopT=Math.max(0,pet.hopT-dt);
  pet.moving=false;
  const pdx=player.x-pet.x,pdy=player.y-pet.y,pd2=pdx*pdx+pdy*pdy;
  if(pet.sleepT>0){                                         // sedang tidur (bangun bila pemain dekat)
    if(pd2<40*40)pet.sleepT=0; else{pet.sleepT-=dt;return;}
  }
  /* dino utama mendekat → menyapa, dan sesekali memutuskan ikut berkeliling */
  if(pd2<20*20&&pet.reactCd<=0){
    pet.hopT=.4;pet.reactCd=1.6;
    if(Math.abs(pdx)>2)pet.dir=pdx>0?1:-1;
    beep(1050,.05,.04,'square',.03);beep(1450,.06,.03,'square',.09);
    if(pet.mode==='wander'&&Math.random()<.55){
      pet.mode='follow';pet.followT=10+Math.random()*10;
      pet.path=null;pet.repathT=0;pet.tx=null;
    }
  }
  /* --- mode teman: membuntuti, lalu menunggu saat pemain berhenti --- */
  if(pet.mode==='follow'){
    pet.followT-=dt;
    if(pet.followT<=0){pet.mode='wander';pet.path=null;pet.timer=.6;return;}
    if(pd2<26*26){                     // sudah di samping → berhenti & hadap pemain
      pet.path=null;
      if(Math.abs(pdx)>2)pet.dir=pdx>0?1:-1;
      return;
    }
    pet.repathT-=dt;                   // hitung ulang jalur berkala agar tak nyangkut dinding
    if(pet.repathT<=0||!pet.path||!pet.path.length){
      pet.repathT=.45;
      const [gx0,gy0]=ptile();
      pet.path=pathFrom(Math.floor(pet.x/T),Math.floor(pet.y/T),gx0,gy0);
      if(!pet.path){pet.mode='wander';pet.timer=.8;return;}  // tak terjangkau → jangan membeku
    }
    if(pet.path&&pet.path.length){
      const [gx,gy]=pet.path[0];
      const dx=gx-pet.x,dy=gy-pet.y,m=Math.hypot(dx,dy);
      if(m<1.5)pet.path.shift();
      else{const sp=46*dt;pet.x+=dx/m*sp;pet.y+=dy/m*sp;   // sedikit lebih lambat dari dino utama
        if(Math.abs(dx)>.5)pet.dir=dx>0?1:-1;pet.frame+=dt*7;pet.moving=true;}
    }
    return;
  }
  /* --- mode berkeliaran acak --- */
  if(pet.tx===null){
    pet.timer-=dt;
    if(pet.timer<=0){
      if(Math.random()<0.18){pet.sleepT=3+Math.random()*3;pet.timer=1;return;}  // sesekali tidur (Zzz)
      const ptx=Math.floor(pet.x/T),pty=Math.floor(pet.y/T);
      const opts=[[1,0],[-1,0],[0,1],[0,-1]]
        .map(d=>[ptx+d[0],pty+d[1]])
        .filter(([nx,ny])=>nx>0&&ny>0&&nx<COLS-1&&ny<ROWS-1&&!S(nx,ny));
      if(opts.length){const o=opts[(Math.random()*opts.length)|0];
        pet.tx=o[0]*T+8;pet.ty=o[1]*T+12;}
      else pet.timer=1;
    }
    return;
  }
  const dx=pet.tx-pet.x,dy=pet.ty-pet.y,m=Math.hypot(dx,dy);
  if(m<1){pet.x=pet.tx;pet.y=pet.ty;pet.tx=null;pet.timer=1+Math.random()*2.5;}
  else{const sp=26*dt;pet.x+=dx/m*sp;pet.y+=dy/m*sp;
    if(Math.abs(dx)>.5)pet.dir=dx>0?1:-1;pet.frame+=dt*6;pet.moving=true;}
}

/* robot pembersih — meluncur lurus, belok acak saat menabrak */
const bot={x:12*T+8,y:11*T+8,a:Math.random()*6.28};   // lorong tengah (lantai terbuka)
function botFree(px,py){
  const x0=Math.floor((px-5)/T),y0=Math.floor((py-3)/T),
        x1=Math.floor((px+4)/T),y1=Math.floor((py+2)/T);
  if(x0<0||y0<0||x1>=COLS||y1>=ROWS)return false;
  return !(S(x0,y0)||S(x1,y0)||S(x0,y1)||S(x1,y1));
}
function botUpdate(dt){
  const sp=22*dt;
  const nx=bot.x+Math.cos(bot.a)*sp,ny=bot.y+Math.sin(bot.a)*sp;
  if(botFree(nx,ny)){bot.x=nx;bot.y=ny;}
  else bot.a=Math.random()*6.28;
}

/* --- drone kargo: siklus antar-panen dari rak hidroponik ke pintu keluar ---
   idle → terbang ke rak → panen (peti nyangkut) → antar turun → jatuhkan → balik. */
const drone={x:200,y:128,state:'idle',t:0,crate:0,dz:0,da:0,rest:0,cargo:'panen'};
const DR_HOME=[200,128], DR_RACK=[200,56], DR_DROP=[205,250], DR_PAD=[200,163], DR_SPD=46;
const DR_CARGO=['panen','parts','docs','water'];             // ragam muatan drone
function drawCargo(ctx,x,y,type){                                  // 9x7, tiap muatan punya bentuk sendiri
  const M={
    panen:[['.g.gG.g..','gORgGOrg.','kabababak','kbbbbbbbk','kacacacak','kkkkkkkkk'],{g:'#4f9a3c',G:'#8fd45e',O:'#ffb04a',R:'#ee6a52',r:'#c23a28',a:'#c08a58',b:'#99683f',c:'#875a36',k:'#3a2418'}],
    parts:[['.kkkkkkk.','khhhhhhhk','kbbyyybbk','kbbbbbbbk','kdddddddk','kkkkkkkkk'],{h:'#8794ae',b:'#52607a',d:'#39435a',y:'#f4d592',k:'#171c26'}],
    docs:[['.wwwwwww.','wWWWWWWWd','wccccWWWd','wWWWWWWWd','kabababak','kkkkkkkkk'],{w:'#fffaf0',W:'#e8e2d0',c:'#4cc9e0',d:'#b3ab98',a:'#c08a58',b:'#99683f',k:'#3a2418'}],
    water:[['...kkk...','.khhbbbk.','khwbbbbdk','khbbbbbdk','kbbbbbddk','.kkkkkkk.'],{h:'#c8f4ff',w:'#ffffff',b:'#7fc4e4',d:'#4a88b4',k:'#1f3a50'}],
  }[type];
  gbr(ctx,x-4,y,M[0],M[1]);
}
function droneUpdate(dt){
  const d=drone; d.t+=dt;
  const moveTo=(tx,ty)=>{const dx=tx-d.x,dy=ty-d.y,dist=Math.hypot(dx,dy),step=DR_SPD*dt;
    if(dist<=step){d.x=tx;d.y=ty;return true;} d.x+=dx/dist*step; d.y+=dy/dist*step; return false;};
  switch(d.state){
    case 'idle':    if(d.t>3){d.t=0;d.state=Math.random()<0.4?'landing':'toRack';} break; // sesekali parkir
    case 'landing': if(moveTo(DR_PAD[0],DR_PAD[1])){d.t=0;d.rest=5+Math.random()*4;d.state='parked';} break;
    case 'parked':  if(d.t>d.rest){d.t=0;d.state='takeoff';} break;        // rehat di holo-pad
    case 'takeoff': if(moveTo(DR_HOME[0],DR_HOME[1])){d.t=0;d.state='toRack';} break;
    case 'toRack':  if(moveTo(DR_RACK[0],DR_RACK[1])){d.t=0;d.state='harvest';} break;
    case 'harvest': if(d.t>1.2){d.crate=1;d.cargo=DR_CARGO[(Math.random()*4)|0];d.t=0;d.state='toDrop';} break; // muatan acak
    case 'toDrop':  if(moveTo(DR_DROP[0],DR_DROP[1])){d.crate=0;d.dz=0;d.da=1;d.t=0;d.state='drop';} break;
    case 'drop':    if(d.t>0.8){d.t=0;d.state='return';} break;            // peti dilepas → jatuh
    case 'return':  if(moveTo(DR_HOME[0],DR_HOME[1])){d.t=0;d.state='idle';} break;
  }
  if(d.da>0){d.dz=Math.min(d.dz+46*dt,12); d.da-=dt*0.7;}                   // peti jatuh lalu memudar
}

function boxFree(cxp,cyp){
  const x0=cxp-5,x1=cxp+4,y0=cyp-6,y1=cyp-1;
  for(const [px,py] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){
    const tx=Math.floor(px/T),ty=Math.floor(py/T);
    if(tx<0||ty<0||tx>=COLS||ty>=ROWS||S(tx,ty))return false;
  }
  return true;
}
function tryMove(dx,dy){
  if(dx&&boxFree(player.x+dx,player.y))player.x+=dx;
  if(dy&&boxFree(player.x,player.y+dy))player.y+=dy;
}
const ptile=()=>[Math.floor(player.x/T),Math.floor((player.y-3)/T)];

/* BFS jalur di grid */
function bfs(sx,sy){
  const dist=new Int16Array(COLS*ROWS).fill(-1),prev=new Int16Array(COLS*ROWS).fill(-1);
  const q=[sy*COLS+sx];dist[q[0]]=0;
  for(let i=0;i<q.length;i++){
    const cur=q[i],cxt=cur%COLS,cyt=(cur/COLS)|0;
    for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){
      const nx=cxt+dx,ny=cyt+dy;
      if(nx<0||ny<0||nx>=COLS||ny>=ROWS||S(nx,ny))continue;
      const n=ny*COLS+nx;
      if(dist[n]<0){dist[n]=dist[cur]+1;prev[n]=cur;q.push(n);}
    }
  }
  return {dist,prev};
}
function pathTo(tx,ty){
  const [sx,sy]=ptile();
  const {dist,prev}=bfs(sx,sy);
  let n=ty*COLS+tx;
  if(dist[n]<0)return null;
  const out=[];
  while(n!==sy*COLS+sx){out.push([(n%COLS)*T+8,((n/COLS)|0)*T+12]);n=prev[n];}
  return out.reverse();
}
/* jalur dari tile mana pun ke tile tujuan (dipakai peliharaan saat membuntuti) */
function pathFrom(sx,sy,tx,ty){
  if(sx<0||sy<0||sx>=COLS||sy>=ROWS||tx<0||ty<0||tx>=COLS||ty>=ROWS)return null;
  if(S(sx,sy)||S(tx,ty))return null;
  const {dist,prev}=bfs(sx,sy);
  let n=ty*COLS+tx;
  if(dist[n]<0)return null;
  const out=[];
  while(n!==sy*COLS+sx){out.push([(n%COLS)*T+8,((n/COLS)|0)*T+12]);n=prev[n];}
  return out.reverse();
}
function goToTool(tool){
  const [sx,sy]=ptile();
  const {dist}=bfs(sx,sy);
  let best=null,bd=1e9;
  for(const key in zoneOf){
    if(zoneOf[key]!==tool)continue;
    const [zx,zy]=key.split(',').map(Number);
    const d=dist[zy*COLS+zx];
    if(d>=0&&d<bd){bd=d;best=[zx,zy];}
  }
  if(!best)return;
  if(!bd&&tool.rect){                                        // sudah di depannya: cukup berbalik menghadap
    const rc=tool.rect, X=Math.max(rc.x,Math.min(rc.x+rc.w-1,sx)), Y=Math.max(rc.y,Math.min(rc.y+rc.h-1,sy));
    player.path=null;player.pendTool=player.pendSeat=player.pendJuke=null;
    player.dir=X>sx?'right':X<sx?'left':Y>sy?'down':'up';return;}
  player.path=pathTo(best[0],best[1]);
  player.pendTool=tool;player.pendSeat=null;player.pendJuke=null;
}

/* ---------- duduk di kursi ---------- */
const seatAtFront=()=>{const [tx,ty]=ptile();return seatFront[tx+','+ty]||null;};
function sitDown(seat){
  player.sitting=seat;player.path=null;player.pendSeat=null;player.pendTool=null;
  player.x=seat.sx;player.y=seat.sy;player.dir=seat.dir||'down';player.moving=false;player.animT=0;
  beep(520,.08,.04);beep(680,.1,.03,'square',.07);
}
function standUp(){
  if(!player.sitting)return;
  const r=player.sitting.rect;player.sitting=null;
  player.x=(r.x+r.w/2)*T;player.y=(r.y-1)*T+12;      // kembali berdiri di tile depan kursi
  beep(430,.06,.03);
}
function goToSeat(seat){
  if(player.sitting)standUp();
  const r=seat.rect,[sx,sy]=ptile(),{dist}=bfs(sx,sy),ty=r.y-1;
  let best=null,bd=1e9;
  for(let x=r.x;x<r.x+r.w;x++){
    if(ty<0||S(x,ty))continue;
    const d=dist[ty*COLS+x];
    if(d>=0&&d<bd){bd=d;best=[x,ty];}
  }
  if(!best)return;
  if(bd===0){sitDown(seat);return;}                  // sudah berdiri tepat di depannya
  player.path=pathTo(best[0],best[1]);player.pendSeat=seat;player.pendTool=null;player.pendJuke=null;
}

/* ---------- jukebox ---------- */
const jukeFront={};
{const r=jukebox.rect,ty=r.y-1;
 for(let x=r.x;x<r.x+r.w;x++)if(ty>=0&&!S(x,ty))jukeFront[x+','+ty]=jukebox;}
const jukeAtFront=()=>{const [tx,ty]=ptile();return jukeFront[tx+','+ty]?jukebox:null;};
function goToJuke(){
  if(player.sitting)standUp();
  const r=jukebox.rect,[sx,sy]=ptile(),{dist}=bfs(sx,sy),ty=r.y-1;
  let best=null,bd=1e9;
  for(let x=r.x;x<r.x+r.w;x++){
    if(ty<0||S(x,ty))continue;const d=dist[ty*COLS+x];
    if(d>=0&&d<bd){bd=d;best=[x,ty];}
  }
  if(!best)return;
  if(bd===0){jukeCycle();return;}
  player.path=pathTo(best[0],best[1]);player.pendJuke=true;player.pendTool=null;player.pendSeat=null;
}

/* =========================================================================
   AUDIO — bip WebAudio kecil
   ========================================================================= */
let AC=null;
/* Dipasang di sini, bukan di dekat ensureAudio(): beep() ikut memakainya dan
   dideklarasikan lebih dulu. Saat peramban memblokir audio, dulu beep() mencoba
   membangun AudioContext LAGI pada tiap langkah kaki — satu lemparan per langkah
   di jalur terpanas permainan. Sekarang gagal sekali, lalu diam. */
let audioMati=false;
function beep(freq,dur=.08,vol=.05,type='square',delay=0){
  if(audioMati)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(),g=AC.createGain();
    o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(vol,AC.currentTime+delay);
    g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+delay+dur);
    o.connect(g);g.connect(AC.destination);
    o.start(AC.currentTime+delay);o.stop(AC.currentTime+delay+dur+.02);
  }catch(e){ if(!AC)audioMati=true; }     // gagal MEMBANGUN → berhenti mencoba
}

/* --- JUKEBOX: musik chiptune prosedural (tanpa file, offline) --- */
const HZ=n=>{const M={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
  if(!n||n==='-')return 0;const o=+n.slice(-1),nm=n.slice(0,-1);
  return 440*Math.pow(2,((M[nm]+(o+1)*12)-69)/12);};
const TRACKS=[
  {name:'CHILL', bpm:84, lead:'triangle',
   bass:['A2','-','A2','-','F2','-','F2','-','C3','-','C3','-','G2','-','E2','-'],
   mel :['E4','-','C4','-','F4','-','A4','G4','E4','-','C4','-','D4','-','G4','-'],
   perc:[]},
  {name:'LO-FI', bpm:74, lead:'triangle',
   bass:['D2','-','D2','A2','G2','-','G2','-','C3','-','C3','G2','A2','-','A2','-'],
   mel :['F4','-','A4','-','C5','-','A4','G4','E4','-','G4','-','F4','-','-','-'],
   perc:['k','-','h','-','k','-','h','-','k','-','h','-','k','-','h','-']},
  {name:'UPBEAT',bpm:118,lead:'square',
   bass:['C3','C3','G2','G2','A2','A2','E2','E2','F2','F2','C3','C3','G2','G2','G2','B2'],
   mel :['C5','E5','G5','E5','A4','C5','E5','C5','F4','A4','C5','A4','G4','B4','D5','G5'],
   perc:['k','h','h','h','k','h','h','h','k','h','h','h','k','h','h','h']},
];
const music={on:false,track:0,step:0,next:0,timer:null,visT:0,gain:null};
/* Audio bisa TIDAK TERSEDIA: sebagian WebView tak punya AudioContext sama
   sekali, dan sebagian peramban memblokirnya lewat kebijakan. Dulu jukeCycle()
   memanggil ini tanpa penjaga, jadi satu ketukan jukebox bisa melempar dari
   dalam handler peristiwa. Sekarang kegagalan dikembalikan sebagai `false`,
   ditandai sekali supaya tak dicoba terus, dan pemanggilnya berhenti diam-diam:
   permainan tetap jalan, hanya tanpa suara. Kancingnya (audioMati) diumumkan
   di blok AUDIO di atas, bersama AC, karena beep() juga memakainya. */
function ensureAudio(){
  if(audioMati)return false;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(!music.gain){music.gain=AC.createGain();music.gain.gain.value=.5;music.gain.connect(AC.destination);}
    if(AC.state==='suspended')AC.resume().catch(()=>{});     // resume() bisa menolak → jangan jadi unhandledrejection
    return true;
  }catch(e){ audioMati=true; AC=null; music.gain=null; return false; }
}
function tone(freq,t,dur,type,vol){if(!freq)return;const o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(.0005,t);g.gain.linearRampToValueAtTime(vol,t+.012);
  g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  o.connect(g);g.connect(music.gain);o.start(t);o.stop(t+dur+.03);}
function kick(t){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';
  o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
  o.connect(g);g.connect(music.gain);o.start(t);o.stop(t+.16);}
function hat(t){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=7400;
  g.gain.setValueAtTime(.03,t);g.gain.exponentialRampToValueAtTime(.001,t+.025);
  o.connect(g);g.connect(music.gain);o.start(t);o.stop(t+.03);}
function musicSched(){if(!AC||!music.on)return;
  const tr=TRACKS[music.track],sd=30/tr.bpm;                      // durasi not 1/8
  if(music.next<AC.currentTime)music.next=AC.currentTime+.03;     // jangan kejar ketertinggalan (burst not)
  while(music.next<AC.currentTime+0.15){
    const s=music.step%16,t=music.next;
    tone(HZ(tr.bass[s]),t,sd*.95,'triangle',.06);
    tone(HZ(tr.mel[s]), t,sd*.85,tr.lead,.045);
    const p=tr.perc[s];if(p==='k')kick(t);else if(p==='h')hat(t);
    music.next+=sd;music.step++;
  }}
function musicStart(){if(!AC)return;
  music.on=true;music.step=0;music.next=AC.currentTime+.06;
  clearInterval(music.timer);music.timer=setInterval(musicSched,25);musicSched();}
function musicStop(){music.on=false;clearInterval(music.timer);music.timer=null;}
/* jeda hanya penjadwalnya — status music.on (dan tampilan HUD) tidak berubah */
function musicPause(){if(music.timer){clearInterval(music.timer);music.timer=null;}}
function musicResume(){if(!music.on||music.timer||!AC)return;
  ensureAudio();music.next=AC.currentTime+.06;
  music.timer=setInterval(musicSched,25);musicSched();}
function jukeCycle(){
  if(!ensureAudio())return;                                  // tanpa audio: jukebox diam, bukan melempar
  if(!music.on){music.track=0;musicStart();beep(660,.05,.05);}
  else if(music.track<TRACKS.length-1){music.track++;music.step=0;music.next=AC.currentTime+.04;beep(780,.05,.05);}
  else{musicStop();beep(400,.06,.04);}}

/* =========================================================================
   HUD DOM: banner, menu
   ========================================================================= */
const banner=document.getElementById('banner'),
      bName=banner.querySelector('.name'),bDesc=banner.querySelector('.desc'),
      bSw=banner.querySelector('.swatch'),bKey=banner.querySelector('.key'),
      btnOpen=document.getElementById('btnOpen'),floorTag=document.getElementById('floorTag'),
      menu=document.getElementById('menu'),menuList=document.getElementById('menuList');
let activeTool=null,lastZone=null;

let bannerKunci;
function setBanner(tool){
  if(tool===activeTool)return;
  activeTool=tool;
  if(!tool){banner.classList.remove('show');return;}
  isiBanner(tool);
  banner.classList.add('show');
  beep(520,.05,.03);
}
function isiBanner(tool){
  bannerKunci=tool.kunci;
  bName.textContent=tool.name;
  bDesc.textContent=tool.desc||'';
  bDesc.style.display=tool.desc?'':'none';           // tanpa subtitle → barisnya ikut hilang
  btnOpen.innerHTML=tool.btn||'BUKA &#9656;';
  bKey.textContent=tool.ajakan!==undefined?tool.ajakan:
    tool.isLift?'[ENTER] UNTUK BERPINDAH LANTAI':
    tool.isPortal?'[ENTER] UNTUK LEWATI PINTU':
    tool.isBoard?'[ENTER] BACA PENGUMUMAN BERIKUTNYA':
    tool.isTanam?(tahapLubang(tool.i)?'':'[ENTER] UNTUK MENANAM'):
    tool.isPadi?['[ENTER] UNTUK MENANAM','','','','[ENTER] UNTUK MEMANEN'][tahapPadi(tool.i)]:
    tool.isFish?'[ENTER] UNTUK MEMANCING':
    tool.isSemai?'[ENTER] UNTUK MELIHAT':
    tool.isBuku?'[ENTER] UNTUK MEMBACA':'[ENTER] UNTUK MEMBUKA';
  bSw.style.background=tool.color;bSw.style.color=tool.color;
}
function openTool(tool){
  if(tool.isLift){rideLift(tool.to);return;}
  if(tool.isPortal){startTravel(tool.to,tool.spawn);return;}    // pintu utama ↔ area luar
  if(tool.isBoard){tool.idx=(tool.idx+1)%tool.msgs.length;tool.desc=tool.msgs[tool.idx]; // baca pengumuman berikutnya
    bDesc.textContent=tool.desc;beep(680,.05,.04);return;}
  if(tool.isTanam){tanamBibit(tool);return;}                                             // lubang tanam di hutan
  if(tool.isPadi){garapPetak(tool);return;}                                              // petak sawah
  if(tool.isBed){garapBedeng();return;}                                                  // panen atau tanam bedengan
  if(tool.isMangga){petikMangga(tool);return;}
  if(tool.isKandang){ambilTelur();return;}
  if(tool.isPasar){tasBuka('jual');return;}                                              // kios: jual & beli
  if(tool.isFish){player.fish?fishHook():fishStart();return;}   // lempar umpan, lalu tarik saat menyambar
  if(tool.isBuku){bukuBuka(true);return;}                       // rak buku di dek arsip
  if(tool.isSemai){bibitMasuk();return;}                        // layar dekat rak pembibitan
  beep(880,.07,.06);beep(1320,.1,.06,'square',.08);
  setTimeout(()=>{window.location.href=tool.url;},180);
}
btnOpen.addEventListener('click',()=>{
  if(bibit.on){bibitTekan();return;}
  if(dive.on){diveTarik();return;}
  if(activeTool)openTool(activeTool);});

TOOLS.forEach(t=>{
  const a=document.createElement('a');a.href=t.url;
  const sq=document.createElement('span');sq.className='sq';
  sq.style.background=t.color;sq.style.color=t.color;
  const mid=document.createElement('span');
  const nm=document.createElement('span');nm.className='nm';nm.textContent=t.name;
  const ds=document.createElement('span');ds.className='ds';
  /* Daftar ini HARUS sepanjang jumlah area. Ini kejadian ketiga dari pola
     yang sama dalam satu sesi (floorName, papan nama tirai, dan baris menu
     ini): larik berpatok tiga diindeks nomor lantai, lalu area keempat
     ditambahkan. Yang ini paling kasar akibatnya karena hasilnya TERBACA
     pemain — barisnya berbunyi 'Kerangka Sampel Areaundefined'. */
  ds.textContent=t.desc+(['',' · lantai 2',' · area luar',' · hutan terbakar',' · sawah'][t.floor||0]||'');
  mid.append(nm,document.createElement('br'),ds);
  const ar=document.createElement('span');ar.className='arrow';ar.textContent='▸';
  a.append(sq,mid,ar);
  a.addEventListener('click',()=>beep(880,.07,.05));
  menuList.appendChild(a);
});
const toggleMenu=(on)=>{menu.classList.toggle('open',on);if(on)beep(660,.05,.04);};
menu.querySelector('.close').addEventListener('click',()=>toggleMenu(false));
menu.addEventListener('click',e=>{if(e.target===menu)toggleMenu(false);});

/* =========================================================================
   LANTAI & LIFT — perpindahan antar denah
   ========================================================================= */
let floor=0;
const FADE_DUR=1.05, FADE_HALF=.5;
const fade={on:false,t:0,to:0,swapped:false,spawn:null};
const floorName=n=>['LANTAI 1 · RUANG KERJA','','',pulih()>=1?'HUTAN YANG PULIH':'HUTAN TERBAKAR','SAWAH'][n];

/* tukar seluruh rujukan denah ke area n; tempatkan dino di `spawn` (bila ada)
   atau default tepat di depan pintu lift. spawn={x,y,dir} dalam piksel. */
function setFloor(n,spawn){
  floor=n;
  if(n===3){apiPeriksa();segarkanHutan();         // ada yang tumbuh, atau tersambar api, selama ditinggal?
    apiPertunjukkan(1100);}
  if(n===4)segarkanSawah();
  syncFloorBG(n);                                 // latar lantai ini mungkin tertinggal (dibangun malas)
  solid=SOLIDS[n];zoneOf=ZONES[n];FURN=FURNS[n];anims=ANIMS[n];ROOMS=ROOMSETS[n];
  ROOMS.forEach(r=>r.a=1);                        // kabut pekat lagi di area baru
  player.path=null;player.pendTool=null;player.pendSeat=null;
  player.pendJuke=null;player.pendLift=false;player.pendPortal=null;player.sitting=null;
  if(spawn){player.x=spawn.x;player.y=spawn.y;player.dir=spawn.dir||'down';}
  else{player.x=(LIFT_RECT.x+LIFT_RECT.w/2)*T;player.y=(LIFT_RECT.y+LIFT_RECT.h)*T+12;player.dir='down';}
  player.moving=false;player.animT=0;
  cam.x=cv.width>=W?(W-cv.width)/2:Math.max(0,Math.min(W-cv.width,player.x-cv.width/2));
  cam.y=cv.height>=H?(H-cv.height)/2:Math.max(0,Math.min(H-cv.height,player.y-8-cv.height/2));
  activeTool=null;lastZone=null;banner.classList.remove('show');
  /* Label lantai milik kerangka HTML, bukan permainan. Tanpa penjaga ini satu
     elemen HUD yang tidak ada mematikan SELURUH permainan di langkah pertama
     (terbukti: setFloor melempar "Cannot set properties of null"). Permainan
     harus tetap jalan walau HUD-nya tidak lengkap. */
  if(floorTag)floorTag.textContent=floorName(n);
}
/* perpindahan berfade umum (lift & pintu). spawn opsional membawa titik-muncul tujuan. */
function startTravel(to,spawn){
  if(fade.on||to===floor)return;
  if(player.sitting)standUp();
  player.fish=null;                                  // pancing dibereskan dulu
  player.path=null;player.pendTool=null;player.pendLift=false;player.pendPortal=null;
  /* anak dino ikut kalau kebetulan sedang menempel saat pintu dibuka */
  fade.petGo=pet.floor===floor&&Math.hypot(pet.x-player.x,pet.y-player.y)<58;
  fade.on=true;fade.t=0;fade.to=to;fade.spawn=spawn||null;fade.swapped=false;
  beep(430,.07,.05);beep(660,.08,.05,'square',.1);beep(880,.14,.05,'square',.22);
}
const rideLift=to=>startTravel(to,null);           // lift: spawn default di depan kabin
/* hampiri pintu lift lalu berpindah lantai setibanya di sana */
function goToLift(){
  if(player.sitting)standUp();
  const r=LIFT_RECT,ty=r.y+r.h,[sx,sy]=ptile(),{dist}=bfs(sx,sy);
  let best=null,bd=1e9;
  for(let x=r.x;x<r.x+r.w;x++){
    if(S(x,ty))continue;
    const d=dist[ty*COLS+x];
    if(d>=0&&d<bd){bd=d;best=[x,ty];}
  }
  if(!best)return;
  if(bd===0){rideLift(floor?0:1);return;}
  player.path=pathTo(best[0],best[1]);
  player.pendLift=true;player.pendTool=null;player.pendSeat=null;player.pendJuke=null;
}
/* hampiri ambang pintu utama lalu berpindah area setibanya di sana.
   dy<0: petak depan di atas rect (pintu lt.1) · dy>0: di bawah rect (fasad luar) */
function goToPortal(portal,rect,dy){
  if(player.sitting)standUp();
  const fy=dy<0?rect.y-1:rect.y+rect.h,[sx,sy]=ptile(),{dist}=bfs(sx,sy);
  let best=null,bd=1e9;
  for(let x=rect.x;x<rect.x+rect.w;x++){
    if(fy<0||fy>=ROWS||S(x,fy))continue;
    const d=dist[fy*COLS+x];if(d>=0&&d<bd){bd=d;best=[x,fy];}
  }
  if(!best)return;
  if(bd===0){startTravel(portal.to,portal.spawn);return;}
  player.path=pathTo(best[0],best[1]);
  player.pendPortal=portal;player.pendTool=null;player.pendSeat=null;player.pendJuke=null;player.pendLift=false;
}
/* tirai gelap selama kabin berjalan + papan nama lantai tujuan */
function drawFade(){
  if(!fade.on)return;
  const a=fade.t<FADE_HALF?fade.t/FADE_HALF
                          :Math.max(0,1-(fade.t-FADE_HALF)/(FADE_DUR-FADE_HALF));
  cx.setTransform(1,0,0,1,0,0);
  cx.fillStyle=`rgba(4,6,10,${Math.min(1,a).toFixed(3)})`;
  cx.fillRect(0,0,cv.width,cv.height);
  if(a>.55){
    /* Daftar ini harus sepanjang jumlah area. Saat area keempat ditambahkan
       ia masih bertiga, jadi fade.to=3 memberi undefined dan textW() mematikan
       seluruh bingkai di tengah perpindahan — cacat yang tak terlihat sampai
       gerbangnya benar-benar dilewati. */
    const s=['1ST FLOOR','2ND FLOOR','OUTSIDE',pulih()>=1?'GREEN FOREST':'BURNT FOREST','RICE FIELD'][fade.to]||'',k=2;
    cx.globalAlpha=Math.min(1,(a-.55)/.35);
    cx.setTransform(k,0,0,k,Math.round((cv.width-textW(s)*k)/2),Math.round(cv.height/2-3*k));
    drawText(cx,s,0,0,'#4ce0ff');
    cx.globalAlpha=1;
  }
  cx.setTransform(1,0,0,1,0,0);
}

/* =========================================================================
   PEMBIBITAN — LAYAR DEKAT & SORTIR BIBIT
   =========================================================================
   Dua layar dalam satu modul, sengaja berpasangan:
     LIHAT  — rak dilihat dari dekat. Di bawahnya berjajar empat contoh:
              sehat, layu, kerdil, berjamur. Inilah yang MENGAJARKAN aturannya.
     SORTIR — tray berjalan melintas, pemain mengafkir yang sakit. Inilah yang
              MENGUJINYA.
   Tak ada satu kalimat petunjuk pun: layar pertama sudah memperlihatkan apa
   yang dicari, jadi layar kedua tidak perlu menjelaskannya.

   Tiga cacatnya dibedakan lewat BENTUK dan TEKSTUR, bukan warna saja —
   layu merunduk, kerdil pendek, berjamur berbintik. Warnanya memang ikut
   berubah, tapi tak pernah jadi satu-satunya pembeda: di layar kecil, dan
   bagi mata yang sulit membedakan warna, bentuklah yang selalu terbaca. */
/* Campur dua warna heks. Dipakai supaya rona cacat MENIMPA SEBAGIAN rona
   varietas, bukan menggantinya. */
const _bl=(a,b,k)=>{const A=_hx(a),B=_hx(b);
  return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*k)
    .toString(16).padStart(2,'0')).join('');};
/* tg = tinggi dasar relatif; bk = bentuk daun; ruas = letak daun di batang
   (pecahan tinggi); bt = warna batang bila beda dari daunnya.
   Warnanya disebar dari hijau tua sampai hijau kekuningan: versi pertama
   memakai enam hijau sedang yang terbentang sempit dan tak satu pun terbedakan. */
/* lb = lebar helai (piksel, tiap sisi), tb2 = tebalnya. Dua angka itulah yang
   membedakan varietas, bersama tinggi dan letak ruasnya — bukan susunan titik.
   Terbaca sebagai perawakan: kubis berhelai lebar & rendah, cabai sempit &
   tinggi, sawi jangkung bertangkai. */
/* lb = lebar helai tiap sisi, tb2 = tebalnya, nk = berapa baris helai mencuat
   dari batang, mr = helainya menyerong atau mendatar. Empat angka itu plus
   tinggi dan warna yang membedakan varietas — BUKAN susunan titik di dalam
   helai. Tiga menyerong, tiga mendatar: siluetnya jadi dua keluarga, bukan
   satu barisan tiang yang seragam. */
const BENIH=[
  {nm:'TOMAT', tg:1.00, bk:'majemuk', ruas:[0.52,0.86], lb:4, tb2:1, nk:1, mr:1, c:'#3f7a34'},
  {nm:'CABAI', tg:0.84, bk:'lanset',  ruas:[0.60,0.86], lb:3, tb2:1, nk:2, mr:1, c:'#1f5a28'},
  {nm:'TERONG',tg:0.92, bk:'lebar',   ruas:[0.42,0.80], lb:6, tb2:2, nk:1, mr:0, c:'#4a6f55', bt:'#6b5490'},
  {nm:'SAWI',  tg:1.14, bk:'sendok',  ruas:[0.58,0.88], lb:5, tb2:2, nk:1, mr:1, c:'#6cc04e'},
  {nm:'KUBIS', tg:0.78, bk:'bulat',   ruas:[0.30,0.60], lb:7, tb2:2, nk:0, mr:0, c:'#4f8f84'},
  {nm:'SELADA',tg:0.86, bk:'keriting',ruas:[0.44,0.76], lb:5, tb2:1, nk:1, mr:0, c:'#93cf57'},
];
BENIH.forEach(b=>{const Rp=ramp(b.c);
  b.W={m:Rp.base,h:Rp.hi,t:_bl(Rp.hi,'#f2ffe4',0.42),bt:b.bt||Rp.base};});
/* Rona tiap cacat, dan seberapa kuat ia mencampuri warna varietas. */
const CACAT_RONA={layu:['#b9a84a',0.58],jamur:['#9fae98',0.46],
                  busuk:['#46543e',0.40],etiolasi:['#d8ecb4',0.52]};
const _ronaCache=new Map();
function benihRona(sp,bad){
  const kunci=sp.nm+'|'+bad;
  let W=_ronaCache.get(kunci); if(W)return W;
  const r=CACAT_RONA[bad];
  W=r?{m:_bl(sp.W.m,r[0],r[1]),h:_bl(sp.W.h,r[0],r[1]),
       t:_bl(sp.W.t,r[0],r[1]),bt:_bl(sp.W.bt,r[0],r[1])}
     :sp.W;
  _ronaCache.set(kunci,W);
  return W;
}
/* Urutannya SENGAJA: tiga pertama cacat dasar, lalu etiolasi (menyimpang ke
   tinggi), lalu busuk (menyimpang di pangkal). Tingkat membuka jenis ke-n
   pertama dari daftar ini, jadi urutan = urutan pelajaran. */
const CACAT=['layu','kerdil','jamur','etiolasi','busuk'];
const CACAT_NM={layu:'LAYU',kerdil:'KERDIL',jamur:'JAMUR',
                etiolasi:'ETIOLASI',busuk:'BUSUK'};
const TINGKAT=[{tray:5,jenis:3,laju:52,naik:7},
               {tray:6,jenis:4,laju:58,naik:8},
               {tray:7,jenis:5,laju:64,naik:9},
               {tray:8,jenis:5,laju:72,naik:10}];
const BIBIT_SEL=4;                       // sel per tray
const BIBIT_DENDA=0.17;                  // mutu yang hilang tiap kesalahan
/* tingkat BERTAHAN antar kunjungan: ia milik pemain, bukan milik satu babak. */
const bibit={on:false,fase:'',ft:0,t:0,rak:[],baris:[],stok:[],antre:0,tingkat:catatan.tingkat,kirim:{},hadiah:0,
             kurX:0,mutu:1,benar:0,salah:0,kilat:[],laju:0,lulus:false};
const bibitLv=()=>TINGKAT[Math.min(bibit.tingkat,TINGKAT.length-1)];
const bibitRuang=()=>{
  const W2=Math.max(1,cv.width), H2=cv.height;
  /* tb = tinggi semai sehat. Diikat ke tinggi kanvas, bukan angka tetap:
     inilah yang membuat layar ini terbaca sebagai "dari dekat" di ukuran
     layar mana pun, bukan cuma di 400x304. */
  const tb=Math.max(8,Math.round(H2*0.072));
  /* Tiga tray berjajar butuh dua belas sel selebar layar. Di bawah 14 px per
     sel itu berhenti terbaca, jadi raknya ganti BERTINGKAT dan lebar selnya
     diambil dari satu tray. Batas atasnya diikat ke tb supaya di layar
     menengah selnya tidak menggembung jadi petak kosong. */
  const lebar=Math.floor((W2-30)/13), tegak=lebar<14;
  const sw=tegak?Math.max(10,Math.min(Math.round(tb*1.6),Math.floor((W2-22)/BIBIT_SEL)))
                :lebar;
  return {W2,H2,sw,tegak,tw:sw*BIBIT_SEL+6,tb,
          lampu:Math.max(9,Math.round(H2*0.085)),
          rak2:Math.round(H2*0.40),                // rak jauh di belakang
          meja:Math.round(H2*0.70)};
};
function bibitSel(bad,tinggi,kosong,sp){
  return {bad:bad||'',h:tinggi,kosong:!!kosong,seed:Math.random()*6.283,
          sp:sp||BENIH[0],diangkat:false,tandaT:0,tanda:0};
}
/* Tinggi satu sel: dasar varietas untuk tray itu, digoyang +-7% saja. Goyangan
   yang lebih besar membuat semai sehat yang kebetulan jangkung bertabrakan
   dengan etiolasi — diukur 17% beda di aturan lama, praktis tak terbaca. */
const bibitTinggi=(tb,sp)=>Math.max(4,Math.round(tb*sp.tg*(0.93+Math.random()*0.14)));
/* Isi rak mengikuti musim, dan DITURUNKAN DARI BENIH YANG SAMA dengan sprite
   raknya (rnd + season), supaya yang dilihat dari dekat benar-benar isi rak
   yang barusan dilewati — bukan rak lain yang kebetulan mirip. */
function bibitRakIsi(){
  const M=SEMAI[season], out=[], {tb}=bibitRuang();
  /* Varietas tiap tray diundi dari benih musim, jadi rak yang sama terlihat
     sama setiap kali dibuka pada hari yang sama — dan berganti saat musimnya
     berganti, seperti pembibitan sungguhan. Ketiganya dibuat BERBEDA: rak
     yang tiga traynya satu varietas membuang kesempatan memperlihatkan ragam. */
  /* Pengocokan acak-berbenih TIDAK menjamin sebaran: diukur, CABAI muncul di
     4 dari 4 musim dan SAWI bisa terlewat sama sekali. Diganti pembagian
     berlangkah dua: keenam varietas terbelah jadi dua kelompok bertiga yang
     bergantian tiap musim, lalu digeser. Hasilnya pasti tiga varietas BERBEDA,
     dan sepanjang tahun keenamnya kebagian sama rata, 2 musim masing-masing. */
  const nB=BENIH.length, kel=season%2, geser=Math.floor(season/2)%3;
  const pilih=[0,1,2].map(k=>BENIH[((k*2+kel)+geser*2)%nB]);
  for(let ti=0;ti<3;ti++){
    const tx=TRAYX[ti], sp=pilih[ti], sel=[];
    const dasar=Math.round(tb*sp.tg*(0.44+M.t*0.10));
    for(let c=0;c<BIBIT_SEL;c++){
      const kosong=!M.penuh&&(rnd(tx+c*13,season*7+3)>>>2)%3===0;
      const r=rnd(tx*3+c*29,season*17+5);
      const bad=(r>>>6)%5===0?CACAT[(r>>>11)%bibitLv().jenis]:'';
      const goyang=1+(((r>>>17)%15)-7)/100;             // +-7%, sepola babak sortir
      sel.push(bibitSel(kosong?'':bad,Math.max(4,Math.round(dasar*goyang)),kosong,sp));
    }
    out.push({sel,sp});
  }
  return out;
}
/* --- satu semai, digambar besar ----------------------------------------- */
/* Sepasang daun di satu ruas. x = tepi kiri batang; arah -1 menengadah,
   +1 merunduk (layu). Bentuknya yang membedakan varietas — warna cuma
   menguatkan, tak pernah menjadi satu-satunya pembeda. */
function semaiDaun(g,x,y,arah,bk,W,kecil,sp){
  const a=arah;                                 // -1 menengadah, +1 merunduk
  /* cermin: tiap helai digambar sekali lalu dipantulkan, jadi kiri-kanan
     pasti sebangun dan kodenya tak perlu ditulis dua kali. */
  const K=(w,xx,yy,ww,hh)=>{P(g,w,x+xx,y+yy,ww,hh);P(g,w,x+1-xx-ww+1,y+yy,ww,hh);};
  if(kecil){                                    // etiolasi: helai belum sempat jadi
    K(W.h,-2,a,2,2);
    return;
  }
  /* SATU BALOK PEJAL per helai, menempel batang (xx = -lb, tak pernah lain),
     lalu satu baris terang di sisi yang menghadap lampu dan satu piksel pucat
     di ujungnya. Itu saja. Pola di DALAM helai sengaja tidak ada: motif
     sebesar 2-3 px tidak terbaca sebagai motif, cuma sebagai kotor. */
  const lb=sp?sp.lb:4, tb2=sp?sp.tb2:2, mr=sp?sp.mr:0;
  const naik=a*(sp?sp.nk:1);                         // cabai mencuat, kubis mendatar
  /* Menyerong: separuh LUAR helai digeser satu baris ke arah cahaya. Tetap
     satu massa pejal yang menempel batang — yang berubah siluetnya, bukan
     keutuhannya. */
  const luar=mr?Math.max(1,lb>>1):0, dalam=lb-luar;
  const ySisi=naik+(a<0?0:tb2-1);
  /* Badan helai W.m, bukan W.h. Mengecat seluruh lebar helai dengan warna
     paling terang membuatnya terbaca sebagai palang menyala, bukan daun —
     dan itulah yang membuat semai tampak tebal. Baris terang hanya dipasang
     bila helainya masih setebal 2 baris; helai setebal 1 baris tak punya
     sisi untuk disinari. */
  K(W.m,-lb+luar,naik,dalam,tb2);
  if(tb2>1)K(W.h,-lb+luar,ySisi,dalam,1);
  if(luar){
    /* Separuh luar MENINDIH satu kolom dengan separuh dalam. Tanpa itu, pada
       helai setebal 1 baris kedua separuh hanya bersentuhan menyilang dan
       helainya tercerai jadi dua kepingan — diukur, TOMAT dan SAWI pecah
       jadi 6 kepingan begitu helainya ditipiskan. */
    K(W.m,-lb,naik+a,luar+1,tb2);
    if(tb2>1)K(W.h,-lb,ySisi+a,luar+1,1);
  }
  K(W.t,-lb,ySisi+(mr?a:0),1,1);                     // ujung helai paling pucat
  /* Tangkai SAWI harus sebaris dengan separuh LUAR helainya. Dengan baris
     naik+(tb2>>1) ia hanya bersentuhan menyilang dan tangkainya tercerai —
     diukur, SAWI pecah jadi 6 kepingan. */
  if(bk==='sendok')K(W.m,-lb-2,naik+(luar?a:0),2,1);   // SAWI: helai duduk di tangkai
  if(bk==='keriting')                                // SELADA: gerigi tepi, satu baris
    for(let i=1;i<lb;i+=2)K(W.h,-lb+i,a<0?naik-1:naik+tb2,1,1);
  /* Helai yang menyerong naik satu baris lebih tinggi dari batang di ruas
     teratas; satu piksel penyambung menjaganya tetap bertemu batang. */
  if(luar)K(W.m,-1,naik,1,tb2);
}
/* Tiga nilai goyangan, dikitari empat langkah — pola yang sama dengan empat
   fase kibasan ekor ikan. Dengan goyangan menerus tiap sel butuh sprite
   sendiri tiap bingkai, dan memanggang jadi mustahil. */
const GOYANG=[0,1,0,-1];
const SEMAI_SPR=new Map();
const SEMAI_SPR_MAX=420;
function semaiSprite(sp,bad,h,gy,sisi){
  const kunci=sp.nm+'|'+bad+'|'+h+'|'+gy+'|'+sisi;
  let c=SEMAI_SPR.get(kunci); if(c)return c;
  const tg=Math.max(3,bad==='kerdil'?Math.round(h*0.42)
                     :bad==='etiolasi'?Math.round(h*1.70):h);
  const W2=32, H2=tg+16, ax=15, ay=H2-6;
  c=document.createElement('canvas');c.width=W2;c.height=H2;
  const q=c.getContext('2d');
  semaiCat(q,ax,ay,sp,bad,tg,gy,sisi);
  /* Garis luar GELAP — garis luar klasik pixel art: ia menyatukan bentuk jadi
     satu massa dan tidak menyala. Yang lavender tadi bersaing dengan
     tanamannya; pada model lama yang bertabur titik 1 px ia melingkari tiap
     titik satu per satu, jadi yang terbaca taburan remah berkilau.
     Cahaya dari atas tidak lagi ditempelkan sebagai lapisan tersendiri: ia
     sudah DICAT di dalam sprite-nya. */
  halo(q,W2,H2,'#171320',0.62,ay);
  c.ax=ax;c.ay=ay;
  if(SEMAI_SPR.size>=SEMAI_SPR_MAX)SEMAI_SPR.clear();  // ganti musim/ukuran: mulai lagi
  SEMAI_SPR.set(kunci,c);
  return c;
}
function semaiBesar(g,cx,yb,c,t,sw){
  if(c.kosong||c.diangkat)return;
  const sp=c.sp||BENIH[0];
  const gy=GOYANG[((Math.floor((t/700+c.seed)/1.5708)%4)+4)%4];
  const sisi=c.bad==='busuk'?(c.seed>3.14?1:0):0;
  const spr=semaiSprite(sp,c.bad,c.h,gy,sisi);
  /* Bayangan kontak di media: tanpa ini semai tampak mengambang, cacat yang
     sama yang dibereskan contact() untuk tiap perabot. */
  P(g,'rgba(12,7,3,.34)',cx-3,yb,6,1);
  P(g,'rgba(12,7,3,.18)',cx-4,yb+1,8,1);
  g.drawImage(spr,cx-spr.ax,yb-spr.ay);
  if(c.bad==='jamur'){                              // bintik putih di permukaan media
    for(let i=0;i<8;i++){
      const r=rnd(i*17+3,c.h*37+sp.nm.length);
      P(g,'#e6ecdf',cx-(sw>>1)+3+((r>>>3)%Math.max(1,sw-6)),yb-1-((r>>>9)%3),1,1);
    }
  }
}
/* Pencat mentah: menggambar ke kanvas panggangan, bukan ke layar. */
function semaiCat(g,cx,yb,sp,bad,tg,ayun,sisi){
  /* layu MELENGKUNG (q kuadrat: pucuknya yang jatuh), busuk MIRING LURUS
     (q pangkat satu: seluruh tanaman rebah dari pangkal). Dua gerakan yang
     berbeda, jadi keduanya tak pernah tertukar walau sekilas. */
  const tunduk=bad==='layu'?tg*0.38:0;
  const rebah=bad==='busuk'?tg*0.34*(sisi?-1:1):0;
  const W=benihRona(sp,bad);
  const bw=2;   // seragam: batang 1 px lenyap di balik garis luarnya sendiri
  /* Ujung batang meruncing jadi 1 px. Hanya DI ATAS ruas daun tertinggi:
     di bawah itu helai bersandar pada batang selebar 2 px, dan menipiskannya
     akan melepaskan daunnya dari batang. */
  const ujung=Math.max(2,tg-3);
  for(let k=0;k<tg;k++){
    const q=k/Math.max(1,tg-1), dx=Math.round(tunduk*q*q+rebah*q+ayun*q);
    if(bad==='busuk'&&k<3){                               // pangkal mengecil & menghitam
      P(g,k?'#3a2a1c':'#2a1b11',cx+dx,yb-1-k,1,1);continue;
    }
    P(g,k>tg-3?W.h:W.bt,cx+dx,yb-1-k,k>=ujung?1:bw,1);
  }
  const arah=bad==='layu'?1:-1;                           // daun: naik, atau merunduk
  /* Etiolasi cuma punya SEPASANG daun kecil dan letaknya tinggi: itulah
     tanaman yang memanjang mengejar cahaya dan melewatkan daun di bawah. */
  /* Letak ruas daun ikut varietas: kubis berdaun RENDAH, cabai berdaun
     tinggi. Itu pembeda kedua di luar bentuk helainya, dan ia terbaca bahkan
     saat helainya sendiri terpotong tepi sel. */
  /* Helai yang mencuat nk baris ke atas harus tetap BERTEMU batang: kalau
     k+nk melewati ujung batang, helainya menggantung di udara. Diukur,
     CABAI pecah jadi 3 kepingan karena ini. */
  const nk=sp.nk||0;
  for(const dq of (bad==='etiolasi'?[0.84]:sp.ruas)){
    const k=Math.min(tg-1-nk,Math.round(tg*dq)), q=k/Math.max(1,tg-1);
    const dx=Math.round(tunduk*q*q+rebah*q+ayun*q);
    semaiDaun(g,cx+dx,yb-1-k,arah,sp.bk,W,bad==='etiolasi',sp);
  }
  if(tg>7&&bad!=='busuk'){                                // daun lembaga di pangkal
    P(g,W.m,cx-2,yb-4,2,1);P(g,W.m,cx+2,yb-4,2,1);
  }
  P(g,W.t,cx+Math.round(tunduk+rebah+ayun),yb-tg,bw,1);   // pucuk
  if(bad==='jamur')P(g,'rgba(228,238,226,.30)',cx-3,yb-6,8,6);   // kabut pucat di pangkal
}
/* --- satu sel: badan tray, media, semainya, lalu tandanya ---------------- */
const TRAY={hi:'#66748e',base:'#434f66',lo:'#2a3345',out:'#161c28'};   // tray semai, sebaja dengan meja stasiun
function bibitSelGambar(g,x,yb,sw,c,t,sorot){
  const Tr=TRAY;
  P(g,Tr.out,x,yb-1,sw,7);
  P(g,Tr.base,x+1,yb,sw-2,5);P(g,Tr.hi,x+1,yb,sw-2,1);P(g,Tr.lo,x+1,yb+4,sw-2,1);
  P(g,'#33201a',x+2,yb-1,sw-4,3);P(g,'#5d3f2e',x+2,yb-1,sw-4,1);P(g,'#7a5640',x+3,yb-1,Math.max(1,sw>>2),1);
  if(c.diangkat){P(g,'#1a110a',x+3,yb-1,sw-6,3);}          // lubang bekas semai diangkat
  semaiBesar(g,x+(sw>>1)-1,yb-1,c,t,sw);
  if(sorot){                                               // kursor: sudut, bukan kotak penuh
    /* Kotaknya diukur dari tinggi semai dewasa, bukan angka tetap: versi
       pertama menjulang jauh di atas tanamannya dan terbaca sebagai bingkai
       yang mengambang, bukan sebagai penunjuk sel. */
    const tb=bibitRuang().tb, y0=yb-Math.round(tb*1.75)-4, h0=Math.round(tb*1.75)+12;
    for(const [ox,oy,dw,dh] of [[0,0,4,1],[0,0,1,4],[sw-4,0,4,1],[sw-1,0,1,4],
                                [0,h0-1,4,1],[0,h0-4,1,4],[sw-4,h0-1,4,1],[sw-1,h0-4,1,4]])
      P(g,'#ffd23a',x+ox,y0+oy,dw,dh);
  }
  if(c.tandaT>0){                                          // centang hijau / silang merah
    const a=Math.min(1,c.tandaT/0.30), cxm=x+(sw>>1)-1, cym=yb-8;
    g.globalAlpha=a;
    if(c.tanda>0){P(g,'#6ef08a',cxm-3,cym+1,2,2);P(g,'#6ef08a',cxm-1,cym+3,2,2);
                  P(g,'#6ef08a',cxm+1,cym+1,2,2);P(g,'#6ef08a',cxm+3,cym-1,2,2);
                  P(g,'#6ef08a',cxm+5,cym-3,2,2);}
    else{for(let i=0;i<5;i++){P(g,'#ff6a4a',cxm-4+i*2,cym-4+i*2,2,2);
                              P(g,'#ff6a4a',cxm+4-i*2,cym-4+i*2,2,2);}}
    g.globalAlpha=1;
  }
}
/* Nama varietas ditempel di MUKA tray, digambar setelah selnya — persis
   tempat label ditempel di tray sungguhan, dan satu-satunya bidang mendatar
   yang tidak ditempati tanaman. */
function bibitLabel(g,x0,yb,tw,sp){
  if(!sp)return;
  const w=textW(sp.nm);
  if(w>tw-6)return;
  drawText(g,sp.nm,x0+Math.round((tw-w)/2),yb+1,'#d3dcea');
}
/* --- latar ruang pembibitan: lampu tumbuh, papan bangku, kolong ---------- */
/* Rak jauh: satu baris tray dalam siluet gelap, setingkat lebih tinggi dan
   lebih kecil. Warnanya harus JELAS lebih gelap dari dindingnya, bukan sekadar
   sedikit berbeda — kesalahan itu sudah dibayar dua kali di proyek ini (siluet
   dino, lalu batu dasar kolam). Inilah yang mengisi tengah bingkai. */
function bibitRakJauh(g,W2,y,t){
  const lebar=Math.max(12,Math.round(W2*0.085)), sela=Math.round(lebar*0.42);
  for(let x=Math.round(W2*0.2);x<W2;x+=Math.round(W2*0.34)){   // tiang penopang
    P(g,'#0d131d',x-1,y+9,4,42);P(g,'#1c2635',x-1,y+9,1,42);
    for(let k=0;k<6;k++){P(g,'#151e2b',x-3-k,y+9+k-0,2,1);P(g,'#151e2b',x+3+k,y+9+k,2,1);}   // siku
  }
  P(g,'#33261f',0,y+5,W2,3);P(g,'#4a372b',0,y+5,W2,1);P(g,'#0a0e15',0,y+8,W2,2);   // papan rak jauh
  for(let x=sela,b=0;x<W2-4;x+=lebar+sela,b++){
    const w=Math.min(lebar,W2-4-x);
    P(g,'#1c2534',x,y,w,5);P(g,'#2a364a',x,y,w,1);P(g,'#121925',x,y+4,w,1);
    for(let c=0;c<4;c++){                                  // semai: batang + sepasang daun, dua nada
      const cxm=x+Math.round(w*(c+0.5)/4), h2=4+Math.floor(_acak(b,c,231)*4), s=Math.round(Math.sin(t/1900+b+c*.4)*.6);
      P(g,'#1d4228',cxm,y-h2,1,h2);
      P(g,'#2f6a3c',cxm-2+s,y-h2-1,2,1);P(g,'#26562f',cxm+1+s,y-h2-1,2,1);
      if(h2>5){P(g,'#26562f',cxm-2,y-h2+2,2,1);P(g,'#1d4228',cxm+1,y-h2+2,2,1);}
    }
  }
}
/* Kolong bangku: kaki, dua tumpukan tray kosong, satu karung media. Benda yang
   sama persis dengan yang ada di sprite raknya di dunia atas — kolong yang
   kosong membuat bangkunya tampak melayang. */
function bibitKolong(g,W2,H2,meja,t){
  for(const fx of [0.07,0.5,0.93]){
    const lx=Math.round(W2*fx)-2;
    P(g,BAJA[3],lx,meja+11,5,H2-meja-11);P(g,BAJA[1],lx,meja+11,1,H2-meja-11);P(g,BAJA[4],lx+3,meja+11,2,H2-meja-11);
  }
  P(g,'#141a24',0,H2-3,W2,3);P(g,'#222c3c',0,H2-3,W2,1);    // lantai
  {const sx=Math.round(W2*0.20), w=Math.max(14,Math.round(W2*0.15));   // tumpukan tray kosong
   for(let k=0;k<5;k++){const yy=H2-7-k*4, o=k%2;
      P(g,TRAY.base,sx+o,yy,w,3);P(g,TRAY.hi,sx+o,yy,w,1);P(g,TRAY.out,sx+o,yy+3,w,1);
      for(let x=sx+o+3;x<sx+o+w-2;x+=5)P(g,TRAY.lo,x,yy+1,2,2);}}
  for(const [fx,n] of [[0.62,4],[0.62+14/W2,2]]){           // pot tanah liat bertumpuk
    const px=Math.round(W2*fx);
    for(let k=0;k<n;k++){const yy=H2-10-k*4;
      P(g,'#8a4230',px+1,yy,9,7);P(g,'#a85a40',px+1,yy,6,7);P(g,'#c47a58',px+1,yy,2,7);
      P(g,'#b8664a',px,yy-1,11,3);P(g,'#e09a74',px,yy-1,8,1);P(g,'#6a2f22',px,yy+2,11,1);}}
  /* Karung dibuat pendek supaya bibirnya tak pernah menyembul di atas bilah
     contoh di layar LIHAT. */
  {const kx=Math.round(W2*0.80), kw=Math.max(14,Math.round(W2*0.10)), kh=Math.max(10,Math.round((H2-meja)*0.27)), ky=H2-kh-2;
   for(let j=0;j<kh;j++){const u=j/kh, m=u<.14?3:u<.24?2:u<.36?1:u>.92?1:0;
     P(g,'#6b5230',kx+m,ky+j,kw-m*2,1);P(g,'#a58a58',kx+m,ky+j,Math.round((kw-m*2)*.86),1);
     P(g,'#c9ad76',kx+m,ky+j,Math.round((kw-m*2)*.55),1);P(g,'#e8d29c',kx+m,ky+j,2,1);}
   P(g,'#b8543a',kx+4,ky-1,kw-8,2);P(g,'#e8d29c',kx+3,ky-3,kw-6,2);P(g,'#a58a58',kx+(kw>>1),ky-3,kw-3-(kw>>1),2);  // ikatan
   const ex=kx+(kw>>1)-5, ey=ky+Math.round(kh*.38);
   P(g,'#3f7a48',ex,ey,10,8);P(g,'#5a9a5c',ex,ey,10,1);P(g,'#c9f0a0',ex+3,ey+2,2,2);P(g,'#8fd45e',ex+5,ey+3,2,2);P(g,'#c9f0a0',ex+4,ey+4,1,3);}
}
function bibitLatar(g,W2,H2,lampu,meja,rak2,t){
  g.fillStyle='#10141c';g.fillRect(0,0,W2,H2);
  for(let i=0;i<7;i++){                                    // dinding menggelap ke bawah
    g.fillStyle=['#1b2230','#19202c','#171d28','#151a24','#131720','#11141c','#0f1218'][i];
    g.fillRect(0,Math.round(H2*i/7),W2,Math.ceil(H2/7)+1);
  }
  for(let x=Math.round(W2*.04);x<W2;x+=34){                // panel dinding rumah semai
    P(g,'rgba(120,150,190,.055)',x,0,1,meja);P(g,'rgba(0,0,0,.20)',x-1,0,1,meja);}
  P(g,'rgba(0,0,0,.20)',0,Math.round(rak2*.62),W2,1);P(g,'rgba(120,150,190,.05)',0,Math.round(rak2*.62)+1,W2,1);
  {const y0=lampu+Math.round((rak2-lampu)*.34), hh=rak2-14-y0, n=Math.max(2,Math.round(W2/110));   // jendela rumah semai, ikut jam di luar
   const sg=1-Math.min(1,daylight.lamp), Lt=(a,b)=>campur(a,b,sg*.62);
   if(hh>14)for(let i=0;i<n;i++){
     const w=Math.round(W2/n*.66), x=Math.round(W2/n*(i+.5)-w/2);
     P(g,'#0c1119',x-2,y0-2,w+4,hh+5);P(g,'#2a3446',x-2,y0-2,w+4,1);P(g,'#2a3446',x-3,y0+hh+2,w+6,2);
     P(g,Lt('#1b2e44','#4a7f9e'),x,y0,w,hh);P(g,Lt('#20384f','#5d94ac'),x,y0+Math.round(hh*.35),w,hh-Math.round(hh*.35));
     P(g,Lt('#264358','#7aaab4'),x,y0+Math.round(hh*.6),w,hh-Math.round(hh*.6));
     for(let k=0;k<w;k++){const h2=Math.round(hh*(.16+derau(x+k,1,11,241)*.34));P(g,Lt('#15291f','#2f6240'),x+k,y0+hh-h2,1,h2);P(g,Lt('#1d3a2a','#4a8450'),x+k,y0+hh-h2,1,1);}
     if(sg<.5)for(let k=0;k<4;k++)P(g,'#6f8fa8',x+3+Math.floor(_acak(i,k,242)*(w-6)),y0+2+Math.floor(_acak(i,k,243)*hh*.4),1,1);
     P(g,'#1a2230',x+(w>>1)-1,y0,2,hh);P(g,'#1a2230',x,y0+Math.round(hh*.5),w,1);}}
  if(!bibitRuang().tegak)bibitRakJauh(g,W2,rak2,t);         // di ponsel tempatnya dipakai tray bertingkat
  const Rk={out:BAJA[5],base:BAJA[3],hi:BAJA[0]};
  P(g,Rk.out,6,lampu-7,W2-12,6);                           // batang lampu
  P(g,Rk.base,7,lampu-6,W2-14,3);P(g,Rk.hi,7,lampu-6,W2-14,1);
  const nyala=0.86+0.14*Math.sin(t/1400);
  g.globalAlpha=nyala;P(g,'#c9a0f0',9,lampu-3,W2-18,2);g.globalAlpha=1;
  for(let i=0;i<7;i++){                                    // pendar: pita melebar lalu pudar
    g.fillStyle='rgba(160,90,224,'+(0.12*(1-i/7)*nyala).toFixed(3)+')';
    g.fillRect(8-i*2,lampu-1+i*4,W2-16+i*4,4);
  }
  for(const fx of [0.05,0.95]){                            // kawat gantungan lampu
    const px=Math.round(W2*fx);
    P(g,'#2a3242',px,0,1,lampu-7);
  }
  P(g,KAYU[4],0,meja+5,W2,6);                              // bangku kayu
  P(g,KAYU[1],0,meja+5,W2,3);P(g,KAYU[0],0,meja+5,W2,1);P(g,KAYU[3],0,meja+8,W2,2);
  for(let x=4;x<W2-14;x+=31){P(g,'#dba873',x,meja+5,14,1);P(g,KAYU[2],x+9,meja+7,12,1);P(g,KAYU[4],x+26,meja+8,1,2);}
  bibitKolong(g,W2,H2,meja,t);
  for(let i=0;i<8;i++){                                    // kolong tetap menggelap ke bawah
    g.fillStyle='rgba(4,6,10,'+(0.05*i).toFixed(3)+')';
    const hh=Math.max(1,Math.round((H2-meja-11)/8));
    g.fillRect(0,meja+11+i*hh,W2,hh+1);
  }
  for(let k=0;k<8;k++){                                    // vinyet tepi
    g.fillStyle='rgba(2,6,10,'+(0.08*(1-k/8)).toFixed(3)+')';
    g.fillRect(k,0,1,H2);g.fillRect(W2-1-k,0,1,H2);
  }
}
/* --- MASUK / KELUAR ------------------------------------------------------ */
function bibitMasuk(){
  if(bibit.on||dive.on)return;
  bibit.on=true;pasLayar();bibit.fase='lihat';bibit.ft=0;bibit.t=0;
  bibit.rak=bibitRakIsi();
  bibit.baris=[];bibit.antre=0;bibit.benar=0;bibit.salah=0;
  bibit.mutu=1;bibit.kilat=[];bibit.lulus=false;
  keys.clear();banner.classList.remove('show');
  /* Tombol kiri: START membuka babak, SORT mengafkir satu semai. Keduanya
     TIDAK boleh berupa kata yang mirip — 'SORTIR' lalu 'SORT' beda satu huruf
     dan letaknya di tombol yang sama, jadi pemain tak punya cara membedakan
     mana yang baru saja ia tekan. */
  diveTombol('START');diveAnalog(true);
  beep(560,.07,.045,'sine');beep(760,.1,.045,'sine',.06);
}
function bibitKeluar(){
  if(!bibit.on)return;
  bibit.on=false;bibit.fase='';
  if(bibit.lulus){
    const now=performance.now();
    player.pick={kind:11,t0:now,fx:player.x,fy:player.y-8};
  }
  activeTool=null;lastZone=null;keys.clear();
  diveTombol('JUMP');diveAnalog(true);
}
/* --- SORTIR -------------------------------------------------------------- */
/* Seluruh babak disusun DI MUKA dengan jatah cacat yang dipatok, lalu tray-nya
   dilepas satu per satu ke ban berjalan. Mengundi tiap sel sendiri-sendiri
   membuat jumlah yang sakit berayun 2 sampai 13 dari 20 - babak yang nyaris
   kosong dan babak yang berdesakan, dari aturan yang sama. */
function bibitSusunBabak(){
  const L=bibitLv(), {tb}=bibitRuang(), nSel=L.tray*BIBIT_SEL;
  let sisa=Math.max(2,Math.round(nSel*0.38)+((Math.random()*3)|0)-1);
  /* Jatah disebar dengan batas 3 per tray: tray yang keempat selnya sakit
     tidak lagi menuntut keputusan, cuma menuntut empat ketukan. */
  const slot=[];
  for(let i=0;i<L.tray;i++)for(let k=0;k<3;k++)slot.push(i);
  for(let i=slot.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;
    [slot[i],slot[j]]=[slot[j],slot[i]];}
  const jatah=new Array(L.tray).fill(0);
  for(let i=0;i<slot.length&&sisa>0;i++){jatah[slot[i]]++;sisa--;}
  const stok=[];
  for(let i=0;i<L.tray;i++){
    const idx=[0,1,2,3];
    for(let k=idx.length-1;k>0;k--){const j=(Math.random()*(k+1))|0;
      [idx[k],idx[j]]=[idx[j],idx[k]];}
    const sakit=new Set(idx.slice(0,jatah[i]));
    const sp=BENIH[(Math.random()*BENIH.length)|0];      // satu tray, satu varietas
    const sel=[];
    for(let c=0;c<BIBIT_SEL;c++){
      const bad=sakit.has(c)?CACAT[(Math.random()*L.jenis)|0]:'';
      sel.push(bibitSel(bad,bibitTinggi(tb,sp),false,sp));
    }
    stok.push({sel,sp,cacat:jatah[i]});
  }
  return stok;
}
function bibitSortirMulai(){
  const L=bibitLv();
  bibit.fase='sortir';bibit.ft=0;
  bibit.baris=[];bibit.stok=bibitSusunBabak();bibit.antre=L.tray;
  bibit.benar=0;bibit.salah=0;bibit.mutu=1;bibit.kilat=[];bibit.kirim={};bibit.hadiah=0;
  bibit.laju=L.laju;bibit.kurX=Math.round(bibitRuang().W2*0.5);
  diveTombol('SORT');
  beep(620,.06,.045,'square');beep(880,.09,.045,'square',.06);
}
function bibitTrayBaru(){
  const {W2}=bibitRuang(), tr=bibit.stok.shift();
  if(!tr)return null;
  tr.x=W2+4;return tr;
}
/* Daftar sel yang sedang terlihat, urut dari kiri. Kursor bekerja di atas
   daftar ini, bukan di atas indeks tray — dengan begitu tray yang keluar layar
   tidak pernah membuat kursornya menunjuk sesuatu yang sudah tak ada. */
function bibitTampak(){
  const {W2,sw}=bibitRuang(), out=[];
  for(const tr of bibit.baris)for(let c=0;c<BIBIT_SEL;c++){
    const x=Math.round(tr.x+3+c*sw);
    if(x+sw<2||x>W2-2)continue;
    out.push({tr,c,x,sel:tr.sel[c]});
  }
  return out.sort((a,b)=>a.x-b.x);
}
const bibitDekat=()=>{
  const v=bibitTampak(); if(!v.length)return null;
  const {sw}=bibitRuang();
  let best=v[0],bd=1e9;
  for(const it of v){const d=Math.abs(it.x+sw/2-bibit.kurX);if(d<bd){bd=d;best=it;}}
  return best;
};
function bibitGeser(arah){
  const v=bibitTampak(); if(!v.length)return;
  const {sw}=bibitRuang(), kini=bibitDekat();
  let i=v.indexOf(kini);
  i=Math.max(0,Math.min(v.length-1,i+arah));
  bibit.kurX=v[i].x+sw/2;
  beep(420,.03,.025,'square');
}
function bibitSalah(x,y){
  bibit.salah++;bibit.mutu=Math.max(0,bibit.mutu-BIBIT_DENDA);
  bibit.kilat.push({x,y,t:0,ok:0});
  beep(180,.13,.05,'sine');
}
function bibitAfkir(it){
  if(!it)return;
  const c=it.sel;
  if(c.diangkat||c.kosong)return;
  c.diangkat=true;c.tandaT=0.45;
  const {sw}=bibitRuang();
  if(c.bad){
    c.tanda=1;bibit.benar++;
    catatan.cacat[c.bad]=(catatan.cacat[c.bad]||0)+1;   // ikut tersimpan di akhir babak
    bibit.kilat.push({x:it.x+sw/2,y:0,t:0,ok:1});
    beep(700+bibit.benar*60,.05,.045,'square');
  }else{
    c.tanda=-1;bibitSalah(it.x+sw/2,0);     // bibit sehat ikut terbuang
  }
}
function bibitUpdate(dt){
  bibit.t+=dt*1000;bibit.ft+=dt;
  for(const k of bibit.kilat)k.t+=dt;
  bibit.kilat=bibit.kilat.filter(k=>k.t<0.45);
  if(bibit.fase==='lihat'){
    for(const tr of bibit.rak)for(const c of tr.sel)if(c.tandaT>0)c.tandaT-=dt;
    return;
  }
  if(bibit.fase==='hasil'){
    if(bibit.ft>=(bibit.lulus?2.8:1.6))bibitKeluar();
    return;
  }
  if(bibit.fase!=='sortir')return;
  const {W2,tw,sw}=bibitRuang();
  /* kursor ikut arah yang ditahan, dengan jeda ulang supaya tak meluncur */
  bibit.ulang=(bibit.ulang||0)-dt;
  const kiri=keys.has('left')||joy.x<-0.45, kanan=keys.has('right')||joy.x>0.45;
  if((kiri||kanan)&&bibit.ulang<=0){bibitGeser(kiri?-1:1);bibit.ulang=0.17;}
  /* tray berjalan; yang lolos dari tepi kiri dihitung */
  for(const tr of bibit.baris){tr.x-=bibit.laju*dt;}
  const lewat=bibit.baris.filter(tr=>tr.x+tw<-2);
  for(const tr of lewat)
    for(const c of tr.sel){
      if(c.diangkat||c.kosong)continue;
      if(c.bad)bibitSalah(6,0);                            // yang sakit lolos: itu kesalahan juga
      else bibit.kirim[tr.sp.nm]=(bibit.kirim[tr.sp.nm]||0)+1;
    }
  bibit.baris=bibit.baris.filter(tr=>tr.x+tw>=-2);
  for(const tr of bibit.baris)for(const c of tr.sel)if(c.tandaT>0)c.tandaT-=dt;
  /* tray berikutnya menyusul setelah yang terakhir cukup masuk */
  /* Sela dibatasi sepersebelas layar. Dengan sela tetap sw*1,1 di layar
     sempit, tray berikutnya baru dipanggil setelah yang sekarang HAMPIR
     seluruhnya keluar — menyisakan jeda kosong yang panjang di tengah babak. */
  const sela=Math.min(Math.round(sw*1.1),Math.round(W2*0.09));
  const akhir=bibit.baris.length?bibit.baris[bibit.baris.length-1]:null;
  if(bibit.antre>0&&(!akhir||akhir.x<=W2-tw-sela)){
    const tr=bibitTrayBaru();
    if(tr){bibit.baris.push(tr);bibit.antre--;bibit.laju+=bibitLv().naik;}
    else bibit.antre=0;                                    // stok habis: jangan menggantung
  }
  if(bibit.mutu<=0||(bibit.antre===0&&!bibit.baris.length)){
    bibit.lulus=bibit.mutu>0.34;
    /* Menang membuka tingkat berikutnya; kalah TIDAK menurunkannya. Yang ingin
       dihukum kecerobohan dalam satu babak, bukan keberanian mencoba yang
       lebih sulit - menurunkan tingkat membuat kekalahan dibayar dua kali. */
    if(bibit.lulus){
      bibit.tingkat=Math.min(TINGKAT.length-1,bibit.tingkat+1);
      bibit.hadiah=1;                                      // upah babak: satu bibit pohon untuk hutan terbakar
      catatan.stok=Math.min(99,catatan.stok+bibit.hadiah);
      catatan.babak++;catatan.mutu=Math.max(catatan.mutu,Math.round(bibit.mutu*100));
      catatan.tingkat=bibit.tingkat;
      for(const k in bibit.kirim)catatan.bibit[k]=(catatan.bibit[k]||0)+bibit.kirim[k];
    }
    catatanSimpan();
    bibit.fase='hasil';bibit.ft=0;
    if(bibit.lulus){beep(880,.06,.05);beep(1320,.09,.05,'square',.07);
                    beep(1760,.11,.04,'square',.15);}
    else beep(240,.18,.05,'sine');
  }
}
/* --- GAMBAR -------------------------------------------------------------- */
function bibitDraw(g,t){
  const {W2,H2,sw,tw,tb,lampu,rak2,meja}=bibitRuang();
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  bibitLatar(g,W2,H2,lampu,meja,rak2,t);

  if(bibit.fase==='lihat'){
    const tegak=bibitRuang().tegak;
    const tingkat=Math.max(tb+10,Math.round((meja-rak2)/2.6));
    const sela=tegak?Math.max(2,(W2-tw)>>1):Math.max(2,Math.floor((W2-3*tw)/4));
    for(let i=0;i<3;i++){
      /* Bertingkat: tray paling bawah paling dekat, jadi ia digambar TERAKHIR
         dan menutupi yang di belakangnya — urutannya dibalik di bawah. */
      const x0=tegak?sela:sela+i*(tw+sela);
      const y0=tegak?meja-(2-i)*tingkat:meja;
      if(tegak){P(g,KAYU[4],0,y0+5,W2,5);                  // papan tiap tingkat
                P(g,KAYU[2],0,y0+6,W2,2);P(g,KAYU[0],0,y0+6,W2,1);}
      P(g,TRAY.out,x0,y0-2,tw,9);                          // badan tray
      for(let c=0;c<BIBIT_SEL;c++)
        bibitSelGambar(g,x0+3+c*sw,y0,sw,bibit.rak[i].sel[c],t,false);
      bibitLabel(g,x0,y0,tw,bibit.rak[i].sp);
    }
    drawText(g,SN().id,6,4,'#8fa3b8');
    const hidup=bibit.rak.reduce((n,tr)=>n+tr.sel.filter(c=>!c.kosong).length,0);
    drawText(g,hidup+' SEMAI',W2-textW(hidup+' SEMAI')-6,4,'#8fa3b8');
    const lv='LV'+(bibit.tingkat+1);
    drawText(g,lv,(W2-textW(lv))>>1,4,bibit.tingkat?'#ffd23a':'#8fa3b8');
    /* --- empat contoh: inilah yang mengajarkan aturannya --- */
    /* Enam contoh berdiri di atas papan sendiri di kolong, jadi ia terbaca
       sebagai rak contoh — bukan deretan ikon yang melayang di tepi layar.
       Di layar sempit enam tak muat sebaris: label 'ETIOLASI' saja 31 px,
       sedangkan satu kolom cuma 20 px. Jadi di sana ia jadi dua baris bertiga,
       dan kolong memang ditukar dengan pelajarannya — di ponsel yang kedua
       jauh lebih berharga.
       Jenis yang belum terbuka di tingkat ini digambar redup: pemain melihat
       apa yang MENUNGGU, tanpa mengira ia ada di babak yang sedang berjalan. */
    const lb=['SEHAT',...CACAT.map(k=>CACAT_NM[k])];
    const kol=tegak?3:6, bar=Math.ceil(lb.length/kol);
    /* Tinggi baris diukur dari contoh TERTINGGI, yaitu etiolasi pada 155%.
       Diukur dari semai normal, batang etiolasi menembus 5 px ke baris di
       atasnya dan menimpa labelnya — justru contoh yang paling perlu terbaca
       utuh, karena ia satu-satunya yang menyimpang ke arah tinggi. */
    const hEx=Math.round(tb*0.56);
    const hBar=Math.round(hEx*1.55)+18, cw=Math.floor(W2/kol);
    const y0b=H2-bar*hBar-2;
    g.fillStyle='#090e15';g.fillRect(0,y0b,W2,H2-y0b);
    P(g,'#2a3242',0,y0b,W2,1);
    const buka=bibitLv().jenis;
    for(let i=0;i<lb.length;i++){
      const cxm=Math.round(cw*((i%kol)+0.5));
      const yC=y0b+Math.floor(i/kol)*hBar+hBar-8, yb=yC-7;
      /* Semua contoh memakai TOMAT. Yang diajarkan baris ini keadaannya,
         bukan varietasnya; mengganti dua hal sekaligus membuat pembaca tak
         tahu yang mana yang jadi pembeda. */
      const c={bad:i?CACAT[i-1]:'',h:hEx,seed:i*1.7,sp:BENIH[0],
               kosong:false,diangkat:false,tandaT:0};
      g.globalAlpha=(i===0||i-1<buka)?1:0.32;
      P(g,TRAY.out,cxm-9,yb-1,18,5);P(g,TRAY.base,cxm-8,yb,16,3);P(g,TRAY.hi,cxm-8,yb,16,1);
      P(g,'#33201a',cxm-7,yb-1,14,2);P(g,'#5d3f2e',cxm-7,yb-1,14,1);
      semaiBesar(g,cxm-1,yb-1,c,t,14);
      P(g,i?'#ff6a4a':'#6ef08a',cxm-1,yb+4,2,2);
      drawText(g,lb[i],cxm-Math.round(textW(lb[i])/2),yC,i?'#d08a74':'#86c98f');
      g.globalAlpha=1;
    }
    /* Hanya di layar lebar. Di layar bertingkat tray terbawah menempel bilah
       contoh -- tak ada celah yang tersisa, dan di mana pun panah itu ditaruh
       ia menimpa sesuatu. Di sana tombol kiri sudah berbunyi START, jadi
       ajakannya memang tidak hilang. */
    if(!tegak&&Math.floor(t/420)%2===0){                   // ajakan: satu segitiga, tanpa kata
      /* Duduk tepat DI ATAS bilah contoh, bukan pada jarak tetap dari bangku:
         dengan jarak tetap ia jatuh ke dalam bilah dan menimpa salah satu
         contohnya, justru di layar sempit tempat bilahnya paling tinggi. */
      const ax=W2-12, ay=y0b-9;
      for(let k=0;k<6;k++)P(g,'#ffd23a',ax+k,ay-5+k,1,Math.max(1,11-k*2));
    }
    return;
  }

  /* --- SORTIR --- */
  const sorot=bibit.fase==='sortir'?bibitDekat():null;
  for(const tr of bibit.baris){
    const x0=Math.round(tr.x);
    P(g,TRAY.out,x0,meja-2,tw,9);
    for(let c=0;c<BIBIT_SEL;c++)
      bibitSelGambar(g,x0+3+c*sw,meja,sw,tr.sel[c],t,!!sorot&&sorot.tr===tr&&sorot.c===c);
    bibitLabel(g,x0,meja,tw,tr.sp);
  }
  for(const k of bibit.kilat){                             // kilat benar/salah di tepi atas
    const a=1-k.t/0.45;
    g.fillStyle=(k.ok?'rgba(110,240,138,':'rgba(255,106,74,')+(a*0.5).toFixed(2)+')';
    g.fillRect(0,0,W2,2);
    if(!k.ok)g.fillRect(0,0,3,H2);
  }
  /* bilah mutu: satu-satunya HUD, dan ia tanpa kata — sepola bilah umpan
     di minigame kolam, jadi pemain sudah tahu membacanya. */
  const barW=Math.max(20,W2-16);
  g.fillStyle='rgba(6,12,18,.78)';g.fillRect(8,4,barW,5);
  g.fillStyle=bibit.mutu<0.34?'#e0552f':'#7fd46a';
  g.fillRect(9,5,Math.round((barW-2)*bibit.mutu),3);
  const nT=bibitLv().tray;
  for(let i=1;i<nT;i++){                                   // berapa tray dalam babak ini
    const px=9+Math.round((barW-2)*i/nT);
    P(g,'rgba(6,12,18,.6)',px,5,1,3);
  }
  if(bibit.fase==='hasil'){
    const a=Math.min(1,bibit.ft/0.3);
    g.fillStyle='rgba(6,10,16,'+(a*0.80).toFixed(2)+')';g.fillRect(0,0,W2,H2);
    const cxm=W2>>1, cym=Math.round(H2*0.46), S2=Math.round(Math.min(W2,H2)*0.11);
    /* Goresannya 4 px, bukan 2: di versi pertama tanda ini terbaca sebagai
       garis tipis yang nyasar, bukan sebagai jawaban atas satu babak penuh. */
    g.globalAlpha=a;
    if(bibit.lulus)
      for(let i=0;i<S2;i++){P(g,'#6ef08a',cxm-Math.round(S2*0.7)+i,cym+i,4,4);
                            P(g,'#6ef08a',cxm+i,cym+Math.round(S2*0.7)-i*2,4,4);}
    else
      for(let i=0;i<S2*2;i++){P(g,'#ff6a4a',cxm-S2+i,cym-S2+i,4,4);
                              P(g,'#ff6a4a',cxm+S2-i,cym-S2+i,4,4);}
    if(bibit.lulus){                                       // upahnya, sebesar yang muat di layar
      const s='+'+bibit.hadiah+' BIBIT POHON', s2='UNTUK HUTAN TERBAKAR', k=Math.max(1,Math.min(3,Math.floor((W2-10)/textW(s))));
      g.setTransform(k,0,0,k,Math.round((W2-textW(s)*k)/2),cym+Math.round(S2*1.5));
      drawText(g,s,0,0,'#f6e6b8');g.setTransform(1,0,0,1,0,0);
      drawText(g,s2,(W2-textW(s2))>>1,cym+Math.round(S2*1.5)+6*k+4,'#8fb894');
    }
    g.globalAlpha=1;
  }
}
/* satu ketukan/tekan: di LIHAT ia memulai sortir, di SORTIR ia mengafkir */
function bibitTekan(){
  if(!bibit.on)return;
  if(bibit.fase==='lihat'){bibitSortirMulai();return;}
  if(bibit.fase==='sortir')bibitAfkir(bibitDekat());
}
function bibitKetuk(mx,my){
  if(bibit.fase!=='sortir'){bibitTekan();return;}
  const {sw}=bibitRuang(), v=bibitTampak();
  let best=null,bd=1e9;
  for(const it of v){const d=Math.abs(it.x+sw/2-mx);if(d<bd){bd=d;best=it;}}
  if(best&&bd<=sw){bibit.kurX=best.x+sw/2;bibitAfkir(best);}
}

/* =========================================================================
   BUKU LAPANGAN — ikan, bibit, dan hutan yang sedang dipulihkan
   Halamannya HTML supaya hurufnya terbaca di ponsel; gambarnya diambil dari
   sprite permainan yang sama, jadi isi buku tak pernah melenceng dari dunianya.
   ========================================================================= */
const buku=document.getElementById('buku');
let bukuTab=0, bukuT0=0;
const el=(tag,kls,isi)=>{const e=document.createElement(tag);if(kls)e.className=kls;
  if(isi!==undefined)e.textContent=isi;return e;};
function gambar(w,h,skala,cat,kls){                        // kanvas kecil yang diperbesar CSS
  const c=el('canvas',kls);c.width=w;c.height=h;c.style.width=w*skala+'px';
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;cat(g);return c;
}
const hitam=(g,w,h,warna)=>{g.globalCompositeOperation='source-atop';P(g,warna,0,0,w,h);g.globalCompositeOperation='source-over';};
function baris(pig,nama,ket,angka,sub,belum){
  const b=el('div','baris'+(belum?' belum':'')), t=el('div'), a=el('div','ang');
  t.append(el('div','nm',nama),el('div','ds',ket));
  if(angka!==''){a.append(el('b','',angka),document.createTextNode(sub));}
  b.append(pig,t,a);return b;
}
function ikhtisar(...isi){                                 // pasangan [angka, keterangan]
  const p=el('p','ikhtisar');
  for(const [n,k] of isi){const s=el('span');if(k==='koin')s.append(koinGambar(2));
    s.append(el('b','',n),document.createTextNode(' '+k));p.append(s);}
  return p;
}
function halIkan(){
  const f=document.createDocumentFragment(), punya=IKAN.filter(s=>catatan.ikan[s.nm]);
  const total=punya.reduce((n,s)=>n+catatan.ikan[s.nm].n,0);
  f.append(ikhtisar([punya.length+' dari '+IKAN.length,'jenis tertangkap'],[total,'ekor seluruhnya']));
  for(const sp of IKAN){
    const v=catatan.ikan[sp.nm], d=(sp.dalam[0]+sp.dalam[1])/2;
    const pig=gambar(26,16,4,g=>{drawIkan(g,13,8,sp,1,0);if(!v)hitam(g,26,16,'#173a4b');},'pig');
    const di=d<.3?'Dekat permukaan':d<.5?'Air tengah':d<.7?'Air tengah sampai dalam':'Dasar kolam';
    const watak=sp.malu>.6?'pemalu, jarang mau mendekat':sp.malu>.4?'agak hati-hati':'mudah terpancing';
    f.append(v?baris(pig,sp.nm,di+', '+watak+'.',v.cm+' cm','rekor · '+v.n+' ekor')
              :baris(pig,'BELUM DITEMUKAN',di+'.','','',true));
  }
  return f;
}
function halBibit(){
  const f=document.createDocumentFragment(), tb=20;
  f.append(ikhtisar([catatan.babak,'babak lulus'],[catatan.mutu+'%','mutu terbaik'],['LV'+(catatan.tingkat+1),'tingkat sortir']));
  const semai=(sp,bad,w,h)=>g=>{
    semaiBesar(g,w>>1,h-4,{bad,h:Math.round(tb*sp.tg),seed:0,sp,kosong:false,diangkat:false,tandaT:0},0,14);
    P(g,'#5d3f2e',(w>>1)-6,h-4,13,1);P(g,'#33201a',(w>>1)-6,h-3,13,2);};
  const petak=(judul,isi)=>{                               // deret kotak: gambar, nama, jumlah
    f.append(el('h3','',judul));
    const k=el('div','petak');
    for(const [sp,bad,nm,n] of isi){
      const d=el('div',n?'':'belum');
      d.append(gambar(28,36,2,g=>{semai(sp,bad,28,36)(g);if(!n)hitam(g,28,36,'#a8946a');},'pig tanah'),
               el('div','nm',nm),el('div','ds',n?String(n):'belum ada'));
      k.append(d);}
    f.append(k);};
  petak('BIBIT SEHAT YANG LOLOS SORTIR',BENIH.map(s=>[s,'',s.nm,catatan.bibit[s.nm]||0]));
  petak('BIBIT SAKIT YANG SUDAH DIKENALI',CACAT.map(c=>[BENIH[0],c,catatan.cacat[c]?CACAT_NM[c]:'???',catatan.cacat[c]||0]));
  return f;
}
function halHutan(){
  apiPeriksa();
  const f=document.createDocumentFragment(), p=Math.round(pulih()*100);
  const tn=LUBANG_DI.filter((_,i)=>tahapLubang(i)).length, dw=LUBANG_DI.filter((_,i)=>tahapLubang(i)===4).length;
  f.append(ikhtisar([p+'%','pulih'],[tn+' dari '+LUBANG_DI.length,'lubang ditanami'],[dw,'pohon dewasa'],[catatan.stok,'bibit pohon di tangan']));
  const b=el('div','bilah'), i=el('i');i.style.width=p+'%';b.append(i);f.append(b);
  segarkanHutan();syncFloorBG(3);
  const c=el('canvas','peta');c.width=W;c.height=H;
  const g=c.getContext('2d');g.drawImage(bg4,0,0);
  FURNS[3].slice().sort((a,b)=>a.baseY-b.baseY).forEach(q=>g.drawImage(q.canvas,q.px,q.py));
  f.append(c);
  f.append(el('p','catatan',tn>=LUBANG_DI.length?(dw>=LUBANG_DI.length?'Semua pohon sudah dewasa. Asapnya hilang.':'Semua lubang terisi. Tinggal menunggu pohonnya dewasa.')
    :'Setiap babak sortir yang lulus memberi satu bibit pohon. Tanam di lubang bertanda ajir di hutan. Dari tunas sampai dewasa butuh satu hari.'));
  if(tn<LUBANG_DI.length)f.append(el('p','catatan',(tn?'Selama masih ada lubang kosong, api bisa kembali: peluangnya sekarang '+Math.round(peluangApi()*100)+'% setiap 6 jam. '
    :'Selama masih ada lubang kosong, api bisa kembali dan membakar pohon yang sudah ditanam. ')+'Kalau ke-24 lubang terisi, hutannya aman.'));
  else f.append(el('p','catatan','Semua lubang terisi, jadi api tidak bisa kembali.'));
  if(catatan.hangus)f.append(el('p','catatan',catatan.hangus+' pohon pernah terbakar lagi.'));
  return f;
}
function halSawah(){
  const f=document.createDocumentFragment(), th=PETAK.map(p=>tahapPadi(p.i));
  const ikat=VARIETAS.reduce((n,v)=>n+(catatan.padi[v]||0),0);
  f.append(ikhtisar([catatan.panen,'kali panen'],[ikat,'ikat padi'],[th.filter(s=>s===4).length,'petak siap panen'],[th.filter(s=>!s).length,'petak kosong']));
  const k=el('div','petak');
  for(const v of VARIETAS){const n=catatan.padi[v]||0, d=el('div',n?'':'belum');
    d.append(gambar(28,28,2,g=>{g.drawImage(lembar(4)[0],VARIETAS.indexOf(v)*T,0,28,26,0,2,28,26);if(!n)hitam(g,28,28,'#a8946a');},'pig tanah'),
             el('div','nm',v),el('div','ds',n?n+' ikat':'belum ada'));
    k.append(d);}
  f.append(el('h3','','HASIL PANEN'),k);
  segarkanSawah();syncFloorBG(4);
  const c=el('canvas','peta');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(bg5,0,0);
  for(const x of JEMBATAN)g.drawImage(jembatanC,x*T,7*T-3);
  [...FURNS[4].map(q=>[q.baseY,()=>g.drawImage(q.canvas,q.px,q.py)]),...POTONG.map(q=>[(q.y+1)*T,()=>catPotong(g,q,0)])]
    .sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  f.append(el('h3','','SAWAH SEKARANG'),c);
  f.append(el('p','catatan','Sawahnya di balik pagar barat halaman. Setiap petak butuh satu benih padi dari pasar tani, lalu enam jam sampai siap panen.'));
  return f;
}
function bukuTampil(n){
  bukuTab=n;
  buku.querySelectorAll('.tab').forEach((t,i)=>t.setAttribute('aria-selected',i===n));
  const h=buku.querySelector('.hal');
  h.replaceChildren([halIkan,halBibit,halHutan,halSawah][n]());h.scrollTop=0;
  h.append(el('p','catatan',catatanAman?'Catatan ini tersimpan di perangkat ini saja.'
    :'Peramban ini menolak menyimpan data, jadi catatannya hilang saat halaman ditutup.'));
}
function bukuBuka(on){
  if(on&&(dive.on||bibit.on||fade.on))return;
  if(buku.classList.contains('open')===on)return;
  buku.classList.toggle('open',on);bukuT0=performance.now();
  if(on){toggleMenu(false);keys.clear();player.path=null;bukuTampil(bukuTab);buku.querySelector('.hal').focus({preventScroll:true});}
  beep(on?660:440,.05,.04);
}
buku.querySelectorAll('.tab').forEach((t,i)=>t.addEventListener('click',()=>{bukuTampil(i);beep(560,.04,.03);}));
buku.querySelector('.tutup').addEventListener('click',()=>bukuBuka(false));
buku.addEventListener('click',e=>{if(e.target===buku)bukuBuka(false);});
/* Rak dibuka saat jari MENYENTUH kanvas; klik susulan dari ketukan yang sama
   jatuh di buku yang baru muncul dan bisa langsung menutupnya. Abaikan sebentar. */
buku.addEventListener('click',e=>{if(performance.now()-bukuT0<400){e.stopPropagation();e.preventDefault();}},true);

/* =========================================================================
   INPUT
   ========================================================================= */
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(bibit.on){bibitKeluar();return;}
    if(dive.on){diveSelesai(null,'DIGULUNG');return;}
    if(buku.classList.contains('open')){bukuBuka(false);return;}
    if(tasTerbuka()){tasBuka('');return;}
    toggleMenu(false);return;}
  if((e.key==='i'||e.key==='I')&&!buku.classList.contains('open')&&!menu.classList.contains('open')){tasBuka(tasTerbuka()?'':'tas');return;}
  if(buku.classList.contains('open')||tasTerbuka())return;
  if(e.key==='m'||e.key==='M'){toggleMenu(!menu.classList.contains('open'));return;}
  if(menu.classList.contains('open'))return;
  /* Di layar pembibitan hanya ada dua perintah: geser kursor, dan afkir.
     Arahnya tetap masuk ke `keys` supaya bibitUpdate() bisa membaca tombol
     yang DITAHAN — kursor yang hanya bergerak saat keydown terasa patah. */
  if(bibit.on){
    if(KEYMAP[e.key]){keys.add(KEYMAP[e.key]);e.preventDefault();}
    if(e.key==='Enter'||e.key==='e'||e.key==='E'||e.key===' '||e.key==='z'||e.key==='Z'){
      e.preventDefault();bibitTekan();}
    return;
  }
  /* Selama menyelam hanya ada dua perintah: tuntun umpan, dan tarik. Dibalas
     di sini supaya ENTER tidak nyasar ke openTool() dan membuka tool. */
  if(dive.on){
    if(KEYMAP[e.key]){keys.add(KEYMAP[e.key]);e.preventDefault();}
    if(e.key==='Enter'||e.key==='e'||e.key==='E'||e.key===' '||e.key==='z'||e.key==='Z'){
      e.preventDefault();diveTarik();}
    return;
  }
  if(KEYMAP[e.key]){keys.add(KEYMAP[e.key]);player.path=null;player.pendTool=null;
    player.pendSeat=null;e.preventDefault();}
  if(e.key===' '||e.key==='z'||e.key==='Z'){e.preventDefault();doJump();return;}
  if(e.key==='Enter'||e.key==='e'||e.key==='E'){
    e.preventDefault();
    if(player.sitting){standUp();return;}
    if(activeTool){openTool(activeTool);return;}
    const st=seatAtFront();if(st){sitDown(st);return;}   // berdiri di depan kursi → duduk
    if(jukeAtFront()){jukeCycle();return;}               // di depan jukebox → putar/ganti lagu
  }
});
addEventListener('keyup',e=>{if(KEYMAP[e.key])keys.delete(KEYMAP[e.key]);});

/* analog stick sentuh (kanan) — arah dipetakan ke 4 arah (sumbu dominan) */
const joy={on:false,x:0,y:0};
const stick=document.getElementById('stick'),knob=document.getElementById('knob');
let joyId=null,joyT0=0,joyMax=0;
function setKnob(dx,dy){knob.style.left=(36+dx)+'px';knob.style.top=(36+dy)+'px';}
function joyMove(e){
  const r=stick.getBoundingClientRect();
  let dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
  const m=Math.hypot(dx,dy),max=42;
  joyMax=Math.max(joyMax,m);
  if(m>max){dx*=max/m;dy*=max/m;}
  setKnob(dx,dy);
  if(m<10){joy.on=false;joy.x=joy.y=0;}
  else{joy.on=true;joy.x=dx/max;joy.y=dy/max;}
}
stick.addEventListener('pointerdown',e=>{
  joyId=e.pointerId;joyT0=performance.now();joyMax=0;
  try{stick.setPointerCapture(joyId);}catch(err){}
  player.path=null;player.pendTool=null;player.pendSeat=null;
  joyMove(e);e.preventDefault();
});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
const joyEnd=e=>{
  if(e.pointerId!==joyId)return;
  joyId=null;joy.on=false;joy.x=joy.y=0;setKnob(0,0);
  /* ketukan singkat di analog = interaksi: buka tool, atau duduk/bangkit dari kursi */
  if(performance.now()-joyT0<300&&joyMax<12){
    if(bibit.on){bibitTekan();return;}
    if(dive.on){diveTarik();return;}
    if(player.sitting)standUp();
    else if(activeTool)openTool(activeTool);
    else{const st=seatAtFront();if(st)sitDown(st);else if(jukeAtFront())jukeCycle();}
  }
};
stick.addEventListener('pointerup',joyEnd);stick.addEventListener('pointercancel',joyEnd);
/* tombol lompat terpisah (kiri) */
document.getElementById('btnJump').addEventListener('pointerdown',e=>{
  e.preventDefault();doJump();
});

/* lompat */
function doJump(){
  /* Tombol kiri berganti tugas tiga kali: LOMPAT di dunia atas, ROLL saat
     menuntun umpan (tanpa itu pemain ponsel terkunci sampai umpannya habis,
     karena ESC tak ada di sana), dan HIT saat battle.
     HIT, bukan ROLL, karena ibu jari menekan cepat di dekat tombol itu dan
     menggulung senar tak sengaja di tengah pertarungan berarti ikannya hilang. */
  if(bibit.on){bibitTekan();return;}                    // START, lalu SORT
  if(dive.on){
    if(dive.fase==='lawan')diveTarik();
    else diveSelesai(null,'DIGULUNG');
    return;
  }
  if(player.sitting){standUp();return;}
  if(player.jumpT>0)return;
  player.jumpT=JUMP_DUR;
  beep(300,.06,.05);beep(520,.1,.04,'square',.05);
}

/* ketuk kanvas: menuju meja / berjalan ke titik */
cv.addEventListener('pointerdown',e=>{
  if(dive.on){e.preventDefault();diveTarik();return;}   // ketuk air = tarik/pukul
  if(bibit.on){                                         // ketuk sel = afkir sel itu
    e.preventDefault();
    const rb=cv.getBoundingClientRect();
    bibitKetuk((e.clientX-rb.left)/rb.width*cv.width,
               (e.clientY-rb.top)/rb.height*cv.height);
    return;
  }
  const r=cv.getBoundingClientRect();
  const mx=(e.clientX-r.left)/r.width*cv.width+cam.x, my=(e.clientY-r.top)/r.height*cv.height+cam.y;
  const tx=Math.floor(mx/T),ty=Math.floor(my/T);
  /* kena pintu lift? hampiri lalu naik/turun */
  {const rc=LIFT_RECT;
   if(tx>=rc.x&&tx<rc.x+rc.w&&ty>=rc.y-1&&ty<=rc.y+rc.h){
     if(activeTool&&activeTool.isLift){rideLift(activeTool.to);return;}
     goToLift();beep(440,.04,.03);return;}}
  /* kena pintu utama (lt.1) → keluar; atau pintu markas (luar) → masuk */
  if(floor===0&&tx>=PRIME_DOOR.x&&tx<PRIME_DOOR.x+PRIME_DOOR.w&&ty>=PRIME_DOOR.y-2&&ty<=PRIME_DOOR.y){
    if(activeTool&&activeTool.isPortal){startTravel(activeTool.to,activeTool.spawn);return;}
    goToPortal(DOOR_OUT,PRIME_DOOR,-1);beep(440,.04,.03);return;}
  if(floor===2&&tx>=EAST_GATE.x-2&&tx<=EAST_GATE.x&&ty===EAST_GATE.y){
    if(activeTool===GATE_BURN)openTool(GATE_BURN);else goToTool(GATE_BURN);return;}
  if(floor===3&&tx>=BURN_GATE.x&&tx<=BURN_GATE.x+2&&ty===BURN_GATE.y){
    if(activeTool===GATE_BACK)openTool(GATE_BACK);else goToTool(GATE_BACK);return;}
  if(floor===2&&tx>=OUT_DOOR.x&&tx<OUT_DOOR.x+OUT_DOOR.w&&ty>=OUT_DOOR.y&&ty<=OUT_DOOR.y+2){
    if(activeTool&&activeTool.isPortal){startTravel(activeTool.to,activeTool.spawn);return;}
    goToPortal(DOOR_IN,OUT_DOOR,1);beep(440,.04,.03);return;}
  if(floor===3){const L=LUBANG.find(q=>q.rect.x===tx&&(q.rect.y===ty||q.rect.y===ty+1));   // lubang tanam
    if(L){if(activeTool===L)openTool(L);else{goToTool(L);beep(440,.04,.03);}return;}}
  if(floor===2&&tx<=1&&ty===WEST_GATE.y||floor===4&&tx>=WEST_IN.x-1&&ty===WEST_IN.y){
    const z=floor===2?GATE_SAWAH:GATE_PULANG;
    if(activeTool===z)openTool(z);else{goToTool(z);beep(440,.04,.03);}return;}
  if(floor===2&&BED_AT[tx+','+ty]){                          // bedengan: hampiri, lalu ketuk lagi untuk panen/tanam
    const [px,py]=ptile();
    if(activeTool===bedTool&&Math.abs(px-tx)+Math.abs(py-ty)===1){
      player.dir=tx>px?'right':tx<px?'left':ty>py?'down':'up';garapBedeng();}
    else{hampiri([[tx,ty]],tx,ty);beep(440,.04,.03);}
    return;}
  if(floor===2){const m=MANGGA.find(m=>{const f=m.T.f;return mx>=f.px&&mx<f.px+f.canvas.width&&my>=f.py&&my<f.py+f.canvas.height;});
    if(m){if(activeTool===m)petikMangga(m);else{goToTool(m);beep(440,.04,.03);}return;}}
  if(floor===4){const p=petakDi(tx,ty);if(p){if(activeTool===p)openTool(p);else{goToPetak(p,tx,ty);beep(440,.04,.03);}return;}}
  /* kena furnitur tool (toleransi 1 tile utk label/overhang)? */
  for(const t of BERLABEL){
    if((t.floor||0)!==floor)continue;
    const rc=t.rect;
    if(tx>=rc.x-1&&tx<rc.x+rc.w+1&&ty>=rc.y-2&&ty<rc.y+rc.h+1){
      if(activeTool===t){openTool(t);return;}                   // sudah di dekatnya → buka
      goToTool(t);beep(440,.04,.03);return;
    }
  }
  /* kena kursi? hampiri lalu duduk (perabot lounge hanya ada di lantai 1) */
  if(floor===0)for(const s of SEATS){
    const rc=s.rect;
    if(tx>=rc.x&&tx<rc.x+rc.w&&ty>=rc.y&&ty<rc.y+rc.h){
      goToSeat(s);beep(440,.04,.03);return;
    }
  }
  /* kena jukebox? hampiri lalu putar */
  if(floor===0){const rc=jukebox.rect;
   if(tx>=rc.x-1&&tx<rc.x+rc.w&&ty>=rc.y-1&&ty<rc.y+rc.h){goToJuke();beep(440,.04,.03);return;}}
  if(tx>=0&&ty>=0&&tx<COLS&&ty<ROWS&&!S(tx,ty)){
    const p=pathTo(tx,ty);
    if(p){if(player.sitting)standUp();
      player.path=pathTo(tx,ty);player.pendTool=null;player.pendSeat=null;player.pendJuke=null;beep(330,.03,.02);}
  }
});

/* =========================================================================
   LOOP UTAMA
   ========================================================================= */
function update(dt){
  if(fade.on){                                        // kabin lift berjalan: permainan membeku
    fade.t+=dt;
    if(!fade.swapped&&fade.t>=FADE_HALF){setFloor(fade.to,fade.spawn);
      if(fade.petGo)petArrive();                     // anak dino menyusul lewat pintu yang sama
      fade.swapped=true;}
    if(fade.t>=FADE_DUR)fade.on=false;
    return;
  }
  if(player.sitting&&(keys.size||joy.on))standUp();   // input gerak apa pun = bangkit
  let vx=0,vy=0;
  if(player.sitting){/* diam di kursi */}
  else if(keys.size){
    if(keys.has('left'))vx=-1;else if(keys.has('right'))vx=1;
    if(keys.has('up'))vy=-1;else if(keys.has('down'))vy=1;
    if(vx&&vy)vy=0;                                            // 4 arah klasik, tanpa diagonal
  }else if(joy.on){
    /* analog → sumbu dominan, tetap 4 arah */
    if(Math.abs(joy.x)>=Math.abs(joy.y))vx=Math.sign(joy.x);else vy=Math.sign(joy.y);
  }else if(player.path&&player.path.length){
    const [gx,gy]=player.path[0];
    const dx=gx-player.x,dy=gy-player.y;
    if(Math.abs(dx)<=1.2&&Math.abs(dy)<=1.2){
      player.x=gx;player.y=gy;player.path.shift();
      const arrived=!player.path.length;                       // simpan: rideLift/startTravel bisa nol-kan path
      if(arrived&&player.pendTool){
        const t=player.pendTool,rc=t.rect;                     // hadap ke meja
        const fx=(rc.x+rc.w/2)*T-player.x,fy=(rc.y+rc.h/2)*T-player.y;
        player.dir=Math.abs(fx)>Math.abs(fy)?(fx>0?'right':'left'):(fy>0?'down':'up');
        player.pendTool=null;beep(600,.05,.04);
      }
      if(arrived&&player.pendSeat)sitDown(player.pendSeat);
      if(arrived&&player.pendJuke){player.pendJuke=null;player.dir='up';jukeCycle();}
      if(arrived&&player.pendLift){player.pendLift=false;player.dir='up';rideLift(floor?0:1);}
      if(arrived&&player.pendPortal){const p=player.pendPortal;player.pendPortal=null;
        player.dir=p===DOOR_OUT?'down':'up';startTravel(p.to,p.spawn);}
    }else{
      if(Math.abs(dx)>Math.abs(dy))vx=Math.sign(dx);else vy=Math.sign(dy);
    }
  }
  const mag=Math.hypot(vx,vy);
  player.moving=mag>.15;
  if(player.moving&&player.fish&&!player.fish.done)player.fish=null;  // melangkah = umpan digulung
  if(player.moving){
    if(Math.abs(vx)>=Math.abs(vy))player.dir=vx<0?'left':'right';
    else player.dir=vy<0?'up':'down';
    const step=SPEED*dt;
    const sx0=player.x,sy0=player.y;
    tryMove(vx*step,vy*step);
    stepDist+=Math.hypot(player.x-sx0,player.y-sy0);   // jejak dari perpindahan NYATA (tak jalan saat mentok)
    if(stepDist>=16){stepDist-=16;emitStep();}
    player.animT+=dt*Math.min(1.2,mag+.2);
  }else player.animT=0;
  if(player.jumpT>0)player.jumpT=Math.max(0,player.jumpT-dt);
  if(pet.floor===floor)petUpdate(dt);                          // anak dino: ikut ke mana pun ia dibawa
  if(floor===0){botUpdate(dt);droneUpdate(dt);}                // penghuni lt.1
  else if(floor===1)arcbotUpdate(dt);                          // robot arsiparis lt.2
  else if(floor===3&&(hutanCek+=dt)>2){hutanCek=0;
    apiPeriksa();if(segarkanHutan())syncFloorBG(3);apiPertunjukkan(0);}   // tumbuh di depan mata
  else if(floor===2&&(manggaCek+=dt)>2){manggaCek=0;segarkanMangga();}
  else if(floor===4&&(sawahCek+=dt)>2){sawahCek=0;if(segarkanSawah()){syncFloorBG(4);lastZone=null;activeTool=null;}}
  /* area luar (2): kehidupan lewat anims (kilau air, kupu-kupu, burung) — tanpa update khusus */
  if(music.on){music.visT+=dt;const beat=60/TRACKS[music.track].bpm;   // pet ikut goyang tiap ketukan
    if(music.visT>=beat){music.visT-=beat;if(pet.hopT<=0)pet.hopT=.4;}}

  /* kamera mengikuti dino (rapat saat kanvas lebih kecil dari ruangan) */
  const tcx=cv.width>=W?(W-cv.width)/2:Math.max(0,Math.min(W-cv.width,player.x-cv.width/2));
  const tcy=cv.height>=H?(H-cv.height)/2:Math.max(0,Math.min(H-cv.height,player.y-8-cv.height/2));
  const ck=Math.min(1,dt*8);
  cam.x+=(tcx-cam.x)*ck;cam.y+=(tcy-cam.y)*ck;

  /* zona interaksi */
  const [tx,ty]=ptile();
  let z=zoneOf[tx+','+ty]||null;
  if(z===pasarTool)z=petakHadap(tx,ty)||z;                  // depan kios juga tepi sawah: menghadap petak = menggarap
  if(floor===4&&z&&z.isPadi)z=petakHadap(tx,ty)||(lastZone&&lastZone.isPadi&&petakSisi(tx,ty,lastZone)?lastZone:z);
  if(z!==lastZone){lastZone=z;setBanner(z);}
  else if(z&&z===activeTool&&z.kunci!==bannerKunci)isiBanner(z);   // sasaran atau keadaannya berubah, zonanya tetap

  /* pancing: umpan hangus kalau tak ditarik, lalu ajakan di banner ikut berubah
     saat ikan menyambar — tanpa itu pemain tak tahu kapan harus menekan */
  /* Umpan menyentuh air -> turun ke minigame. Hasilnya dibawa pulang ke sini
     oleh diveUpdate(): f.done=1 berikut player.pick, atau f.done=-1. */
  if(player.fish){
    const f=player.fish, now=performance.now(), el=now-f.t0;
    if(f.done){if(now-f.endT>FISH_END)player.fish=null;}
    else if(!f.menyelam&&el>=CAST_DUR){f.menyelam=true;diveStart();}
  }

  /* kabut perang: petak yang ditempati dino meredup, sisanya menggelap lagi */
  if(fogOn){
    const k=Math.min(1,dt*2.6);                       // ~0,4 dtk transisi
    for(const r of ROOMS){
      const di=tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h;
      r.a+=((di?0:1)-r.a)*k;
    }
  }
}

function render(t){
  cx.setTransform(1,0,0,1,0,0);
  cx.fillStyle='#080b11';cx.fillRect(0,0,cv.width,cv.height);
  cx.translate(-Math.round(cam.x),-Math.round(cam.y));
  cx.drawImage([bg,bg2,bg3,bg4,bg5][floor],0,0);
  if(floor===1)drawPeekLife(t);                    // kehidupan di jendela intip lt.1
  if(floor===3)drawBara(cx,t);                     // bara di tanah, di bawah dino
  if(floor===4){kuntulGerak(t);ayamGerak(t);drawSaluran(cx,t);drawTelur(cx,t);}   // arus, bebek, jembatan & telur
  if(floor===2){drawPuddles(cx,t);                 // genangan musim hujan (paling bawah)
    drawPond(cx,t);                                 // riak/ikan kolam (layer tanah)
    drawGardenPlants(cx,t);}                        // tanaman tumbuh di bedengan
  drawStepFx(cx,t);                                 // jejak langkah di semua lantai
  if(floor===0){
    /* bayangan drone — mengikuti posisinya (rapat saat parkir), di bawah semua objek */
    cx.fillStyle='rgba(0,0,0,.20)';
    cx.fillRect(Math.round(drone.x)-5,Math.round(drone.y)+(drone.state==='parked'?8:22),10,2);
    /* robot pembersih (rata lantai, di bawah furnitur) */
    const bx=Math.round(bot.x),by=Math.round(bot.y);
    P(cx,'rgba(0,0,0,.28)',bx-5,by+3,11,2);
    P(cx,'#1b2230',bx-4,by-4,8,8);P(cx,'#1b2230',bx-6,by-2,12,5);P(cx,'#1b2230',bx-5,by-3,10,7);
    P(cx,'#c2ccdb',bx-4,by-3,8,5);P(cx,'#c2ccdb',bx-5,by-2,10,3);      // cakram putih
    P(cx,'#ffffff',bx-4,by-3,6,1);P(cx,'#ffffff',bx-5,by-2,1,2);
    P(cx,'#7b879c',bx-5,by+1,10,1);P(cx,'#5b667a',bx-4,by+2,8,1);
    P(cx,'#39435a',bx-2,by-2,4,2);P(cx,Math.floor(t/400)%2?'#2ee0ff':'#1a7f99',bx-1,by-2,2,1);
    const sk=Math.floor(t/90)%2;P(cx,'#d9ac5c',bx+5,by+1+sk,2,1);P(cx,'#d9ac5c',bx-7,by+2-sk,2,1); // sikat berputar
  }
  /* label nama di atas tiap furnitur */
  for(const tool of BERLABEL){
    if((tool.floor||0)!==floor)continue;
    const rc=tool.rect,near=(activeTool===tool);
    const label=tool.short||tool.name,wpx=textW(label)+4;
    let lx=Math.round((rc.x+rc.w/2)*T-wpx/2);
    lx=Math.max(2,Math.min(W-wpx-2,lx));
    const bob=near?(Math.floor(t/280)%2):0;
    /* tinggi overhang tiap stasiun (urut TOOLS) — label duduk tepat di atas artnya */
    const ly=rc.y*T-(tool.lo||12)-9-bob;
    cx.fillStyle=near?'rgba(6,14,20,.92)':'rgba(5,9,14,.62)';
    cx.fillRect(lx,ly,wpx,9);
    if(near){cx.fillStyle=tool.color;cx.fillRect(lx,ly+8,wpx,1);}
    drawText(cx,label,lx+2,ly+2,near?tool.color:'#8fa3b8');
  }
  /* gambar furnitur & pemain urut kedalaman */
  const items=FURN.map(f=>({y:f.baseY,draw:()=>cx.drawImage(f.canvas,f.px,f.py)}));
  if(floor===4){
    for(const q of POTONG)items.push({y:(q.y+1)*T,draw:()=>catPotong(cx,q,t)});
    kawanan.forEach((a,i)=>items.push({y:a.y+6,draw:()=>catAyam(cx,a,i,t)}));
    for(const b of kuntul)items.push({y:b.dur?1e4:b.y,draw:()=>catKuntul(cx,b,t)});
    isiSawah(items,t);}
  items.push({y:player.y,draw:()=>{
    if(player.sitting){
      if(player.sitting.dir==='up'){          // hadap TV: punggung ke kita, badan bawah ketutup sofa
        const spr=SPR.up[0];
        cx.drawImage(spr,Math.round(player.x)-(spr.width>>1),Math.round(player.y)-16);
      }else{                                   // hadap kita: kaki disembunyikan di balik dudukan
        const spr=SPR.down[0];
        cx.drawImage(spr,0,0,spr.width,13,
          Math.round(player.x)-(spr.width>>1),Math.round(player.y)-19,spr.width,13);
      }
      return;
    }
    const jp=player.jumpT>0?Math.sin(Math.PI*(1-player.jumpT/JUMP_DUR))*10:0;
    const sw2=jp>2?6:10;                                       // bayangan mengecil di udara
    /* Bayangan pemain memakai arah cahaya yang sama dengan perabot - dari
       kiri-atas, jadi digeser ke kanan. Sejak perabot punya bayangan
       berarah, kotak rata persis di bawah kaki terbaca sebagai tempelan.
       Bentuknya dilengkungkan (baris tengah paling lebar) dan diberi tepi
       lebih pudar, meniru inti+penumbra yang dipakai bayangPerabot(). */
    const sx=Math.round(player.x)-sw2/2+2, sy=Math.round(player.y)-2;
    cx.fillStyle='rgba(0,0,0,.30)';
    cx.fillRect(sx+1,sy,     sw2-2,1);
    cx.fillRect(sx,  sy+1,   sw2,  1);
    cx.fillRect(sx+1,sy+2,   sw2-2,1);
    cx.fillStyle='rgba(0,0,0,.13)';
    cx.fillRect(sx-1,sy+1,1,1); cx.fillRect(sx+sw2,sy+1,1,1);
    const fr=jp>0?0:(player.moving?[1,0,2,0][Math.floor(player.animT*8)%4]:0);
    const spr=SPR[player.dir][fr];
    cx.drawImage(spr,Math.round(player.x)-(spr.width>>1),Math.round(player.y)-16-Math.round(jp));
  }});
  if(pet.floor===floor)items.push({y:pet.y,draw:()=>{
    const hop=pet.hopT>0?Math.sin(Math.PI*(1-pet.hopT/.4))*6:0;
    cx.fillStyle='rgba(0,0,0,.25)';
    cx.fillRect(Math.round(pet.x)-(hop>2?2:3),Math.round(pet.y)-1,hop>2?4:6,2);
    const pf=pet.moving?Math.floor(pet.frame)%2:0;
    cx.drawImage(pet.dir>0?PETSPR.r[pf]:PETSPR.l[pf],Math.round(pet.x)-4,Math.round(pet.y)-8-Math.round(hop));
    if(pet.sleepT>0){                                           // Zzz mengambang saat tidur
      const zx=Math.round(pet.x)+3,zy=Math.round(pet.y)-13-(Math.floor(t/500)%2);
      cx.fillStyle='rgba(200,220,240,.85)';
      cx.fillRect(zx,zy,3,1);cx.fillRect(zx+2,zy+1,1,1);cx.fillRect(zx,zy+2,3,1);
    }
  }});
  items.sort((a,b)=>a.y-b.y).forEach(i=>i.draw());
  if(floor===2)drawTreeShimmer(cx,t);            // kilau daun tertiup angin
  if(floor===2)drawFishing(cx,t);                // joran, senar & umpan di kolam
  drawPick(cx,t);                                // hasil panen di tangan/atas kepala dino
  if(floor===1)drawDeckRail(cx);                 // railing di depan pemain (dino di balik pagar)
  /* drone kargo antar-panen — digambar setelah pemain (terbang di atas kepala) */
  if(floor===0){
    const d=drone,parked=d.state==='parked';
    const cxp=Math.round(d.x),dy=Math.round(d.y)+(parked?0:Math.round(Math.sin(t/380)*2));
    P(cx,'#1b2230',cxp-8,dy+1,16,1);P(cx,'#7e8ca6',cxp-8,dy,16,1);       // lengan
    for(const s of [-1,1]){const rx=cxp+s*7;
      P(cx,'#39435a',rx-1,dy-1,2,3);P(cx,'#8794ae',rx-1,dy-1,1,3);
      if(parked)P(cx,'#8794ae',rx-3,dy-2,6,1);                          // baling diam saat parkir
      else if(Math.floor(t/45)%2){P(cx,'rgba(214,228,245,.62)',rx-4,dy-2,8,1);}
      else{P(cx,'rgba(214,228,245,.30)',rx-4,dy-2,8,1);P(cx,'#e6ecf4',rx-2,dy-2,4,1);}}
    P(cx,'#1b2230',cxp-5,dy-2,10,7);P(cx,'#1b2230',cxp-4,dy-3,8,9);      // badan membulat
    P(cx,'#c2ccdb',cxp-4,dy-2,8,6);P(cx,'#ffffff',cxp-3,dy-2,6,1);P(cx,'#e6ecf4',cxp-4,dy-1,2,3);
    P(cx,'#8a97ad',cxp-4,dy+3,8,1);P(cx,'#8a97ad',cxp+3,dy-1,1,4);
    P(cx,'#141a26',cxp-3,dy,6,3);                                       // kaca wajah
    P(cx,(parked?Math.floor(t/700)%2:Math.floor(t/2600)%8)?'#4ce0ff':'#1a5f78',cxp-2,dy+1,1,1);
    P(cx,(parked?Math.floor(t/700)%2:Math.floor(t/2600)%8)?'#4ce0ff':'#1a5f78',cxp+1,dy+1,1,1);
    if(parked){P(cx,'#5f6c86',cxp-4,dy+5,1,2);P(cx,'#5f6c86',cxp+3,dy+5,1,2);}   // kaki pendarat
    else P(cx,'#5f6c86',cxp,dy+5,1,1);                                  // tali kait
    if(d.crate)drawCargo(cx,cxp,dy+6,d.cargo);                        // membawa muatan (ragam)
  }
  /* muatan yang dijatuhkan di dekat pintu → mendarat lalu memudar */
  if(floor===0&&drone.da>0){
    cx.globalAlpha=Math.max(0,Math.min(1,drone.da));
    drawCargo(cx,DR_DROP[0],DR_DROP[1]+8+Math.round(drone.dz),drone.cargo);
    cx.globalAlpha=1;
  }
  /* overlay animasi furnitur (layar, api, dll) */
  for(const a of anims)a.fn(cx,t);
  if(floor===4)drawPadiFx(cx,t);
  if(floor===2||floor===4)labelDekat(cx,t);
  if(floor===2||floor===4)drawRain(cx,t);                      // gerimis musiman, di depan semua objek
  if(floor===3){drawKupu(cx,t);drawApi(cx,t);drawAsap(cx,t);   // asap & abu, menutupi semuanya
    drawTanamFx(cx,t);labelLubang(cx);drawApiKabar(cx,t);}
  /* penanda zona aktif: panah kecil di atas kepala */
  if(activeTool){
    const jpNow=player.jumpT>0?Math.sin(Math.PI*(1-player.jumpT/JUMP_DUR))*10:0;
    const yy=Math.round(player.y)-22-Math.round(jpNow)+(Math.floor(t/240)%2);
    cx.fillStyle=activeTool.color;
    cx.fillRect(Math.round(player.x)-1,yy,2,2);
  }

  /* suasana interior ikut waktu — grade warna tipis di atas seluruh ruang */
  if(daylight.tint[3]>.003){
    const tn=daylight.tint;
    cx.setTransform(1,0,0,1,0,0);
    cx.fillStyle=`rgba(${tn[0]|0},${tn[1]|0},${tn[2]|0},${tn[3].toFixed(3)})`;
    cx.fillRect(0,0,cv.width,cv.height);
    cx.translate(-Math.round(cam.x),-Math.round(cam.y));
  }
  /* kabut perang (mobile) hanya untuk ruang tertutup lt.1 & lt.2 — area luar (lapangan
     terbuka) dibiarkan terang penuh; fog ala-ruangan bikin petak gelap kaku di sana */
  /* Kabut perang dilewati di hutan: asapnya sendiri sudah menutup pandangan,
     dan dua lapis penutup bertumpuk membuat layar sekadar gelap. */
  if(fogOn&&floor<2){
    const g=fogCv.getContext('2d'),ox=Math.round(cam.x),oy=Math.round(cam.y);
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,fogCv.width,fogCv.height);
    g.globalCompositeOperation='source-over';
    for(const r of ROOMS){
      if(r.a<=.004)continue;
      g.fillStyle=`rgba(8,11,17,${r.a.toFixed(3)})`;
      g.fillRect(r.x*T-ox,r.y*T-oy,r.w*T,r.h*T);
    }
    const hx=Math.round(player.x)-ox,hy=Math.round(player.y)-8-oy,R=34;
    g.globalCompositeOperation='destination-out';        // halo ikut ke mana dino pergi
    g.drawImage(FOG_HALO,hx-R,hy-R);
    cx.setTransform(1,0,0,1,0,0);
    cx.drawImage(fogCv,0,0);
  }
  drawFade();                                    // tirai perpindahan lantai paling atas
}

let last=0, skyBucket=-1, rafId=0;
/* Latar dipanggang ulang MALAS: hanya lantai yang sedang terlihat dibangun saat
   bucket langit berganti; dua lainnya ditandai kotor dan dibangun saat dikunjungi.
   (Dulu ketiganya dibangun sekaligus → hitch 3× repaint 400x304 dalam satu frame.) */
/* ===================== HUTAN TERBAKAR: LATAR & ATMOSFER ================== */
/* Gumpal asap dipanggang sekali. Tiga ukuran supaya lapisannya tidak terbaca
   sebagai satu pola yang diulang. */
const ASAP=[mkGlow(46,'168,160,154'),mkGlow(66,'146,138,132'),mkGlow(92,'120,113,108')];
const BARA_GLOW=mkGlow(20,'232,120,42');
const ABU=petaHamparan(47,0.41,0.60), NADA_ABU=['#241f1c','#302a26','#3c3530'];
const NADA_ARANG=['#0b0807','#14100d','#1f1814','#2d241e','#3f332a','#57473a'];
let SEMAK_ARANG=null;                                      // tak ikut musim: dipanggang sekali saja
/* Bercak bekas api: elips yang tepinya digoyang derau halus. Dulu tiap baris
   digeser acak sendiri-sendiri, jadi tepinya seperti gigi sisir. */
function gradeBayang(c0){                                   // siluet hitam sebuah kanvas
  const c=document.createElement('canvas');c.width=c0.width;c.height=c0.height;const g=c.getContext('2d');
  g.drawImage(c0,0,0);g.globalCompositeOperation='source-in';P(g,'#080605',0,0,c.width,c.height);return c;
}
function lukaBakar(g,k){
  for(const [sk,al] of [[1,.34],[.80,.34],[.55,.36]])for(let yy=0;yy<k.h;yy++){
    let l=-1,r=-1;
    for(let xx=0;xx<k.w;xx++){
      const j=Math.hypot((xx-k.w/2)/(k.w/2),(yy-k.h/2)/(k.h/2));
      if(j<sk*(0.78+0.36*derau(k.x+xx,k.y+yy,11,61))){if(l<0)l=xx;r=xx;}
    }
    if(l>=0)P(g,'rgba(17,13,12,'+al+')',k.x+l,k.y+yy,r-l+1,1);
  }
}
/* Semak hangus: gumpal yang sama dengan tajuk pohon, dengan nada arang.
   Tubuhnya menutup petak padat apa adanya, tapi siluetnya tak lagi persegi. */
function semakGumpal(saring){                               // letak gumpalnya; saring = petak yang diikutkan
  const gp=[];
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    if(MAP4[ty][tx]!=='#'||(tx===0&&ty===BURN_GATE.y)||(saring&&!saring(tx,ty)))continue;
    const a=n=>_acak(tx,ty,n);
    if(tx===0||tx===COLS-1||ty<2||ty===ROWS-1){             // rimba tepi: besar-kecil tak beraturan
      const dalam=ty===0||ty===ROWS-1&&tx%2?-0.30:-0.12;
      for(let i=0;i<2;i++)gp.push({x:tx*T+8+(a(i)-.5)*18,y:ty*T+7+(a(i+5)-.5)*13,r:5.5+a(i+9)*5.5,k:dalam-a(i+13)*0.22,s:tx*3+ty+i});
      gp.push({x:tx*T+8,y:ty*T+6,r:9.5,k:-0.62,s:ty+tx*7,p:1});                                   // isi gelap di belakangnya
    }else for(let i=0;i<4;i++)
      gp.push({x:tx*T+2+i*4+a(i)*3,y:ty*T+4+(i%2)*5+a(i+5)*3,r:4.6+a(i+9)*2.6,k:-0.10-a(i+13)*0.18,s:tx*5+ty+i});
  }
  return gp;
}
function semakArang(){
  const c=gumpalDaun(W,H,semakGumpal(),NADA_ARANG,0.10,1), g=c.getContext('2d');
  /* ranting telanjang: tiap satu menyerong naik lalu bercabang. Inilah yang
     membedakan semak terbakar dari bongkahan batu. */
  const ranting=(x,y,tg,ar)=>{
    for(let k=0;k<tg;k++)P(g,k<tg*0.4?'#2d241e':k<tg*0.8?'#4a3c31':'#6b5a4a',x+ar*(k>>1),y-k);
    const m=Math.floor(tg*0.45);
    for(let k=1;k<=Math.max(2,tg>>2);k++)P(g,'#4a3c31',x+ar*(m>>1)-ar*k,y-m-k);
  };
  for(let ty=2;ty<ROWS-1;ty++)for(let tx=1;tx<COLS-1;tx++){
    if(MAP4[ty][tx]!=='#')continue;
    for(let i=0;i<3;i++)ranting(tx*T+2+i*5+Math.floor(_acak(tx,ty,72+i)*4),ty*T+5+Math.floor(_acak(tx,ty,75+i)*6),
      7+Math.floor(_acak(tx,ty,78+i)*5),_acak(tx,ty,81+i)<.5?-1:1);
  }
  /* batang hangus di garis belakang: hutannya berlanjut melewati tepi peta */
  for(let x=9,i=0;x<W-6;i++,x+=15+Math.floor(_acak(i,3,91)*16)){
    const dasar=26+Math.floor(_acak(i,4,91)*5),tg=17+Math.floor(_acak(i,5,91)*13),mr=(_acak(i,6,91)-.5)*7,lb=3+(i%3===0?1:0);
    for(let k=0;k<tg;k++){const dx=Math.round(mr*(k/tg)*(k/tg));
      P(g,'#15100d',x+dx,dasar-k,lb,1);P(g,'#4a3c31',x+dx,dasar-k);P(g,'#0b0807',x+dx+lb-1,dasar-k);}
    for(let j=0;j<3;j++){const kk=Math.floor(tg*(0.5+j*0.17)),ar=(i+j)%2?1:-1;
      ranting(x+1+Math.round(mr*(kk/tg)*(kk/tg))+ar*2,dasar-kk,4+((i+j)%3),ar);}
  }
  return c;
}
/* --- PEMULIHAN -----------------------------------------------------------
   Tiap pohon yang ditanam menghijaukan tanah di sekelilingnya; makin tua makin
   luas. HIJAU = peta 0/1 seukuran latar, dihitung ulang hanya kalau tahap salah
   satu pohon atau musimnya berubah. Rumput, semak, bara, dan asap semuanya
   membaca peta yang sama, jadi pulihnya merambat dari pohon ke luar. */
const JANGKAU=[0,19,30,42,54];
let HIJAU=null, hijauKunci='', semakHijau=null;
const kunciHutan=()=>LUBANG_DI.map((_,i)=>tahapLubang(i)).join('')+'|'+season;
const hijauDi=(x,y)=>!!HIJAU&&x>=0&&y>=0&&x<W&&y<H&&HIJAU[(y|0)*W+(x|0)]===1;
function hitungHijau(){
  const k=kunciHutan();if(k===hijauKunci)return;
  hijauKunci=k;semakHijau=null;
  HIJAU=new Uint8Array(W*H);
  if(pulih()>=1){HIJAU.fill(1);return;}
  LUBANG_DI.forEach(([tx,ty],i)=>{
    const r=JANGKAU[tahapLubang(i)];if(!r)return;
    const x0=tx*T+8,y0=ty*T+11,R=Math.ceil(r*1.3);
    for(let y=Math.max(0,y0-R);y<Math.min(H,y0+R);y++)for(let x=Math.max(0,x0-R);x<Math.min(W,x0+R);x++)
      if(!HIJAU[y*W+x]&&Math.hypot(x-x0,(y-y0)*1.2)<r*(0.72+0.5*derau(x,y,10,71)))HIJAU[y*W+x]=1;
  });
}
function hamparanHijau(g,N){                                // rumput baru; tepinya lumut gelap
  const tepi=campur(N[0],NADA_ABU[1],.55);
  for(let y=0;y<H;y++)for(let x=0;x<W;){
    if(!HIJAU[y*W+x]){x++;continue;}
    const n=RUMPUT[y*W+x], pinggir=q=>!hijauDi(q-2,y)||!hijauDi(q+2,y)||!hijauDi(q,y-2)||!hijauDi(q,y+2);
    const p=pinggir(x)&&x>1&&x<W-2&&y>1&&y<H-2;let e=x+1;
    while(e<W&&HIJAU[y*W+e]&&RUMPUT[y*W+e]===n&&(pinggir(e)&&e>1&&e<W-2&&y>1&&y<H-2)===p)e++;
    P(g,p?tepi:N[n],x,y,e-x,1);x=e;
  }
}
/* --- pohon tanaman ulang: satu kanvas per lubang, dicat ulang saat bertumbuh --- */
const TUNAS_W={o:'#25451c',d:'#3a6e2c',m:'#57963c',l:'#86c456',h:'#bfe884',k:'#5d4630',b:'#c9a45e',B:'#8a6a34',t:'#3b2a20',T:'#5e4636',u:'#7b604a'};
const LUBANG_ART=[
  ['.........b......','.........bB.....','.........bB.....','.........bB.....','.........bB.....','.........bB.....','...uuuuuubBu....','..uTTTTTTbBTu...','.uTtttttttttTu..','.uTttttttttttT..','..uTttttttttT...','...uTTTTTTTT....'],
  ['.........b......','.........bB.....','....hl...bB.....','...hlmd..bB.....','....lmdh.bB.....','.....dhlmbB.....','......klmbB.....','..uuuukuubBu....','.uTTTTkTTTTTu...','uTTuTTTTTuTTTu..','.TTTTTTuTTTTT...','...TTTTTTTT.....'],
];
function catLubang(f,L,s=tahapLubang(L.i)){
  const c=f.canvas, J=L.jenis;
  const [w,h]=s<2?[16,16]:s===2?[16,30]:s===3?[Math.round(J.w*0.72/2)*2,Math.round(J.h*0.74)]:[J.w,J.h];
  c.width=w;c.height=h;const g=c.getContext('2d');
  if(s<2){P(g,'rgba(8,6,5,.40)',2,14,13,2);gbr(g,0,3,LUBANG_ART[s],TUNAS_W);outlineSilhouette(g,w,h,0.5,[24,20,16]);}
  else{treePaint(L.i*3+5,{trunk:s===2?8:s===3?11:14})(g,w,h);tepiPohon(g,w,h);}
  f.px=L.rect.x*T+8-(w>>1);f.py=(L.rect.y+1)*T-h;f.oy=h-T;f.tahap=s;
}
const lubangF=LUBANG.map(L=>({rect:L.rect,canvas:document.createElement('canvas'),baseY:(L.rect.y+1)*T,px:0,py:0,oy:0,tahap:-1,L}));
let hutanKunci='';
function segarkanHutan(){                                   // dipanggil saat masuk hutan & berkala di dalamnya
  const k=kunciHutan();if(k===hutanKunci)return false;
  hutanKunci=k;for(const f of lubangF)catLubang(f,f.L);
  bgDirty[3]=true;
  const p=Math.round(pulih()*100);
  GATE_BURN.desc=p>=100?'Sudah hijau kembali':p?'Bekas kebakaran · '+p+'% pulih':'Bekas kebakaran · berkabut asap';
  return true;
}
FURNS[3].push(...lubangF);
/* --- pohon tersambar: menyala, menghitam dari bawah, lalu rubuh jadi abu --- */
const API_DUR=5200, apiFx=[];
let apiKabar=null;
function apiPertunjukkan(tunda){                            // pindahkan yang tertunda ke layar
  if(!apiTunda.length)return;
  const t0=performance.now()+tunda;
  apiKabar={n:apiTunda.length,t0};
  apiTunda.splice(0).forEach((q,k)=>{
    const f={canvas:document.createElement('canvas'),px:0,py:0,oy:0};catLubang(f,LUBANG[q.i],q.s);
    const h=document.createElement('canvas');h.width=f.canvas.width;h.height=f.canvas.height;     // kembaran hangusnya
    const g=h.getContext('2d');g.drawImage(f.canvas,0,0);g.globalCompositeOperation='source-atop';P(g,'rgba(18,13,11,.86)',0,0,h.width,h.height);
    const d=f.canvas.getContext('2d').getImageData(0,0,h.width,h.height).data, kol=[];             // batas atas-bawah siluet tiap kolom
    for(let x=0;x<h.width;x++){let a=-1,b=-1;for(let y=0;y<h.height;y++)if(d[(y*h.width+x)*4+3]>200){if(a<0)a=y;b=y;}if(a>=0)kol.push([x,a,b]);}
    apiFx.push({...f,hangus:h,kol,L:LUBANG[q.i],t0:t0+k*500});
  });
  beep(140,.4,.05,'sawtooth',tunda/1000);beep(95,.5,.05,'sawtooth',tunda/1000+.15);
}
function drawApi(g,t){
  for(let j=apiFx.length-1;j>=0;j--){
    const f=apiFx[j], k=(t-f.t0)/API_DUR, w=f.canvas.width, h=f.canvas.height;
    if(k>=1){apiFx.splice(j,1);continue;}
    const naik=Math.max(0,Math.min(1,k/0.55)), sisa=k<0.72?1:Math.max(0,1-(k-0.72)/0.28), bts=Math.round(h*(1-naik));
    g.globalAlpha=sisa;
    if(bts>0)g.drawImage(f.canvas,0,0,w,bts,f.px,f.py,w,bts);
    if(bts<h)g.drawImage(f.hangus,0,bts,w,h-bts,f.px,f.py+bts,w,h-bts);
    if(k>0){
      const kuat=Math.min(1,k*7)*(k<0.72?1:sisa);
      g.globalAlpha=0.75*kuat;g.drawImage(BARA_GLOW,f.px+w/2-34,f.py+h-62,68,68);
      g.globalAlpha=kuat;
      for(const [mundur,bsr] of [[20,.7],[4,1]])           // dua garis api: sisa di belakang, dan muka api yang memanjat
        for(const [x,a,b] of f.kol){
          const dasar=Math.max(a+3,Math.min(b,bts+mundur));
          const tg=Math.max(2,Math.round(bsr*(5+3*Math.sin(x*.9+t/130)+2.5*Math.sin(x*2.1-t/85)+1.5*Math.sin(x*.35+t/210))));
          P(g,'#b8371a',f.px+x,f.py+dasar-tg,1,tg+1);
          if(tg>3)P(g,'#ee7a2a',f.px+x,f.py+dasar-tg+2,1,tg-1);
          if(tg>6)P(g,'#ffd27a',f.px+x,f.py+dasar-tg+5,1,tg-5);}
      for(let i=0;i<6;i++){const q=(t/1400+i/6)%1;         // percik naik
        g.globalAlpha=(1-q)*kuat;P(g,'#ffb04a',Math.round(f.px+w/2+Math.sin(i*2.4+t/300)*(4+q*12)),Math.round(f.py+h-10-q*46),1,1);}
    }
    g.globalAlpha=1;
  }
}
function drawApiKabar(g,t){                                 // pemberitahuan di tepi atas layar
  if(!apiKabar)return;
  const u=t-apiKabar.t0;if(u<0)return;if(u>7000){apiKabar=null;return;}
  const b=[apiKabar.n+' POHON TERBAKAR','ISI SEMUA LUBANG AGAR AMAN'], w=Math.min(cv.width-4,Math.max(...b.map(textW))+8);
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,u/250,(7000-u)/500);
  const x=(cv.width-w)>>1, y=cv.width<200?22:5;
  P(g,'rgba(24,10,8,.92)',x,y,w,18);P(g,'#e0552f',x,y+17,w,1);
  if(textW(b[1])>w-4)b[1]='ISI SEMUA LUBANG';
  b.forEach((s,i)=>drawText(g,s,(cv.width-textW(s))>>1,y+3+i*7,i?'#d9c4b0':'#ff9a5a'));
  g.restore();
}
let tanamFx=null, hutanCek=0;
function tanamBibit(L){
  if(tahapLubang(L.i)){beep(520,.05,.035,'sine');return;}
  if(!catatan.stok){beep(200,.12,.045,'sine');return;}
  apiPeriksa();                                             // jatah undian dihitung sebelum pohon ini ada
  catatan.stok--;catatan.tanam[L.i]=Date.now();
  for(let i=0;i<LUBANG_DI.length;i++)if(!catatan.tanam[i])catatan.tanam[i]=0;     // tanpa lubang kosong di larik
  catatanSimpan();
  const fx=L.rect.x*T+8-player.x, fy=L.rect.y*T+10-player.y;
  player.dir=Math.abs(fx)>Math.abs(fy)?(fx>0?'right':'left'):(fy>0?'down':'up');
  tanamFx={x:L.rect.x*T+8,y:L.rect.y*T+11,t0:performance.now()};
  segarkanHutan();syncFloorBG(3);
  activeTool=null;lastZone=null;                            // pesan banner ditulis ulang
  beep(392,.08,.05,'sine');beep(523,.08,.05,'sine',.08);beep(784,.16,.05,'sine',.16);
}
function drawTanamFx(g,t){
  if(!tanamFx)return;
  const k=(t-tanamFx.t0)/1100;if(k>=1){tanamFx=null;return;}
  if(k<0)return;
  for(let i=0;i<18;i++){const a=i/18*6.283+i*.3, r=(6+(i%4)*5)*Math.sqrt(k)*1.5;     // daun menyebar lalu jatuh
    g.globalAlpha=(1-k)*.95;
    P(g,['#bfe884','#86c456','#57963c','#f6e6b8'][i%4],Math.round(tanamFx.x+Math.cos(a)*r),Math.round(tanamFx.y-6+Math.sin(a)*r*.6-10*k*(1-k)*2+k*8),i%3?1:2,1);}
  g.globalAlpha=1;
}
/* keterangan kecil di atas lubang yang didekati: di ponsel banner tak tampil */
function labelLubang(g){
  const L=activeTool;if(!L||!L.isTanam||floor!==3)return;
  const f=lubangF[L.i], s=f.tahap;
  const b=s?[L.jenis.nm,TAHAP_NM[s]]:catatan.stok?['TANAM','SISA '+catatan.stok]:['BIBIT HABIS'];
  const w=Math.max(...b.map(textW))+6, h=b.length*7+3;
  const kx=Math.round(cam.x), x=Math.max(kx+2,Math.min(kx+cv.width-w-2,L.rect.x*T+8-(w>>1))), y=Math.max(Math.round(cam.y)+2,L.rect.y*T-(s>2?12:s===2?24:8)-h);
  P(g,'rgba(6,12,10,.88)',x,y,w,h);P(g,L.color,x,y+h-1,w,1);
  b.forEach((q,i)=>drawText(g,q,x+((w-textW(q))>>1),y+2+i*7,i?'#b9c8b4':L.color));
}
function drawKupu(g,t){                                     // kupu-kupu kembali seiring pulihnya hutan
  const n=Math.floor(pulih()*9);
  for(let i=0;i<n;i++){
    const f=lubangF[(i*5+2)%lubangF.length];if(f.tahap<1)continue;
    const x=Math.round(f.L.rect.x*T+8+Math.sin(t/1300+i*2.1)*17+Math.sin(t/410+i)*3),
          y=Math.round(f.L.rect.y*T+2+Math.cos(t/1700+i*1.3)*10), buka=Math.floor(t/130+i)%2;
    const c=['#f6e6b8','#f0a24a','#8fd0ee'][i%3];
    P(g,c,x-1-buka,y-buka,1+buka,1+buka);P(g,c,x+1,y-buka,1+buka,1+buka);P(g,'#2a2018',x,y-1,1,2);
  }
}
function buildBG4(){
  const g=bg4c;
  hamparan(g,ABU,NADA_ABU,0,0,W,H);                        // dasar abu, bercak besar tanpa kisi
  /* Luka bakar dicat SEBELUM jalur: dulu sesudahnya, sehingga ia menelan
     jalur — padahal jalur itu satu-satunya penunjuk arah di bawah asap. */
  BURN_SCAR.forEach(k=>lukaBakar(g,k));
  hitungHijau();
  const SS=SN(), NH=nadaRumput(SS);
  hamparanHijau(g,NH);
  for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    const px=tx*T,py=ty*T,r=rnd(tx,ty),cell=MAP4[ty][tx];
    if(tx===0&&ty===BURN_GATE.y){                          // mulut jalur, sisi hutan
      P(g,'#524a42',px,py,T,T);P(g,'#443d38',px,py+T-2,T,2);
      P(g,'#635a51',px,py+4,T,T-8);
      P(g,'#17120f',px,py-3,T,4);P(g,'#17120f',px,py+T-1,T,4);  // rumpun menjepit mulutnya
      P(g,'#241d19',px,py-3,T,1);
      continue;
    }
    if(cell==='#'){
      continue;                                            // digambar sesudah tanah, lihat semakArang()
    }else if(BURN_PATH.has(tx+','+ty)){
      /* Jalur abu. ARAH LAJUR IKUT ARAH JALANNYA, aturan yang sama persis
         dengan jalan di area luar — tanpa itu jalur yang membentang ke timur
         terbaca sebagai deretan balok tegak yang tak berhubungan. */
      /* Sengaja lebih terang dari tanah sekitarnya: di bawah asap setebal ini
         jalur adalah satu-satunya yang memberitahu ke mana kaki bisa melangkah. */
      P(g,'#524a42',px,py,T,T);
      P(g,'#443d38',px,py+T-2,T,2);
      const pv=BURN_PATH.has(tx+','+(ty-1))||BURN_PATH.has(tx+','+(ty+1));
      const ph=BURN_PATH.has((tx-1)+','+ty)||BURN_PATH.has((tx+1)+','+ty);
      if(pv)P(g,'#635a51',px+4,py,T-8,T);                  // lajur terpadatkan (membujur)
      if(ph)P(g,'#635a51',px,py+4,T,T-8);                  // lajur terpadatkan (melintang)
      for(let i=0;i<3;i++){                                // serpih arang terinjak
        const a=(r>>>(i*4))%T, b=(r>>>(i*3+2))%T;
        P(g,'#231d1a',px+a,py+b,1,1);
      }
      if(r%7===0)P(g,'#6e645b',px+2+(r%9),py+3+((r>>>3)%8),2,1);   // abu putih
      /* abu menjorok ke bibir jalur, per rumpun 3 piksel — cara yang sama
         dengan rumput di area luar; belokannya tetap siku */
      const nz=(a,b)=>[1,1,2,1,2][Math.floor(_acak(Math.floor(a/3),b,19)*5)];
      const subur=hijauDi(px+8,py+8);
      if(subur)P(g,'rgba(120,78,40,.34)',px,py,T,T);       // jalurnya kembali jadi tanah
      const abu=(x,y)=>P(g,hijauDi(x,y)?NH[RUMPUT[y*W+x]]:NADA_ABU[ABU[y*W+x]],x,y);
      const BP=(x,y)=>BURN_PATH.has(x+','+y);
      for(let i=0;i<T;i++){
        if(!BP(tx-1,ty)&&tx>1){const n=nz(py+i,tx);P(g,'#3f3832',px+n,py+i);for(let j=0;j<n;j++)abu(px+j,py+i);}
        if(!BP(tx+1,ty)){const n=nz(py+i,tx+99);P(g,'#3f3832',px+T-1-n,py+i);for(let j=0;j<n;j++)abu(px+T-1-j,py+i);}
        if(!BP(tx,ty-1)){const n=nz(px+i,ty+200);P(g,'#332d28',px+i,py+n);for(let j=0;j<n;j++)abu(px+i,py+j);}
        if(!BP(tx,ty+1)){const n=nz(px+i,ty+300);P(g,'#75695e',px+i,py+T-1-n);for(let j=0;j<n;j++)abu(px+i,py+T-1-j);}
      }
    }else if(hijauDi(px+8,py+8)){                           // sudah menghijau: rumpun & bunga liar
      const a=_acak(tx,ty,151),bx=px+3+Math.floor(_acak(tx,ty,152)*9),by=py+5+Math.floor(_acak(tx,ty,153)*7);
      if(a<0.34){P(g,SS.dots[1],bx,by,1,3);P(g,SS.dots[2],bx+2,by-1,1,4);P(g,SS.dots[1],bx+4,by+1,1,2);}
      else if(a<0.50){P(g,SS.dots[0],bx+1,by+1,1,3);P(g,['#f6e6b8','#e8a0b4','#f2c14e'][Math.floor(a*97)%3],bx,by,3,1);P(g,'#fffaf0',bx+1,by,1,1);}
    }else{
      /* Tanah bekas bakar — BUTIRAN HALUS saja, tak satu pun sebesar petak.
         Satu hiasan seukuran petak, diulang tiap petak, selalu berderet jadi
         kisi; bercak besarnya diletakkan belakangan di luar perulangan ini. */
      const a0=_acak(tx,ty,51),bx=px+3+Math.floor(_acak(tx,ty,52)*9),by=py+4+Math.floor(_acak(tx,ty,53)*8);
      if(a0<0.20){                                         // kerikil arang, bertiga
        P(g,'#17120f',bx,by,3,2);P(g,'#51473e',bx,by,2,1);P(g,'#17120f',bx+4,by+2,2,1);P(g,'#443b34',bx+1,by+3,1,1);
      }else if(a0<0.32){                                   // onggokan abu pucat
        P(g,'#4d453e',bx-1,by+1,6,1);P(g,'#5c534a',bx,by,4,1);
      }
      if(r%6===1){                                         // tunggul pakis hangus
        const a=3+((r>>>7)%9);
        P(g,'#17120f',px+a,py+8,1,6);
        P(g,'#2b2320',px+a-1,py+9,3,1);P(g,'#2b2320',px+a-1,py+11,3,1);
      }
      if(r%11===4)P(g,'#17120f',px+2+((r>>>2)%8),py+6+((r>>>5)%6),4,1);  // ranting jatuh
    }
  }
  if(!SEMAK_ARANG)SEMAK_ARANG=semakArang();
  P(g,'rgba(8,6,5,.55)',0,0,W,2*T);P(g,'rgba(8,6,5,.55)',0,(ROWS-1)*T,W,T);   // sela rumpun tepi
  P(g,'rgba(8,6,5,.55)',0,2*T,T,BURN_GATE.y*T-2*T);P(g,'rgba(8,6,5,.55)',0,(BURN_GATE.y+1)*T,T,H);
  P(g,'rgba(8,6,5,.55)',(COLS-1)*T,2*T,T,H);
  g.globalAlpha=0.45;g.drawImage(gradeBayang(SEMAK_ARANG),3,3);g.globalAlpha=1; // bayangannya jatuh kanan-bawah
  g.drawImage(SEMAK_ARANG,0,0);
  if(HIJAU.includes(1)){                                   // semak yang terjangkau bertunas lagi
    if(!semakHijau)semakHijau=gumpalDaun(W,H,semakGumpal((x,y)=>hijauDi(x*T+8,y*T+8)),nadaDaun(SS),0.15,0.25);
    g.drawImage(semakHijau,0,0);
  }
  /* --- batang rebah: silinder arang, punggungnya menangkap cahaya --- */
  for(const l of BURN_LOGS){
    const px=l.x*T, py=l.y*T+5, w=l.pjg*T;
    P(g,'rgba(8,6,5,.55)',px+1,py+8,w+2,2);P(g,'rgba(8,6,5,.28)',px+3,py+10,w,1);
    const N=['#8a7663','#65543f','#483a2f','#30261f','#1a1411'];
    for(let i=2;i<w;i++){                                  // punggung bergelombang, ujung kanan patah
      const o=Math.round(derau(l.x*T+i,l.y,7,251)*1.6), t2=i>w-5?i-(w-5):0;
      P(g,N[4],px+i,py-o+t2,1,9+o-t2);
      P(g,N[3],px+i,py-o+t2,1,Math.max(1,6+o-t2));P(g,N[2],px+i,py-o+t2,1,Math.max(1,4+o-t2));
      P(g,N[1],px+i,py-o+t2,1,2);
    }
    for(let i=6;i<w-10;i+=9+Math.floor(_acak(i,l.y,252)*6)){   // retak memanjang, beberapa masih membara
      const q=_acak(i,l.x,253), pj=4+Math.floor(q*4), y=py+3+Math.floor(q*3);
      P(g,N[4],px+i,y,pj,1);P(g,N[2],px+i+1,y+1,pj,1);
      if(q>.66){P(g,'#c9521f',px+i+1,y,pj-2,1);P(g,'#ffb04a',px+i+2,y,1,1);}
      P(g,N[0],px+i+pj,py+(q>.5?0:1),3,1);
    }
    P(g,N[3],px+(w>>1),py-5,3,6);P(g,N[0],px+(w>>1),py-5,1,5);P(g,N[4],px+(w>>1)+2,py-4,1,5);   // pangkal dahan
    P(g,N[4],px,py,5,9);P(g,N[1],px,py+1,4,7);P(g,N[0],px+1,py+1,2,1);   // muka potongan + lingkar tahun
    P(g,N[0],px,py+2,1,5);P(g,N[3],px+1,py+3,2,3);P(g,N[1],px+1,py+4,1,1);
    if(hijauDi(px+w/2,py+4))for(let i=5;i<w-6;i+=5+(i%3)){  // lumut di punggungnya
      P(g,SS.dots[1],px+i,py-1,5,2);P(g,SS.dots[3],px+i+1,py-1,2,1);P(g,SS.dots[0],px+i+1,py+1,2,1);}
  }
  /* --- batang berdiri & tunggul --- */
  for(const b of BURN_TREES){
    const px=b.x*T+6, py=b.y*T+T;
    if(b.tgg){
      const h=30+((b.s*7)%14), mr=b.mr||0;
      /* Dicat BARIS DEMI BARIS supaya batangnya bisa condong. Satu fillRect
         tegak tak bisa miring, dan tanpa miring hutan ini barisan tiang. */
      const ms=k=>Math.round(mr*(k/h)*(k/h));              // condong makin ke puncak
      P(g,'#0f0c0a',px-5,py-2,10,3);                       // bayangan pangkal
      for(let k=0;k<h;k++){
        const dx=ms(k), yy=py-1-k;
        const lb=k<4?7-(k>>1):k>h*0.7?4:5, kr=k<4?3-(k>>1):2;    // mekar di pangkal, menirus ke puncak
        P(g,'#1f1814',px-kr+dx,yy,lb,1);                   // batang
        P(g,'#5a4a3d',px-kr+dx,yy,1,1);P(g,'#392e26',px-kr+1+dx,yy,1,1);   // sisi kena cahaya
        P(g,'#0c0908',px-kr+lb-1+dx,yy,1,1);
        if((k*5+b.s)%11===0)P(g,'#0c0908',px-1+dx,yy,2,1); // retak sisik arang
        if(b.s%3===0&&k>5&&k<17&&(k%5)<3&&!hijauDi(px,py-3))                  // sisa bara di celah kulit
          P(g,k%5===1?'#f0923c':'#a8431a',px+((k*3)%2)+dx,yy,1,1);
      }
      P(g,'#2d241e',px-5,py-1,3,1);P(g,'#14100d',px+4,py-1,2,1);   // akar menjulur
      /* RANTING. Batang lurus tanpa apa pun di puncaknya terbaca sebagai
         tiang pancang; pohon yang mati terbakar tetap punya ranting, dan
         justru ranting telanjang itulah yang membuatnya terbaca sebagai
         pohon. Tiap ranting menyerong naik lalu bercabang sekali. */
      for(let i=0;i<4;i++){
        const kk=h-5-i*Math.max(4,(h-10)>>2), yy=py-1-kk, bx=px+ms(kk);
        const ar=(b.s+i)%2?1:-1, pj=5+((b.s+i*3)%5);
        for(let k=0;k<pj;k++)                              // ranting utama, menyerong naik
          P(g,k<3?'#1f1814':'#33291f',bx+ar*(2+k),yy-((k*3)>>2),1,1);
        const ux=bx+ar*(2+pj-1), uy=yy-(((pj-1)*3)>>2);
        for(let k=1;k<=2+((b.s+i)%2);k++)                  // cabang kecil di ujung
          P(g,'#231c18',ux+ar*k,uy-k,1,1);
        for(let k=1;k<=2;k++)                              // cabang balik, menyerong turun
          P(g,'#231c18',ux-ar*k,uy+k,1,1);
        P(g,'#322a25',bx+ar*2,yy,1,1);                     // pangkal ranting kena cahaya
      }
      P(g,'#0c0908',px-2+ms(h-1),py-h,5,2);                // puncak patah
      P(g,'#2a221d',px-1+ms(h-1),py-h-1,2,1);
      for(let k=1;k<=4;k++)                                // pucuk meranggas, menyerong
        P(g,'#191310',px+ms(h-1)+(mr<0?-k:k),py-h-k,1,1);
    }else{
      P(g,'rgba(8,6,5,.55)',px-5,py-1,14,3);
      const N=['#94806b','#6e5d4d','#4a3c31','#30261f','#1a1411'];
      for(let j=0;j<8;j++){const m=j>5?j-5:0;                    // badan: kulit beralur, pangkal mekar
        P(g,N[4],px-5-m,py-7+j,11+m*2,1);P(g,N[3],px-5-m,py-7+j,9+m,1);P(g,N[2],px-5-m,py-7+j,5+m,1);P(g,N[1],px-5-m,py-7+j,1,1);}
      P(g,N[4],px-2,py-5,1,5);P(g,N[4],px+2,py-4,1,4);
      P(g,N[3],px-4,py-11,9,1);P(g,N[3],px-5,py-10,11,3);        // bidang tebangan lonjong, menyatu dengan kulitnya
      P(g,N[1],px-4,py-10,9,2);P(g,N[1],px-3,py-11,7,4);P(g,N[0],px-3,py-11,6,1);P(g,N[0],px-4,py-10,1,2);
      P(g,N[2],px-2,py-10,5,1);P(g,N[2],px-2,py-9,1,1);P(g,N[2],px+2,py-9,1,1);P(g,N[3],px,py-9,1,1);   // lingkar tahun
      P(g,N[2],px+5,py-12,1,4);P(g,N[1],px+4,py-12,1,2);          // serpihan patah
      P(g,N[3],px-7,py-1,3,1);P(g,N[2],px-7,py-1,2,1);P(g,N[4],px+5,py-1,3,1);   // akar
    }
    if(hijauDi(px,py-3)){                                  // trubusan: daun baru di batang yang kelihatan mati
      const h=30+((b.s*7)%14), mr=b.mr||0, ms=k=>Math.round(mr*(k/h)*(k/h));
      const tajuk=b.tgg?[[ms(h),h-1,8],[ms(h*.7)-6,h*.68,5.5],[ms(h*.6)+6,h*.56,5.5]]:[[4,11,5],[-3,10,4]];
      const gp=tajuk.map(([x,k,r],i)=>({x:24+x,y:50-k,r,s:b.s+i}));
      g.drawImage(gumpalDaun(48,56,gp,nadaDaun(SS),0.4),px-24,py-50);
    }
  }
  /* --- kawah bara: bagian GELAPNYA saja; pendarnya hidup per bingkai --- */
  for(const e of BURN_EMBER){
    const px=e.x*T+8, py=e.y*T+9;
    if(hijauDi(px,py))continue;                            // baranya padam, cekungannya tertutup rumput
    gbr(g,px-7,py-5,['...aaaaaaa....','.aabbbbbbbaa..','abbddcddcdbba.','abdcrdcrrcddb.','bbcrOrrOrcdbb.','bbdcrrdcrdcbb.','.bbdcddcddbb..','..kbbbbbbbk...','....kkkkk.....'],
      {a:'#7a6b5c',b:'#4c4138',c:'#3a2c24',d:'#15100d',r:'#7a2f14',O:'#d9601f',k:'#1a1411'});   // cekungan abu berisi arang
  }
  for(let k=0;k<10;k++){                                   // vinyet: hutan menutup di tepi
    const a=(0.06*(1-k/10)).toFixed(3);
    P(g,'rgba(8,6,5,'+a+')',k,0,1,H);P(g,'rgba(8,6,5,'+a+')',W-1-k,0,1,H);
    P(g,'rgba(8,6,5,'+a+')',0,k,W,1);P(g,'rgba(8,6,5,'+a+')',0,H-1-k,W,1);
  }
}
/* Bara menyala DI TANAH, jadi digambar sebelum dino: kaki dino menutupinya,
   dan itulah yang membuat pendarnya terasa ada di permukaan. */
function drawBara(g,t){
  for(let i=0;i<BURN_EMBER.length;i++){
    const e=BURN_EMBER[i];
    if(hijauDi(e.x*T+8,e.y*T+9))continue;
    const d=0.55+0.45*Math.sin(t/(520+i*90)+i*1.7);        // tiap bara berdenyut sendiri
    g.globalAlpha=(0.22+0.3*d).toFixed(3)*1;
    g.drawImage(BARA_GLOW,e.x*T+8-20,e.y*T+9-20);
    g.globalAlpha=1;
    P(g,d>0.7?'#f0923c':'#c9521f',e.x*T+6+((i*5)%5),e.y*T+8,2,1);
    if(d>0.85)P(g,'#ffd08a',e.x*T+7+((i*3)%4),e.y*T+7,1,1);
  }
}
/* Asap menggantung DI UDARA, jadi digambar di atas segalanya — termasuk dino.
   Itu yang membedakannya dari kabut perang, yang justru membuka di sekitar
   pemain: di sini asapnya lewat begitu saja menutupi siapa pun. */
function drawAsap(g,t){
  /* Alfa 0,05-0,095 praktis tak terlihat di atas tanah segelap ini, padahal
     yang diminta hutan PENUH kabut asap. Dinaikkan, dan jumlah gumpalnya
     ditambah supaya lapisannya saling menimpa — asap tebal itu bertumpuk,
     bukan satu lapis yang lebih pekat. */
  const sisa=1-pulih(), tebal=0.35+0.65*sisa;               // makin hijau, makin sedikit & makin tipis
  for(let i=0;i<Math.round(32*sisa);i++){
    const spr=ASAP[i%3];
    const laju=0.006+((i%5)*0.0035);                       // lapisan jauh lebih lambat
    const x=((i*131+t*laju)%(W+260))-130;
    const y=(i*37)%H + Math.sin(t/2600+i)*9;
    g.globalAlpha=((0.17+0.10*((i%4)+1)/4)*tebal).toFixed(3)*1;
    g.drawImage(spr,x-spr.width/2,y-spr.height/2);
  }
  /* Kabut rendah: asap kebakaran menggantung paling tebal justru DI BAWAH,
     merayap di tanah. Gumpalnya dipipihkan supaya ia membentang mendatar,
     bukan membulat seperti kepulan di udara. */
  for(let i=0;i<Math.ceil(7*sisa);i++){
    const spr=ASAP[2], laju=0.004+((i%3)*0.0022);
    const x=((i*197+t*laju)%(W+300))-150;
    const y=H-26-((i*23)%46)+Math.sin(t/3400+i*1.4)*5;
    g.globalAlpha=((0.14+0.05*(i%3))*tebal).toFixed(3)*1;
    g.save();g.translate(x,y);g.scale(1.7,0.52);
    g.drawImage(spr,-spr.width/2,-spr.height/2);g.restore();
  }
  g.globalAlpha=1;
  /* Abu berjatuhan: lebih lambat dan lebih melayang daripada gerimis, dan
     bergoyang menyamping — abu tidak jatuh lurus seperti air. */
  g.fillStyle='rgba(206,198,190,.30)';
  for(let i=0;i<Math.round(34*sisa);i++){
    const sp=0.09+((i*7)%5)*0.015;
    const y=(((i*89)+t*sp)%(H+20))-10;
    const x=((i*67)%W)+Math.round(Math.sin(t/900+i*1.3)*6);
    g.fillRect(x|0,y|0,1,1);
    if(i%3===0)g.fillRect((x+2)|0,(y+3)|0,1,1);
  }
  g.fillStyle='rgba(96,70,50,'+(0.21*sisa).toFixed(3)+')';g.fillRect(0,0,W,H);    // kerudung hangat menyatukan
}
const bgBuild=[()=>buildBG(),()=>buildBG2(),()=>buildBG3(),()=>buildBG4(),()=>buildBG5()];
const bgDirty=[false,false,false,false,true];              // sawah baru dicat saat pertama didatangi
function buildFloorBG(n){bgBuild[n]();bayangPerabot(n);bgDirty[n]=false;}
function syncFloorBG(n){if(bgDirty[n])buildFloorBG(n);}
/* =========================================================================
   AREA 5: SAWAH — di balik pagar barat area luar
   Delapan petak yang ditanam dan dipanen menurut waktu asli. Padinya tidak
   ikut dipanggang ke latar: tiap baris petak adalah satu potongan yang ikut
   diurutkan dengan dino, jadi rumpunnya menutupi kaki siapa pun yang berdiri
   di belakangnya. Semua rumpun diambil dari satu lembar per tahap, empat
   gerak angin; letaknya mengikuti kolom peta, sehingga hembusan yang sama
   menjalar mulus dari satu petak ke petak berikutnya.
   ========================================================================= */
SOLIDS.push(makeSolid(MAP5.map(r=>r.replace(/[A-Z~+]/g,'#')),[],DECOR5_SOLID));
ROOMSETS.push([{x:0,y:0,w:COLS,h:ROWS,a:1}]);
const TAHAP_PADI=['KOSONG','BARU TANAM','ANAKAN','BUNTING','SIAP PANEN'];
const UMUR_PADI=[0,20*6e4,2*36e5,6*36e5];                  // awal tiap tahap: 0 · 20 menit · 2 jam · 6 jam
const VARIETAS=['CIHERANG','INPARI 32','MEKONGGA','IR64'];
const tahapPadi=i=>{const t0=catatan.sawah[i];if(!t0)return 0;
  const u=Date.now()-t0;let s=1;while(s<4&&u>=UMUR_PADI[s])s++;return s;};
const PETAK=[...'ABCDEFGH'].map((h,i)=>{
  const isi=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(MAP5[y][x]===h)isi.push([x,y]);
  const xs=isi.map(q=>q[0]), ys=isi.map(q=>q[1]), x=Math.min(...xs), y=Math.min(...ys);
  return {id:'petak-'+i,i,isPadi:true,isi,hasil:Math.round(isi.length*.55),vr:VARIETAS[(i*3+(i>>2))%VARIETAS.length],
    rect:{x,y,w:Math.max(...xs)-x+1,h:Math.max(...ys)-y+1},
    get color(){return ['#c9a26a','#8fd45e','#7ee06a','#b8d86a','#f2cc5a'][tahapPadi(this.i)];},
    get name(){const s=tahapPadi(this.i);return s?this.vr+' · '+TAHAP_PADI[s]:'PETAK KOSONG';},
    get label(){const s=tahapPadi(this.i);return s?[this.vr,TAHAP_PADI[s]]:catatan.benih.PADI?['TANAM',this.vr]:['BENIH HABIS','BELI DI PASAR'];},
    get btn(){return ['TANAM','LIHAT','LIHAT','LIHAT','PANEN'][tahapPadi(this.i)];},
    get desc(){const s=tahapPadi(this.i);
      return s===0?catatan.benih.PADI?'Siap ditanami '+this.vr+' · sisa '+catatan.benih.PADI+' benih':'Benih padi habis. Beli di pasar tani'
        :s===4?'Hasilnya sekitar '+this.hasil+' ikat'
        :TAHAP_PADI[s+1].charAt(0)+TAHAP_PADI[s+1].slice(1).toLowerCase()+' sekitar '+lamaLagi(UMUR_PADI[s]-(Date.now()-catatan.sawah[this.i]))+' lagi';},
  };});
/* Kunjungan pertama: petaknya sudah digarap pada waktu yang berbeda-beda,
   supaya keempat tahap langsung terlihat. */
if(!catatan.sawah.length){const kini=Date.now();
  catatan.sawah=[7,1,3,0,3,.1,7,1].map(j=>j?kini-Math.round(j*36e5):0);}
/* zona: petak tanah yang bersisian dengan sawah. Pematang di antara dua petak
   milik keduanya; yang dipilih adalah petak yang sedang dihadapi dino. */
const petakDi=(x,y)=>PETAK.find(p=>MAP5[y]&&MAP5[y][x]===String.fromCharCode(65+p.i))||null;
ZONES.push({});
for(let y=2;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){
  if(SOLIDS[4][y*COLS+x])continue;
  for(const [a,b] of [[0,1],[0,-1],[-1,0],[1,0]]){const p=petakDi(x+a,y+b);if(p){ZONES[4][x+','+y]=p;break;}}}
ZONES[4][(WEST_IN.x-1)+','+WEST_IN.y]=GATE_PULANG;
ZONES[2]['1,'+WEST_GATE.y]=GATE_SAWAH;
function petakHadap(tx,ty){
  const [a,b]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[player.dir]||[0,0];
  return petakDi(tx+a,ty+b);
}
const petakSisi=(tx,ty,p)=>[[0,1],[0,-1],[-1,0],[1,0]].some(([a,b])=>petakDi(tx+a,ty+b)===p);
const goToPetak=(p,mx,my)=>hampiri(p.isi,mx,my);
function hampiri(isi,mx,my){                               // hampiri tepi petak yang terdekat dari dino, lalu menghadap petaknya
  const [sx,sy]=ptile(), {dist}=bfs(sx,sy);let best=null,bd=1e9;
  for(const [x,y] of isi)for(const [a,b] of [[0,-1],[0,1],[-1,0],[1,0]]){
    const X=x+a,Y=y+b,d=S(X,Y)?-1:dist[Y*COLS+X];
    if(d>=0&&d+.01*Math.hypot(X-mx,Y-my)<bd){bd=d+.01*Math.hypot(X-mx,Y-my);best=[X,Y,x,y];}}
  if(!best)return;
  if(player.sitting)standUp();
  player.path=pathTo(best[0],best[1]);
  player.pendTool={rect:{x:best[2],y:best[3],w:1,h:1}};player.pendSeat=null;player.pendJuke=null;
  if(!player.path||!player.path.length){player.pendTool=null;
    player.dir=best[2]>best[0]?'right':best[2]<best[0]?'left':best[3]>best[1]?'down':'up';}
}
/* --- jalan: dari gerbang ke jembatan & saung, ke depan pasar, sampai pintu kandang --- */
const JALAN5=new Set();
for(let y=6;y<=13;y++)if(y!==7)JALAN5.add('12,'+y);               // poros tengah
for(let x=5;x<=21;x++)JALAN5.add(x+',6');                           // tepi atas saluran, dari jembatan ke saung
for(let x=5;x<=23;x++)JALAN5.add(x+',8');                           // tepi bawah saluran
for(let x=7;x<=23;x++)JALAN5.add(x+',13');                          // pintu kandang ke depan pasar
for(let y=9;y<=12;y++)JALAN5.add('23,'+y);
JALAN5.add('24,9');
const TANAH5=new Set(JALAN5);                              // + halaman kandang: tepi jalan tak berumput di sana
for(let y=11;y<=15;y++)for(let x=2;x<=6;x++)TANAH5.add(x+','+y);
/* --- rumpun padi --------------------------------------------------------- */
const NADA_PADI=[null,
  ['#35602a','#4f8a38','#7fb84c','#b4dc74'],
  ['#25502a','#397a34','#5da544','#93cc5e'],
  ['#2a5028','#44752f','#6b9640','#9db35c'],
  ['#604b20','#93732c','#bd983f','#dfc26a']];
const RUMPUN=[3,6,11,14];                                  // jajar legowo: dua baris rapat, lalu lorong
const PADI_OY=10, lembarPadi=[];
function lembar(s,terang=0){                                        // satu lembar selebar peta × 4 gerak angin
  const kunci=s+terang*5;if(lembarPadi[kunci])return lembarPadi[kunci];
  const N=NADA_PADI[s].map((h,i)=>_hx(terang?campur(h,s===4?'#fff0b8':'#e6f2a8',terang*(.04+.09*i)):h)), tg=[0,6,9,11,11][s], lb=[0,1,2,2,2][s];
  return lembarPadi[kunci]=[0,1,2,3].map(f=>{
    const c=document.createElement('canvas');c.width=W;c.height=T+PADI_OY;
    const g=c.getContext('2d'), im=g.createImageData(c.width,c.height), d=im.data;
    const titik=(x,y,n)=>{if(x<0||y<0||x>=W||y>=T+PADI_OY)return;const i=(y*W+x)*4,o=N[n];d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2];d[i+3]=255;};
    for(const dasar of [PADI_OY+6,PADI_OY+14])for(let kx=0;kx<COLS;kx++)for(const rx of RUMPUN){
      const x=kx*T+rx, angin=1.5*Math.sin(f*Math.PI/2-x*0.045), v=Math.floor(_acak(x,dasar,71)*3)-1;
      for(let b=-lb;b<=lb;b++){
        const h=tg+(s===3?v>>1:v)-Math.abs(b)*(s>2?1:2);
        for(let j=0;j<h;j++){const q=j/h;
          titik(x+Math.round(b*(0.3+0.8*q)+angin*q*q),dasar-j,q<.3?0:q<.62?1:q<.88?2:3);}
        if(s===4&&b){                                      // malai masak merunduk ke luar rumpun
          const mx=x+Math.round(b*1.1+angin)+Math.sign(b), my=dasar-h+2;
          titik(mx,my,3);titik(mx,my+1,2);titik(mx+Math.sign(b),my+2,2);}
        if(s===3&&b===1){titik(x+1+Math.round(angin),dasar-h+1,3);titik(x+2+Math.round(angin),dasar-h+2,3);}   // malai muda, baru menyembul
      }}
    g.putImageData(im,0,0);return c;});
}
/* potongan per baris petak, ditambah sawah tetangga di tepi peta */
const POTONG=[];
for(const p of PETAK)for(let y=p.rect.y;y<p.rect.y+p.rect.h;y++){
  const xs=p.isi.filter(q=>q[1]===y).map(q=>q[0]);POTONG.push({p,x:Math.min(...xs),y,w:xs.length});}
for(let y=2;y<ROWS-1;y++)if(y!==7){POTONG.push({s:3,x:0,y,w:1});if(y!==WEST_IN.y)POTONG.push({s:3,x:COLS-1,y,w:1});}
POTONG.push({s:3,x:0,y:ROWS-1,w:COLS},{s:3,x:1,y:ROWS-2,w:7});
function catPotong(g,q,t){
  const s=q.p?tahapPadi(q.p.i):q.s;if(!s)return;
  const tepi=q.p?2:0, x=q.x*T+tepi, w=q.w*T-tepi*2, y=q.y*T-PADI_OY, h=T+PADI_OY, f=Math.floor(t/300)%4;
  const iris=(L,a,b)=>{a=Math.max(x,Math.round(a));b=Math.min(x+w,Math.round(b));if(b>a)g.drawImage(L,a,0,b-a,h,a,y,b-a,h);};
  /* rumpun di sisi dino bergoyang cepat saat ia lewat */
  const dy=(q.y+.5)*T-player.y, usik=floor===4&&player.moving&&dy>-26&&dy<20;
  if(usik){const a=(Math.floor(player.x/T)-1)*T, b=a+3*T;
    iris(lembar(s)[f],x,a);iris(lembar(s)[Math.floor(t/95)%4],a,b);iris(lembar(s)[f],b,x+w);return;}
  iris(lembar(s)[f],x,x+w);
  /* embusan angin: pucuk padi memucat berurutan, menyapu miring dari barat */
  const gx=((t*.062-q.y*9)%680+680)%680-90;
  if(gx>x-40&&gx<x+w+40){iris(lembar(s,1)[f],gx-34,gx+30);iris(lembar(s,2)[f],gx-14,gx+16);}
}
/* --- latar --------------------------------------------------------------- */
const RUMPUT5=petaHamparan(23,0.40,0.60), RIAK=petaHamparan(61,0.44,0.58);
const NADA_AIR=[['#46382a','#57452f','#6a563a'],['#2d5966','#3a6c78','#4f8790'],['#28505a','#325f68','#41747a'],
                ['#29483a','#335542','#40664c'],['#584527','#6a5433','#7c643e']];
const TERBUKA5=(x,y,h)=>!MAP5[y]||MAP5[y][x]!==h;
function catPetakAir(g,x,y,s,h){
  const px=x*T,py=y*T;
  hamparan(g,RIAK,NADA_AIR[s],px,py,T,T);
  if(s===0)for(const by of [5,13])for(const rx of RUMPUN){ // tunggul jerami sisa panen
    P(g,'#2f2519',px+rx,py+by+1,2,1);P(g,'#b89a5c',px+rx,py+by-1,1,2);P(g,'#8f7644',px+rx+1,py+by,1,1);}
  if(!h)return;
  const a=TERBUKA5(x,y-1,h), b=y<ROWS-1&&TERBUKA5(x,y+1,h), l=x>0&&TERBUKA5(x-1,y,h), r=x<COLS-1&&TERBUKA5(x+1,y,h);
  const S0=SN(), N=nadaTanah(S0), NR=nadaRumput(S0), helai=(u,v)=>P(g,NR[RUMPUT5[v*W+u]],u,v);
  const lapang=(u,v)=>{const c=MAP5[v]&&MAP5[v][u];return c==='.'||c==='=';};   // di luar pematang ada rumput, bukan petak lain
  if(l)for(let j=0;j<T;j++){const v=py+j, n=lebarPematang(v,px,2,3);
    P(g,N[3],px,v,n-1,1);P(g,N[2],px+n-1,v,1,1);P(g,N[0],px+n,v,1,1);P(g,'rgba(12,24,22,.26)',px+n+1,v,2,1);
    if(lapang(x-1,y)&&lebarSela(v,px))helai(px,v);}
  if(r)for(let j=0;j<T;j++){const v=py+j, n=lebarPematang(v,px+T,2,3);
    P(g,N[1],px+T-n-1,v,1,1);P(g,N[4],px+T-n,v,1,1);P(g,N[3],px+T-n+1,v,n-1,1);
    if(lapang(x+1,y)&&lebarSela(v,px+T))helai(px+T-1,v);}
  if(a)for(let i=0;i<T;i++){const u=px+i, n=lebarPematang(u,py,3,4);
    P(g,N[4],u,py,1,1);P(g,N[3],u,py+1,1,n-2);P(g,N[2],u,py+n-1,1,1);P(g,N[0],u,py+n,1,1);P(g,'rgba(12,24,22,.30)',u,py+n+1,1,2);
    if(lapang(x,y-1)&&lebarSela(u,py))helai(u,py);}
  if(b)for(let i=0;i<T;i++){const u=px+i, n=lebarPematang(u,py+T,2,3);
    P(g,s<3?campur(NADA_AIR[s][2],'#dff0ea',s?.28:.06):N[1],u,py+T-n-1,1,1);P(g,N[4],u,py+T-n,1,1);P(g,N[3],u,py+T-n+1,1,n-1);
    if(lapang(x,y+1)&&lebarSela(u,py+T))helai(u,py+T-1);}
  if(a)for(let i=0;i<2;i++)rumputPematang(g,px+1+i*8+Math.floor(_acak(x*3+i,y,161)*5),py+1,S0);
  if(l&&_acak(x,y,162)<.7)rumputPematang(g,px-1,py+2+Math.floor(_acak(x,y,163)*10),S0);
  if(r&&_acak(x,y,164)<.5)rumputPematang(g,px+T-3,py+2+Math.floor(_acak(x,y,165)*10),S0);
}
const SALUR=['','#2a6276','#34788a','#4e95a0'];
function buildBG5(){
  const g=bg5c, SS=SN(), NR=nadaRumput(SS);
  P(g,SS.floor,0,0,W,H);
  hamparan(g,RUMPUT5,NR,0,2*T,W,(ROWS-2)*T);
  for(let ty=2;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++){
    const px=tx*T, py=ty*T, c=MAP5[ty][tx], p=petakDi(tx,ty);
    if(p)catPetakAir(g,tx,ty,tahapPadi(p.i),c);
    else if(JALAN5.has(tx+','+ty))catJalan(g,tx,ty,TANAH5,NR,SS,RUMPUT5);
    else if(c==='#')catPetakAir(g,tx,ty,3,'#');
    else if(c==='.'){
      const gr=_acak(tx,ty,121), bx=px+2+Math.floor(_acak(tx,ty,122)*9), by=py+4+Math.floor(_acak(tx,ty,123)*8);
      if(gr<0.34){                                         // rumpun rumput pematang, sama dengan area luar
        P(g,NR[0],bx,by+3,6,1);
        P(g,SS.mid,bx,by+1,1,2);P(g,SS.mid,bx+2,by,1,3);P(g,SS.mid,bx+4,by+1,1,2);
        P(g,SS.hi2,bx+2,by-1,1,1);P(g,SS.hi,bx+1,by+2,1,1);P(g,SS.hi,bx+3,by+1,1,2);P(g,SS.hi2,bx+5,by,1,1);
      }else if(gr>0.92&&season!==3)for(const [ox,oy] of [[0,0],[4,2],[1,5]]){
        P(g,SS.mid,bx+ox,by+oy+1,1,2);P(g,'#efe9d2',bx+ox-1,by+oy,3,1);P(g,'#efe9d2',bx+ox,by+oy-1,1,1);P(g,'#c98a2e',bx+ox,by+oy,1,1);}
    }
  }
  catKandang(g);
  /* saluran irigasi, mendatar menembus peta */
  {const y=7*T;
    P(g,SALUR[1],0,y+5,W,3);P(g,SALUR[2],0,y+8,W,4);P(g,SALUR[3],0,y+12,W,1);P(g,'#a8dcd2',0,y+13,W,1);
    const N=nadaTanah(SS), helai=(u,v)=>P(g,NR[RUMPUT5[v*W+u]],u,v);                           // tebing tanah, bibirnya berumput
    for(let x=0;x<W;x++){const n=lebarPematang(x,y,0,2), m=lebarPematang(x,y+14,4,5), k=lebarSela(x,y+15);
      for(let j=0;j<n;j++)helai(x,y+j);
      P(g,N[4],x,y+n,1,1);P(g,N[3],x,y+n+1,1,1);P(g,N[2],x,y+n+2,1,Math.max(1,m-n-2));P(g,N[0],x,y+m,1,1);
      P(g,N[2],x,y+14,1,1);if(k)helai(x,y+15);else P(g,N[4],x,y+15,1,1);}
    for(let x=4;x<W;x+=23){const o=Math.floor(_acak(x,7,131)*12);                              // batu di tebing
      P(g,'#666e7a',x+o,y+1,4,2);P(g,'#939ba6',x+o,y+1,3,1);P(g,'#3f4651',x+o,y+3,4,1);}}
  for(const x of JEMBATAN)P(g,'rgba(10,24,30,.42)',x*T+1,7*T+5,T+2,10);
  catRimba(g,SS);
}
/* --- jembatan bambu: digambar terpisah karena bebek berenang di bawahnya --- */
const jembatanC=(()=>{const c=document.createElement('canvas');c.width=T;c.height=22;const g=c.getContext('2d');
  for(let y=1;y<21;y+=3){P(g,'#c9a566',1,y,14,1);P(g,'#a9854c',1,y+1,14,1);P(g,'#5f4527',1,y+2,14,1);
    if(y%2)P(g,'#dcbc80',3,y,5,1);else P(g,'#dcbc80',8,y,4,1);}
  for(const x of [0,14]){P(g,'#b48f52',x,0,1,22);P(g,'#6d5130',x+1,0,1,22);for(let y=4;y<22;y+=7)P(g,'#3f2e1a',x,y,2,1);}
  return c;})();
/* --- saung: panggung bambu beratap ilalang --- */
const saungPaint=(g,w,h)=>{
  const yb=h-3;
  P(g,'rgba(10,20,12,.34)',4,yb-1,w-6,3);P(g,'rgba(10,20,12,.18)',7,yb+2,w-7,1);
  const tiang=(x,a,b,k)=>{P(g,k?KAYU[3]:KAYU[2],x,a,3,b-a);P(g,k?KAYU[2]:KAYU[0],x,a,1,b-a);P(g,KAYU[4],x+2,a,1,b-a);};
  tiang(8,16,yb-12,1);tiang(w-11,16,yb-12,1);
  P(g,'#33251a',8,24,w-16,13);                             // bagian dalam teduh
  for(let x=10;x<w-10;x+=4){P(g,'#6b4f30',x,27,2,8);P(g,'#8f6d42',x,27,1,8);}                    // pagar bilah belakang
  P(g,'#a9854c',8,27,w-16,1);
  for(let y=0;y<9;y++)P(g,y%3===2?'#8a6a3c':y%3?'#c39c5c':'#d9b677',4,yb-19+y,w-8,1);           // lantai bambu
  P(g,'#7c4a34',15,yb-18,17,6);P(g,'#a5644a',15,yb-18,17,1);P(g,'#c98a62',17,yb-16,13,1);P(g,'#c98a62',17,yb-14,13,1);  // tikar
  P(g,'#6d4526',14,yb-20,18,4);P(g,'#c8925c',14,yb-21,18,1);P(g,'#4a2e18',15,yb-16,2,2);P(g,'#4a2e18',29,yb-16,2,2);   // meja lesehan
  P(g,'#1c212c',17,yb-31,12,9);P(g,'#4b566b',17,yb-31,12,1);P(g,'#0d2616',18,yb-30,10,7);P(g,'#aab6c8',16,yb-22,14,1);P(g,'#66738a',16,yb-21,14,1); // laptop
  P(g,'#8a4a30',35,yb-22,5,6);P(g,'#b5694a',35,yb-22,2,5);P(g,'#8a4a30',36,yb-24,3,2);P(g,'#d08a66',36,yb-24,1,1);      // kendi
  P(g,'#7a5a34',3,yb-10,w-6,4);P(g,'#b08a50',3,yb-10,w-6,1);P(g,'#4a3520',3,yb-7,w-6,1);                               // bibir panggung
  P(g,'#1d1712',5,yb-6,w-10,5);
  tiang(3,17,yb,0);tiang(w-6,17,yb,0);tiang((w>>1)-1,yb-7,yb,1);
  /* atap: empat lapis ilalang, tiap lapis menaungi yang di bawahnya */
  const N=[['#e0c281','#c5a462','#8f7040'],['#d2b06c','#b59352','#7f6236'],['#c39f5d','#a58347','#6f552e'],['#b48f50','#94733d','#5d4626']];
  for(let k=0;k<4;k++)for(let x=0;x<w;x++){
    const y0=k*5, tepi=10-k*3.1, geser=Math.floor(_acak(x>>1,k,141)*2);
    for(let y=0;y<6+geser&&y0+y<23;y++){
      const ki=tepi-y*0.55; if(x<ki||x>=w-ki)continue;
      const u=_acak(x,k,142);
      P(g,N[k][y>4+geser-1?2:u<.3?0:u<.78?1:2],x,y0+y);}}
  P(g,'#6f552e',11,0,w-22,1);P(g,'#efd79c',12,1,w-24,1);
  P(g,'rgba(20,12,6,.38)',4,23,w-8,2);
};
/* --- pohon kelapa: batang melengkung, sembilan pelepah menjuntai --- */
function kelapaPaint(g,w,h,arah,S){
  const cxp=w/2, puncak=17, k=arah*5;
  P(g,'rgba(10,20,12,.30)',cxp-6,h-3,13,2);P(g,'rgba(10,20,12,.16)',cxp-4,h-1,13,1);
  for(let y=puncak;y<h-2;y++){const u=(h-2-y)/(h-2-puncak), x=Math.round(cxp-2+k*u*u);
    P(g,'#8d7152',x,y,4,1);P(g,'#b3946e',x,y,1,1);P(g,'#5c4732',x+3,y,1,1);
    if(y%4===0)P(g,'#5c4732',x+1,y,3,1);}
  P(g,'#7a5c40',cxp-3,h-4,7,2);
  const tx=cxp+k, ty=puncak;
  const pelepah=(a,pj,N)=>{for(let i=0;i<=pj;i++){const q=i/pj,
      x=Math.round(tx+Math.cos(a)*i), y=Math.round(ty+Math.sin(a)*i*.75+q*q*pj*.62);
    const jn=q<.12?0:Math.round((1-Math.abs(q-.45))*5);
    P(g,N[1],x,y,1,Math.max(1,jn));P(g,N[0],x,y+Math.max(0,jn-1),1,1);P(g,N[2],x,y-1,1,1);if(i%3===0&&q>.15)P(g,N[0],x,y+1,1,jn);}};
  const gelap=[S[0],S[1],S[2]], sedang=[S[1],S[2],S[3]], terang=[S[1],S[3],S[4]];
  for(const a of [-2.75,-.4])pelepah(a,15,gelap);
  for(const a of [2.9,.25,-2.2,-.95])pelepah(a,16,sedang);
  for(const [x,y] of [[-3,3],[1,4],[3,2]]){P(g,'#6a4a28',tx+x,ty+y,3,3);P(g,'#a57a44',tx+x,ty+y,2,1);}   // buah
  for(const a of [2.35,.8,-1.55])pelepah(a,13,terang);
}
const kelapaF=KELAPA.map((q,i)=>{const w=44,h=q.h;
  const f={rect:{x:q.x,y:q.y,w:1,h:1},canvas:document.createElement('canvas'),px:q.x*T+8-(w>>1),py:(q.y+1)*T-h,oy:h-T,baseY:(q.y+1)*T,
    tepi:tepiPohon,rona:KILAU_HANGAT,musim:''};
  f.canvas.width=w;f.canvas.height=h;
  f.cat=()=>{const S=season===2?SEASONS[0]:SN();if(f.musim===S.id)return;f.musim=S.id;const g=f.canvas.getContext('2d');g.clearRect(0,0,w,h);
    kelapaPaint(g,w,h,i%2?-1:1,nadaDaun(S));tepiPohon(g,w,h);};
  return f;});
KILAU_KINI=KILAU_HANGAT;
const saungF=furn(SAUNG,25,saungPaint);
FURNS.push([saungF,...kelapaF]);
/* --- kuntul: mematuk di petak, terbang menjauh saat didekati --- */
const KUNTUL_ART=[['.....ww...','.....wwyy.','.....wg...','.....w....','.wwwwwg...','wwwwwwg...','.gwwgg....','...k.k....','...k.k....','...k.k....'],
                  ['..........','..........','..........','.wwwww....','wwwwwwww..','.gwwggwww.','...k.k..y.','...k.k..y.','...k.k....'],
                  ['.ww.......','..www.....','...www.ww.','...wwwwwyy','.ggwwwg...','kk........'],
                  ['...wwwwwyy','.ggwwwg...','kk.www....','...ww.....','..ww......']];
const KUNTUL_W={w:'#eef2f4',g:'#a9b8c4',y:'#e0a63a',k:'#3a3f46'};
const KUNTUL_C=KUNTUL_ART.map(a=>[0,1].map(m=>{const c=document.createElement('canvas');c.width=10;c.height=10;const g=c.getContext('2d');
  if(m){g.translate(10,0);g.scale(-1,1);}gbr(g,0,10-a.length,a,KUNTUL_W);return c;}));
const kuntul=[1,2,4,6].map((p,i)=>{const [x,y]=PETAK[p].isi[(i*5+3)%PETAK[p].isi.length];
  return {x:x*T+8,y:y*T+12,ax:0,ay:0,bx:0,by:0,t0:0,dur:0,kiri:i%2,nanti:0,i};});
function kuntulGerak(t){
  for(const b of kuntul){
    if(b.dur){const k=(t-b.t0)/b.dur;
      if(k>=1||k<0){b.x=b.bx;b.y=b.by;b.dur=0;b.nanti=t+14000+Math.random()*16000;}
      else{b.x=b.ax+(b.bx-b.ax)*k;b.y=b.ay+(b.by-b.ay)*k;}
      continue;}
    if(!b.nanti)b.nanti=t+9000+b.i*5000;
    if(t<b.nanti&&Math.hypot(player.x-b.x,player.y-b.y)>34)continue;
    for(let c=0;c<12;c++){const p=PETAK[Math.floor(Math.random()*PETAK.length)], [x,y]=p.isi[Math.floor(Math.random()*p.isi.length)];
      const X=x*T+8, Y=y*T+12;
      if(Math.hypot(player.x-X,player.y-Y)<70||kuntul.some(o=>o!==b&&Math.hypot((o.dur?o.bx:o.x)-X,(o.dur?o.by:o.y)-Y)<26))continue;
      Object.assign(b,{ax:b.x,ay:b.y,bx:X,by:Y,t0:t,dur:900+Math.hypot(X-b.x,Y-b.y)*11,kiri:X<b.x?1:0});break;}
    if(!b.dur)b.nanti=t+3000;
  }
}
function catKuntul(g,b,t){
  if(b.dur){const k=(t-b.t0)/b.dur, naik=Math.sin(Math.PI*Math.max(0,Math.min(1,k)))*26;
    g.globalAlpha=.22;P(g,'#0c1a18',Math.round(b.x)-3,Math.round(b.y)-1,7,2);g.globalAlpha=1;
    g.drawImage(KUNTUL_C[2+Math.floor(t/150)%2][b.kiri],Math.round(b.x)-5,Math.round(b.y-naik)-10);return;}
  const patuk=(t/1000+b.i*2.3)%7>5.6;
  P(g,'rgba(10,24,26,.26)',Math.round(b.x)-3,Math.round(b.y)-1,7,1);
  g.drawImage(KUNTUL_C[patuk?1:0][b.kiri],Math.round(b.x)-5,Math.round(b.y)-10);
}
/* --- bebek beriringan di saluran --- */
const BEBEK_ART=['.....gg.','.....ggy','b..wwn..','bwwwwww.','.wwddw..'];
const BEBEK_C=[{w:'#b98f5e',d:'#8a6640',b:'#6a4c2e',n:'#efe6d2',g:'#3f7a4a',y:'#e0a63a'},{w:'#e9e2d0',d:'#c2b79c',b:'#c2b79c',n:'#ffffff',g:'#f4efe2',y:'#e0933a'}]
  .map(W0=>[0,1].map(m=>{const c=document.createElement('canvas');c.width=8;c.height=5;const g=c.getContext('2d');
    if(m){g.translate(8,0);g.scale(-1,1);}gbr(g,0,0,BEBEK_ART,W0);return c;}));
function drawSaluran(g,t){                                  // arus, bebek, lalu jembatan di atasnya
  for(let i=0;i<14;i++){const x=Math.round((i*61+t*0.011)%(W+20))-10, y=7*T+6+(i*5)%7;
    P(g,'rgba(196,232,232,.34)',x,y,5+i%4,1);}
  const lebar=W-60;
  for(let i=0;i<4;i++){const u=((t/1000*13-i*12)%(2*lebar)+2*lebar)%(2*lebar), kiri=u>lebar?1:0;
    const x=Math.round(30+(kiri?2*lebar-u:u)), y=7*T+6+(Math.floor(t/420+i)%2);
    P(g,'rgba(214,240,240,.42)',x+(kiri?8:-4),y+4,4,1);P(g,'rgba(14,40,50,.4)',x,y+5,8,1);
    g.drawImage(BEBEK_C[i?0:1][kiri],x,y);}
  for(const x of JEMBATAN)g.drawImage(jembatanC,x*T,7*T-3);
}
ANIMS.push([
  {fn:(g,t)=>{const x=saungF.px+18,y=saungF.py+saungF.canvas.height-33;                       // layar laporan harian
    for(let i=0;i<5;i++){const v=2+Math.round(1.6+1.6*Math.sin(t/700+i*1.7));P(g,'#2a8a44',x+i*2,y+7-v,1,v);P(g,'#a4f58c',x+i*2,y+7-v,1,1);}}},
  {fn:(g,t)=>{const a=daylight.lamp;if(a<.08)return;                                          // lampu saung
    const fl=.85+.15*Math.sin(t/320);g.globalAlpha=Math.min(1,.6*a*fl);
    g.drawImage(LAMP_GLOW,saungF.px+24-13,saungF.py+30-13);g.globalAlpha=Math.min(1,a);
    P(g,'#3f2e1a',saungF.px+24,saungF.py+23,1,4);P(g,'#ffe2a0',saungF.px+23,saungF.py+27,3,3);g.globalAlpha=1;}},
  kunangAnim]);
/* =========================================================================
   PENGHUNI SAWAH: petani, katak, capung, bendera pengusir burung,
   bayangan awan, kabut pagi, dan suara pelan. Semuanya hanya hidup di area 5.
   ========================================================================= */
const siang5=()=>Math.max(0,1-daylight.lamp*1.4);
/* --- petani tetangga: menyiang berpindah-pindah, melambai kalau disapa --- */
const TANI_ART=[
 ['......aab.......','.....aaabb......','...aaaaabbbb....','..aaaaaabbbbbc..','.caaaaabbbbbccc.','....kkkkkkkk....','....kfekfefk....','.....ffffff.....','......ffff......','....sssssssS....','...ssssssssSS...','...ssssssssSS...','...fs.ssssS.f...','...ff.ssssS.f...','......rrrrr.....','.....pppppPP....','.....ppp.pPP....','.....ppp.pPP....','.....ppp.pPP....','.....ppp.pPP....'],
 ['......aab....f..','.....aaabb...f..','...aaaaabbbb.s..','..aaaaaabbbbbs..','.caaaaabbbbbcs..','....kkkkkkkk.s..','....kfekfefkss..','.....ffffff.sS..','......ffff.sS...','....ssssssssS...','...ssssssssS....','...ssssssssS....','...fs.ssssS.....','...ff.ssssS.....','......rrrrr.....','.....pppppPP....','.....ppp.pPP....','.....ppp.pPP....','.....ppp.pPP....','.....ppp.pPP....'],
 ['................','................','................','................','................','....ssss........','...ssssssss.....','..ssssssssSSaa..','..sssssssSSaaab.','..rsssssS.aaaabb','..rrpsS..aaaabbb','..pppP..caaabbbc','..pppP...kfefk..','..ppPP....ff.f..','..ppPP.......f..','..ppPP......ff..','..ppPP......g...','..ppPP.....gvg..','..ppPP......g...','..ppPP..........'],
 ['................','................','................','................','................','....ssss........','...ssssssss.....','..ssssssssSS....','..sssssssSS.aa..','..rsssssS..aaab.','..rrpsS...aaaabb','..pppP...aaaabbb','..pppP..caaabbbc','..ppPP...kfefk..','..ppPP....ff.f..','..ppPP.....ff...','..ppPP.....gvg..','..ppPP....gvvg..','..ppPP.....g....','..ppPP..........']];
const tani=[{p:1,di:[9,3],s:'#4f7596',S:'#3a5872'},{p:6,di:[14,15],s:'#a2624c',S:'#7d4838'},{p:2,di:[15,3],s:'#6f6a9a',S:'#545078'}].map((q,i)=>{
  const [tx,ty]=q.di;
  const W0={a:'#e2c988',b:'#c6a662',c:'#94763f',k:'#4a3a2a',f:'#b98560',e:'#33241a',s:q.s,S:q.S,p:'#4b4a56',P:'#383742',r:'#c9b27a',g:'#6fae4e',v:'#a5d673'};
  return {...q,x:tx*T+8,y:ty*T+3,ty,tuju:tx*T+8,nanti:0,kiri:i%2,sapaT:0,dekat:false,
    c:TANI_ART.map(a=>[0,1].map(m=>{const c=document.createElement('canvas');c.width=18;c.height=22;const g=c.getContext('2d');
      if(m){g.translate(18,0);g.scale(-1,1);}gbr(g,1,1,a,W0);poles(g,c,tepiPot,KILAU_HANGAT);return c;}))};});
let taniT=0;
const taniKerja=()=>daylight.lamp<.55;
function taniGerak(t){
  const dt=Math.min(.1,Math.max(0,(t-taniT)/1000));taniT=t;
  for(const a of tani){
    const d=Math.hypot(player.x-a.x,player.y-a.y);
    if(d<62){if(!a.dekat){a.dekat=true;a.sapaT=t;}a.kiri=player.x<a.x?1:0;a.tuju=a.x;a.nanti=t+2500;a.jalan=false;continue;}
    if(d>92)a.dekat=false;
    if(Math.abs(a.tuju-a.x)>1){a.jalan=true;a.kiri=a.tuju<a.x?1:0;a.x+=Math.sign(a.tuju-a.x)*9*dt;continue;}
    if(a.jalan){a.jalan=false;a.nanti=t+7000+Math.random()*8000;}
    if(t>a.nanti){const b=PETAK[a.p].isi.filter(q=>q[1]===a.ty);a.tuju=b[Math.floor(Math.random()*b.length)][0]*T+8;a.nanti=t+7000+Math.random()*8000;}
  }
}
function catTani(g,a,t){
  const x=Math.round(a.x)-9, sapa=a.dekat&&t-a.sapaT<2600;
  const f=a.dekat?(sapa&&Math.floor(t/220)%2?1:0):a.jalan?0:2+Math.floor(t/520+a.p)%2;
  g.drawImage(a.c[f][a.kiri],x,Math.round(a.y)-20-(f>1?5:0)-(a.jalan&&Math.floor(t/260)%2?1:0));
}
function sapaTani(g,t){                                     // salamnya mengikuti jam
  if(!taniKerja())return;
  const j=curHour(), s=j<11?'PAGI':j<15?'SIANG':'SORE';
  for(const a of tani){if(!a.dekat||t-a.sapaT>2600)continue;
    const w=textW(s)+6, sisi=Math.abs(player.x-a.x)<w/2+10&&player.y<a.y;                       // dino tepat di atasnya: balon pindah ke samping
    const x=Math.round(a.x)+(sisi?11:-(w>>1)), y=Math.round(a.y)-(sisi?19:33);
    P(g,'#2a2118',x,y,w,10);P(g,'#f4ead0',x+1,y+1,w-2,8);
    if(sisi){P(g,'#2a2118',x-1,y+4,1,3);P(g,'#f4ead0',x,y+5,1,1);}
    else{P(g,'#2a2118',x+(w>>1)-1,y+10,3,1);P(g,'#f4ead0',x+(w>>1),y+9,1,1);}
    drawText(g,s,x+3,y+3,'#4a3626');}
}
/* --- tali bendera kain pengusir pipit, dari tiang ke tiang --- */
const TALI=[{y:5*T-2,x:[17,63,109]},{y:17*T-2,x:[209,247,285]}];
const KAIN=['#d9d2bf','#a9574a','#c4a24e','#5f86a0'];
function catTali(g,q,t){
  for(const x of q.x){P(g,'#b8945a',x,q.y-25,2,25);P(g,'#7a5d36',x+1,q.y-25,1,25);}
  for(let i=1;i<q.x.length;i++){const a=q.x[i-1]+1,b=q.x[i], tiup=Math.sin(t/900+i);
    for(let x=a;x<b;x++){const u=(x-a)/(b-a), y=Math.round(q.y-24+Math.sin(u*Math.PI)*(5+tiup));
      P(g,'rgba(233,225,200,.75)',x,y,1,1);
      if((x-a)%11===6){const k=KAIN[((x-a)/11|0)+i&3], m=Math.floor(t/170+x)%3;
        P(g,k,x,y+1,3,2);P(g,campur(k,'#1a1410',.25),x+(m===1?1:0),y+3,m===2?3:2,1);}}}
}
/* --- katak: duduk di galengan, melompat ke air saat dino mendekat --- */
const katak=[[9,8],[3,6],[15,6],[10,13],[17,13],[14,8],[21,13]].map(([x,y],i)=>({tx:x,ty:y,x:x*T+3+(i*5)%9,y:(y===6?y*T+5:(y+1)*T-3),t0:0,i}));
function catKatak(g,t){
  for(const k of katak){
    if(!k.t0){
      if(Math.hypot(player.x-k.x,player.y-k.y)<19){k.t0=t;bunyi5(150,.09,.02,'sine');bunyi5(95,.12,.02,'sine',.07);}
      else{const n=Math.floor(t/700+k.i*3)%5===0?1:0;
        P(g,'#2f4f22',k.x-2,k.y-2-n,5,3+n);P(g,'#7aa845',k.x-1,k.y-3-n,3,2);P(g,'#a9cf66',k.x-1,k.y-3-n,1,1);P(g,'#10160c',k.x+1,k.y-3-n,1,1);continue;}}
    const u=(t-k.t0)/420, naik=k.ty===6||k.ty===4?-1:1, yb=k.y+naik*13;
    if(u<0||u>60){k.t0=0;continue;}
    if(u<1){const y=Math.round(k.y+(yb-k.y)*u-Math.sin(u*Math.PI)*9);P(g,'#2f4f22',k.x-2,y-1,5,2);P(g,'#7aa845',k.x-1,y-2,3,2);}
    else if(u<3.2){const r=Math.round((u-1)*4);g.globalAlpha=Math.max(0,.6*(1-(u-1)/2.2));
      P(g,'#dcefe6',k.x-r,yb-1,r*2+1,1);P(g,'#dcefe6',k.x-(r>>1),yb-3,r+1,1);P(g,'#dcefe6',k.x-(r>>1),yb+1,r+1,1);g.globalAlpha=1;}
  }
}
/* --- capung: diam di udara, lalu melesat ke tempat lain --- */
function catCapung(g,t){
  const a=siang5();if(a<.3)return;
  for(let i=0;i<7;i++){
    const u=t/2600+i*.37, n=Math.floor(u), f=Math.min(1,(u-n)*5), e=f*f*(3-2*f);
    const di=k=>[20+_acak(i,k,181)*(W-40),40+_acak(i,k,182)*(H-60)], A0=di(n),B0=di(n+1);
    const x=Math.round(A0[0]+(B0[0]-A0[0])*e), y=Math.round(A0[1]+(B0[1]-A0[1])*e+Math.sin(t/260+i)*1.4), k=B0[0]<A0[0]?-1:1;
    P(g,'rgba(10,20,14,.20)',x-1,y+9,4,1);
    P(g,i%2?'#c2503c':'#3f8fa6',x-2*k,y,4,1);P(g,i%2?'#e88a6a':'#8fd0dc',x+2*k,y,1,1);
    P(g,Math.floor(t/50+i)%2?'rgba(232,246,248,.75)':'rgba(232,246,248,.40)',x,y-(Math.floor(t/50+i)%2),1,3);}
}
/* --- bayangan awan: hamparannya terang dan teduh bergantian --- */
const AWAN5=[0,1].map(n=>{const c=document.createElement('canvas');c.width=170;c.height=84;const g=c.getContext('2d');g.fillStyle='#0b2230';
  for(let y=0;y<84;y++)for(let x=0;x<170;x++){let v=0;
    for(let i=0;i<7;i++){const ax=28+_acak(i,n,191)*114, ay=24+_acak(i,n,192)*36, r=15+_acak(i,n,193)*13;
      if(((x-ax)/(r*1.5))**2+((y-ay)/r)**2<1){v=1;break;}}
    if(v)g.fillRect(x,y,1,1);}
  return c;});
function catAwan5(g,t){
  const a=siang5();if(a<=0)return;
  g.globalAlpha=.13*a;
  for(let i=0;i<3;i++){const x=((t*.0085+i*215)%640)-175;g.drawImage(AWAN5[i&1],Math.round(x),[20,150,215][i]-Math.round(x*.06));}
  g.globalAlpha=1;
}
/* --- kabut pagi mengendap di atas saluran & petak, habis menjelang siang --- */
const KABUT5=[0,1,2].map(n=>{const c=document.createElement('canvas');c.width=190;c.height=30;const g=c.getContext('2d');
  for(let k=0;k<3;k++){g.fillStyle='rgba(228,238,234,.40)';
    for(let y=0;y<30;y++){let a=-1;for(let x=0;x<=190;x++){let v=false;
      for(let i=0;i<8&&!v;i++){const ax=26+i*19.5, ay=15+(_acak(i,n,211)-.5)*7, r=7+_acak(i,n,212)*6-k*2.6;v=r>0&&((x-ax)/(r*2.5))**2+((y-ay)/r)**2<1;}
      if(v&&a<0)a=x;if(!v&&a>=0){g.fillRect(a,y,x-a,1);a=-1;}}}}
  return c;});
function catKabut5(g,t){
  const j=curHour(), a=Math.max(0,Math.min(1,(j-4)/1.2,(8.6-j)/1.8));if(a<=0)return;
  g.globalAlpha=.34*a;
  for(let i=0;i<9;i++)g.drawImage(KABUT5[i%3],Math.round((i*147+t*(.0035+.0014*(i%3)))%(W+190))-190,8+i*31+Math.round(Math.sin(t/3000+i)*2));
  g.globalAlpha=1;
}
/* --- kilau matahari di air yang masih terbuka --- */
function catKilau5(g,t){
  const w=daylight.lamp>.35?'255,214,150':'240,250,240', a=daylight.lamp>.85?.35:.85;
  for(let i=0;i<26;i++){const n=Math.floor(t/900+i*.61), u=(t/900+i*.61)-n;
    const di=i<9, p=PETAK[Math.floor(_acak(i,n,201)*PETAK.length)], q=p.isi[Math.floor(_acak(i,n,202)*p.isi.length)];
    if(!di&&tahapPadi(p.i)!==1)continue;
    const x=Math.round(di?_acak(i,n,203)*W:q[0]*T+3+_acak(i,n,204)*9), y=Math.round(di?7*T+6+_acak(i,n,205)*6:q[1]*T+7+_acak(i,n,206)*4);
    if(di&&JEMBATAN.some(b=>x>b*T-3&&x<b*T+T+2))continue;
    const k=Math.sin(u*Math.PI)*a;
    P(g,`rgba(${w},${k.toFixed(2)})`,x,y,1,1);if(k>.5)P(g,`rgba(${w},${(k*.45).toFixed(2)})`,x-2,y,5,1);}
}
/* --- suara: katak malam hari, pipit siang hari, bebek bila dekat ---
   Hanya setelah ada bunyi lain (AC sudah dibuat oleh sentuhan pemain). */
function bunyi5(f,d,v,j,tunda){if(AC&&!document.hidden)beep(f,d,v,j,tunda);}
let suaraNanti=0;
function suara5(t){
  if(t<suaraNanti)return;
  const awal=!suaraNanti;suaraNanti=t+4500+Math.random()*7000;if(awal||!AC)return;
  if(Math.abs(player.y-120)<34&&Math.random()<.5){for(let i=0;i<3;i++)bunyi5(400-i*30,.06,.009,'sawtooth',i*.13);return;}
  if(daylight.lamp>.45){const f=150+Math.random()*70;for(let i=0;i<4;i++)bunyi5(f+(i%2)*26,.05,.010,'sawtooth',i*.09);}
  else for(let i=0,n=2+Math.floor(Math.random()*3);i<n;i++)bunyi5(2500+Math.random()*700,.04,.006,'sine',i*.11);
}
function isiSawah(items,t){
  suara5(t);
  if(taniKerja()){taniGerak(t);for(const a of tani)items.push({y:a.y,draw:()=>catTani(cx,a,t)});}
  for(const q of TALI)items.push({y:q.y,draw:()=>catTali(cx,q,t)});
  items.push({y:17*T-1,draw:()=>cx.drawImage(scarecrow.canvas,21*T,17*T-2-scarecrow.canvas.height)});
}
ANIMS[4].unshift(
  {fn:catKatak},{fn:catKilau5},
  {fn:sapaTani},{fn:catCapung},{fn:catAwan5},{fn:catKabut5});
/* --- tanam & panen ------------------------------------------------------- */
let sawahKunci='', sawahCek=0, padiFx=null;
function segarkanSawah(){                                   // true = ada petak yang ganti tahap
  kelapaF.forEach(f=>f.cat());
  const k=PETAK.map(p=>tahapPadi(p.i)).join('');if(k===sawahKunci)return false;
  sawahKunci=k;bgDirty[4]=true;
  const siap=k.split('4').length-1, kosong=k.split('0').length-1;
  GATE_SAWAH.desc=siap?siap+' petak siap panen':kosong?kosong+' petak siap ditanami':'Padinya sedang tumbuh';
  return true;
}
function garapPetak(p){
  const s=tahapPadi(p.i);
  if(s&&s<4){beep(520,.05,.035,'sine');return;}
  if(!s&&!catatan.benih.PADI){beep(220,.09,.045,'sine');return;}
  if(s===4){catatan.sawah[p.i]=0;tambahTas('PADI',p.hasil);catatan.panen++;catatan.padi[p.vr]=(catatan.padi[p.vr]||0)+p.hasil;}
  else{catatan.sawah[p.i]=Date.now();catatan.benih.PADI--;}
  catatanSimpan();
  padiFx={p,panen:s===4,t0:performance.now()};
  segarkanSawah();syncFloorBG(4);
  activeTool=null;lastZone=null;                            // pesan banner ditulis ulang
  if(s===4){beep(523,.08,.05,'sine');beep(659,.08,.05,'sine',.08);beep(880,.18,.05,'sine',.16);}
  else{beep(392,.08,.05,'sine');beep(523,.12,.05,'sine',.09);}
}
function drawPadiFx(g,t){
  if(!padiFx)return;
  const k=(t-padiFx.t0)/1400;if(k>=1){padiFx=null;return;}
  if(k<0)return;
  const W0=padiFx.panen?['#efd578','#cda640','#9c7a2a']:['#93cc5e','#5da544','#bfe0e0'];
  g.globalAlpha=1-k*k;
  padiFx.p.isi.forEach(([x,y],i)=>{for(let n=0;n<3;n++){const a=i*1.7+n*2.1;
    P(g,W0[(i+n)%3],Math.round(x*T+8+Math.cos(a)*(3+k*8)),Math.round(y*T+8-Math.sin(k*Math.PI)*(8+n*4)+Math.sin(a)*3),padiFx.panen?2:1,1);}});
  g.globalAlpha=1;
}
/* keterangan di atas dino: di ponsel banner tak tampil */
function labelDekat(g,t){
  const p=padiFx?padiFx.p:activeTool;if(!p||!p.label||(player.pick&&!padiFx))return;
  const b=padiFx?(padiFx.panen?['+'+p.hasil+' IKAT',p.vr]:['DITANAM',p.vr]):p.label;
  const w=Math.max(...b.map(textW))+6, kx=Math.round(cam.x), ky=Math.round(cam.y);
  const x=Math.max(kx+2,Math.min(kx+cv.width-w-2,Math.round(player.x)-(w>>1))), y=Math.max(ky+2,Math.round(player.y)-44);
  P(g,'rgba(6,12,10,.88)',x,y,w,17);P(g,p.color,x,y+16,w,1);
  b.forEach((q,i)=>drawText(g,q,x+((w-textW(q))>>1),y+2+i*7,i?'#b9c8b4':p.color));
}
segarkanSawah();
/* =========================================================================
   PASAR TANI & KANDANG AYAM
   Lingkaran kecil: panen, telur, dan ikan masuk ke tas; tas dijual di pasar;
   koinnya jadi benih dan ayam. Semua angkanya ada di tabel BARANG, dekat
   CATATAN PEMAIN. Memancing dan telur tidak butuh modal, jadi pemain yang
   kehabisan koin selalu bisa mulai lagi.
   ========================================================================= */
const AYAM_WARNA=['#f0ead8','#c8743c','#d8b88a','#8a5a3a','#efe0b8','#b8643a','#e6dccb','#a87448'];
const telurDari=i=>Math.max(0,Math.min(TELUR_MAKS,Math.floor((Date.now()-(catatan.telur[i]||Date.now()))/TELUR_JEDA)));
const telurSiap=()=>{let n=0;for(let i=0;i<catatan.ayam;i++)n+=telurDari(i);return n;};
while(catatan.telur.length<catatan.ayam)catatan.telur.push(Date.now()-Math.round((1.2+catatan.telur.length*.6)*TELUR_JEDA));
const kandangTool={id:'kandang',name:'KANDANG AYAM',short:'KANDANG',color:'#efe7d2',isKandang:true,floor:4,lo:22,rect:KANDANG_RUMAH,
  get kunci(){return telurSiap();},
  get btn(){return this.kunci?'AMBIL &#9656;':'LIHAT';},
  get desc(){return this.kunci?this.kunci+' telur siap diambil dari '+catatan.ayam+' ayam':catatan.ayam+' ayam · belum ada telur baru';},
  get ajakan(){return this.kunci?'[ENTER] UNTUK MENGAMBIL TELUR':'';},
  get label(){return this.kunci?[this.kunci+' TELUR','AMBIL']:['BELUM ADA','TELUR BARU'];}};
const pasarTool={id:'pasar',name:'PASAR TANI',short:'PASAR',color:'#f2cc5a',isPasar:true,floor:4,lo:27,rect:PASAR_RECT,btn:'MASUK &#9656;',
  desc:'Jual hasil panen, telur, dan ikan · beli benih dan ayam',ajakan:'[ENTER] UNTUK BERDAGANG'};
BERLABEL.push(kandangTool,pasarTool);
for(let y=11;y<=15;y++)for(let x=2;x<=7;x++)if(!SOLIDS[4][y*COLS+x])ZONES[4][x+','+y]=kandangTool;
for(let x=PASAR_RECT.x;x<PASAR_RECT.x+PASAR_RECT.w;x++)ZONES[4][x+','+(PASAR_RECT.y+PASAR_RECT.h)]=pasarTool;
for(let x=SAUNG.x-1;x<=SAUNG.x+SAUNG.w;x++)if(!SOLIDS[4][(SAUNG.y+SAUNG.h)*COLS+x])ZONES[4][x+','+(SAUNG.y+SAUNG.h)]=TOOLS[0];

/* --- halaman kandang: tanah, pagar bambu, dan jerami tempat bertelur --- */
function catKandang(g){
  const x0=24,y0=172,w=96,h=92;
  hamparan(g,RIAK,['#6b4f33','#7a5b3b','#866644'],x0,y0,w,h);
  P(g,'#5a4129',x0,y0,w,3);P(g,'#664a2f',x0,y0,2,h);
  for(let i=0;i<30;i++){const x=x0+5+Math.floor(_acak(i,3,151)*(w-14)), y=y0+8+Math.floor(_acak(i,4,152)*(h-16));   // jerami tercecer
    P(g,_acak(i,5,153)<.5?'#b99a5c':'#a3854c',x,y,3+i%3,1);}
  const jx=81,jy=178;                                          // alas jerami
  for(let j=0;j<18;j++){const m=j<2||j>15?3:j<4||j>13?1:0;P(g,j>14?'#8d7040':'#b8985a',jx+m,jy+j,31-m*2,1);}
  for(let i=0;i<34;i++){const x=jx+2+Math.floor(_acak(i,1,154)*24), y=jy+1+Math.floor(_acak(i,2,155)*15);
    P(g,i%3?'#d2b574':'#94773f',x,y,4,1);}
  const PD='#463220',PB='#8f6f3f',PH='#c6a062';
  const tiang=(x,y,t)=>{P(g,'rgba(20,14,8,.30)',x+3,y+t-2,3,2);P(g,PB,x,y,3,t);P(g,PH,x,y,1,t);P(g,PD,x+2,y+1,1,t-1);P(g,PH,x,y,3,1);};
  const datar=y=>{for(const d of [3,8]){P(g,PH,x0,y+d,w,1);P(g,PB,x0,y+d+1,w,1);P(g,PD,x0,y+d+2,w,1);}
    for(let x=x0;x<=x0+w;x+=16)tiang(x-1,y,14);};
  const tegak=(x,a,b)=>{P(g,PH,x,a,1,b-a);P(g,PB,x+1,a,1,b-a);P(g,PD,x+2,a,1,b-a);for(let y=a;y<=b-8;y+=16)tiang(x,y,9);};
  datar(162);tegak(x0-1,176,258);
  tegak(x0+w-1,176,206);tegak(x0+w-1,226,258);tiang(x0+w-1,198,12);tiang(x0+w-1,222,12);          // bukaan di kanan
  datar(254);
}
/* --- rumah ayam: panggung kayu beratap genting, tangga turun ke halaman --- */
const kandangF=furn(KANDANG_RUMAH,20,(g,w,h)=>{
  const yb=h-3;
  P(g,'rgba(10,14,8,.34)',4,yb-1,w-5,3);
  P(g,'#1e1610',6,yb-9,w-12,8);                                 // kolong
  for(const x of [5,w-9,(w>>1)+5]){P(g,KAYU[2],x,yb-10,4,10);P(g,KAYU[0],x,yb-10,1,10);P(g,KAYU[4],x+3,yb-10,1,10);}
  for(let y=16;y<yb-9;y++)P(g,(y-16)%5===4?'#6a4527':(y-16)%5===0?'#b98554':'#a06f42',4,y,w-8,1);   // dinding papan
  P(g,'#5a3a20',4,16,w-8,2);P(g,'#d09a66',4,18,1,yb-28);P(g,'#6a4527',w-5,18,1,yb-28);
  P(g,'#7d5430',3,yb-11,w-6,2);P(g,'#c8925c',3,yb-11,w-6,1);
  P(g,'#d8b078',9,21,12,15);P(g,'#120d09',10,22,10,14);P(g,'#2a1e14',10,33,10,3);P(g,'#b8985a',11,34,8,2);  // pintu
  for(const x of [26,35]){P(g,'#d8b078',x,21,8,10);P(g,'#1a120c',x+1,22,6,8);                       // kotak sarang
    P(g,'#b8985a',x+1,27,6,3);P(g,'#dcc080',x+2,27,3,1);P(g,'#f3ead4',x+3,26,2,2);}
  for(let k=0;k<11;k++){P(g,k%3===2?'#6a4527':'#c8925c',10-(k>>2),yb-11+k,10,1);}                  // tangga
  const G=['#c67a58','#ad6243','#954f36','#7d3f2b'];              // atap genting
  for(let y=0;y<18;y++){const m=Math.max(0,5-(y>>1)), b=y%5;
    P(g,b===4?'#5f2e20':G[Math.min(3,y/5|0)],m,y,w-m*2,1);
    if(b!==4)for(let x=m+((y/5|0)%2?2:5);x<w-m;x+=6)P(g,b===0?'#dd9a78':'#6b3526',x,y,1,1);}
  P(g,'#e6ab88',5,0,w-10,1);P(g,'rgba(20,10,6,.42)',4,18,w-8,2);
});
/* --- kios pasar --- */
const pasarF=furn(PASAR_RECT,26,(g,w,h)=>{
  const yb=h-3;
  P(g,'rgba(10,14,8,.34)',4,yb-1,w-5,3);
  P(g,'#2a1d15',4,15,w-8,22);P(g,'#3a291c',4,28,w-8,1);P(g,'#5d3b24',4,29,w-8,1);                 // dalam kios + ambalan
  for(const [x,c,d] of [[9,'#c9b48a','#97825a'],[17,'#b9a47a','#87724c'],[56,'#c9b48a','#97825a'],[66,'#b08a5a','#7e5f38']]){
    P(g,d,x,22,7,7);P(g,c,x,22,5,7);P(g,d,x+1,21,4,1);P(g,'#7a4a2a',x+1,24,3,1);}                 // karung benih
  /* penjual bercaping */
  gbr(g,33,20,['......aa......','....aabbbb....','..aabbbbbbcc..','aabbbbbbbbbccc','...dffffffd...','...fkffffkf...','...ffffffgg...','....ffmmgg....','...uuUUUuuu...','..uUUUUUUuuu..','..uUUUUUUuuu..','..uUUUUUUuuu..','..uUUUUUUuuu..'],
    {a:'#f0d08a',b:'#d8b068',c:'#a07a3e',d:'#8a6432',f:'#d9a474',g:'#b98458',k:'#241812',m:'#9a4a38',u:'#2f5f58',U:'#478a7e'});
  /* meja dagang: peti-peti miring menghadap pembeli */
  P(g,'#4a2f1c',2,36,w-4,yb-36);
  for(let y=45;y<yb-1;y++)P(g,(y-45)%4===3?'#4a2f1c':(y-45)%4===0?'#a9764a':'#8d5f39',3,y,w-6,1);
  P(g,'#c8925c',2,44,w-4,1);P(g,'#2f1e12',3,yb-1,w-6,1);
  const isi=[[1,1,1],[0,0],[5,5,5],[2,2,2],[13,13,13]];
  isi.forEach((b,i)=>{const x=3+i*15;
    P(g,'#3a2415',x,34,14,11);P(g,'#1f140c',x+1,35,12,8);
    b.forEach((k,j)=>drawProduce(g,x+(b.length>2?3+j*4:4+j*6),39+(j%2),k));
    P(g,'#b98552',x,42,14,3);P(g,'#dba873',x,42,14,1);P(g,'#6e4728',x,44,14,1);P(g,'#6e4728',x+6,43,1,1);});
  /* papan harga */
  P(g,'#c8925c',8,47,17,7);P(g,'#1f2b26',9,48,15,5);P(g,'#e8d9a8',10,49,6,1);P(g,'#e8d9a8',10,51,4,1);P(g,'#f2cc5a',19,49,3,3);
  for(const x of [2,w-5]){P(g,KAYU[1],x,12,3,yb-12);P(g,KAYU[0],x,12,1,yb-12);P(g,KAYU[3],x+2,12,1,yb-12);}   // tiang
  /* tenda bergaris, tepinya bergelombang */
  const A=[['#d0705c','#b9543f','#9c4333','#7d3427'],['#f3e8cd','#e2d3b0','#c9b88f','#a8966e']];
  for(let x=0;x<w;x++){const s=Math.floor(x/8)%2, u=x%8, ujung=16+(u===0||u===7?0:u===1||u===6?1:2);
    for(let y=0;y<=ujung;y++){if(y<3&&(x<3-y||x>=w-3+y))continue;
      P(g,A[s][y<2?0:y<8?1:y<13?2:y===13?3:2],x,y,1,1);}
    P(g,'rgba(12,8,6,.40)',x,ujung+1,1,2);}
  P(g,'#fff6e0',3,0,w-6,1);P(g,'rgba(60,20,12,.35)',0,12,w,1);
});
FURNS[4].push(kandangF,pasarF);

/* --- ayam: berjalan ke satu titik, berhenti mematuk, menghindar kalau didekati --- */
const kawanan=[];let ayamT=0;
const titikAyam=()=>[40+Math.random()*68,200+Math.random()*48];
function ayamGerak(t){
  while(kawanan.length<catatan.ayam){const [x,y]=titikAyam();
    kawanan.push({c:AYAM_WARNA[kawanan.length%AYAM_WARNA.length],x,y,ax:x,ay:y,nanti:t+Math.random()*4000,kiri:Math.random()<.5,lari:false,jalan:false});}
  const dt=Math.min(.1,Math.max(0,(t-ayamT)/1000));ayamT=t;
  for(const a of kawanan){
    if(!a.lari&&Math.hypot(player.x-a.x,player.y-a.y-5)<15){
      let jb=-1;for(let c=0;c<6;c++){const [x,y]=titikAyam(), j=Math.hypot(player.x-x,player.y-y);if(j>jb){jb=j;a.ax=x;a.ay=y;}}
      a.lari=true;}
    const dx=a.ax-a.x, dy=a.ay-a.y, d=Math.hypot(dx,dy), v=(a.lari?48:13)*dt;
    if(d>v+.2){a.x+=dx/d*v;a.y+=dy/d*v;a.jalan=true;if(Math.abs(dx)>1)a.kiri=dx<0;}
    else{if(a.jalan)a.nanti=t+1500+Math.random()*4500;a.jalan=false;a.lari=false;
      if(t>a.nanti)[a.ax,a.ay]=titikAyam();}
  }
}
function catAyam(g,a,i,t){
  const x=Math.round(a.x), y=Math.round(a.y), patuk=!a.jalan&&Math.sin(t/500+i*3)>.4;
  P(g,'rgba(0,0,0,.26)',x-3,y+5,8,1);P(g,'rgba(0,0,0,.14)',x-2,y+6,7,1);
  g.drawImage(ayamSprite(a,patuk?1:0,a.kiri),x-5,y-4-(a.jalan?Math.floor(t/(a.lari?70:150)+i)%2:0));
}
function drawTelur(g,t){
  const n=telurSiap();
  for(let k=0;k<n;k++){const r=Math.floor(k/5), x=84+(k%5)*5+(r%2)*2, y=179+r*3;
    P(g,'#7a5f30',x,y+3,4,1);P(g,'#efe7d2',x,y,3,3);P(g,'#fffaf0',x,y,1,1);P(g,'#c9b78e',x+2,y+1,1,2);P(g,'#c9b78e',x+1,y+2,1,1);}
  if(n&&Math.sin(t/430)>.4)P(g,'#fff6c0',84+(Math.floor(t/2700)%Math.min(n,5))*5+3,178,1,1);
}
function ambilTelur(){
  const kini=Date.now(), n=telurSiap();
  if(!n){beep(300,.07,.035,'sine');return;}
  for(let i=0;i<catatan.ayam;i++){const k=telurDari(i);if(!k)continue;
    catatan.telur[i]=k>=TELUR_MAKS?kini:catatan.telur[i]+k*TELUR_JEDA;}          // sisa waktunya tidak hangus
  tambahTas('TELUR',n);catatanSimpan();
  player.dir='up';player.pick={kind:5,t0:performance.now(),fx:97,fy:184,teks:['+'+n+' TELUR']};
  beep(990,.05,.05);beep(1480,.08,.05,'square',.06);
}

/* =========================================================================
   TAS & PASAR — satu jendela, dua keadaan
   Dari tombol tas: hanya melihat isi dan memilih benih. Dari kios: jual & beli.
   ========================================================================= */
const tasEl=document.getElementById('tas'), btnTas=document.getElementById('btnTas');
let tasHal='tas';
const GAMBAR_KOIN=['..yyyyy..','.yhhhhyd.','yhyyyyydo','yhyydyydo','yhyydyydo','yhyydyydo','yyyyyyddo','.ydddddo.','..ooooo..'],
      WARNA_KOIN={y:'#f2c14a',h:'#fff0b0',d:'#c48a24',o:'#7d5212'};
const koinGambar=s=>gambar(9,9,s,g=>gbr(g,0,0,GAMBAR_KOIN,WARNA_KOIN));
btnTas.prepend(gambar(14,14,2,g=>gbr(g,0,0,['....oooooo....','...oaaaaaao...','...oao..oao...','..oooooooooo..','.obbbbbbbbbbo.','obhbbbbbbbbbbo','obhbbbbbbbbbbo','odddddccdddddo','obbbbbccbbbbbo','obhbbbbbbbbbbo','obhbbbbbbbbbbo','obbbbbbbbbbbdo','.oddddddddddo.','..oooooooooo..'],
  {o:'#2c1a10',a:'#b98552',b:'#a5683a',h:'#d79a62',d:'#74431f',c:'#f2cc5a'})));
function segarkanKoin(){
  const n=Object.values(catatan.tas).reduce((a,b)=>a+b,0), j=btnTas.querySelector('b');
  j.textContent=n>99?'99+':n;j.hidden=!n;
}
function tambahTas(k,n){catatan.tas[k]=Math.min(999,(catatan.tas[k]||0)+n);segarkanKoin();}
const gambarBarang=k=>gambar(20,18,3,g=>drawProduce(g,10,10,BARANG[k].kind),'pig tanah');
const gambarBenih=k=>gambar(20,18,3,g=>{                     // bungkus benih bergambar hasilnya
  P(g,'#8d7447',3,1,15,16);P(g,'#f4ead0',3,1,14,15);P(g,'#5d8f3c',3,1,14,3);P(g,'#8fbf5c',3,1,14,1);P(g,'#d8c79c',3,15,14,1);
  drawProduce(g,10,10,BARANG[k].kind);},'pig tanah');
const tmb=(teks,kunci,aksi,mati)=>{const b=el('button','tmb',teks);b.type='button';b.dataset.k=kunci;b.disabled=!!mati;b.addEventListener('click',aksi);return b;};
function barisDagang(pig,nama,ket,...tombol){
  const b=el('div','baris dagang'), t=el('div'), a=el('div','aksi');
  t.append(el('div','nm',nama),el('div','ds',ket));a.append(...tombol);b.append(pig,t,a);return b;}
const isiTas=()=>Object.keys(BARANG).filter(k=>catatan.tas[k]);
const punyaBenih=()=>BENIH_JUAL.filter(k=>catatan.benih[k]);
function dagang(ok,nada){                                      // akhir tiap transaksi: simpan, gambar ulang, bunyi
  if(!ok){beep(200,.1,.045,'sine');return;}
  catatanSimpan();segarkanKoin();tasTampil(tasHal);
  if(nada==='jual'){beep(1040,.05,.045,'square');beep(1560,.09,.045,'square',.06);}
  else{beep(660,.06,.045,'sine');beep(880,.09,.045,'sine',.07);}
}
function jual(k,n){
  n=Math.min(n,catatan.tas[k]||0);if(n<1)return dagang(false);
  catatan.tas[k]-=n;if(!catatan.tas[k])delete catatan.tas[k];
  catatan.koin=Math.min(KOIN_MAKS,catatan.koin+n*BARANG[k].jual);dagang(true,'jual');
}
function jualSemua(){
  const isi=isiTas();if(!isi.length)return dagang(false);
  for(const k of isi){catatan.koin+=catatan.tas[k]*BARANG[k].jual;delete catatan.tas[k];}
  catatan.koin=Math.min(KOIN_MAKS,catatan.koin);dagang(true,'jual');
}
function beliBenih(k,n){
  const h=BARANG[k].benih*n;if(catatan.koin<h||(catatan.benih[k]||0)+n>99)return dagang(false);
  catatan.koin-=h;catatan.benih[k]=(catatan.benih[k]||0)+n;
  if(k!=='PADI'&&!catatan.benih[catatan.pilih])catatan.pilih=k;
  dagang(true,'beli');
}
const hargaAyam=()=>60+20*Math.max(0,catatan.ayam-3);
function beliAyam(){
  const h=hargaAyam();if(catatan.koin<h||catatan.ayam>=AYAM_MAKS)return dagang(false);
  catatan.koin-=h;catatan.ayam++;catatan.telur.push(Date.now());dagang(true,'beli');
}
function halTas(){
  const f=document.createDocumentFragment(), isi=isiTas(), bn=punyaBenih();
  f.append(ikhtisar([catatan.koin,'koin'],[isi.reduce((n,k)=>n+catatan.tas[k],0),'hasil di tas'],[catatan.ayam,'ayam']));
  f.append(el('h3','','HASIL PANEN'));
  if(isi.length){const p=el('div','petak');
    for(const k of isi){const d=el('div');d.append(gambarBarang(k),el('div','nm',BARANG[k].nm),el('div','ds',String(catatan.tas[k])));p.append(d);}
    f.append(p);}
  else f.append(el('p','catatan kosong','Belum ada. Panen kebun dan sawah, ambil telur, petik mangga, atau pancing ikan di kolam.'));
  f.append(el('h3','jarak','BENIH'));
  if(bn.length||catatan.stok){const p=el('div','petak'), aktif=benihPilih();
    for(const k of bn){const pilih=k!=='PADI', d=el(pilih?'button':'div','kotak');
      d.append(gambarBenih(k),el('div','nm',BARANG[k].nm),el('div','ds',catatan.benih[k]+(pilih?k===aktif?' · dipakai':'':' · sawah')));
      if(pilih){d.type='button';d.dataset.k='pilih-'+k;d.setAttribute('aria-pressed',k===aktif);
        d.addEventListener('click',()=>{catatan.pilih=k;catatanSimpan();tasTampil('tas');beep(620,.04,.035);});}
      p.append(d);}
    if(catatan.stok){const d=el('div','kotak');d.append(gambar(20,18,3,g=>drawProduce(g,10,11,11),'pig tanah'),el('div','nm','POHON'),el('div','ds',catatan.stok+' · hutan'));p.append(d);}
    f.append(p);
    if(bn.some(k=>k!=='PADI'))f.append(el('p','catatan','Ketuk benih sayur untuk memilih yang ditanam di kebun.'));}
  else f.append(el('p','catatan kosong','Benih habis. Beli di pasar tani, di area sawah.'));
  return f;
}
function halJual(){
  const f=document.createDocumentFragment(), isi=isiTas(), total=isi.reduce((n,k)=>n+catatan.tas[k]*BARANG[k].jual,0);
  f.append(ikhtisar([catatan.koin,'koin'],[total,'koin nilai isi tas']));
  if(!isi.length){f.append(el('p','catatan kosong','Tas masih kosong. Bawa hasil panen, telur, mangga, atau ikan ke sini.'));return f;}
  f.append(tmb('JUAL SEMUA · '+total+' KOIN','semua',jualSemua));
  for(const k of isi){const n=catatan.tas[k], h=BARANG[k].jual;
    f.append(barisDagang(gambarBarang(k),BARANG[k].nm,n+' di tas · '+h+' koin per '+BARANG[k].satuan,
      tmb('JUAL 1','j1-'+k,()=>jual(k,1)),tmb('JUAL '+n+' · '+n*h,'jn-'+k,()=>jual(k,n),n<2)));}
  return f;
}
function halBeli(){
  const f=document.createDocumentFragment(), lama=k=>k==='PADI'?'6 jam':BARANG[k].tumbuh+' menit';
  f.append(ikhtisar([catatan.koin,'koin'],[catatan.ayam+' dari '+AYAM_MAKS,'ayam di kandang']));
  for(const k of BENIH_JUAL){const B=BARANG[k], h=B.benih, ada=catatan.benih[k]||0;
    f.append(barisDagang(gambarBenih(k),'BENIH '+B.nm,
      h+' koin · siap panen '+lama(k)+' · hasil '+(k==='PADI'?'satu petak sawah':B.hasil+' '+B.satuan)+(ada?' · punya '+ada:''),
      tmb('BELI 1','b1-'+k,()=>beliBenih(k,1),catatan.koin<h||ada>98),tmb('BELI 5 · '+h*5,'b5-'+k,()=>beliBenih(k,5),catatan.koin<h*5||ada>94)));}
  const h=hargaAyam(), penuh=catatan.ayam>=AYAM_MAKS;
  f.append(barisDagang(gambar(20,18,3,g=>g.drawImage(ayamSprite({c:AYAM_WARNA[catatan.ayam%AYAM_WARNA.length]},0,false),3,4),'pig tanah'),'AYAM',
    penuh?'Kandang sudah penuh.':h+' koin · bertelur tiap '+TELUR_JEDA/6e4+' menit',tmb(penuh?'PENUH':'BELI 1','ayam',beliAyam,penuh||catatan.koin<h)));
  return f;
}
function tasTampil(n){
  const h=tasEl.querySelector('.hal'), sama=n===tasHal, gulir=sama?h.scrollTop:0, fokus=document.activeElement&&h.contains(document.activeElement)?document.activeElement.dataset.k:'';
  tasHal=n;
  tasEl.querySelector('h2').textContent=n==='tas'?'TAS':'PASAR TANI';
  tasEl.querySelectorAll('.tab').forEach(t=>{t.hidden=n==='tas';t.setAttribute('aria-selected',t.dataset.hal===n);});
  h.replaceChildren(({tas:halTas,jual:halJual,beli:halBeli})[n]());h.scrollTop=gulir;
  if(fokus){const b=h.querySelector('[data-k="'+fokus+'"]:not(:disabled)');(b||h).focus({preventScroll:true});}
  if(!catatanAman)h.append(el('p','catatan','Peramban ini menolak menyimpan data, jadi isi tas hilang saat halaman ditutup.'));
}
let tasT0=0;
const tasTerbuka=()=>tasEl.classList.contains('open');
function tasBuka(n){                                           // n kosong = tutup
  if(n&&(dive.on||bibit.on||fade.on||buku.classList.contains('open')))return;
  if(!n&&!tasTerbuka())return;
  tasEl.classList.toggle('open',!!n);tasT0=performance.now();
  if(n){toggleMenu(false);keys.clear();player.path=null;tasTampil(n);tasEl.querySelector('.hal').focus({preventScroll:true});}
  beep(n?660:440,.05,.04);
}
btnTas.addEventListener('click',()=>{btnTas.blur();tasBuka('tas');});
tasEl.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{tasTampil(t.dataset.hal);beep(560,.04,.03);}));
tasEl.querySelector('.tutup').addEventListener('click',()=>tasBuka(''));
tasEl.addEventListener('click',e=>{if(e.target===tasEl)tasBuka('');});
tasEl.addEventListener('click',e=>{if(performance.now()-tasT0<400){e.stopPropagation();e.preventDefault();}},true);   // klik susulan dari ketukan kios
segarkanKoin();
function tickSky(){
  daylight=daylightAt(curHour());                 // halus tiap frame (untuk grade warna)
  const sNow=curSeason();                         // musim bergeser tiap hari → kanopi dicat ulang
  if(sNow!==season){season=sNow;repaintTrees();repaintSeasonal();skyBucket=-1;}
  const b=Math.round(curHour()*10);               // langit terpanggang ulang tiap ~6 menit
  if(b!==skyBucket){skyBucket=b;
    bgDirty.fill(true);
    buildFloorBG(floor);}                         // sisanya menyusul saat lantainya dibuka
}
tickSky();
let frameErrs=0;
function loop(ts){
  rafId=0;
  const dt=Math.min(.05,(ts-last)/1000)||0;last=ts;
  /* Satu frame gagal TIDAK boleh mematikan halaman: dulu exception di sini membuat
     baris penjadwalan di bawah tak pernah tercapai → rafId tetap 0 → layar beku permanen. */
  /* Satu percabangan di sini, bukan penjaga bertebaran di dalam update() dan
     render(): selama menyelam, dunia atas tidak di-update DAN tidak digambar.
     Pada frame terakhir diveUpdate() memadamkan dive.on, dan frame itu juga
     langsung dipakai dunia atas supaya tidak ada satu frame kosong. */
  try{
    tickSky();pasLayar();
    if(bibit.on){bibitUpdate(dt);bibitDraw(cx,ts);}
    else{
      if(dive.on){diveUpdate(dt);pasLayar();}
      if(dive.on)diveDraw(cx,ts); else {update(dt);render(ts);}
    }
    frameErrs=0;
  }
  catch(err){ if(++frameErrs<=3)console.error('[HQ] frame gagal, loop tetap jalan:',err); }
  if(!document.hidden)rafId=requestAnimationFrame(loop);   // SELALU dijadwalkan ulang
}
function kickLoop(){                                       // hidupkan lagi bila loop sempat berhenti
  if(!rafId&&!document.hidden){last=performance.now();rafId=requestAnimationFrame(loop);}
}
document.addEventListener('visibilitychange',()=>{         // lanjut render saat tab kembali aktif
  if(document.hidden){
    if(rafId)cancelAnimationFrame(rafId);rafId=0;
    musicPause();                                          // penjadwal musik ikut berhenti
    return;}
  musicResume();                                           // AudioContext bisa tersuspensi saat tersembunyi
  kickLoop();
});
addEventListener('error',e=>{console.error('[HQ] galat:',e.error||e.message);kickLoop();});
addEventListener('unhandledrejection',e=>{console.error('[HQ] promise ditolak:',e.reason);});
setInterval(kickLoop,2000);                                // pengawas: loop tak pernah mati diam-diam
rafId=requestAnimationFrame(loop);

/* ---------- skala kanvas ----------
   Desktop : seluruh ruangan tampak, kanvas di-skala ke jendela.
   Mobile  : fullscreen + zoom, kamera mengikuti dino (scene bergeser). */
function isMobile(){
  return matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<520;
}
let layarDekat=false;
function pasLayar(){if((dive.on||bibit.on)!==layarDekat)fit();}      // masuk/keluar minigame = ganti perbesaran
function fit(){
  layarDekat=dive.on||bibit.on;
  document.body.classList.toggle('minigame',layarDekat);   // tas & koin minggir selama minigame
  const vw=innerWidth,vh=innerHeight;
  document.body.classList.toggle('mobile',isMobile());
  fogOn=isMobile();                        // kabut perang hanya di layar sentuh/zoom
  if(isMobile()){
    /* Dunia luas dilihat dari 3x (sekitar delapan petak di ponsel). Kedua
       minigame tetap 4x: sel semai & zona pukulnya harus muat ujung jari. */
    const m=Math.min(vw,vh), Z=layarDekat?Math.max(2,Math.round(m/110)):Math.max(3,Math.round(m/130));
    cv.width=Math.ceil(vw/Z);cv.height=Math.ceil(vh/Z);
    cv.style.width=vw+'px';cv.style.height=vh+'px';
  }else{
    cv.width=W;cv.height=H;
    let s=Math.min((vw-12)/W,(vh-150)/H);
    s=s>=2?Math.floor(s):Math.max(.8,Math.floor(s*4)/4);
    cv.style.width=(W*s)+'px';cv.style.height=(H*s)+'px';
  }
  fogCv.width=cv.width;fogCv.height=cv.height;   // lapisan kabut seukuran kanvas
  cx.imageSmoothingEnabled=false;
}
addEventListener('resize',fit);fit();

/* akses debug (dipakai pengujian otomatis; hanya di localhost, absen di produksi) */
if(location.hostname==='localhost'||location.hostname==='127.0.0.1'||location.protocol==='file:')
window.HQDBG={player,keys,cam,goToTool,TOOLS,S,ptile,SPR,pet,bot,ROOMS:()=>ROOMS,
              floor:()=>floor,setFloor,rideLift,startTravel,goToLift,LIFT_RECT,MAP2,MAP3,SOLIDS,ZONES,FURNS,fade,arcbot,
              PRIME_DOOR,OUT_DOOR,DOOR_OUT,DOOR_IN,buildBG3,
              fog:()=>fogOn,SEATS,goToSeat,sitDown,standUp,seatAtFront,
              music,jukebox,jukeCycle,jukeAtFront,goToJuke,TRACKS,
              setHour:h=>{forcedHour=h;skyBucket=-1;tickSky();render(performance.now());},
              setSeason:n=>{forcedSeason=n===null?null:((n%SEASONS.length)+SEASONS.length)%SEASONS.length;
                            skyBucket=-1;tickSky();render(performance.now());},
              season:()=>season,SEASONS,POND,PONDIN,
              BED,bedTool,bedGrow,bedKind,bedTuju,garapBedeng,stepFx,TREEF,MANGGA,petikMangga,
              BARANG,SAYUR,kandangTool,pasarTool,kawanan,telurSiap,ambilTelur,jual,jualSemua,beliBenih,beliAyam,tasBuka,tasTampil,
              fishTool,fishStart,fishHook,petArrive,
              dive,diveStart,diveTarik,diveSelesai,diveUpdate,diveRuang,IKAN,drawIkan,
              diveLawanMulai,diveLawanTekan,lawanLebar,LAWAN_LUPUT,
              ikanCat,outlineSilhouette,rimAtas,ikanSprite,IKAN_SPR,diveLatar,diveDraw,
              bibit,bibitMasuk,bibitKeluar,bibitSortirMulai,bibitTekan,bibitKetuk,
              bibitUpdate,bibitDraw,bibitRuang,bibitTampak,bibitDekat,bibitAfkir,
              bibitGeser,bibitRakIsi,bibitTrayBaru,semaiBesar,semaiTool,CACAT,
              BIBIT_SEL,BIBIT_DENDA,TINGKAT,CACAT_NM,bibitLv,bibitSusunBabak,
              BENIH,benihRona,semaiDaun,bibitTinggi,bibitLabel,_bl,
              semaiCat,semaiSprite,SEMAI_SPR,GOYANG,dindingGaris,MAP,
              MAP4,BURN_TREES,BURN_LOGS,BURN_EMBER,BURN_PATH,
              catatan,LUBANG,LUBANG_DI,tahapLubang,pulih,segarkanHutan,tanamBibit,apiPeriksa,peluangApi,apiFx,ikanCatat,bukuTool,openTool,bukuBuka,bukuTampil,
              buildBG4,drawAsap,drawBara,BURN_SCAR,gradeHangus,ksaT,
              OUT_PATH,
              EAST_GATE,BURN_GATE,GATE_BURN,GATE_BACK,
              MAP5,PETAK,POTONG,tahapPadi,UMUR_PADI,segarkanSawah,garapPetak,GATE_SAWAH,GATE_PULANG,WEST_GATE,WEST_IN,kuntul,JALAN5,lembar,buildBG5,
              bingkai:(dt=1/60)=>{const ts=performance.now();   // tiruan setia loop()
                tickSky();pasLayar();
                if(bibit.on){bibitUpdate(dt);bibitDraw(cx,ts);}
                else{
                  if(dive.on){diveUpdate(dt);pasLayar();}
                  if(dive.on)diveDraw(cx,ts); else {update(dt);render(ts);}
                }},
              diveStep:(n=1,d=1/60)=>{for(let i=0;i<n;i++){diveUpdate(d);if(dive.on)diveDraw(cx,performance.now());}},
              SEASONAL,repaintSeasonal,
              daylight:()=>daylight,buildBG,weather,WINDOWS,GROW,GROW_DUR,SPECIES,drone,droneUpdate,DR_RACK,DR_DROP,
              render:tt=>render(tt===undefined?performance.now():tt),
              step:(n=1,d=1/60)=>{for(let i=0;i<n;i++){update(d);render(performance.now());}}};

/* ---------- service worker (offline / PWA) ---------- */
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
