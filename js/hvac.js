(function(){
/* Hệ thống HVAC (AHU, FCU, quạt): tra cứu thông số và vị trí trên bản vẽ. Dữ liệu: data/hvac.json; bản vẽ: hvac/pages/hX_Y.webp */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const FLN={PIT:'Tầng hầm kỹ thuật (PIT)',GF:'Tầng trệt (GF)','1F':'Tầng 1','2F':'Tầng 2','3F':'Tầng 3','4F':'Tầng 4',FLB:'Cầu ống lồng (FLB)'};
const FLO=['PIT','GF','1F','2F','3F','4F','FLB'],TYO=['AHU','FCU','Quạt'];
const LIM=60;
let R=[],P={},loaded=null,built=false,lim=LIM,cur=null,vw=null;
const src=k=>k.startsWith('rl:')?'hvac/room/p'+k.slice(3)+'.webp':k.startsWith('pump:')?'hvac/pump/'+k.slice(5)+'.webp':k.startsWith('ahu:')?'hvac/ahu/'+k.slice(4)+'.webp':'hvac/pages/h'+k.replace(':','_')+'.webp';
const ptitle=k=>{const p=P[k]||[];return {no:p[0]||k,vn:p[1]||'',en:p[2]||''}};
function load(){if(!loaded)loaded=fetch('data/hvac.json').then(r=>r.json()).then(d=>{R=d.rows;P=d.pages;window.HVD={sensors:d.sensors,docs:d.docs,acmv:d.acmv,ar:d.ar||{}};R.forEach((r,i)=>{r.i=i;r._s=nz([r.k,r.mo,r.boq,r.hs,r.kv,r.t].concat((r.rm||[]).map(m=>m.r+' '+m.z+' '+m.c)).join(' '))})});return loaded}
function filt(){
 const q=nz($('#hq').value),t=$('#hty').value,f=$('#hfl').value,l=$('#hlo').value;
 return R.filter(r=>(!t||r.t===t)&&(!f||r.fl===f)&&(!l||(l==='y')===(r.p.length>0))&&(!q||r._s.includes(q)));
}
function opts(){
 const cnt=(k,v)=>R.filter(r=>r[k]===v).length,y=R.filter(r=>r.p.length).length;
 $('#hty').innerHTML='<option value="">Loại: tất cả</option>'+TYO.filter(v=>cnt('t',v)).map(v=>`<option value="${esc(v)}">${esc(v)} · ${cnt('t',v)}</option>`).join('');
 $('#hfl').innerHTML='<option value="">Tầng: tất cả</option>'+FLO.filter(v=>cnt('fl',v)).map(v=>`<option value="${esc(v)}">${esc(FLN[v])} · ${cnt('fl',v)}</option>`).join('');
 $('#hlo').innerHTML=`<option value="">Vị trí trên bản vẽ: tất cả</option><option value="y">Đã tìm thấy · ${y}</option><option value="n">Chưa tìm thấy · ${R.length-y}</option>`;
}
function card(r){return `<button type="button" class="tcard" data-i="${r.i}"><span class="tc">${esc(r.k)}</span> <span>· ${esc(r.t)}</span> ${r.p.length?`<span class="tst ok">${r.p.length} bản vẽ</span>`:roomPages(r).length?'<span class="tst ok">Có vị trí phòng AHU</span>':'<span class="tst wait">Chưa thấy trên bản vẽ</span>'}<small>${esc(FLN[r.fl]||r.fl)}${r.kv&&r.kv!==r.fl?' · '+esc(r.kv):''}${(r.rm||[]).length&&!(r.rm||[]).some(m=>m.r===r.kv)?' · phòng '+esc(r.rm.map(m=>m.r).join(', ')):''}</small><small>${esc(r.mo||r.boq||'')}${r.q!=null?' · SL '+esc(r.q):''}</small></button>`}
function reveal(el){try{const r=el.getBoundingClientRect();if(r.top<0||r.top>innerHeight-120){window.__keep=Date.now();window.scrollTo(0,scrollY+r.top-70)}}catch(e){}}
function list(){
 cur=null;vw=null;const rows=filt();
 $('#hcnt').textContent=rows.length.toLocaleString('vi')+' / '+R.length.toLocaleString('vi')+' thiết bị';
 $('#hres').innerHTML=rows.length?rows.slice(0,lim).map(card).join('')+(rows.length>lim?`<button type="button" class="btn" id="hmore" style="margin:8px 0">Xem thêm (còn ${(rows.length-lim).toLocaleString('vi')})</button>`:''):'<div class="empty">Không có thiết bị phù hợp.</div>';
}
const kv=a=>a.filter(x=>x[1]!=null&&x[1]!=='').map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('');
const PRI=t=>/^PHÂN VÙNG/i.test(t.vn)?2:/^MẶT BẰNG/i.test(t.vn)?1:0;
function sortPages(r){return r.p.map(([k,pts])=>({k,pts,t:ptitle(k)})).sort((a,b)=>PRI(b.t)-PRI(a.t))}
const AR=()=>(window.HVD&&HVD.ar)||{};
function roomPages(r){const a=AR(),seen=new Set(),o=[];(r.rm||[]).forEach(m=>{const q=a[m.r];if(!q||!q.pg||seen.has(m.r))return;seen.add(m.r);o.push({k:'ahu:'+q.pg,pts:[[q.x,q.y]],t:{no:'Phòng '+m.r,vn:'Vị trí phòng AHU '+m.r+' trên bản vẽ tổng thể '+(FLN[q.fl]||q.fl),en:(P['ahu:'+q.pg]||[])[0]||''}});layPg(m.r).forEach(x=>o.push(x))});return o}
function layPg(rm){const q=AR()[rm]||{};return (q.lay||[]).map((n,i)=>({k:'rl:'+n,pts:[],t:{no:'Bản vẽ phòng '+rm+((q.lay.length>1)?' ('+(i+1)+')':''),vn:'Mặt bằng phòng kỹ thuật '+rm+', góc nhìn 3D và mặt cắt',en:'Technical room layout'}}))}
function roomKv(r){const a=AR();return (r.rm||[]).flatMap((m,j)=>{const q=a[m.r]||{},pre=r.rm.length>1?' ('+(j+1)+')':'';return [['Phòng AHU'+pre,m.r+(q.stand?' · cầu ống lồng '+q.stand:'')+(q.pump?' · phòng bơm':'')],['Zone / nhà thầu'+pre,[m.z,m.c].filter(Boolean).join(' · ')],['Tồn tại cần xử lý'+pre,m.n],['Xác nhận'+pre,m.f]]})}
function roomView(rm){
 const a=AR()[rm];if(!a)return;cur=null;
 const rows=R.filter(r=>(r.rm||[]).some(m=>m.r===rm)),pg=a.pg?[{k:'ahu:'+a.pg,pts:[[a.x,a.y]],t:{no:'Phòng '+rm,vn:'Vị trí phòng AHU '+rm+' trên bản vẽ tổng thể '+(FLN[a.fl]||a.fl),en:(P['ahu:'+a.pg]||[])[0]||''}}]:[];
 layPg(rm).forEach(x=>pg.push(x));
 const ct=[...new Set(rows.flatMap(r=>r.rm.filter(m=>m.r===rm).map(m=>[m.z,m.c].filter(Boolean).join(' · '))))].join(' ; ');
 const cnt=t=>rows.filter(r=>r.t===t).length;
 let h=`<div class="tdet"><button class="btn back" type="button" id="hback">← Danh sách thiết bị HVAC</button><div class="tc">${esc(rm)} ${a.pg?'<span class="tst ok">Có trên bản vẽ</span>':'<span class="tst wait">Không có trên bản vẽ tổng thể</span>'}</div><h2>${a.pump?'Phòng bơm':'Phòng kỹ thuật AHU'} · ${esc(FLN[a.fl]||a.fl)}</h2><dl class="tdl">${kv([['Phòng',rm],['Tầng',FLN[a.fl]||a.fl],['Zone / nhà thầu',ct],['Trục',a.gl],['Cầu ống lồng',a.stand],['Số thiết bị trong phòng',rows.length],['AHU / quạt',cnt('AHU')+' AHU, '+cnt('Quạt')+' quạt']])}</dl>`;
 h+='<h3>Vị trí phòng trên bản vẽ</h3>'+(pg.length?(pg.length>1?`<div class="chips" id="hpg">${pg.map((x,j)=>`<button type="button" class="chip${j?'':' on'}" data-j="${j}">${esc(x.t.no)}<small>${esc(x.t.vn)}</small></button>`).join('')}</div>`:'')+'<div id="hvw"></div><p class="hint">Phòng được khoanh và nhấp nháy ở đầu mũi tên chỉ từ nhãn phòng. Kéo để di chuyển, cuộn hoặc chụm hai ngón để phóng to.</p>':'<p class="hint">Phòng này không có nhãn trên bản vẽ tổng thể.</p>');
 h+=`<h3>Thiết bị trong phòng · ${rows.length}</h3><div>${rows.map(card).join('')}</div></div>`;
 $('#hres').innerHTML=h;$('#hcnt').textContent='';$('#hback').onclick=list;
 if(pg.length){openVw(pg,0);const hp=$('#hpg');if(hp)hp.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;document.querySelectorAll('#hpg .chip').forEach(c=>c.classList.toggle('on',c===b));openVw(pg,+b.dataset.j)}}
 reveal($('#hres'));
}
function roomPanel(){
 if($('#hrooms')||!window.HVD)return;const a=AR(),ks=Object.keys(a);if(!ks.length)return;
 const g={};ks.forEach(k=>(g[a[k].fl]=g[a[k].fl]||[]).push(k));
 const root=document.createElement('div');root.id='hrooms';
 root.innerHTML=`<details class="hd"><summary>Phòng kỹ thuật AHU · ${ks.length} phòng</summary><p class="hint">Bấm một phòng để xem thiết bị trong phòng và vị trí phòng trên bản vẽ tổng thể.</p>${FLO.filter(f=>g[f]).map(f=>`<h3>${esc(FLN[f])}</h3><div class="chips">${g[f].sort().map(k=>`<button type="button" class="chip" data-rm="${esc(k)}">${esc(k)}<small>${a[k].n||0} thiết bị${a[k].pg?'':' · không có trên bản vẽ'}</small></button>`).join('')}</div>`).join('')}</details>`;
 const ref=$('#hdocs')||$('#sys-hvac .sb');ref.parentNode.insertBefore(root,ref);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const a=AR()[b.dataset.rm];if(a&&a.pumpRoom)pumpLoad().then(()=>pumpView(b.dataset.rm));else roomView(b.dataset.rm)});
}

/* ===== Vị trí thực tế: tên khu vực theo bản vẽ kiến trúc (Architecture-2) ===== */
const ZN={GF:['2:5','2:6','2:7'],'1F':['2:8','2:9','2:10'],'2F':['2:11','2:12','2:13'],'3F':['2:14','2:15']};
let AA=null;
function areaLoad(){return AA?Promise.resolve(AA):fetch('data/areas.json').then(r=>r.json()).then(a=>{a.forEach(r=>r._s=nz([r.c,r.en,r.vn,r.f].join(' ')));return AA=a})}
function areaView(i){
 const r=AA[i];if(!r)return;cur=null;
 const pg=(ZN[r.f]||[]).map(k=>({k,pts:[],t:ptitle(k)}));
 let h=`<div class="tdet"><button class="btn back" type="button" id="hback">← Danh sách thiết bị HVAC</button><div class="tc">${esc(r.vn||r.en)} <span class="tst ok">${esc(FLN[r.f]||r.f)}</span></div>`;
 h+=`<dl class="tdl">${kv([['Tên tiếng Việt',r.vn],['Tên tiếng Anh',r.en],['Mã phòng kiến trúc',r.c],['Tầng',FLN[r.f]||r.f],['Ô mặt bằng',String(r.s).padStart(2,'0')],['Diện tích',r.a?r.a.toLocaleString('vi')+' m²':''],['Bản vẽ kiến trúc','Architecture-2, trang '+r.p]])}</dl>`;
 h+='<h3>Phân vùng HVAC của tầng này</h3>';
 if(pg.length)h+=`<div class="chips" id="hpg">${pg.map((x,j)=>`<button type="button" class="chip${j?'':' on'}" data-j="${j}">${esc(x.t.no)}<small>${esc(x.t.vn)}</small></button>`).join('')}</div><div id="hvw"></div><p class="hint">Bản vẽ phân vùng HVAC cùng tầng, mỗi màu là vùng phục vụ của một AHU ghi trên bản vẽ. Chưa gắn riêng AHU cho từng phòng.</p>`;
 else h+='<p class="hint">Tầng này chưa có bản vẽ phân vùng HVAC.</p>';
 h+='</div>';$('#hres').innerHTML=h;$('#hcnt').textContent='';$('#hback').onclick=list;
 if(pg.length){openVw(pg,0);$('#hpg').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;document.querySelectorAll('#hpg .chip').forEach(c=>c.classList.toggle('on',c===b));openVw(pg,+b.dataset.j)}}
 reveal($('#hres'));
}
function areaPanel(){
 if($('#hareas')||!window.HVD)return;
 const root=document.createElement('div');root.id='hareas';
 root.innerHTML=`<details class="hd"><summary>Vị trí thực tế · tên khu vực theo bản vẽ kiến trúc</summary><p class="hint">Tên phòng và khu vực lấy từ bản vẽ kiến trúc (Architecture-2). Gõ tên (ví dụ "sảnh", "check-in", "miễn thuế") hoặc mã phòng (ví dụ GF-02-12), bấm một dòng để xem tờ phân vùng HVAC của tầng đó. Phần phân vùng AHU ở trên vẫn lấy theo bản vẽ phân vùng HVAC.</p><div class="sb"><input id="haq" type="search" autocomplete="off" spellcheck="false" placeholder="Tên khu vực, ví dụ: sảnh, hành lang, miễn thuế" aria-label="Tên khu vực"></div><div class="chips" id="haf"></div><p class="hint" id="hacnt"></p><div id="hal"></div></details>`;
 const ref=$('#hdocs')||$('#sys-hvac .sb');ref.parentNode.insertBefore(root,ref);
 let fl='',lm=40;
 const draw=()=>areaLoad().then(A=>{
  const q=nz($('#haq').value),f=A.filter(r=>(!fl||r.f===fl)&&(!q||r._s.includes(q)));
  $('#haf').innerHTML=['',...['GF','1F','2F','3F'].filter(x=>A.some(r=>r.f===x))].map(x=>`<button type="button" class="chip${x===fl?' on':''}" data-f="${x}">${x?esc(FLN[x]):'Tất cả tầng'}</button>`).join('');
  $('#hacnt').textContent=f.length.toLocaleString('vi')+' / '+A.length.toLocaleString('vi')+' khu vực';
  $('#hal').innerHTML=f.slice(0,lm).map(r=>`<button type="button" class="tcard" data-ai="${A.indexOf(r)}"><span class="tc">${esc(r.vn||r.en)}</span> <span>· ${esc(r.en&&r.vn?r.en:'')}</span> <span class="tst ok">${esc(r.f)}</span><small>${esc(r.c)}${r.a?' · '+r.a.toLocaleString('vi')+' m²':''}</small></button>`).join('')+(f.length>lm?`<button type="button" class="btn" id="hamore" style="margin:8px 0">Xem thêm (còn ${(f.length-lm).toLocaleString('vi')})</button>`:'');
 });
 root.querySelector('details').addEventListener('toggle',e=>{if(e.target.open)draw()});
 let tm;$('#haq').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{lm=40;draw()},180)});
 root.addEventListener('click',e=>{const c=e.target.closest('[data-f]');if(c){fl=c.dataset.f;lm=40;draw();return}
  if(e.target.closest('#hamore')){lm+=40;draw();return}
  const b=e.target.closest('[data-ai]');if(b)areaLoad().then(()=>areaView(+b.dataset.ai))});
}

/* ===== Phòng bơm ===== */
let PM=null;
function pumpLoad(){return PM?Promise.resolve(PM):fetch('data/pump.json').then(r=>r.json()).then(d=>PM=d)}
function pumpView(id,tag){
 const rm=PM.rooms.find(r=>r.id===id);if(!rm)return;cur=null;const S=PM.spec,C=S.common;
 const base={k:'pump:'+rm.pg,pts:[],t:{no:'Bản vẽ phòng '+rm.id,vn:'Mặt bằng, mặt cắt và góc nhìn 3D phòng bơm '+rm.id,en:'Technical room layout'}};
 const all=[].concat(...rm.pumps.map(p=>p.pts));
 const pg=[Object.assign({},base,{pts:tag?(rm.pumps.find(p=>p.tag===tag)||{pts:[]}).pts:all})].concat(S.scans.map((s,i)=>({k:'pump:'+s.k,pts:[],t:{no:'Thông số bơm '+(i+1),vn:s.t,en:''}})));
 const grp=[...new Set(rm.pumps.map(p=>p.g))];
 let h=`<div class="tdet"><button class="btn back" type="button" id="hback">← Danh sách thiết bị HVAC</button><div class="tc">${esc(rm.id)} <span class="tst ok">Phòng bơm</span></div><p>${esc(rm.name)}</p>`;
 h+=`<dl class="tdl">${kv([['Tầng',FLN[rm.fl]],['Trục',rm.grid],['Nhóm bơm',rm.set+' · bơm nước lạnh thứ cấp'],['Số bơm',rm.pumps.length+' (mỗi cặp 1 chạy, 1 dự phòng)'],['Hãng / xuất xứ',C.brand+' · '+C.origin],['Loại bơm',C.type],['Động cơ',C.motor],['Áp suất làm việc',C.press],['Tiêu chuẩn',C.std]])}</dl>`;
 h+='<h3>Bản vẽ phòng bơm và thông số</h3><div class="chips" id="hpg">'+pg.map((x,j)=>`<button type="button" class="chip${j?'':' on'}" data-j="${j}">${esc(x.t.no)}<small>${esc(x.t.vn)}</small></button>`).join('')+'</div><div id="hvw"></div><p class="hint">Chấm đỏ là vị trí bơm được chọn trên bản vẽ (mặt bằng, mặt cắt, 3D). Bảng thông số là bản scan hồ sơ bơm, bấm tab để xem.</p>';
 h+='<h3>Mô hình 3D bơm</h3><div class="chips" id="h3g">'+grp.map((g,j)=>`<button type="button" class="chip${j?'':' on'}" data-g="${esc(g)}">SCWP-${esc(g)}<small>${PM.spec.groups[g].kw} kW · ${PM.spec.groups[g].q} L/s</small></button>`).join('')+'<button type="button" class="chip" id="h3p">Cặp chạy + dự phòng<small>xem 2 bơm</small></button><button type="button" class="chip" id="h3o">Đường ống nối<small>bật / tắt</small></button></div><div id="h3d" class="p3d"></div><p class="hint">Mô hình minh họa dựng theo thông số và hình dạng bơm trong bản vẽ 3D (cỡ cửa hút/đẩy, công suất động cơ). Bơm chạy màu xanh đậm, bơm dự phòng màu nhạt hơn. Không phải hình học chính xác của hãng.</p>'+'<h3>Danh sách bơm</h3>'+grp.map(g=>{const s=S.groups[g];return `<div class="pcard"><span class="tc">SCWP-${esc(g)}</span> <span>· ${s.q} L/s · ${s.h} mH₂O · ${s.kw} kW</span><small>${esc(s.md)} · ${s.rpm} v/ph · vỏ ${esc(s.cs.toLowerCase())} · hồ sơ STT ${s.it}, phụ lục 07 trang ${String(s.pg).padStart(4,'0')}</small><div class="chips" style="margin-top:6px">${rm.pumps.filter(p=>p.g===g).map(p=>`<button type="button" class="chip${p.tag===tag?' on':''}" data-pt="${esc(p.tag)}">${esc(p.tag)}<small>${p.role}${p.pts.length?' · '+p.pts.length+' vị trí':''}</small></button>`).join('')}</div></div>`}).join('');
 h+='</div>';$('#hres').innerHTML=h;$('#hcnt').textContent='';$('#hback').onclick=list;
 openVw(pg,0);$('#hpg').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;document.querySelectorAll('#hpg .chip').forEach(c=>c.classList.toggle('on',c===b));openVw(pg,+b.dataset.j)};
 {let pair=false,pipes=false,gsel=grp[0],inst=null;const draw=()=>{const g=S.groups[gsel];if(!window.Pump3D)return;Pump3D.mount($('#h3d'),g,{pair,pipes,role:'SCWP-'+gsel,title:'SCWP-'+gsel+' · '+g.md}).then(i=>inst=i).catch(()=>{$('#h3d').innerHTML='<p class="hint">Thiết bị này không hỗ trợ 3D (WebGL).</p>'})};
 $('#h3g').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(b.id==='h3p'){pair=!pair;b.classList.toggle('on',pair)}else if(b.id==='h3o'){pipes=!pipes;b.classList.toggle('on',pipes)}else{gsel=b.dataset.g;document.querySelectorAll('#h3g [data-g]').forEach(c=>c.classList.toggle('on',c===b))}draw()};draw();}
 $('#hres').querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>pumpView(id,b.dataset.pt));
 reveal($('#hres'));
}
function pumpPanel(){
 if($('#hpump'))return;
 pumpLoad().then(d=>{
  if($('#hpump'))return;const root=document.createElement('div');root.id='hpump';
  root.innerHTML=`<details class="hd"><summary>Phòng bơm · ${d.rooms.length} phòng</summary><p class="hint">Bơm nước lạnh thứ cấp SCWP đặt tại hai phòng bơm tầng trệt. Bấm một phòng để xem bản vẽ phòng bơm (mặt bằng, mặt cắt, 3D), vị trí từng bơm và thông số bơm.</p><div class="chips">${d.rooms.map(r=>`<button type="button" class="chip" data-pr="${esc(r.id)}">${esc(r.id)}<small>${esc(r.set)} · ${r.pumps.length} bơm · trục ${esc(r.grid)}</small></button>`).join('')}</div></details>`;
  const ref=$('#hrooms')||$('#hdocs')||$('#sys-hvac .sb');ref.parentNode.insertBefore(root,ref);
  root.addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(b)pumpView(b.dataset.pr)});
 }).catch(()=>{});
}
function detail(i){
 const r=R[i];cur=r;const rp=roomPages(r),sp=sortPages(r);const pg=rp.filter(x=>!x.k.startsWith('rl:')).concat(sp.filter(x=>PRI(x.t)===2),rp.filter(x=>x.k.startsWith('rl:')),sp.filter(x=>PRI(x.t)!==2));
 let h=`<div class="tdet"><button class="btn back" type="button" id="hback">← Danh sách thiết bị HVAC</button><div class="tc">${esc(r.k)} ${pg.length?'<span class="tst ok">Có trên bản vẽ</span>':'<span class="tst wait">Chưa thấy trên bản vẽ</span>'}</div><h2>${esc(r.t)}${r.ty?' · '+esc(r.ty):''} · ${esc(FLN[r.fl]||r.fl)}</h2>`;
 h+=`<dl class="tdl">${kv([['Mã thiết bị',r.k],['Loại',r.t+(r.ty?' · '+r.ty:'')],['Tầng',FLN[r.fl]||r.fl],['Khu vực',r.kv],...roomKv(r),['Model theo BOQ',r.boq],['Model đệ trình được duyệt',r.mo],['Số lượng',r.q],['Hồ sơ phê duyệt',r.hs],['Ghi chú',r.gc]])}</dl>`;
 h+='<h3>Vị trí trên bản vẽ</h3>';
 if(pg.length){h+=`<div class="chips" id="hpg">${pg.map((x,j)=>`<button type="button" class="chip${j?'':' on'}" data-j="${j}">${esc(x.t.no)}<small>${esc(x.t.vn)}${x.pts.length>1?' · '+x.pts.length+' vị trí':''}</small></button>`).join('')}</div><div id="hvw"></div><p class="hint">Vị trí được khoanh và nhấp nháy. Bản vẽ phòng AHU xếp trước (đầu mũi tên chỉ từ nhãn phòng), rồi mặt bằng thiết bị, sơ đồ nguyên lý xếp sau. Kéo để di chuyển, cuộn hoặc chụm hai ngón để phóng to.</p>`}
 else h+='<p class="hint">Chưa tìm thấy mã này trên bản vẽ cơ khí (MVAC Volume 01, 02). Mã trên bản vẽ có thể được ghi khác hoặc tách dòng.</p>';
 h+='</div>';$('#hres').innerHTML=h;$('#hcnt').textContent='';
 $('#hback').onclick=list;
 if(pg.length){openVw(pg,0);$('#hpg').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;document.querySelectorAll('#hpg .chip').forEach(c=>c.classList.toggle('on',c===b));openVw(pg,+b.dataset.j)}}
 reveal($('#hres'));
}
function openVw(pg,j){
 const box=$('#hvw'),L=pg[j];
 box.innerHTML=`<div class="hbar"><button class="btn" data-z="out" type="button" aria-label="Thu nhỏ">−</button><button class="btn" data-z="fit" type="button">Vừa khung</button><button class="btn" data-z="in" type="button" aria-label="Phóng to">+</button><button class="btn" data-z="mk" type="button">Về vị trí</button><a class="btn" data-z="open" href="${src(L.k)}" target="_blank" rel="noopener">Mở ảnh gốc</a></div><div class="hvp" tabindex="0"><div class="hvi"><img alt="${esc(L.t.no+' '+L.t.vn)}" draggable="false"></div><div class="hld">Đang tải bản vẽ…</div></div><p class="hcap">${esc(L.t.no)} · ${esc(L.t.vn)}${L.t.en?' · '+esc(L.t.en):''}</p>`;
 const pane=box.querySelector('.hvp'),iw=box.querySelector('.hvi'),im=iw.querySelector('img'),ld=box.querySelector('.hld');
 let s=1,x=0,y=0,s0=1,NW=0,NH=0;
 const apply=()=>{iw.style.transform=`translate(${x}px,${y}px) scale(${s})`;iw.querySelectorAll('.hmk').forEach(m=>m.style.transform=`scale(${1/s})`)};
 const clamp=()=>{const W=pane.clientWidth,H=pane.clientHeight,w=NW*s,h=NH*s;x=w<=W?(W-w)/2:Math.min(0,Math.max(W-w,x));y=h<=H?(H-h)/2:Math.min(0,Math.max(H-h,y))};
 const zoomAt=(ns,cx,cy)=>{ns=Math.min(Math.max(ns,s0*.9),3);x=cx-(cx-x)*ns/s;y=cy-(cy-y)*ns/s;s=ns;clamp();apply()};
 const fit=()=>{const W=pane.clientWidth,H=pane.clientHeight;s0=s=Math.min(W/NW,H/NH);x=y=0;clamp();apply()};
 const goMk=()=>{if(!L.pts.length){fit();return}const W=pane.clientWidth,H=pane.clientHeight,ns=Math.min(Math.max(s0*4,.55),1.6),p=L.pts[0];s=ns;x=W/2-p[0]*NW*s;y=H/2-p[1]*NH*s;clamp();apply()};
 im.onload=()=>{NW=im.naturalWidth;NH=im.naturalHeight;iw.style.width=NW+'px';iw.style.height=NH+'px';ld.remove();
  L.pts.forEach(p=>{const m=document.createElement('div');m.className='hmk';m.style.left=p[0]*100+'%';m.style.top=p[1]*100+'%';iw.appendChild(m)});fit();goMk()};
 im.onerror=()=>{ld.textContent='Không tải được bản vẽ.'};
 im.src=src(L.k);
 box.querySelector('.hbar').onclick=e=>{const b=e.target.closest('[data-z]');if(!b||b.dataset.z==='open')return;const W=pane.clientWidth/2,H=pane.clientHeight/2,z=b.dataset.z;if(z==='in')zoomAt(s*1.5,W,H);else if(z==='out')zoomAt(s/1.5,W,H);else if(z==='fit')fit();else goMk()};
 pane.addEventListener('wheel',e=>{e.preventDefault();const r=pane.getBoundingClientRect();zoomAt(s*(e.deltaY<0?1.2:1/1.2),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 const pt=new Map();let d0=0,sd=0;
 pane.addEventListener('pointerdown',e=>{pane.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const a=[...pt.values()];d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);sd=s}});
 pane.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId);
  if(pt.size===1){x+=e.clientX-o[0];y+=e.clientY-o[1];clamp();apply()}
  else if(pt.size===2){pt.set(e.pointerId,[e.clientX,e.clientY]);const a=[...pt.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),r=pane.getBoundingClientRect();if(d0)zoomAt(sd*d/d0,(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top)}
  pt.set(e.pointerId,[e.clientX,e.clientY])});
 const up=e=>{pt.delete(e.pointerId)};pane.addEventListener('pointerup',up);pane.addEventListener('pointercancel',up);
 window.addEventListener('resize',()=>{if(NW)fit()},{once:true});
}
function build(){
 if(built)return;built=true;
 opts();
 let tm;$('#hq').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{lim=LIM;list()},180);sug()});
 const sg=document.createElement('div');sg.id='hsg';$('#hq').parentNode.appendChild(sg);let sel=-1,sr=[];
 function sug(){const q=nz($('#hq').value);if(q.length<2){sg.style.display='none';return}
  sr=R.filter(r=>r._s.includes(q));sr.sort((a,b)=>(nz(b.k).startsWith(q)-nz(a.k).startsWith(q))||(a.k.length-b.k.length));sr=sr.slice(0,12);sel=-1;
  sg.innerHTML=sr.map((r,j)=>`<button type="button" data-j="${j}"><span class="k">${esc(r.k)}</span><span class="m">${esc(r.t)} · ${esc(FLN[r.fl]||r.fl)}${r.kv&&r.kv!==r.fl?' · '+esc(r.kv):''}</span></button>`).join('');sg.style.display=sr.length?'block':'none'}
 const pick=j=>{const r=sr[j];if(!r)return;sg.style.display='none';$('#hq').value=r.k;detail(r.i)};
 sg.addEventListener('mousedown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();pick(+b.dataset.j)}});
 $('#hq').addEventListener('keydown',e=>{const b=[...sg.children];if(sg.style.display!=='block')return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+b.length)%b.length;b.forEach((x,j)=>x.classList.toggle('on',j===sel));b[sel].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&sel>=0){e.preventDefault();pick(sel)}else if(e.key==='Escape')sg.style.display='none'});
 $('#hq').addEventListener('focus',sug);$('#hq').addEventListener('blur',()=>setTimeout(()=>sg.style.display='none',150));
 ['#hty','#hfl','#hlo'].forEach(s=>$(s).addEventListener('change',()=>{lim=LIM;list()}));
 $('#hres').addEventListener('click',e=>{const c=e.target.closest('.tcard');if(c){detail(+c.dataset.i);return}if(e.target.closest('#hmore')){lim+=LIM;list()}});
 list();
}

function docsPanel(){
 if($('#hdocs')||!window.HVD)return;const S=HVD.sensors,A=HVD.acmv;if(!S)return;
 const root=document.createElement('div');root.id='hdocs';
 const rows=S.rows.map(r=>`<tr data-s="${esc(nz([r.no,r.t,r.en,r.sp,r.m,r.b,r.o].join(' ')))}"><td>${esc(r.no)}</td><td><b>${esc(r.t)}</b><small>${esc(r.en)}</small></td><td>${esc(r.sp)}</td><td><code>${esc(r.m)}</code></td><td>${esc(r.b)}<small>${esc(r.o)}</small></td></tr>`).join('');
 root.innerHTML=`<details class="hd"><summary>Cảm biến hệ thống quản lý tòa nhà LBMS · ${S.rows.length} hạng mục</summary><p class="hint">Danh mục vật tư đệ trình ${esc(S.rfa)}, ngày ${esc(S.date)}. Bản gốc ${HVD.docs['LBMS-SNS'].p} trang (danh mục, cam kết tuân thủ, catalogue) chưa đưa lên web vì quá lớn; hỏi Mèo để tra nội dung catalogue.</p><input id="hsq" type="search" placeholder="Lọc cảm biến (nhiệt độ, Belimo, 22DT-14R, CO…)" autocomplete="off"><div class="htw"><table class="hst"><thead><tr><th>STT</th><th>Cảm biến</th><th>Thông số</th><th>Model</th><th>Hãng · Xuất xứ</th></tr></thead><tbody>${rows}</tbody></table></div></details>
 <details class="hd"><summary>Hướng dẫn vận hành và bảo trì hệ thống ACMV · ${HVD.docs['ACMV-OM'].p} trang</summary><p class="hint">Hồ sơ ${esc(A.rfa)} (song ngữ: tiếng Anh trước, bản tiếng Việt từ khoảng trang ${A.vn}). Mèo đã đọc toàn bộ nội dung, bạn có thể hỏi như "bảo trì AHU định kỳ thế nào".</p><ul class="hsec">${A.sec.map(x=>`<li><span>${esc(x[0])}</span><b>tr. ${x[1]}</b></li>`).join('')}</ul></details>`;
 const ref=$('#sys-hvac .sb');ref.parentNode.insertBefore(root,ref);
 root.querySelector('#hsq').addEventListener('input',e=>{const q=nz(e.target.value);root.querySelectorAll('.hst tbody tr').forEach(tr=>{tr.hidden=!!q&&!tr.dataset.s.includes(q)})});
}
window.hvacInit=function(){load().then(()=>{docsPanel();roomPanel();pumpPanel();areaPanel();build()}).catch(()=>{$('#hres').innerHTML='<div class="empty">Không tải được dữ liệu HVAC.</div>'})};
})();
