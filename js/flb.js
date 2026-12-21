(function(){
/* HVAC > Cầu dẫn FLB: thiết bị ACMV của 32 cầu theo bản vẽ thi công LTIA-5.10-PMU-80000-ABE-SDS-0227E.
   Dữ liệu: data/flb.json; bản vẽ: hvac/flb/pN.webp (N = số trang trong tập bản vẽ); mặt bằng: hvac/flb/map.webp
   Vị trí p = [trang, x nhãn, y nhãn, x thiết bị, y thiết bị] (0..1). Thiếu 2 số cuối = chỉ biết vị trí nhãn. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
const nn=n=>String(n).padStart(2,'0');
const EQN={AHU:'Bộ xử lý không khí AHU',EAF:'Quạt hút gió thải EAF',FCU:'Dàn lạnh FCU'};
const TERM={SFGD:'Miệng gió cấp sàn SFGD',RFGD:'Miệng gió hồi sàn RFGD',S201:'Miệng gió cấp S201',R201:'Miệng gió hồi R201'};
const SVN={SA:'gió cấp',RA:'gió hồi',EA:'gió thải',OA:'gió tươi',FA:'gió tươi',CHWF:'nước lạnh cấp',CHWR:'nước lạnh hồi',CD:'nước ngưng'};
const VLV={GV:'Van cổng GV',AAV:'Van xả khí tự động AAV',BV:'Van BV',PICV:'Van cân bằng PICV','Y-ST':'Lọc chữ Y Y-ST',VCD:'Van chỉnh gió VCD',FD:'Van ngăn cháy FD',MFD:'Van ngăn cháy có động cơ MFD'};
const GR=[['TERM','Miệng gió'],['DUCT','Ống gió'],['BOX','Hộp gió'],['LOUVER','Cửa gió ngoài (louver)'],['GRILLE','Lưới gió'],['PIPE','Ống nước lạnh, nước ngưng'],['VALVE','Van, phụ kiện']];
const TC={A:'#0b63ce',B:'#0a8f7a',C:'#b45309',E:'#7c3aed',F:'#c2255c',G:'#475569'};
const ST=[['','Chưa kiểm tra'],['ok','Đạt'],['bad','Cần xử lý']];
const KEY='flbCheck:v1';let CK={};
try{CK=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const saveCk=()=>{try{localStorage.setItem(KEY,JSON.stringify(CK));return true}catch(e){return false}};
let D=null,loading=null,F=null,L=[],sel=null,V=null,fq='',fst='';
const img=p=>'hvac/flb/p'+p+'.webp';
const load=()=>loading||(loading=fetch('data/flb.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>D=d).catch(e=>{loading=null;throw e}));
const name=o=>{if(o.k)return o.k;
 if(o.c==='TERM')return (TERM[o.s]||o.s)+(o.z?' · '+o.z+' l/s':'');
 if(o.c==='VALVE')return (VLV[o.s]||o.s)+(o.z?' · '+o.z:'');
 if(o.c==='DUCT')return 'Ống '+SVN[o.s]+' '+o.s+' '+o.z;
 if(o.c==='BOX')return 'Hộp '+SVN[o.s]+' '+o.s+' BOX '+o.z;
 if(o.c==='LOUVER')return 'Cửa '+SVN[o.s]+' '+o.s+' LOUVER '+o.z;
 if(o.c==='GRILLE')return 'Lưới gió '+o.s+' '+o.z;
 return 'Ống '+SVN[o.s]+' '+o.s+' '+o.z};
const elev=o=>o.k?(o.e?'BOF='+o.e:''):(o.e||'');
const qty=o=>{if(o.c!=='TERM')return'';const k=o.q.filter(x=>x);return k.length?'Số lượng ghi theo ký hiệu: '+[...new Set(k)].map(x=>x+'x').join(', '):'Số lượng: chưa đọc rõ'};
const items=f=>[...f.eq.map(o=>({...o,g:'EQ'})),...f.it.map(o=>({...o,g:o.c}))].map((o,i)=>({...o,i,id:f.n+'|'+(o.k||[o.c,o.s,o.z,o.e||''].join('|')),_s:nz([name(o),elev(o),(o.raw||[]).join(' '),o.mo].join(' '))}));
const ck=o=>CK[o.id]||{};
const dwg=p=>D.pages[p][0],sheet=p=>'Tờ '+D.pages[p][1];
/* ---------- màn hình chọn cầu ---------- */
function home(){
 F=null;sel=null;V=null;
 const n=D.flb.length;
 $('#fbox').innerHTML=`<div class="sb"><input id="fsq" type="search" autocomplete="off" spellcheck="false" placeholder="Gõ số cầu hoặc mã (FLB 20, AHU-FLB-A15-01)" aria-label="Tìm cầu hoặc mã thiết bị"></div><div id="fsr"></div>
 <p class="hint">Bấm số cầu trên mặt bằng. Kéo ngang để xem hết trên điện thoại.</p>
 <div class="fmapw"><div class="fmap"><img src="hvac/flb/map.webp" alt="Mặt bằng 32 cầu dẫn hành khách FLB" width="2400" height="1183">${D.flb.map((f,i)=>`<button type="button" class="fpin" data-n="${f.n}" style="left:${D.map[i][0]*100}%;top:${D.map[i][1]*100}%;--c:${TC[f.ty[0]]}" aria-label="Cầu FLB ${nn(f.n)} loại ${esc(f.ty)}">${nn(f.n)}</button>`).join('')}</div></div>
 <div class="fgrid">${D.flb.map(f=>`<button type="button" class="fcard" data-n="${f.n}" style="--c:${TC[f.ty[0]]}"><b>FLB ${nn(f.n)}</b><span>Loại ${esc(f.ty)} · khu ${esc(f.z)}</span><small>${prog(f)}</small></button>`).join('')}</div>
 <p class="hint">Nguồn: hồ sơ ${esc(D.src)}, đã duyệt 10/12/2026. ${n} cầu, ${Object.keys(D.pages).length} bản vẽ.</p>`;
 $('#fsq').oninput=e=>{
  const q=nz(e.target.value),r=[];if(q){const m=q.match(/^(?:flb|cau|pbb)?0*(\d{1,2})$/);
   D.flb.forEach(f=>{if(m&&+m[1]===f.n)r.unshift([f,null]);f.eq.forEach(o=>{if(q.length>2&&(nz(o.k).includes(q)||(o.raw||[]).some(x=>nz(x).includes(q))))r.push([f,o])})})}
  $('#fsr').innerHTML=q?(r.length?r.slice(0,24).map(([f,o])=>`<button type="button" class="tcard" data-n="${f.n}"${o?` data-k="${esc(o.k)}"`:''}><span class="tc">${o?esc(o.k):'FLB '+nn(f.n)}</span><small>${o?EQN[o.t]+' · cầu FLB '+nn(f.n):'Loại '+esc(f.ty)+' · khu '+esc(f.z)}${o&&o.raw?' · bản vẽ ghi '+esc(o.raw.join(', ')):''}</small></button>`).join(''):'<div class="empty">Không tìm thấy cầu hoặc mã này.</div>'):''};
}
function prog(f){const a=items(f),d=a.filter(o=>ck(o).s),b=d.filter(o=>ck(o).s==='bad').length;return `${f.eq.length} thiết bị chính · đã kiểm ${d.length}/${a.length}${b?' · '+b+' cần xử lý':''}`}
/* ---------- một cầu ---------- */
function open(n,k){
 F=D.flb.find(f=>f.n===n);if(!F)return;L=items(F);sel=null;fq='';fst='';
 const c=t=>F.eq.filter(o=>o.t===t).length;
 $('#fbox').innerHTML=`<div class="fhd"><button class="btn" type="button" data-f="home">← Mặt bằng</button><div class="fnav"><button class="btn" type="button" data-f="prev" aria-label="Cầu trước">‹</button><button class="btn" type="button" data-f="next" aria-label="Cầu sau">›</button></div></div>
 <div class="ftt"><h2>Cầu FLB ${nn(n)}</h2><span class="tst ok">Loại ${esc(F.ty)}</span></div>
 <dl class="tdl fdl"><dt>Khu thiết bị</dt><dd>${esc(F.z)}</dd><dt>Thiết bị chính</dt><dd>${c('AHU')} AHU, ${c('FCU')} FCU, ${c('EAF')} quạt EAF</dd><dt>Bản vẽ</dt><dd>${F.pg.length} tờ, ${esc(dwg(F.pg[0]))} đến tờ ${F.pg.length}</dd><dt>Kiểm tra</dt><dd id="fprog">${prog(F)}</dd></dl>
 ${notes()}
 <div class="fact"><button class="btn go" type="button" data-f="print">Xuất hồ sơ kèm bản vẽ</button><button class="btn" type="button" data-f="csv">Tải bảng CSV</button></div>
 <div class="fsplit"><div class="fvw"><div class="chips fpg">${F.pg.map(p=>`<button type="button" class="chip" data-p="${p}">${sheet(p)}</button>`).join('')}</div>
  <div class="hvp fvp" tabindex="0" aria-label="Bản vẽ"><div class="hvi"><img alt="" draggable="false"><div class="fdots"></div></div><div class="hld">Đang tải bản vẽ…</div></div>
  <div class="hbar"><button class="btn" data-z="out" type="button" aria-label="Thu nhỏ">−</button><button class="btn" data-z="fit" type="button">Vừa khung</button><button class="btn" data-z="in" type="button" aria-label="Phóng to">+</button><button class="btn" data-z="dots" type="button" aria-pressed="true">Ẩn điểm</button><a class="btn" id="forg" target="_blank" rel="noopener">Ảnh gốc</a></div>
  <div id="fsel" class="fsel" aria-live="polite"></div></div>
 <div class="fls"><div class="sb"><input id="flq" type="search" autocomplete="off" placeholder="Lọc trong cầu này (FCU, 350x500, DN65)" aria-label="Lọc thiết bị"></div><div class="flt" style="grid-template-columns:1fr"><select id="fls" aria-label="Lọc tình trạng"><option value="">Tình trạng: tất cả</option><option value="n">Chưa kiểm tra</option><option value="ok">Đạt</option><option value="bad">Cần xử lý</option></select></div><div id="flist"></div></div></div>`;
 mkView();list();
 $('#flq').oninput=e=>{fq=nz(e.target.value);list()};$('#fls').onchange=e=>{fst=e.target.value;list()};
 const o=k&&L.find(x=>x.k===k);
 if(o)pick(o.i,0);else{showPage(F.pg[0]);info()}
 try{$('#fbox').scrollIntoView({block:'start'})}catch(e){}
}
function notes(){
 const r=F.eq.filter(o=>o.raw),m=F.eq.filter(o=>!o.p.length);if(!r.length&&!m.length)return'';
 return `<div class="fnote"><b>Cần đối chiếu trên bản vẽ</b><ul>${r.map(o=>`<li>${esc(o.k)}: bản vẽ ghi <b>${esc(o.raw.join(', '))}</b>, mã đúng lấy theo danh mục thiết bị.</li>`).join('')}${m.map(o=>`<li>${esc(o.k)}: có trong danh mục nhưng không thấy mã này trên bản vẽ${o.k==='FCU-FLB-A19-06'?'; bản vẽ ghi mã FCU-FLB-A19-05 cho hai dàn lạnh khác nhau':''}.</li>`).join('')}</ul></div>`}
const vis=o=>(!fq||o._s.includes(fq))&&(!fst||(fst==='n'?!ck(o).s:ck(o).s===fst));
function list(){
 const op=new Set($$('#flist details[open]').map(d=>d.dataset.g)),first=!$('#flist details');
 const row=o=>{const s=ck(o).s||'';return `<button type="button" class="frow${sel&&sel.i===o.i?' on':''}" data-i="${o.i}"><i class="fs ${s}" title="${ST.find(x=>x[0]===s)[1]}"></i><span><b>${esc(name(o))}</b><small>${[elev(o),o.k?EQN[o.t]:'',o.p.length?o.p.length+' vị trí':'không có trên bản vẽ'].filter(Boolean).map(esc).join(' · ')}</small></span></button>`};
 let h='';[['EQ','Thiết bị chính'],...GR].forEach(([g,t])=>{const a=L.filter(o=>o.g===g&&vis(o));if(!a.length)return;
  h+=`<details data-g="${g}"${(first?g==='EQ':op.has(g))||fq||fst?' open':''}><summary>${t}<span>${a.length}</span></summary>${a.map(row).join('')}</details>`});
 $('#flist').innerHTML=h||'<div class="empty">Không có mục phù hợp.</div>';
}
function info(){
 const b=$('#fsel');if(!sel){b.innerHTML='<p class="hint">Bấm một thiết bị trong danh sách, hoặc bấm điểm tròn trên bản vẽ.</p>';return}
 const o=sel,p=o.p[o.j||0],c=ck(o),n=o.p.length;
 b.innerHTML=`<div class="fsh"><b>${esc(name(o))}</b>${n>1?`<span class="fnav"><button class="btn" data-f="pp" type="button" aria-label="Vị trí trước">‹</button><em>${(o.j||0)+1}/${n}</em><button class="btn" data-f="pn" type="button" aria-label="Vị trí sau">›</button></span>`:''}</div>
 <p class="hint">${p?esc(dwg(p[0]))+' · '+(o.c==='TERM'?'vòng đỏ là ký hiệu nhóm miệng gió'+(o.q[o.j||0]?', ghi '+o.q[o.j||0]+' cái':', số lượng chưa đọc rõ'):p.length>3?'vòng đỏ là vị trí thiết bị, khung xanh là nhãn':'khung xanh là nhãn, thiết bị nằm ngay tại hoặc cạnh nhãn'):'Không có vị trí trên bản vẽ.'}</p>
 <dl class="tdl">${[['Cao độ',elev(o)],['Model được duyệt',o.mo],['Model theo BOQ',o.boq],['Hồ sơ vật tư',o.hs],['Bản vẽ ghi',o.raw&&o.raw.join(', ')],['Ghi chú',o.gc]].filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>
 <div class="fck" role="group" aria-label="Kết quả kiểm tra">${ST.map(([v,t])=>`<button type="button" class="chip${(c.s||'')===v?' on '+v:''}" data-s="${v}">${t}</button>`).join('')}</div>
 <input id="fnt" class="fnt" maxlength="300" placeholder="Ghi chú kiểm tra" aria-label="Ghi chú kiểm tra" value="${esc(c.t||'')}">${c.d?`<p class="hint">Cập nhật ${esc(c.d)}</p>`:''}`;
 $('#fnt').onchange=e=>setCk({t:e.target.value.trim()});
}
function setCk(x){
 const o=sel;if(!o)return;const c={...ck(o),...x,d:new Date().toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})};
 if(!c.s&&!c.t)delete CK[o.id];else CK[o.id]=c;
 const ok=saveCk();info();list();$('#fprog').textContent=prog(F);
 if(!ok)$('#fsel').insertAdjacentHTML('beforeend','<p class="hint">Trình duyệt không cho lưu, kết quả sẽ mất khi đóng trang.</p>');
}
function pick(i,j){
 const o=L[i];if(!o)return;sel=o;o.j=j||0;info();$$('.frow').forEach(r=>r.classList.toggle('on',+r.dataset.i===i));
 const p=o.p[o.j];if(p)showPage(p[0],p);else V.mark(null);
}
/* ---------- khung xem bản vẽ ---------- */
function mkView(){
 const pane=$('.fvp'),iw=pane.querySelector('.hvi'),im=iw.querySelector('img'),dl=iw.querySelector('.fdots'),ld=pane.querySelector('.hld');
 let s=1,x=0,y=0,s0=1,NW=0,NH=0,pg=null,want=null;const pt=new Map();let d0=0,sd=0,mv=0,down=null;
 const W=()=>pane.clientWidth,H=()=>pane.clientHeight;
 const apply=()=>{iw.style.transform=`translate(${x}px,${y}px) scale(${s})`;iw.style.setProperty('--k',1/s);iw.style.setProperty('--d',(s<s0*2?.55:1)/s)};
 const clamp=()=>{const w=NW*s,h=NH*s;x=w<=W()?(W()-w)/2:Math.min(0,Math.max(W()-w,x));y=h<=H()?(H()-h)/2:Math.min(0,Math.max(H()-h,y))};
 const zoom=(ns,cx,cy)=>{ns=Math.min(Math.max(ns,s0*.95),2);x=cx-(cx-x)*ns/s;y=cy-(cy-y)*ns/s;s=ns;clamp();apply()};
 const fit=()=>{s0=s=Math.min(W()/NW,H()/NH);clamp();apply()};
 const mark=p=>{iw.querySelectorAll('.fring,.flab').forEach(e=>e.remove());if(!p)return;const t=p.length>3?[p[3],p[4]]:null;
  iw.insertAdjacentHTML('beforeend',(sel&&sel.c==='TERM'?'':`<div class="flab" style="left:${p[1]*100}%;top:${p[2]*100}%"></div>`)+(t||(sel&&sel.c==='TERM')?`<div class="hmk fring" style="left:${(t?t[0]:p[1])*100}%;top:${(t?t[1]:p[2])*100}%"></div>`:''));
  const ax=t?(t[0]+p[1])/2:p[1],ay=t?(t[1]+p[2])/2:p[2],sx=t?Math.abs(t[0]-p[1])*NW+360:560,sy=t?Math.abs(t[1]-p[2])*NH+220:340;
  s=Math.min(Math.max(Math.min(W()/sx,H()/sy),s0),1);x=W()/2-ax*NW*s;y=H()/2-ay*NH*s;clamp();apply()};
 const dots=()=>{dl.innerHTML=L.map(o=>o.p.map((p,j)=>p[0]===pg?`<i class="fd ${o.k?'eq':''}" data-i="${o.i}" data-j="${j}" style="left:${(p.length>3?p[3]:p[1])*100}%;top:${(p.length>3?p[4]:p[2])*100}%" title="${esc(name(o))}"></i>`:'').join('')).join('')};
 im.onload=()=>{NW=im.naturalWidth;NH=im.naturalHeight;iw.style.width=NW+'px';iw.style.height=NH+'px';ld.hidden=true;iw.style.visibility='';fit();dots();if(want)mark(want)};
 im.onerror=()=>{ld.hidden=false;ld.textContent='Không tải được bản vẽ. Kiểm tra mạng rồi chọn lại tờ.';pg=null};
 V={mark,show(p,m){want=m;$$('.fpg .chip').forEach(c=>c.classList.toggle('on',+c.dataset.p===p));$('#forg').href=img(p);
   if(p===pg&&NW&&im.complete){if(m)mark(m);else{mark(null);fit()}return}
   pg=p;NW=0;ld.hidden=false;ld.textContent='Đang tải bản vẽ…';iw.style.visibility='hidden';dl.innerHTML='';iw.querySelectorAll('.fring,.flab').forEach(e=>e.remove());im.alt='Bản vẽ '+dwg(p);im.src=img(p)},
  z(a,b){if(a==='in')zoom(s*1.5,W()/2,H()/2);else if(a==='out')zoom(s/1.5,W()/2,H()/2);else if(a==='fit')fit();else if(a==='dots'){const h=dl.classList.toggle('off');b.textContent=h?'Hiện điểm':'Ẩn điểm';b.setAttribute('aria-pressed',!h)}},
  refit(){if(NW)fit(),want&&mark(want)}};
 pane.addEventListener('wheel',e=>{e.preventDefault();const r=pane.getBoundingClientRect();zoom(s*(e.deltaY<0?1.2:1/1.2),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 pane.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){mv=0;down=[e.clientX,e.clientY]}try{pane.setPointerCapture(e.pointerId)}catch(_){}if(pt.size===2){mv=99;const a=[...pt.values()];d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);sd=s}});
 pane.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;
  if(pt.size===1){x+=e.clientX-o[0];y+=e.clientY-o[1];mv=Math.max(mv,Math.hypot(e.clientX-down[0],e.clientY-down[1]));clamp();apply()}
  pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===2){const a=[...pt.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),r=pane.getBoundingClientRect();if(d0)zoom(sd*d/d0,(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top)}});
 const up=e=>{if(!pt.delete(e.pointerId)||e.type!=='pointerup'||mv>7||!NW||dl.classList.contains('off'))return;
  const r=pane.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;let b=null;
  L.forEach(o=>o.p.forEach((p,j)=>{if(p[0]!==pg)return;const q=p.length>3?[p[3],p[4]]:[p[1],p[2]],d=Math.hypot(q[0]*NW*s+x-cx,q[1]*NH*s+y-cy)-(o.k?6:0);if(d<20&&(!b||d<b[0]))b=[d,o.i,j]}));if(b)pick(b[1],b[2])};
 pane.addEventListener('pointerup',up);pane.addEventListener('pointercancel',up);
}
const showPage=(p,m)=>V.show(p,m||null);
/* ---------- xuất ---------- */
const posTxt=o=>[...new Set(o.p.map(p=>D.pages[p[0]][1]))].map(x=>'Tờ '+x).join(', ');
const stTxt=o=>ST.find(x=>x[0]===(ck(o).s||''))[1];
function csv(){
 const q=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'},G=Object.fromEntries([['EQ','Thiết bị chính'],...GR]);
 const r=[['Cầu','Loại cầu','Nhóm','Thiết bị','Cao độ','Model được duyệt','Hồ sơ vật tư','Số vị trí trên bản vẽ','Bản vẽ','Mã ghi trên bản vẽ (nếu khác)','Số lượng miệng gió','Tình trạng','Ghi chú','Cập nhật']];
 L.forEach(o=>r.push(['FLB '+nn(F.n),F.ty,G[o.g],name(o),elev(o),o.mo,o.hs,o.p.length,posTxt(o),(o.raw||[]).join(', '),o.c==='TERM'?o.q.map(x=>x||'?').join(', '):'',stTxt(o),ck(o).t,ck(o).d]));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+r.map(x=>x.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=`HVAC_FLB_${nn(F.n)}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);
}
function print(btn){
 const old=$('#fprint');if(old)old.remove();const G=[['EQ','Thiết bị chính'],...GR],w=document.createElement('div');w.id='fprint';
 const tb=(g,t)=>{const a=L.filter(o=>o.g===g);if(!a.length)return'';const e=g==='EQ';
  return `<h3>${t} (${a.length})</h3><table><thead><tr><th>STT</th><th>Thiết bị</th><th>Cao độ</th>${e?'<th>Model</th><th>Hồ sơ</th>':''}<th>Vị trí</th><th>Tình trạng</th><th>Ghi chú</th></tr></thead><tbody>${a.map((o,i)=>`<tr><td>${i+1}</td><td>${esc(name(o))}${o.raw?`<br><i>Bản vẽ ghi: ${esc(o.raw.join(', '))}</i>`:''}</td><td>${esc(elev(o))}</td>${e?`<td>${esc(o.mo)}</td><td>${esc(o.hs)}</td>`:''}<td>${o.p.length?posTxt(o)+(o.p.length>1?' ('+o.p.length+')':''):'Không có'}</td><td class="${ck(o).s||''}">${stTxt(o)}</td><td>${esc(ck(o).t)}</td></tr>`).join('')}</tbody></table>`};
 const tag=p=>{const seen=new Set();return F.eq.flatMap(o=>o.p.filter(q=>q[0]===p&&q.length>3).map(q=>{const k=o.k+Math.round(q[3]*30)+Math.round(q[4]*20);if(seen.has(k))return'';seen.add(k);return `<b style="left:${q[3]*100}%;top:${q[4]*100}%"></b>`})).join('')};
 w.innerHTML=`<section><header><div><b>CẢNG HÀNG KHÔNG QUỐC TẾ LONG THÀNH</b><br>Đội Cơ điện lạnh · Trung tâm Khai thác ga</div><div>Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}</div></header><h1>HỒ SƠ THIẾT BỊ HVAC · CẦU FLB ${nn(F.n)}</h1><p>Loại ${esc(F.ty)} · Khu ${esc(F.z)} · ${prog(F)}<br>Nguồn: ${esc(D.src)} · ${F.pg.map(dwg).map(esc).join(', ')}</p>${notes()}${G.map(x=>tb(...x)).join('')}<p class="n">Danh sách đọc tự động từ bản vẽ scan. Đối chiếu bản vẽ gốc trước khi dùng cho nghiệm thu hoặc đặt vật tư.</p></section>${F.pg.map(p=>`<section class="d"><p>FLB ${nn(F.n)} · ${esc(dwg(p))} · ${sheet(p)} · Vòng đỏ: AHU, FCU, EAF</p><div><img src="${img(p)}" alt="">${tag(p)}</div></section>`).join('')}`;
 document.body.appendChild(w);const t=btn.textContent;btn.disabled=true;btn.textContent='Đang chuẩn bị bản vẽ…';
 Promise.all([...w.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0)).then(()=>{btn.disabled=false;btn.textContent=t;document.body.classList.add('fprinting');window.print()});
}
window.addEventListener('afterprint',()=>document.body.classList.remove('fprinting'));
/* ---------- sự kiện ---------- */
function click(e){
 const t=e.target;let b;
 if(b=t.closest('[data-n]')){open(+b.dataset.n,b.dataset.k);return}
 if(b=t.closest('.frow')){const i=+b.dataset.i;pick(i,0);if(innerWidth<900)$('.fvw').scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b=t.closest('.fpg .chip')){const p=+b.dataset.p;sel=null;info();$$('.frow.on').forEach(r=>r.classList.remove('on'));showPage(p);return}
 if(b=t.closest('.fck .chip')){setCk({s:b.dataset.s});return}
 if(b=t.closest('[data-z]')){V.z(b.dataset.z,b);return}
 if(b=t.closest('[data-f]')){const f=b.dataset.f;
  if(f==='home')home();else if(f==='prev')open(F.n>1?F.n-1:32);else if(f==='next')open(F.n<32?F.n+1:1);else if(f==='csv')csv();else if(f==='print')print(b);
  else if(sel){const n=sel.p.length;pick(sel.i,((sel.j||0)+(f==='pn'?1:n-1))%n)}}
}
let bound=false;
window.flbOpen=function(n,k){
 const tabs=$$('#htabs .tab');tabs.forEach(t=>t.classList.toggle('on',t.dataset.h==='flb'));$('#hvmain').hidden=true;$('#fbox').hidden=false;
 if(!bound){bound=true;$('#fbox').addEventListener('click',click);let tm;window.addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(F&&V)V.refit()},200)})}
 if(!D)$('#fbox').innerHTML='<p class="hint">Đang tải dữ liệu cầu dẫn…</p>';
 return load().then(()=>{if(n)open(n,k);else if(!F)home()}).catch(()=>{$('#fbox').innerHTML='<div class="empty">Không tải được dữ liệu cầu dẫn. Kiểm tra mạng rồi mở lại tab.</div>'});
};
const tb=$('#htabs');if(tb)tb.onclick=e=>{const b=e.target.closest('.tab');if(!b)return;if(b.dataset.h==='flb')window.flbOpen();else{$$('#htabs .tab').forEach(t=>t.classList.toggle('on',t===b));$('#fbox').hidden=true;$('#hvmain').hidden=false}};
})();
