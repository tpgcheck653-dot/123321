/* Service worker - Tra cuu thiet bi Long Thanh. Doi VER de ep cap nhat. */
const VER='ltia-v47',CORE='core-'+VER,RUN='run-'+VER;
const SHELL=['./','index.html','css/style.css','js/app.js','js/ase.js','js/chat.js','js/kb.js','js/hvac.js','js/flb.js','js/om.js','js/orgchart.js','js/baocao.js','js/pack.js','js/quanly.js','js/thang.js','assets/logo.jpg','assets/mascot.webp','assets/mascot_full.webp','icons/icon-192.png','manifest.webmanifest'];
const SKIP=/\/(docs|maps|hvac)\/|\.(pdf|bin|mp4|zip|msi|exe)$/i;   /* file nặng: không lưu offline */
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CORE&&k!==RUN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(SKIP.test(u.pathname))return;                       // đi thẳng mạng
  if(r.mode==='navigate'||/\.(html|json|js|css)$/i.test(u.pathname)){   // ưu tiên mạng, rớt mạng dùng bản lưu
   e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(RUN).then(k=>k.put(r,c))}return x}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(RUN).then(k=>k.put(r,c))}return x})));return}
 if(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|unpkg\.com/.test(u.host)){   // thư viện 3D, font
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(RUN).then(k=>k.put(r,c))}return x})))}
});
