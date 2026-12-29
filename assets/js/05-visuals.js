// 05 — Aset foto asli, fallback gambar & tampilan akhir
const csxWP="assets/wallpaper.jpg",EMB={
  "1tamgW3ZSJFrwMVgg8RCPAaCm7ij3KFUb":"assets/qris/qris.jpg",
  "1_RqmPjP7vWALBtPm80A0Y3ZitlYSjXxs":"assets/logos/fitk.png",
  "1-Kd6vucYm8d_y9WXoN1iLxO6gkBz9PJW":"assets/gallery/prestasi.jpg"
};
const csxSwap=u=>{const id=Object.keys(EMB).find(k=>u.includes(k));return id?EMB[id]:u};
assets.wallpaper=csxWP;assets.qris=EMB["1tamgW3ZSJFrwMVgg8RCPAaCm7ij3KFUb"];assets.fitk=csxLogos[3][1]=EMB["1_RqmPjP7vWALBtPm80A0Y3ZitlYSjXxs"];
const st=document.createElement("style");st.textContent=`body::before{background:linear-gradient(#0b3a6b55,#dbeaf680),url("${csxWP}") center bottom/cover no-repeat}`;document.head.appendChild(st);
Object.assign(groupPhotos,{"BPH":"1Xsren8wqAVP87Ni3W76IWnUq2mLL_eOg","Sosial Kemasyarakatan":"1GcRW2jwgMUB1j6RaRZtdI8ZtYutNJgbB","PSDM":"1kuE3wWhc81KvrkiG-pAK61bO5W5r0qON","Pendidikan":"1sMauV_KCKgPD4O2VUomjTat207tWCh0p","Minat dan Bakat":"1rDBAHzXs306-CDLcjxNcAXst9BzFRtQU","Media dan Komunikasi":"1xXn0oGLuApASGK6xpwRHnWrNvT5OsiHM","Kewirausahaan":"1uxK7imjZVoq5vaIIWBfRj6b2M3_yH9NS","Keagamaan":"1e8j1cwslftCVBb2M6Tjl_fF2MyYphz0o"});
// Ganti semua gambar Drive yang fotonya sudah ada di file
const swap=()=>document.querySelectorAll("img").forEach(i=>{const u=i.getAttribute("src")||"";if(i.alt==="FITK"&&u!==assets.fitk){i.src=assets.fitk;i.style.display="";return}if(u.startsWith("http")&&csxSwap(u)!==u){i.src=csxSwap(u);i.style.display=""}});
// Satu-satunya MutationObserver untuk mengganti foto Drive dengan aset lokal
new MutationObserver(swap).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
// Satu-satunya listener error global gambar: keterangan .csx + fallback Drive/assets
document.addEventListener("error",e=>{
  const t=e.target;
  if(t.classList&&t.classList.contains("csx"))t.outerHTML=`<p class="muted small">Gambar belum dapat dimuat. <a href="${E(t.src)}" target="_blank" rel="noopener">Buka tautan</a></p>`;
  if(t.tagName!=="IMG"||!t.isConnected)return;
  const u=t.getAttribute("src")||"",a=alt(u),id=(u.match(/\/d\/([\w-]+)=/)||[])[1];
  const nx=a||LOCAL[id];
  if(nx){e.stopImmediatePropagation();t.onerror=null;t.removeAttribute("onerror");t.src=nx}
},true);
function renderVisuals(prev){return function(){prev();const c=el("content");
if(current==="Dashboard")c.insertAdjacentHTML("afterbegin",`<div class="hero2"><img src="${csxWP}" alt="Keluarga besar HIMA PGSD Universitas Alma Ata"><div><h2>CAKRA SABHA CONNECT</h2><p>One Platform. One Community. One Purpose.</p></div></div>`);
if(current==="Keuangan HIMA"){const qh=csaFin().QRIS_HOLDER||"";if(qh)c.querySelector(".qrbig")?.insertAdjacentHTML("afterend",`<p style="text-align:center">Nama penerima di QRIS: <b>${E(qh)}</b></p>`)}}};
render=renderVisuals(render);
render();swap();
