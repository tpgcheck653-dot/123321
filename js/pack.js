/* Doc anh ban ve tu cac file goi maps/pack_NN.bin.
   Lay tung anh bang HTTP Range; neu Range loi / bi trinh duyet (iPhone, Zalo) hoac proxy lam hong du lieu
   thi tai ca goi (<= 24 MB) roi cat. Co kiem tra dinh dang anh va thu lai. */
(function(){
const FULL={};
const okImg=function(buf,t){if(!buf||buf.byteLength<12)return false;const u=new Uint8Array(buf,0,12);
 if(t==='webp')return u[0]===82&&u[1]===73&&u[2]===70&&u[3]===70&&u[8]===87&&u[9]===69&&u[10]===66&&u[11]===80;
 if(t==='png')return u[0]===137&&u[1]===80;return u[0]===255&&u[1]===216};
function prog(t){try{window.mapProgress&&window.mapProgress(t)}catch(e){}}
async function whole(f){if(FULL[f])return FULL[f];
 let last;for(let i=0;i<2;i++){const ac=typeof AbortController!=='undefined'?new AbortController():null,tm=ac&&setTimeout(function(){ac.abort()},150000);
  try{const r=await fetch(f,{cache:'no-store',signal:ac&&ac.signal});if(!r.ok)throw new Error('HTTP '+r.status);
   const tot=+r.headers.get('content-length')||0;let buf;
   if(r.body&&r.body.getReader&&tot){const rd=r.body.getReader(),parts=[];let got=0;for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;prog('Đang tải bản vẽ '+Math.round(got*100/tot)+'%')}
    const all=new Uint8Array(got);let o=0;parts.forEach(function(q){all.set(q,o);o+=q.length});buf=all.buffer}
   else buf=await r.arrayBuffer();
   clearTimeout(tm);FULL[f]=buf;return buf}catch(e){clearTimeout(tm);last=e}}
 throw last}
async function slice(pk,t){const k=t||'jpeg',TYPE='image/'+k;
 const f='maps/pack_'+String(pk[0]).padStart(2,'0')+'.bin',a=pk[1],n=pk[2];
 if(FULL[f])return new Blob([FULL[f].slice(a,a+n)],{type:TYPE});
 try{const ac=typeof AbortController!=='undefined'?new AbortController():null,tm=ac&&setTimeout(function(){ac.abort()},15000);const r=await fetch(f,{headers:{Range:'bytes='+a+'-'+(a+n-1)},signal:ac&&ac.signal});clearTimeout(tm);
  if(r.status===206){const b=await r.arrayBuffer();if(b.byteLength===n&&okImg(b,k))return new Blob([b],{type:TYPE})}
 }catch(e){}
 const buf=await whole(f);const b=buf.slice(a,a+n);if(!okImg(b,k))throw new Error('du lieu anh khong hop le');
 return new Blob([b],{type:TYPE})}
window.mapUrl=function(m){
 if(m.src)return Promise.resolve(m.src);
 if(!m.pk)return Promise.resolve(m.file);
 return m._u||(m._u=slice(m.pk,m.t).then(function(b){return URL.createObjectURL(b)}).catch(function(e){m._u=null;throw e}));
};
})();
