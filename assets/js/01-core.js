// 01 — Inti: data anggota,Navigasi, halaman dasar
const csaFin=()=>((window.CSA_API&&CSA_API.config?.FINANCE)||window.CSA_CONFIG?.FINANCE||{});
const csaCon=()=>((window.CSA_API&&CSA_API.config?.CONTACTS)||window.CSA_CONFIG?.CONTACTS||{});
const csaAttCfg=()=>((window.CSA_API&&CSA_API.config?.ATTENDANCE)||window.CSA_CONFIG?.ATTENDANCE||{TOKEN_TTL_SECONDS:300});
const drive=id=>`https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
const assets={
 wallpaper:"assets/wallpaper.jpg",
 qris:csaFin().QRIS_PATH||"assets/qris/qris.jpg",
 alma:"assets/logos/alma-ata.png",
 cakra:"assets/logos/cakra-sabha.png",
 hima:"assets/logos/hima-pgsd.png"
};
document.documentElement.style.setProperty("--wallpaper",`url("${assets.wallpaper}")`);
document.getElementById("sideLogo").src=assets.hima;
const logoItems=[["HIMA PGSD",assets.hima],["KABINET CAKRA SABHA",assets.cakra],["UNIVERSITAS ALMA ATA",assets.alma],["QRIS HIMA PGSD",assets.qris]];
document.getElementById("marquee").innerHTML=[...logoItems,...logoItems,...logoItems].map(([n,u])=>`<span>${n}</span><img src="${u}" alt="${n}" onerror="this.style.display='none'">`).join("");
const menus=[
["Dashboard","▦"],["Profil HIMA","◇"],["Data Anggota","♙"],["Program Kerja Divisi","▤"],["Keuangan HIMA","Rp"],["Evaluasi dan Monitoring","◷"],["Absensi dan Presensi","▣"],["Agenda dan Kegiatan","▦"],["Pusat Informasi","ⓘ"],["Galeri dan Dokumentasi","▧"],["Administrasi dan Arsip","▤"],["Pusat Akademik PGSD","▥"],["Digital Approval","✓"],["Laporan Kinerja HIMA","▥"],["Papan Pengumuman dan Notifikasi","▤"],["SAPA PGSD FAMILY","S"]
];
const core=[["Abdul Fahrul","Ketua Umum","1tBtKJt0SJJ-hvttma7GNt4UDzrbTKgyN"],["Nira Saharani","Wakil Ketua","1lIoQW4bH7LLRH7rVzIrYFE4UoeSE06V4"],["Ira Dwi Rahmandani","Sekretaris 1","1jkR3CEHqFKwSFIVdHxZrgCoUBdQijIqb"],["Risan Nazila","Sekretaris 2","1IlVOc3IcxGF8lHmSOa3e41cSfb5axvms"],["Ninis Retnaningsih","Bendahara 1","1Nubqe0XAK3oEogFAIUgQUbhCMcjXp0WI"],["Siti Nurazizi","Bendahara 2","1NErjpYkszh3jF6H9jgv4EUhZnZj2to3S"]];
const divisions=[
["PSDM","Yuana Amelia","1c7TMleFFLkU8zgAzr05lXXEE26oe5GZQ",["Yusuf Nur Hikmad","Mayang Arsya Rudina","Isnaini Lailatul Habibah","Elysa Eka Pratiwi","Dini Tri Wahyuni"],["1Vw_b4Z8_ny07E1-cWCYEBPTyX8xJaQG4","10I82xg8wjsa0N8Ze5BQPg-mBFVnMgDwd","1-cNuv7nOzfmCBk8-t0qKKagsJNleA5Iy","1262sQRuAX0KWjCf-Iri6fRtpWsJUQikF","1xIbLRl0A901VOqX1uY8M0qfX8ZeQ5ZtG"]],
["Sosial Kemasyarakatan","Sharavinna Putri Rosalind","1O53IY3aziEuTHoScY5pwJ3ZnlnZZcgCC",["Umi Hidayati","Tri Permata Sari","M. Ikhlasul Mustaqim","Gilang Prasetya","Endriani Puspitasari","Dewi Setiyowati"],["1uBiZ4DprwHp2OJJtJXAGP6GxdFRzuMtE","1NtbUGQQQMN5hmfMZhe2MdncG5bKp8EvX","12EPfU8LLqiMQE6BR5jYSGNF76uM_512o","1sqvzXdDlwdP4ZU9oF9LF9XauHcyVmAMI","13bb6Wdc8zFwwA0bl7--7SvPGlwoFodk9","1kZRV8NDIgeWJY-kkHlwEQ6-hGbQVN9Ll"]],
["Humas dan Publikasi","Suci Rahmawati","1fX7kcHYYmuY0ZO8OGFr9P6wI8re7_PSC",[],[]],
["Keagamaan","Aris Zunianto","1i_xXGVdcp7rnRDTq3ATcnhNr6FQzEcrN",["Siti Uswatun Khasanah","Misbah Syaifudin","Luna Meteza","Fadlan Qolbi","Faiqoh Qurrata Aini","Erna Khoirunikmah"],["1xz8jC6Pr0qOItYRDKo7pEYrZAmClj770","1-NGeOru_oNiGmZkADQT3AAS8JSQWBSun","1QJ3wMFNVVDFZF-neqF51NqP55sm1jHWl","1pUyltSO9udDz9C38xnjXV3tXyaZKwhoq","1JRHZrDMjcx-QDLWG4t4Bni8cbBcEl7ve","1ynr0pBc9BfyInWeNMBLBcD1c2Bwhrc2h"]],
["Pendidikan","Siti Fitri Nur Aliyah","1i4b-Lnlni6b2SA1PWWwSfhWkEf15Ib51",["Shofa Amaruloh Intan Rahayu","Nizmah Nur Apita","Naa'il Eka Mukhbita","Dwi Refiyani","Cindi Aisyah Safitra Lubis","Chaerul Abdullah Belukolbi"],["172hEWx4ZvM9LrH_z871nfAcChF7I4LHr","1xVondzRnOYBLyCllNna5J3uEIheGnyBl","1FNVRu4TVOGgzjUJNDdKD_PndrezNGWfY","1G30kPpRmsHohKH7Je2IcTOUGK4SdUY-G","1MQDrJa-I1wLuw5PIw-rAI6jfhh2Y-7mh","17IKStZ-jxl4rkv6lQ1IhmnOqpvuHkCML"]],
["Minat dan Bakat","Andriyanto","1IXPBu54g2HjvyovGZX2BsvF1ko1nvN_t",["Sinta Rohani","Salsabila Azzahra","Nazma Helsa Praditha","Meylinda Eka Pratiwi","Lisya Wahyu Irnanda","Faozan"],["1Q-K10Wk0Okrv1wWSvfPRUE3dS08mCZ5R","1FR4FMc3EhINZPpuAGjNTgc2t5Lktlfmm","15-W7ylRw1TSnQYNbjVHfbfkLS_r8MWMW","1iPlPqd1uHOxFYEhSScurYa6SpEvJNVyd","13c9DKdOWWrgY9xF0eQLiemCqN-pX8ZTk","1tWB-IF3xRpm6l_8laTMY2u4vj5EFUOVt"]],
["Kewirausahaan","Anjani Nur Pangestuti","1IUR9DuGrgRlakCpnFCR5xkwBgNd0qWxu",["Agung Darmaji","Risma Nuraini","Riska Amelia","Rindi Widiarti","Lili Puspita","Ita Pratama Sari"],["1riCuKBxwT-okTratjNm7_yhGhZ7lYThf","18nySikPECYwmBDOskp87rye2P_LZ__en","1i_EX9BCekk6xRaTCCmcGBPIpTw92Zxl6","15qsHaXTFUAOBTFclLPjShsGO1gKNZSiF","1zPo7A7fhmW1Doq7WseqvyyRThdnfikGD","1OBqpT9BpDVUqnbpvxREQjFZjDRjjeGIi"]],
["Media dan Komunikasi","Nurul Hikmah","1b8LrSiunNx8PG8VLChjNXqatpnKF7X43",["Rifdah Arsatis Salsabila","Kultsuma Aida Fitrya","Cindy Tri Antika Putri","Aulia Az Zahra","Annisa Dwi Anjani"],["1u7GA-mKwr1w6xe2CpAKD94tTqPjyEeeD","1xduoU363tiNKsOU29jziu0-LnOqQyQ1j","1JzcCCsGOUpz3e9P-SuWTeqQpcjDBqwDz","1-tE8vqryI_8Cm8kzzgFrcNJgPmTplIMM","1try79PFWn5fDCvkiPVdHT2EOV4CMPRLX"]]
];
let members=core.map(x=>({name:x[0],role:x[1],division:"Pengurus Inti",photo:x[2]}));
divisions.forEach(d=>{members.push({name:d[1],role:"Koordinator",division:d[0],photo:d[2]});d[3].forEach((n,i)=>members.push({name:n,role:"Anggota",division:d[0],photo:d[4][i]}));});
const groupPhotos={"Sosial Kemasyarakatan":"1Xsren8wqAVP87Ni3W76IWnUq2mLL_eOg","PSDM":"1GcRW2jwgMUB1j6RaRZtdI8ZtYutNJgbB","Pendidikan":"1kuE3wWhc81KvrkiG-pAK61bO5W5r0qON","Minat dan Bakat":"1sMauV_KCKgPD4O2VUomjTat207tWCh0p","Media dan Komunikasi":"1rDBAHzXs306-CDLcjxNcAXst9BzFRtQU","Kewirausahaan":"1xXn0oGLuApASGK6xpwRHnWrNvT5OsiHM","Keagamaan":"1uxK7imjZVoq5vaIIWBfRj6b2M3_yH9NS","BPH":"1e8j1cwslftCVBb2M6Tjl_fF2MyYphz0o"};
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let current="Dashboard";
function el(id){return document.getElementById(id)}
const E=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),
      Q=v=>E(JSON.stringify(String(v??""))); // escaping aman untuk argumen di atribut onclick
function navBuild(){el("nav").innerHTML=menus.map(([n,ic])=>`<button data-page="${n}" onclick="showPage(${Q(n)})"><span class="ico">${ic}</span>${n}</button>`).join("")}
function showPage(name){current=name;el("topTitle").textContent=name;document.querySelectorAll(".nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===name));render()}
function pageHead(title,sub=""){return `<div class="pagehead"><h1>${title}</h1><div class="muted">${sub}</div></div>`}
function card(title,body,extra=""){return `<section class="card"><div class="sectionhead"><h3>${title}</h3>${extra}</div>${body}</section>`}
function dashboard(){let pro=read("pro",[]),agenda=read("agenda",[]),ann=read("ann",[]),cash=read("cash",[]);let income=cash.filter(x=>x.type==="Masuk").reduce((a,x)=>a+ +x.amount,0),out=cash.filter(x=>x.type==="Keluar").reduce((a,x)=>a+ +x.amount,0);
return `<section class="hero"><div class="eyebrow">HIMA PGSD · KABINET CAKRA SABHA 2027</div><h1>HALLO PGSD FAMILY!</h1><p>Selamat datang di CAKRA SABHA CONNECT. Satu platform untuk menghubungkan organisasi, informasi, kegiatan, dokumentasi, dan kebutuhan akademik keluarga besar PGSD Universitas Alma Ata.</p><div class="actions"><button onclick="showPage('Data Anggota')">Data Anggota</button><button onclick="showPage('Program Kerja Divisi')">Program Kerja</button><button onclick="showPage('Keuangan HIMA')">Keuangan</button><button onclick="showPage('Absensi dan Presensi')">Presensi</button></div></section>
<div class="grid stats">${[["Total Anggota",members.length],["Pengurus Inti",6],["Divisi",8],["Program Kerja",pro.length]].map(x=>`<div class="card"><div class="statlabel">${x[0]}</div><div class="statnum">${x[1]}</div></div>`).join("")}</div>
<div class="grid two">${card("Program Kerja",`<div class="grid stats" style="grid-template-columns:repeat(4,1fr);margin:0">${["Belum dimulai","Berjalan","Selesai","Ditunda"].map(s=>`<div><div class="statlabel">${s}</div><div class="statnum">0</div></div>`).join("")}</div><p class="muted small">${pro.length} program kerja tercatat pada prototipe ini.</p>`,`<button class="secondary" onclick="showPage('Program Kerja Divisi')">Kelola</button>`)}${card("Ringkasan Keuangan",`<div class="grid stats" style="grid-template-columns:repeat(3,1fr);margin:0"><div><div class="statlabel">Pemasukan</div><b>Rp ${income.toLocaleString("id-ID")}</b></div><div><div class="statlabel">Pengeluaran</div><b>Rp ${out.toLocaleString("id-ID")}</b></div><div><div class="statlabel">Saldo</div><b>Rp ${(income-out).toLocaleString("id-ID")}</b></div></div>`,`<button class="secondary" onclick="showPage('Keuangan HIMA')">Detail</button>`)}</div>
<div class="grid two" style="margin-top:15px">${card("Agenda Terdekat",agenda.length?agenda.slice(0,4).map(a=>`<p><b>${a.title}</b><br><span class="muted small">${a.date} · ${a.place}</span></p>`).join(""):`<p class="muted">Belum ada agenda yang ditambahkan.</p>`,`<button class="ghost" onclick="showPage('Agenda dan Kegiatan')">Buka</button>`)}${card("Pengumuman Terbaru",ann.length?ann.slice(0,3).map(a=>`<p><b>${a.title}</b><br><span class="muted small">${a.body}</span></p>`).join(""):`<p class="muted">Belum ada pengumuman terbaru.</p>`,`<button class="ghost" onclick="showPage('Papan Pengumuman dan Notifikasi')">Buka</button>`)}</div>`}
function profile(){const cn=csaCon();return `${pageHead("Profil HIMA","Identitas organisasi dan Kabinet Cakra Sabha 2027")}<div class="grid two">${card("Identitas Organisasi",`<p><b>Himpunan Mahasiswa Pendidikan Guru Sekolah Dasar</b></p><p>Universitas Alma Ata Yogyakarta · FITK · S1 PGSD</p><p>Nama kabinet: <b>CAKRA SABHA</b></p><p>Periode: 2027</p><p>Tema: DIGNITAS EXCELLENTIA</p>`)}${card("Identitas Visual",`<div class="logo-card"><img src="${assets.hima}"><div>Logo HIMA PGSD</div></div><hr><div class="logo-card"><img src="${assets.cakra}"><div>Logo Kabinet Cakra Sabha</div></div><hr><div class="logo-card"><img src="${assets.alma}"><div>Logo Universitas Alma Ata</div></div>`)}</div>${card("Kontak Pengurus Inti",`<p>Ketua Umum: <b>${E(cn.CHAIR_NAME||"Ketua Umum")}</b> · <a target="_blank" rel="noopener" href="https://wa.me/${E(cn.CHAIR_PHONE||"")}">${E(cn.CHAIR_DISPLAY||cn.CHAIR_PHONE||"-")}</a></p><p>Wakil Ketua: <b>${E(cn.VICE_NAME||"Wakil Ketua")}</b> · <a target="_blank" rel="noopener" href="https://wa.me/${E(cn.VICE_PHONE||"")}">${E(cn.VICE_DISPLAY||cn.VICE_PHONE||"-")}</a></p>`)}`}
function membersPage(){return `${pageHead("Data Anggota HIMA PGSD",`${members.length} anggota · 8 divisi · periode 2027`)}<input id="memberSearch" placeholder="Cari nama atau divisi..." oninput="filterMembers()"><div class="membergrid" id="memberGrid" style="margin-top:15px">${memberCards(members)}</div>`}
function memberCards(list){return list.map(m=>`<div class="member"><img class="avatar" src="${drive(m.photo)}" onerror="this.style.display='none'" alt=""><div><b>${m.name}</b><div class="small muted">${m.role} · ${m.division}</div></div></div>`).join("")}
function filterMembers(){let q=el("memberSearch").value.toLowerCase();el("memberGrid").innerHTML=memberCards(members.filter(m=>(m.name+" "+m.division).toLowerCase().includes(q)))}
function programs(){let list=read("pro",[]);return `${pageHead("Program Kerja Divisi","Tambah dan pantau program kerja setiap divisi.")}${card("Tambah Program Kerja",`<form onsubmit="addProgram(event)"><div class="formgrid"><div class="field"><label>Nama program</label><input name="title" required></div><div class="field"><label>Divisi</label><select name="division">${divisions.map(d=>`<option>${d[0]}</option>`).join("")}</select></div><div class="field"><label>Tanggal</label><input name="date" type="date"></div><div class="field"><label>Status</label><select name="status"><option>Belum dimulai</option><option>Berjalan</option><option>Selesai</option><option>Ditunda</option></select></div></div><button>Simpan Program</button></form>`)}${card("Daftar Program Kerja",list.length?`<div class="tablewrap"><table><tr><th>Program</th><th>Divisi</th><th>Tanggal</th><th>Status</th></tr>${list.map(x=>`<tr><td>${x.title}</td><td>${x.division}</td><td>${x.date||"-"}</td><td>${x.status}</td></tr>`).join("")}</table></div>`:`<p class="muted">Belum ada program kerja yang dimasukkan.</p>`)}`}
function finance(){const fn=csaFin(),bankLabel=`${fn.BANK_NAME||"BNI"} · ${fn.ACCOUNT_NUMBER||"-"}`;let cash=read("cash",[]),inc=cash.filter(x=>x.type==="Masuk").reduce((a,x)=>a+ +x.amount,0),out=cash.filter(x=>x.type==="Keluar").reduce((a,x)=>a+ +x.amount,0);return `${pageHead("Keuangan HIMA","Kas, transaksi, informasi rekening, dan QRIS.")}<div class="grid two">${card("Rekening Bendahara",`<h2>${E(bankLabel)}</h2><p>Atas nama <b>${E(fn.ACCOUNT_HOLDER||"-")}</b></p><p class="muted small">Bendahara HIMA PGSD</p>${fn.ACCOUNT_NUMBER?`<button class="secondary" onclick="copyText(${Q(fn.ACCOUNT_NUMBER)})">Salin Nomor Rekening</button>`:""}`)}${card("QRIS HIMA PGSD",`<div class="row"><img src="${E(fn.QRIS_PATH||assets.qris)}" alt="QRIS HIMA PGSD" style="width:180px;height:180px;object-fit:contain;border:1px solid var(--line);border-radius:10px" onerror="this.outerHTML='<div class=qrbox>QRIS belum dapat dimuat. Periksa akses Google Drive.</div>'"><div><b>Scan untuk pembayaran</b><p class="muted small">Gunakan QRIS resmi yang diberikan bendahara.</p></div></div>`)}</div><div class="grid stats">${[["Pemasukan",inc],["Pengeluaran",out],["Saldo",inc-out]].map(x=>`<div class="card"><div class="statlabel">${x[0]}</div><div class="statnum">Rp ${x[1].toLocaleString("id-ID")}</div></div>`).join("")}</div>${card("Tambah Transaksi",`<form onsubmit="addCash(event)"><div class="formgrid"><div><label>Jenis</label><select name="type"><option>Masuk</option><option>Keluar</option></select></div><div><label>Nominal (Rp)</label><input name="amount" type="number" min="1" required></div><div><label>Tanggal</label><input name="date" type="date" required></div><div><label>Keterangan</label><input name="note" required></div></div><button>Simpan Transaksi</button></form>`)}${card("Riwayat Transaksi",cash.length?`<div class="tablewrap"><table><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th>Nominal</th></tr>${cash.map(x=>`<tr><td>${E(x.date)}</td><td>${E(x.type)}</td><td>${E(x.note)}</td><td>Rp ${(+x.amount).toLocaleString("id-ID")}</td></tr>`).join("")}</table></div>`:`<p class="muted">Belum ada transaksi. Jangan mengisi nominal contoh sebagai transaksi nyata.</p>`)}`}
function attendance(){let ev=read("events",[]),records=read("attendance",[]);return `${pageHead("Absensi dan Presensi","Buat kegiatan, QR unik, formulir kehadiran, dan rekap anggota.")}${card("Buat Kegiatan & QR Presensi",`<form onsubmit="createEvent(event)"><div class="formgrid"><div><label>Nama kegiatan</label><input name="title" required></div><div><label>Lokasi</label><input name="place" required></div><div><label>Tanggal</label><input name="date" type="date" required></div><div><label>Mulai presensi</label><input name="open" type="time" required></div><div><label>Tutup presensi</label><input name="close" type="time" required></div><div><label>Petugas</label><input name="officer" placeholder="Nama petugas"></div></div><button>Buat Kegiatan & QR</button></form><p class="muted small">QR demo mengarah ke formulir lokal. QR publik yang bisa dipindai dari perangkat lain memerlukan domain HTTPS dan backend aktif.</p>`)}${card("Daftar Kegiatan",ev.length?ev.map(e=>`<div class="between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${e.title}</b><div class="small muted">${e.date} · ${e.place} · ${e.open}–${e.close}</div></div><div class="row"><button class="secondary" onclick="openAttendance(${Q(e.id)})">Form Presensi</button><button class="ghost" onclick="showQR(${Q(e.id)})">Lihat QR</button></div></div>`).join(""):`<p class="muted">Belum ada kegiatan.</p>`)}${card("Rekap Kehadiran",records.length?`<div class="tablewrap"><table><tr><th>Nama</th><th>Kegiatan</th><th>Divisi</th><th>Status</th><th>Waktu</th></tr>${records.map(r=>`<tr><td>${r.name}</td><td>${r.event}</td><td>${r.division}</td><td>${r.status}</td><td>${r.time}</td></tr>`).join("")}</table></div>`:`<p class="muted">Belum ada data presensi.</p>`)}`}
function agenda(){let list=read("agenda",[]);return `${pageHead("Agenda dan Kegiatan","Kalender rapat, seminar, dan kegiatan organisasi.")}${card("Tambah Agenda",`<form onsubmit="addAgenda(event)"><div class="formgrid"><div><label>Nama agenda</label><input name="title" required></div><div><label>Tanggal</label><input name="date" type="date" required></div><div><label>Lokasi</label><input name="place"></div><div><label>Keterangan</label><input name="note"></div></div><button>Simpan Agenda</button></form>`)}${card("Daftar Agenda",list.length?list.map(a=>`<p><b>${a.title}</b> · ${a.date}<br><span class="muted small">${a.place||"-"} · ${a.note||""}</span></p>`).join(""):`<p class="muted">Belum ada agenda.</p>`)}`}
function info(){const cn=csaCon();return `${pageHead("Pusat Informasi","Kontak resmi dan akses layanan Universitas Alma Ata.")}<div class="grid two">${card("Kontak HIMA PGSD",`<p><b>${E(cn.CHAIR_NAME||"Ketua Umum")} · Ketua Umum</b><br><a href="https://wa.me/${E(cn.CHAIR_PHONE||"")}" target="_blank" rel="noopener">WhatsApp ${E(cn.CHAIR_DISPLAY||cn.CHAIR_PHONE||"-")}</a></p><p><b>${E(cn.VICE_NAME||"Wakil Ketua")} · Wakil Ketua</b><br><a href="https://wa.me/${E(cn.VICE_PHONE||"")}" target="_blank" rel="noopener">WhatsApp ${E(cn.VICE_DISPLAY||cn.VICE_PHONE||"-")}</a></p>`)}${card("Media Sosial & Website",`<p><a href="https://www.instagram.com/himapgsduaa" target="_blank" rel="noopener">Instagram @himapgsduaa</a></p><p><a href="https://www.tiktok.com/@himapgsduaa" target="_blank" rel="noopener">TikTok @himapgsduaa</a></p><p><a href="https://kemahasiswaan.almaata.ac.id/" target="_blank" rel="noopener">Website Kemahasiswaan Alma Ata</a></p>`)}</div>`}
function gallery(){let items=read("gallery",[]);return `${pageHead("Galeri dan Dokumentasi","Foto, video, arsip kegiatan, dan dokumentasi terbaru.")}${card("Tambahkan Dokumentasi Terbaru",`<form onsubmit="addGallery(event)"><div class="formgrid"><div><label>Judul dokumentasi</label><input name="title" required></div><div><label>Kategori / Divisi</label><select name="category"><option>Umum</option>${divisions.map(d=>`<option>${d[0]}</option>`).join("")}<option>Rapat</option><option>Seminar</option><option>Pengabdian</option></select></div><div><label>Tanggal kegiatan</label><input name="date" type="date" required></div><div><label>Tautan foto/video (Drive atau URL)</label><input name="url" type="url" placeholder="https://..." required></div></div><div><label>Keterangan</label><textarea name="desc"></textarea></div><button>Publikasikan Dokumentasi</button></form><p class="muted small">Untuk unggahan file langsung dan penyimpanan permanen lintas perangkat dibutuhkan layanan storage online. Form ini menyimpan tautan pada browser ini.</p>`)}${card("Dokumentasi Terbaru",items.length?`<div class="gallerygrid">${items.slice().reverse().map(x=>`<div class="galleryitem"><div class="thumb">Dokumentasi kegiatan</div><div class="body"><b>${x.title}</b><p class="small muted">${x.category} · ${x.date}</p><p class="small">${x.desc||""}</p><a href="${x.url}" target="_blank">Buka dokumentasi</a></div></div>`).join("")}</div>`:`<p class="muted">Belum ada dokumentasi baru. Dokumentasi yang sudah ada dapat ditambahkan melalui tautan Drive.</p>`)}`}
function sapa(){let posts=read("sapa",[]);return `${pageHead("SAPA PGSD FAMILY","Saluran aspirasi dan laporan seluruh keluarga besar PGSD.")}<div class="notice">Papan ini bersifat publik setelah moderasi. Jangan masukkan data pribadi atau laporan sensitif ke konten publik. Pengiriman WhatsApp membuka aplikasi; pengirim tetap menekan tombol kirim.</div>${card("Kirim Aspirasi / Laporan",`<form onsubmit="sendSapa(event)"><div class="formgrid"><div><label>Kategori</label><select name="category"><option>Aspirasi</option><option>Saran</option><option>Keluhan</option><option>Laporan</option><option>Apresiasi</option></select></div><div><label>Judul</label><input name="title" required></div></div><div><label>Isi pesan</label><textarea name="body" required></textarea></div><div><label>Nama (opsional)</label><input name="name" placeholder="Boleh dikosongkan"></div><div><label>Tautan foto (opsional)</label><input name="photo" type="url" placeholder="Tautan foto publik"></div><button>Kirim melalui WhatsApp Ketua</button></form><p class="muted small">Pesan diarahkan ke WhatsApp Ketua Umum Abdul Fahrul. Papan publik pada prototipe ini hanya menyimpan entri lokal setelah dikirim melalui formulir demo; belum terhubung ke WhatsApp atau database.</p>`)}${card("Papan Aspirasi Publik",posts.length?posts.map(p=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><span class="pill">${p.category}</span><h3 style="margin:7px 0">${p.title}</h3><p>${p.body}</p>${p.photo?`<a href="${p.photo}" target="_blank">Lihat lampiran</a>`:""}<div class="small muted">${p.name||"Anonim"} · Menunggu moderasi lokal</div></div>`).join(""):`<p class="muted">Belum ada aspirasi yang dipublikasikan.</p>`)}`}
function generic(title,desc,body=""){return `${pageHead(title,desc)}${card("Ringkasan",body||`<p class="muted">Bagian ini disiapkan sesuai struktur CAKRA SABHA CONNECT. Konten dan data dapat ditambahkan melalui pengembangan lanjutan.</p>`)}`}
function render(){let html="";
switch(current){
case"Dashboard":html=dashboard();break;case"Profil HIMA":html=profile();break;case"Data Anggota":html=membersPage();break;case"Program Kerja Divisi":html=programs();break;case"Keuangan HIMA":html=finance();break;case"Absensi dan Presensi":html=attendance();break;case"Agenda dan Kegiatan":html=agenda();break;case"Pusat Informasi":html=info();break;case"Galeri dan Dokumentasi":html=gallery();break;case"SAPA PGSD FAMILY":html=sapa();break;
case"Evaluasi dan Monitoring":html=generic(current,"Evaluasi pelaksanaan program kerja dan tindak lanjut.");break;
case"Administrasi dan Arsip":html=generic(current,"Pusat penyimpanan dokumen, surat, proposal, dan arsip organisasi.");break;
case"Pusat Akademik PGSD":html=generic(current,"Referensi tugas, bank PPT, perangkat pembelajaran, dan microteaching.");break;
case"Digital Approval":html=generic(current,"Pengajuan program kerja, dana, surat, proposal, fasilitas, dan kerja sama.");break;
case"Laporan Kinerja HIMA":html=generic(current,"Rekap program kerja, kegiatan, keuangan, presensi, dan evaluasi.");break;
case"Papan Pengumuman dan Notifikasi":html=generic(current,"Pengumuman resmi dan pemberitahuan terbaru.");break;
}
el("content").innerHTML=html;
}
function addProgram(e){e.preventDefault();let f=new FormData(e.target),a=read("pro",[]);a.push(Object.fromEntries(f));save("pro",a);render()}
function addCash(e){e.preventDefault();let f=new FormData(e.target),a=read("cash",[]);a.push(Object.fromEntries(f));save("cash",a);render()}
function addAgenda(e){e.preventDefault();let f=new FormData(e.target),a=read("agenda",[]);a.push(Object.fromEntries(f));save("agenda",a);render()}
function addGallery(e){e.preventDefault();let f=new FormData(e.target),a=read("gallery",[]);a.push(Object.fromEntries(f));save("gallery",a);render()}
function createEvent(e){e.preventDefault();let f=new FormData(e.target),a=read("events",[]);let id="evt-"+Date.now();a.push({...Object.fromEntries(f),id});save("events",a);render();setTimeout(()=>openAttendance(id),80)}
const ATT_STATUSES=["Hadir","Terlambat","Izin","Sakit","Dinas Organisasi","Tidak Hadir"];
let csaQrTimer=null,csaQrLibPromise=null;
function stopQrTimer(){if(csaQrTimer){clearInterval(csaQrTimer);csaQrTimer=null}}
function ensureQrLib(){
 if(typeof QRCode==="function")return Promise.resolve(true);
 if(csaQrLibPromise)return csaQrLibPromise;
 csaQrLibPromise=new Promise(ok=>{
  const s=document.createElement("script");
  s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
  s.onload=()=>ok(typeof QRCode==="function");
  s.onerror=()=>{csaQrLibPromise=null;ok(false)};
  document.head.appendChild(s);
 });
 return csaQrLibPromise;
}
function checkEventSchedule(e){
 const now=new Date(),today=now.toLocaleDateString("sv"),time=now.toTimeString().slice(0,5);
 if(e.date&&today!==e.date)return{ok:false,msg:`Presensi dijadwalkan pada ${e.date} (${e.open||"00:00"}–${e.close||"23:59"}).`};
 if(e.open&&e.close&&(time<e.open||time>e.close))return{ok:false,msg:`Presensi berada di luar jendela waktu ${e.open}–${e.close} (saat ini ${time}).`};
 return{ok:true,msg:`Presensi sedang dibuka (${e.open||"00:00"}–${e.close||"23:59"}).`};
}
function formatCountdown(ms){
 const sec=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(sec/60),s=sec%60;
 return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
}
function openAttendance(id,prefillToken=""){
 stopQrTimer();
 const e=read("events",[]).find(x=>x.id===id);
 const dlg=el("csxbox");
 if(!e){
  dlg.innerHTML=`<h3>Presensi Kegiatan</h3><div class="notice">Kegiatan tidak ditemukan. Silakan pilih kegiatan terlebih dahulu.</div><div class="row" style="margin-top:12px"><button class="ghost" onclick="csxbox.close()">Tutup</button></div>`;
  if(!dlg.open)dlg.showModal();
  return;
 }
 const isSb=window.CSA_API&&CSA_API.mode==="supabase";
 const sched=checkEventSchedule(e);
 const tokenRequired=Boolean(prefillToken)||(isSb&&!(typeof can==="function"&&can()));
 const userEmail=window.CSA_API&&CSA_API.user?CSA_API.user.email:"";
 const staffNote=isSb?"Mode Supabase · Validasi token server":"Mode Lokal · Validasi browser (fallback)";

 dlg.innerHTML=`
  <div class="qr-modal-box">
   <div class="between" style="margin-bottom:8px">
    <h3 style="margin:0">Form Presensi</h3>
    <span class="pill">${E(staffNote)}</span>
   </div>
   <p class="small muted" style="margin:0 0 10px"><b>${E(e.title)}</b> · ${E(e.date||"-")} · ${E(e.place||"-")} · ${E(e.open||"--:--")}–${E(e.close||"--:--")}</p>
   <div class="${sched.ok?"success":"notice"}" id="csaAttSched" style="margin-bottom:10px">${E(sched.msg)}</div>
   <form id="csaAttForm">
    <div>
     <label for="csaAttToken">Token QR Sesi ${tokenRequired?"(wajib)":"(opsional untuk mode lokal)"}</label>
     <div class="row" style="flex-wrap:nowrap">
      <input id="csaAttToken" name="token" value="${E(prefillToken)}" placeholder="Tempel token dari QR presensi" autocomplete="off" ${tokenRequired?"required":""}>
      <button type="button" class="secondary" id="csaVerifyTokBtn" style="white-space:nowrap">Cek Token</button>
     </div>
     <div id="csaTokStatus" class="small muted" style="margin-top:4px">${prefillToken?"Memeriksa token...":tokenRequired?"Masukkan atau pindai QR untuk mendapatkan token aktif.":"Tanpa token, validasi mengikuti jadwal kegiatan."}</div>
    </div>
    <div>
     <label for="csaAttName">Nama Lengkap</label>
     <input id="csaAttName" name="name" list="csaMemberList" placeholder="Ketik atau pilih nama sesuai data anggota" autocomplete="name" required>
     <datalist id="csaMemberList">${members.map(m=>`<option value="${E(m.name)}">`).join("")}</datalist>
     <div id="csaDupStatus" class="small" style="margin-top:4px"></div>
    </div>
    <div class="formgrid">
     <div>
      <label for="csaAttStatus">Status Kehadiran</label>
      <select id="csaAttStatus" name="status">${ATT_STATUSES.map(s=>`<option>${E(s)}</option>`).join("")}</select>
     </div>
     <div>
      <label for="csaAttNote">Keterangan (opsional)</label>
      <input id="csaAttNote" name="note" placeholder="Catatan singkat" maxlength="200">
     </div>
    </div>
    ${userEmail?`<p class="small muted" style="margin:0">Akun aktif: ${E(userEmail)}</p>`:""}
    <div id="csaAttMsg"></div>
    <div class="row" style="margin-top:6px">
     <button type="submit" id="csaAttSubmit">Simpan Presensi</button>
     <button type="button" class="secondary" id="csaOpenQrBtn">Lihat QR</button>
     <button type="button" class="ghost" id="csaAttClose">Tutup</button>
    </div>
   </form>
  </div>`;

 let verifiedSessionId=null,verifiedToken="",tokenValid=!tokenRequired;
 const tokInput=el("csaAttToken"),tokStatus=el("csaTokStatus"),nameInput=el("csaAttName"),dupStatus=el("csaDupStatus"),msgBox=el("csaAttMsg"),submitBtn=el("csaAttSubmit");

 el("csaAttClose").onclick=()=>dlg.close();
 el("csaOpenQrBtn").onclick=()=>showQR(e.id);

 function updateSubmitState(){
  const nm=nameInput.value.trim();
  const member=members.find(x=>x.name.toLowerCase()===nm.toLowerCase());
  const dup=member&&window.CSA_API?CSA_API.findDuplicateAttendance({eventId:e.id,sessionId:verifiedSessionId,name:member.name}):null;
  if(dup){
   dupStatus.innerHTML=`<span style="color:#b93838">Sudah tercatat untuk sesi/kegiatan ini (${E(dup.status)} · ${E(dup.time||"")}). Duplikat ditolak.</span>`;
  }else if(nm&&!member){
   dupStatus.innerHTML=`<span class="muted">Pilih nama persis sesuai daftar anggota HIMA PGSD.</span>`;
  }else if(member){
   dupStatus.innerHTML=`<span style="color:#22633c">${E(member.division)} · ${E(member.role)}</span>`;
  }else{
   dupStatus.innerHTML="";
  }
  const hasTok=tokInput.value.trim().length>0;
  const tokBlocked=(tokenRequired||hasTok)&&!tokenValid;
  submitBtn.disabled=Boolean(dup)||tokBlocked;
 }

 async function runVerifyToken(){
  const tok=tokInput.value.trim();
  if(!tok){
   verifiedSessionId=null;verifiedToken="";tokenValid=!tokenRequired;
   tokStatus.className="small muted";
   tokStatus.textContent=tokenRequired?"Token wajib diisi untuk presensi ini.":"Tanpa token, validasi mengikuti jadwal kegiatan.";
   updateSubmitState();
   return tokenValid;
  }
  tokStatus.className="small muted";
  tokStatus.textContent="Memverifikasi token...";
  const res=await CSA_API.verifyAttendanceToken(e.id,tok,e);
  if(res.error){
   verifiedSessionId=null;verifiedToken="";tokenValid=false;
   tokStatus.className="small";
   tokStatus.style.color="#b93838";
   tokStatus.textContent="Gagal memverifikasi token: "+(res.error.message||res.error);
   updateSubmitState();
   return false;
  }
  verifiedSessionId=res.data.sessionId||null;
  verifiedToken=res.data.valid?tok:"";
  tokenValid=Boolean(res.data.valid);
  tokStatus.className="small";
  tokStatus.style.color=tokenValid?"#22633c":"#b93838";
  tokStatus.textContent=res.data.reason||(tokenValid?"Token valid.":"Token tidak valid.");
  updateSubmitState();
  return tokenValid;
 }

 el("csaVerifyTokBtn").onclick=runVerifyToken;
 tokInput.addEventListener("input",()=>{
  if(tokInput.value.trim()!==verifiedToken){
   verifiedSessionId=null;
   tokenValid=!tokenRequired&&!tokInput.value.trim();
   tokStatus.style.color="";
   tokStatus.className="small muted";
   tokStatus.textContent=tokInput.value.trim()?"Klik 'Cek Token' untuk memvalidasi token baru.":"Tanpa token, validasi mengikuti jadwal kegiatan.";
   updateSubmitState();
  }
 });
 nameInput.addEventListener("input",updateSubmitState);

 el("csaAttForm").onsubmit=async ev=>{
  ev.preventDefault();
  msgBox.innerHTML="";
  const nm=nameInput.value.trim();
  const member=members.find(x=>x.name.toLowerCase()===nm.toLowerCase());
  if(!member){
   msgBox.innerHTML=`<div class="notice">Nama tidak ditemukan pada daftar anggota. Pastikan sesuai data anggota.</div>`;
   return;
  }
  const tok=tokInput.value.trim();
  if(tok||tokenRequired){
   const okTok=await runVerifyToken();
   if(!okTok){
    msgBox.innerHTML=`<div class="notice">Token QR tidak valid atau kedaluwarsa. Minta panitia membuat QR terbaru.</div>`;
    return;
   }
  }else if(!sched.ok){
   msgBox.innerHTML=`<div class="notice">${E(sched.msg)}</div>`;
   return;
  }
  submitBtn.disabled=true;
  submitBtn.textContent="Menyimpan...";
  const res=await CSA_API.recordAttendance({
   eventId:e.id,
   event:e.title,
   sessionId:verifiedSessionId,
   name:member.name,
   division:member.division,
   status:el("csaAttStatus").value,
   note:el("csaAttNote").value.trim()
  });
  submitBtn.textContent="Simpan Presensi";
  if(res.error){
   msgBox.innerHTML=`<div class="notice">${E(res.error.message||"Presensi gagal disimpan.")}</div>`;
   updateSubmitState();
   return;
  }
  msgBox.innerHTML=`<div class="success">Presensi <b>${E(member.name)}</b> (${E(el("csaAttStatus").value)}) berhasil dicatat${isSb?" ke server Supabase":" di browser ini"}.</div>`;
  render();
  updateSubmitState();
 };

 if(!dlg.open)dlg.showModal();
 updateSubmitState();
 if(prefillToken)runVerifyToken();
}

async function showQR(id,deactivatePrev=false,prevSessionId=null){
 stopQrTimer();
 const e=read("events",[]).find(x=>x.id===id);
 const dlg=el("csxbox");
 if(!e){
  dlg.innerHTML=`<h3>QR Presensi</h3><div class="notice">Kegiatan tidak ditemukan.</div><div class="row" style="margin-top:12px"><button class="ghost" onclick="csxbox.close()">Tutup</button></div>`;
  if(!dlg.open)dlg.showModal();
  return;
 }
 dlg.innerHTML=`<div class="qr-modal-box"><h3>QR Presensi Dinamis</h3><p class="small muted">Membuat token sesi...</p></div>`;
 if(!dlg.open)dlg.showModal();

 const ttl=Number(csaAttCfg().TOKEN_TTL_SECONDS)||300;
 const tokRes=await CSA_API.issueAttendanceToken(e.id,{
  ttlSeconds:ttl,
  opensAt:e.open,
  closesAt:e.close,
  deactivatePrevious:deactivatePrev,
  previousSessionId:prevSessionId
 });
 if(tokRes.error||!tokRes.data){
  dlg.innerHTML=`<div class="qr-modal-box"><h3>QR Presensi Dinamis</h3><div class="notice">Gagal menerbitkan token: ${E(tokRes.error?.message||"Tidak diketahui")}</div><div class="row" style="margin-top:12px"><button class="ghost" onclick="csxbox.close()">Tutup</button></div></div>`;
  return;
 }
 const sess=tokRes.data;
 const baseUrl=location.href.split("#")[0];
 const link=`${baseUrl}#presensi=${encodeURIComponent(e.id)}&token=${encodeURIComponent(sess.token)}`;
 const modeLabel=sess.source==="supabase"?"Token Server Supabase":"Token Lokal (Fallback)";

 dlg.innerHTML=`
  <div class="qr-modal-box">
   <div class="between" style="margin-bottom:8px">
    <h3 style="margin:0">QR Presensi Dinamis</h3>
    <span class="pill">${E(modeLabel)}</span>
   </div>
   <p class="small muted" style="margin:0 0 8px"><b>${E(e.title)}</b> · ${E(e.date||"-")} · ${E(e.open||"--:--")}–${E(e.close||"--:--")}</p>
   <div class="qr-canvas-wrap" id="csaQrCanvas"><span class="small muted">Menyiapkan kode QR...</span></div>
   <div class="qr-meta">
    <span class="small">Sisa waktu berlaku:</span>
    <b id="csaQrCountdown">--:--</b>
   </div>
   <div class="qr-token-row">
    <code id="csaQrTokenText">${E(sess.token.slice(0,12))}…${E(sess.token.slice(-8))}</code>
    <button type="button" class="ghost" id="csaCopyTokBtn">Salin Token</button>
    <button type="button" class="ghost" id="csaCopyLinkBtn">Salin Tautan</button>
   </div>
   <p class="small muted" style="margin:8px 0 0">${sess.source==="supabase"?"Token divalidasi oleh RPC Supabase dan kedaluwarsa otomatis.":"Mode lokal: token disimpan di browser ini untuk pengujian/cadangan."}</p>
   <div class="row" style="margin-top:12px">
    <button type="button" id="csaRegenQrBtn">Token Baru</button>
    <button type="button" class="secondary" id="csaUseQrBtn">Buka Form Presensi</button>
    <button type="button" class="ghost" id="csaQrClose">Tutup</button>
   </div>
  </div>`;

 el("csaQrClose").onclick=()=>dlg.close();
 el("csaRegenQrBtn").onclick=()=>showQR(e.id,true,sess.sessionId);
 el("csaUseQrBtn").onclick=()=>openAttendance(e.id,sess.token);
 el("csaCopyTokBtn").onclick=()=>copyValue(sess.token,"Token presensi berhasil disalin.");
 el("csaCopyLinkBtn").onclick=()=>copyValue(link,"Tautan presensi berhasil disalin.");

 const expiresMs=Date.parse(sess.expiresAt)||(Date.now()+ttl*1000);
 const tick=()=>{
  const cd=el("csaQrCountdown");
  if(!cd){stopQrTimer();return}
  const left=expiresMs-Date.now();
  if(left<=0){
   cd.textContent="Kedaluwarsa — klik Token Baru";
   cd.style.color="#b93838";
   stopQrTimer();
   return;
  }
  cd.textContent=formatCountdown(left);
  cd.style.color=left<30000?"#b93838":"#1769aa";
 };
 tick();
 csaQrTimer=setInterval(tick,1000);

 const boxQr=el("csaQrCanvas");
 ensureQrLib().then(ok=>{
  if(!el("csaQrCanvas"))return;
  if(ok){
   boxQr.innerHTML="";
   new QRCode(boxQr,{text:link,width:220,height:220,colorDark:"#0e467d",colorLight:"#ffffff"});
  }else{
   boxQr.innerHTML=`<div class="small muted">Pustaka QR tidak dapat dimuat (offline).<br>Gunakan tombol <b>Salin Token</b> atau <b>Salin Tautan</b> di bawah.</div>`;
  }
 });
}
function copyValue(t,msg){
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(t).then(()=>alert(msg)).catch(()=>fallbackCopy(t,msg));
 }else{fallbackCopy(t,msg)}
}
function fallbackCopy(t,msg){
 const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";
 document.body.appendChild(ta);ta.select();
 try{document.execCommand("copy");alert(msg)}catch{alert("Salin manual: "+t)}
 ta.remove();
}
function handleAttendanceHash(){
 const raw=String(location.hash||"");
 if(!raw.startsWith("#presensi="))return;
 const qs=new URLSearchParams(raw.slice(1));
 const eventId=qs.get("presensi"),tok=qs.get("token")||"";
 if(!eventId)return;
 showPage("Absensi dan Presensi");
 setTimeout(()=>openAttendance(eventId,tok),60);
}
el("csxbox").addEventListener("close",stopQrTimer);
window.addEventListener("hashchange",handleAttendanceHash);
function sendSapa(e){e.preventDefault();let f=Object.fromEntries(new FormData(e.target));const chairPhone=csaCon().CHAIR_PHONE||"";let msg=`SAPA PGSD FAMILY%0AKategori: ${encodeURIComponent(f.category)}%0AJudul: ${encodeURIComponent(f.title)}%0AIsi: ${encodeURIComponent(f.body)}%0ANama: ${encodeURIComponent(f.name||"Anonim")}%0ALampiran: ${encodeURIComponent(f.photo||"-")}`;let a=read("sapa",[]);a.push({...f,created:new Date().toLocaleString("id-ID")});save("sapa",a);if(chairPhone)window.open("https://wa.me/"+chairPhone+"?text="+msg,"_blank");render()}
function copyText(t){copyValue(t,"Nomor rekening: "+t)}
el("today").textContent=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});
navBuild();showPage("Dashboard");
if(window.CSA_API&&CSA_API.ready){CSA_API.ready.then(handleAttendanceHash)}else{handleAttendanceHash()}
