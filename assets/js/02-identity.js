// 02 — Identitas visual, logo, menu Prestasi & zoom gambar
assets.fitk="assets/logos/fitk.png";
assets.akreditasi="assets/logos/akreditasi.png";
const csxLogos=[["Universitas Alma Ata",assets.alma],["HIMA PGSD",assets.hima],["Cakra Sabha",assets.cakra],["FITK",assets.fitk],["Akreditasi Unggul PGSD",assets.akreditasi]];
const csxDocs=[["Stand pertama 2026","1mN38ztTdVHatHcjD35tAQPdoc8YECbNf"],["Sertifikat SAKRAB 2026","1v_tiy-g2nm9SlXfSP1QrcJ9zbLNu3b5m"],["PGSD FUN WALK","1DlvtYBdRfHWQ8pgXKKCmul7bV06VW8wF"],["Foto ID Card","1Pg1wta9v6DYB4MEi53s5XWPSs0bCHeMW"],["Foto Divisi","1HaavKW2GatRIZsP8zCXYzlf9fy1HHzl_"],["Foto Bersama","1NARshXHfOLgolfuZxz9WDBQIFc3KygzI"],["Rapat Evaluasi","1EP3s6Zn6ygrWklme7QCdXcZQk-winpUd"],["Bakti Sosial di Panti Asuhan","1_xROQwHhuT0cricZtUdEsOAPvA-vXUwY"],["Bakti Sosial dan SIKRAB HIMA PGSD 2026","16YX__ml5SSdDHSfs1Ge9f95n1AI2EC7u"],["Talkshow PGSD dan PGMI 2026","1p5iv52Z3VO2qfVmzKHnuKcZ-A4Avw6m7"]];
const csxFig=(n,u)=>`<figure><img class="csx" src="${u}" alt="${n}" loading="lazy"><figcaption><b>${n}</b></figcaption></figure>`;
const csxGroups=()=>card("Foto Pengurus dan Divisi",`<div class="csxgrid">${Object.entries(groupPhotos).map(([n,id])=>csxFig(n,drive(id))).join("")}</div>`);
const csxLogoCard=()=>card("Logo dan Identitas",`<div class="csxlogos">${csxLogos.map(([n,u])=>csxFig(n,u)).join("")}</div>`);

const csxEmbed={cakra:"assets/logos/cakra-sabha.png",alma:"assets/logos/alma-ata.png",hima:"assets/logos/hima-pgsd.png"};
Object.entries(csxEmbed).forEach(([k,v])=>{const old=assets[k];assets[k]=v;document.querySelectorAll("img").forEach(i=>{if(i.getAttribute("src")===old){i.src=v;i.style.display=""}})});
// Banner: tambah FITK, Akreditasi, dan tulisan; dibuat menyambung tanpa jeda
(()=>{const m=el("marquee"),extra=[["FITK",assets.fitk],["AKREDITASI UNGGUL PGSD",assets.akreditasi]].map(([n,u])=>`<span>${n}</span><img src="${u}" alt="${n}">`).join("");
const half=`<div class="csxhalf">${m.innerHTML}${extra}<span>CAKRA SABHA CONNECT — HIMA PGSD UNIVERSITAS ALMA ATA.</span></div>`;m.innerHTML=half+half})();

menus.splice(menus.findIndex(x=>x[0]==="Galeri dan Dokumentasi")+1,0,["Prestasi HIMA PGSD","◆"]);
function renderIdentity(prev){return function(){
 if(current==="Prestasi HIMA PGSD"){el("content").innerHTML=pageHead(current,"Capaian HIMA PGSD")+card("6 Winner Alma Ata Fest 2026",`<div class="csxgrid">${csxFig("6 Winner Alma Ata Fest 2026",drive("1-Kd6vucYm8d_y9WXoN1iLxO6gkBz9PJW"))}</div><p>Tahun 2026</p><a href="https://drive.google.com/file/d/1-Kd6vucYm8d_y9WXoN1iLxO6gkBz9PJW/view" target="_blank" rel="noopener">Buka foto asli</a>`);return}
 prev();
 let add="";
 if(current==="Dashboard"||current==="Profil HIMA")add=csxLogoCard();
 if(current==="Data Anggota")add=csxGroups();
 if(current==="Galeri dan Dokumentasi")add=card("Video SAKRAB",`<iframe src="https://drive.google.com/file/d/1aa2pxyya_MkwKL0YJOSneM3gq5RPE9oI/preview" style="width:100%;aspect-ratio:16/9;border:0" allow="fullscreen" title="Video SAKRAB"></iframe><a href="https://drive.google.com/file/d/1aa2pxyya_MkwKL0YJOSneM3gq5RPE9oI/view" target="_blank" rel="noopener">Buka di Google Drive</a>`)+card("Galeri Kegiatan",`<div class="csxgrid">${csxDocs.map(([n,id])=>csxFig(n,drive(id))).join("")}</div>`)+csxGroups();
 if(add)el("content").insertAdjacentHTML("beforeend",`<div class="grid csxwrap">${add}</div>`);
}};
render=renderIdentity(render);
// Klik gambar untuk memperbesar
document.addEventListener("click",e=>{const t=e.target;if(t.tagName!=="IMG"||!t.closest("#content"))return;const b=el("csxbox");b.innerHTML=`<img src="${E(t.src)}" alt=""><a href="${E(t.src)}" target="_blank" rel="noopener">Buka gambar asli</a> &nbsp; <button onclick="csxbox.close()">Tutup</button>`;b.showModal()});
// Listener error gambar digabungkan di 05-visuals.js (tidak dipasang ganda)
navBuild();showPage(current);
