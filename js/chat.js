(function(){
/* Trợ lý hỏi đáp LTIA: tìm thiết bị trong toàn bộ dữ liệu của web và trả lời kèm nguồn trích (file Excel, bản vẽ, giấy chứng nhận, sổ tay O&M có số trang).
   Chạy hoàn toàn trên trình duyệt, không gửi dữ liệu ra ngoài, không bịa: chỉ đọc lại những gì có trong dữ liệu. */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const cmp=s=>norm(s).replace(/[^a-z0-9.]/g,'').replace(/\.+$/,'');
const J=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
const vd=s=>{const p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:(s||'')};
const MASCOT='<img src="assets/mascot.webp" alt="" draggable="false">';
const QSUG=['Nhà ga hành khách có bao nhiêu tầng?','Thiết kế hệ thống thang máy nhà ga','Công suất nhà ga mỗi năm','Hệ thống phòng cháy chữa cháy nhà ga'];
const SUG=['EL-12','TB 1412.1.1','BHS-PDP-01','VDGS 12','PBB 1L1','AHU-201','Stand 12','PCA 12','PCA 4300'];
let D=null,loading=null,OMT=null,idx=[];

function dataLoad(){
 if(!loading)loading=Promise.all(['devices','electrical','positions','maps','thang','kiemdinh','vdgs','hvac','om','pca'].map(n=>J('data/'+n+'.json').catch(()=>null)).concat([J('ase/pbb/pbb.json').catch(()=>null)])).then(a=>{
  D={dev:a[0]||[],el:a[1]||[],pos:a[2]||{},maps:a[3]||[],th:a[4]||[],kd:a[5]||{},vd:a[6]||{},hv:a[7]||{rows:[],pages:{}},om:a[8]||{docs:{},types:{}},pca:a[9]||{docs:{},stands:[],errors:[]},pbb:a[10]||{pbb:[],stands:[]}};
  D.mapById={};D.maps.forEach(m=>D.mapById[m.id]=m);
  const add=(s,k,d,al)=>{const c=cmp(k);if(c.length>=2)idx.push({s,k,c,d});(al||[]).forEach(x=>{const cc=cmp(x);if(cc.length>=3)idx.push({s,k,c:cc,d})})};
  D.dev.forEach(d=>add('bhs',d.k,d));
  D.el.forEach(d=>add('el',d.n,d,[d.plc]));
  D.th.forEach(d=>add('th',d.k,d));
  Object.values(D.vd).forEach(d=>add('vd',d.l,d));
  D.pbb.pbb.forEach(d=>add('pbb',d.id,d));
  add('pcag','PCA',{},['ITW GSE 3500','PCA ITW','Air Coil','AHR','AHR-150']);
  D.pca.stands.forEach(d=>add('pca','PCA '+d.n,d,['PCA '+d.n+'L2','PCA'+d.n+'-L2','PCA '+d.n+' L2'].concat(d.l1?['PCA '+d.n+'L1','PCA '+d.n+' L1','PCA'+d.n+'-L1']:[])));
  D.pca.errors.forEach(e=>{const al=[];for(let c=+e.a;c<=+e.b;c+=100){const z=String(c).padStart(4,'0');al.push('PCA '+z,'loi '+z,'PCA loi '+z,'error '+z,'ma loi '+z)}add('perr','PCA '+e.a,e,al)});
  D.hv.rows.forEach(d=>add('hv',d.k,d));
  Object.keys(D.hv.ar||{}).forEach(k=>add('hvr',k,{id:k}));
  const st={};D.vd&&Object.values(D.vd).forEach(d=>{const n=parseInt(d.s)||0;(st[n]=st[n]||[]).push(d)});
  D.stOf=st;
  for(const n of new Set([...D.pbb.pbb.map(p=>p.st),...Object.keys(st).map(Number)]))if(n)idx.push({s:'stand',k:'Stand '+n,c:'stand'+n,d:n});
 });
 return loading;
}
async function omLoad(){if(!OMT){const j=await J('data/om_text.json');OMT={};for(const k in j)OMT[k]=[j[k],j[k].map(x=>x.toLowerCase())];try{const q=await J('data/pca_text.json');for(const k in q)OMT[k]=[q[k],q[k].map(x=>x.toLowerCase())]}catch(e){}try{const q=await J('data/acmv_text.json');for(const k in q)OMT[k]=[q[k],q[k].map(x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').normalize('NFC'))]}catch(e){}}return OMT}
const omT=id=>(D.om.docs[id]&&D.om.docs[id].t)||(D.pca.docs[id]&&D.pca.docs[id].t)||(D.hv.docs&&D.hv.docs[id]&&D.hv.docs[id].t)||id;
const omUrl=(id,p)=>(D.hv.docs&&D.hv.docs[id])?'':(D.pca.docs[id]?D.pca.docs[id].f:'docs/om/'+id+'.pdf')+(p?'#page='+p:'');

/* ---------- tìm kiếm ---------- */
const STOP=new Set('la gi cho toi hay nao the nao cua o dau thong tin ve xem hoi tim thiet bi may cac nhung va co khong duoc nhu sao bao nhieu tai trong'.split(' '));
function grams(q){
 q=norm(q).replace(/(bai do|vi tri do|aircraft stand|stand)\s*0*(\d+)/g,'stand $2');
 const t=q.split(/[^a-z0-9.]+/).map(x=>x.replace(/^\.+|\.+$/g,'')).filter(Boolean),g=new Set();
 for(let i=0;i<t.length;i++){let s='';for(let n=0;n<4&&i+n<t.length;n++){s+=t[i+n];g.add(s)}}
 return {t,g};
}
function lookup(q){
 const {t,g}=grams(q);
 let hit=idx.filter(e=>g.has(e.c));
 const seen=new Set();hit=hit.filter(e=>{const k=e.s+e.k;if(seen.has(k))return false;seen.add(k);return true});
 const mx=Math.max(0,...hit.map(e=>e.c.length));hit=hit.filter(e=>e.c.length>=mx-0&&e.c.length>=2||e.s==='stand');
 if(hit.length)return {hit,part:[],t};
 const part=[];const gs=[...g].filter(x=>x.length>=3&&/\d|[a-z]{4}/.test(x));
 if(gs.length){const sorted=gs.sort((a,b)=>b.length-a.length);
  for(const e of idx){if(sorted.some(x=>e.c.startsWith(x))){part.push(e);if(part.length>=14)break}}}
 return {hit:[],part,t};
}

/* ---------- dựng thẻ trả lời ---------- */
const row=(a,fn)=>a.filter(x=>x[1]!=null&&String(x[1]).trim()!=='').map(x=>`<dt>${esc(x[0])}</dt><dd>${fn?fn(x):esc(x[1])}</dd>`).join('');
const src=(label,href)=>href?`<a class="cs" href="${esc(href)}" target="_blank" rel="noopener">📄 ${esc(label)}</a>`:`<span class="cs">📄 ${esc(label)}</span>`;
const sec=(h,dl,srcs,extra)=>(dl||extra)?`<div class="csec"><h4>${esc(h)}</h4>${dl?`<dl>${dl}</dl>`:''}${extra||''}${srcs&&srcs.length?`<div class="cdocs"><b>Nguồn:</b> ${srcs.join(' ')}</div>`:''}</div>`:'';
const head=(code,sub,tag,go)=>`<div class="chd"><b>${esc(code)}</b><span>${esc(sub||'')}</span>${tag?`<em>${esc(tag)}</em>`:''}${go?`<button type="button" class="cgo" data-go="${esc(go)}">Mở trang hệ thống</button>`:''}</div>`;
const base=p=>String(p||'').split(/[\\/]/).pop();

const LB={w:'Rộng băng tải (mm)',v:'Tốc độ (m/s)',e:'Điện năng, tần số',m:'Động cơ',pw:'Công suất (kW)',b:'Phanh',l:'LMS',bl:'Dài dây đai (mm)',bw:'Rộng dây đai (mm)',bt:'Loại belt',bs:'Mã sản phẩm belt',u:'Đơn vị tính',act:'Thực tế',df:'Chênh lệch',ok:'Đạt',nt:'Ghi chú thêm',ch:'Thay đổi so với thiết kế',mt:'Tên thiết bị'};
const FLN={GF:'Tầng trệt (GF)',GPF:'Tầng trệt sàn (GPF)','1F':'Tầng 1','2F':'Tầng 2','3F':'Tầng 3','4F':'Tầng 4',PIT:'Tầng hầm kỹ thuật (PIT)',FLB:'Cầu ống lồng (FLB)'};
const SDN={W:'Tây',E:'Đông',C:'Giữa'};

function omBlock(terms,types,type){
 let h='';const docs=(D.om.types[type]||[]);
 if(docs.length)h+=`<div class="comd"><b>Sổ tay theo loại thiết bị ${esc(type)}:</b><ul>${docs.map(id=>`<li>${src(omT(id)+' ('+id+(D.om.docs[id]&&D.om.docs[id].p?', '+D.om.docs[id].p+' trang':'')+')',omUrl(id))}</li>`).join('')}</ul></div>`;
 return h;
}
function snippets(toks,max,cat,only){
 const res=[];
 for(const id in OMT){if(only&&!only.includes(id))continue;const [raw,low]=OMT[id];let best=null;
  for(let p=0;p<low.length;p++){let sc=0,ok=true;for(const t of toks){const n=low[p].split(t).length-1;if(!n){ok=false;break}sc+=Math.min(n,8)}if(ok&&(!best||sc>best[0]))best=[sc,p]}
  if(best)res.push([best[0]+(cat&&cat.includes(id)?4:0),id,best[1]])}
 res.sort((a,b)=>b[0]-a[0]);
 return res.slice(0,max).map(([sc,id,p])=>{const txt=OMT[id][0][p],low=OMT[id][1][p];let i=Math.max(0,Math.min(...toks.map(t=>{const k=low.indexOf(t);return k<0?1e9:k})));if(i>=1e9)i=0;const a=Math.max(0,i-50),b=Math.min(txt.length,i+150);let s=esc(txt.slice(a,b));toks.forEach(t=>{s=s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});
  return `<div class="csn">${src(omT(id)+' · trang '+(p+1),omUrl(id,p+1))}<p>${a?'… ':''}${s}${b<txt.length?' …':''}</p></div>`});
}
async function omPass(terms,cat,max,only){
 const toks=[...new Set(terms.map(x=>norm(x)).filter(x=>x.length>=3&&!STOP.has(x)))];
 if(!toks.length)return '';
 await omLoad();let r=snippets(toks,max||3,cat,only);
 if(!r.length&&toks.length>1){const hit=toks.filter(t=>snippets([t],1,cat,only).length);if(hit.length&&hit.length<toks.length)r=snippets(hit,max||3,cat,only);if(!r.length&&hit.length)r=snippets([hit[0]],max||3,cat,only)}
 return r.join('');
}

async function cardBhs(d){
 const alt=(d.alt||[]).map(a=>`${a.f} (dòng ${a.r}, trạng thái ${a.st||'—'})`);
 let h=head(d.k,d.s,d.st,'bhs');
 h+=sec('Nhận diện',row([['Mã thiết bị',d.k],['Loại',d.t],['Hệ con / nhóm',d.s],['Khu vực',d.kh],['Vị trí',d.vt],['Khu PLC',d.p],['Zone',d.z],['Trạng thái hiện tại',d.st],['Tình trạng (cột trạng thái)',d.tg!==d.st?d.tg:'']]),[src('Bảng kê thiết bị BHS: '+d.f+' · dòng '+d.r)]);
 h+=sec('Thông số kỹ thuật',row(Object.keys(LB).map(k=>[LB[k],d[k]])),[src(d.f+' · dòng '+d.r)].concat(alt.length?[`<span class="cs">cũng có trong: ${esc(alt.join('; '))}</span>`]:[]));
 const bd=[];if(d.dn)bd.push(src('Bản vẽ: '+base(d.dn)));if(d.dno)bd.push(src('Số bản vẽ / Activity: '+d.dno));
 h+=sec('Bản vẽ lắp đặt cơ khí',row([['Tên bản vẽ',base(d.dn)],['Số bản vẽ / Activity',d.dno]]),bd);
 const p=D.pos[d.k];
 if(p){const m=D.mapById[p[0]];h+=sec('Vị trí trên bản vẽ layout',row([['Bản vẽ',m?m.title:'Bản vẽ #'+p[0]],['Khu PLC',m?m.plc:''],['Toạ độ trên bản vẽ',(p[1]*100).toFixed(1)+'% ngang · '+(p[2]*100).toFixed(1)+'% dọc']]),[src('Bản vẽ layout BHS: '+(m?m.title:'#'+p[0]))],'<p class="cnote">Mở mục BHS, gõ mã thiết bị để xem vòng sáng trên bản vẽ.</p>')}
 const m=String(d.m||'').split(/[\s,/]+/).filter(x=>x.length>=3);
 let om=omBlock(m,D.om.types,d.t);
 try{const sn=await omPass(m,D.om.types[d.t],2);if(sn)om+=`<div class="comd"><b>Đoạn liên quan đến "${esc(d.m)}" trong sổ tay:</b>${sn}</div>`}catch(e){}
 h+=sec('Tài liệu O&M liên quan','',[],om||'');
 return h;
}
function cardEl(d){
 return head(d.n,d.vn,d.model,'bhs')+
 sec('Nhận diện',row([['Tên thiết bị',d.n],['Loại (model)',d.model],['Tên tiếng Việt',d.vn],['STT',d.stt],['Địa chỉ PLC',d.plc],['Số node mạng',d.nodes],['Phân loại tủ',d.cls]]),[src('Danh mục tủ điện và thiết bị điện BHS · STT '+d.stt)])+
 sec('Nguồn điện',row([['Nguồn điện',d.pw],['Nguồn cấp (feeder)',d.feed],['Nhóm nguồn tổng',d.fg]]),[src('Danh mục tủ điện BHS')])+
 sec('Vị trí và bản vẽ',row([['Tầng',FLN[d.fl]||d.fl],['Hướng',SDN[d.side]||d.side],['Vị trí',d.loc],['Tên bản vẽ',d.dwg],['Ghi chú',String(d.note||'').replace(/ \| /g,'\n')]]),d.dwg?[src('Bản vẽ: '+d.dwg)]:[]);
}
function cardTh(d){
 const k=D.kd[d.k],pr=d.steps_n?Math.round(d.done_steps/d.steps_n*100):0;
 let h=head(d.k,d.type+' · '+d.area,d.insp==='Done'?'Đã kiểm định':'Chưa kiểm định xong','thang');
 h+=sec('Nhận diện',row([['Loại',d.type],['Cánh',d.side],['Khu vực',d.area],['Tầng phục vụ',(d.fl||[]).map(f=>FLN[f]||f).join(', ')],['Nhà thầu',(d.contr||[]).join(', ')]]),[src('Bảng theo dõi tiến độ lắp đặt thang')]);
 h+=sec('Thông số kỹ thuật',row([['Chi tiết',String(d.spec||'')]]),[src('Bảng thông số thang'+(d.det?' · bản vẽ chi tiết trang '+d.det:''))]);
 h+=sec('Tiến độ',row([['Bước hoàn thành',d.done_steps+' / '+d.steps_n+' ('+pr+'%)'],['Công việc gần nhất',d.lastWork],['Ngày',vd(d.lastDate)]].concat(Object.entries(d.dates||{}).map(([a,b])=>[a,vd(b)]))),[src('Bảng theo dõi tiến độ lắp đặt thang')]);
 if(k){const F=(v,u)=>v==null||v===''?null:v+u;
  h+=sec('Kiểm định an toàn',row([['Số biên bản',k.so],['Loại hình',k.loai],['Ngày kiểm định',vd(k.ngay)],['Đơn vị kiểm định',k.dv],['Nhãn hiệu, mã hiệu',k.nhan],['Năm · nước sản xuất',[k.nam,k.nsx].filter(Boolean).join(' · ')],['Số chế tạo',k.sct],['Tải trọng định mức',F(k.tai,' kg')],['Vận tốc',k.vt],['Số điểm dừng',k.dung],['Kiểu dẫn động',k.dd],['Tem kiểm định số',k.tem],['Số giấy chứng nhận',k.gcn],['Ngày cấp GCN',k.cap?vd(k.cap):null],['Kiểm định viên',k.kdv],['Hạn kiểm định lần tới',vd(k.han)],['Kiểm định định kỳ',vd(k.dk)]]),[src('Giấy chứng nhận kết quả kiểm định số '+(k.so||'')+' · '+(k.dv||'').split('·')[0].trim(),k.pdf||'docs/kiemdinh/'+d.k+'.pdf')])}
 else h+=sec('Kiểm định an toàn',row([['Tình trạng',d.insp==='Done'?'Đã xong':'Dự kiến '+vd(d.insp)]]),[src('Bảng theo dõi tiến độ lắp đặt thang')]);
 if((d.df||[]).length)h+=d.df.map((x,i)=>sec('Lỗi / quan sát '+(i+1),row([['Loại',x.type],['Vị trí',x.loc],['Mô tả',x.desc],['Hạn khắc phục',vd(x.due)],['Trạng thái',x.status]]),[src('Danh sách lỗi tồn đọng thang')])).join('');
 h+=sec('Bản vẽ mặt bằng',row((d.plan||[]).map(p=>[p.pl,p.sheet])),(d.plan||[]).slice(0,3).map(p=>src(p.sheet+' · '+p.pl)));
 return h;
}
function cardVd(d){
 const gn={facade:'Gắn mặt nhà ga (Facade)',pole:'Cột đứng (Pole)',portal:'Cổng khung (Gantry)'};
 const st=D.pbb.pbb.filter(p=>p.st===(parseInt(d.s)||-1));
 return head(d.l,'Đầu dẫn đỗ máy bay · vị trí '+d.s,d.dual?'Hai đầu dẫn':'','ase')+
 sec('Thiết bị',row([['Vị trí đỗ',d.s],['Cổng',d.gt],['Loại tàu bay',d.t],['Kiểu giá treo',gn[d.g]||d.f],['Loại thiết bị',d.eq],['S/N',d.sn||'Chưa có trong bảng'],['Biển số bãi',d.sg+(d.sg2?' / '+d.sg2:'')],['Hai đầu dẫn',d.dual?'Có':'Không']]),[src('Bảng thống kê P/N, S/N VDGS: LTIA-VDGS-Installed Locations 20261028 Rv1 (HON) 2.xlsx · sheet Contact Stand (42)')])+
 sec('Toạ độ',row([['VN2000 X',d.X],['VN2000 Y',d.Y],['WGS84 vĩ độ',d.sa],['WGS84 kinh độ',d.sb]]),[src('Bảng toạ độ vị trí VDGS (VN2000, WGS84)')])+
 sec('Vị trí trên bản vẽ bãi đỗ',row([['Bản vẽ','Bãi đỗ Layout'],['Toạ độ trên bản vẽ',Math.round(d.x)+' , '+Math.round(d.y)+' (điểm ảnh)']]),[src('Bãi đỗ Layout.pdf')])+
 (st.length?sec('Cầu dẫn PBB cùng bãi đỗ',row(st.map(p=>[p.id,p.model+' · '+p.brand])),[src('Dữ liệu cầu dẫn PBB')]):'');
}
function cardPbb(d){
 const v=(D.stOf[d.st]||[]).map(x=>x.l);
 return head(d.id,d.stand+' · '+d.code,d.gate,'ase')+
 sec('Thông số cầu',row([['Bãi đỗ',d.stand],['Code',d.code],['Số đoạn',d.n],['Chiều dài tối đa (m)',d.max],['Chiều dài tối thiểu (m)',d.min],['Model',d.model],['Hãng',d.brand],['Tiêu chuẩn',d.std],['Nguồn điện',d.power],['Vật liệu ống',d.tube],['Loại cổng',d.gate]]),[src('Dữ liệu cầu dẫn PBB (pbb.json) · gói web PBB')])+
 (v.length?sec('VDGS cùng bãi đỗ',row(v.map(x=>[x,''])).replace(/<dd><\/dd>/g,'<dd>có</dd>'),[src('Bảng thống kê VDGS')]):'');
}
function roomSec(d){
 const A=(D.hv&&D.hv.ar)||{};
 return d.rm.slice(0,2).map(m=>{const q=A[m.r]||{};
  return sec('Phòng AHU '+m.r,row([['Phòng',m.r+(q.stand?' · cầu ống lồng '+q.stand:'')],['Tầng',FLN[q.fl]||q.fl],['Zone / nhà thầu',[m.z,m.c].filter(Boolean).join(' · ')],['Tồn tại cần xử lý',m.n],['Xác nhận',m.f]])+roomMap(q),[src('Danh sách thiết bị phòng AHU, bản vẽ HVAC_ROOM')])}).join('')}
function cardHv(d){
 const pg=(d.p||[]).map(([k])=>{const q=D.hv.pages[k]||[];return [q[0]||k,q[1]||'']});
 return head(d.k,d.t+' · '+(FLN[d.fl]||d.fl),d.p.length?d.p.length+' bản vẽ':(d.rm&&d.rm.length?'Có vị trí phòng AHU':'Chưa thấy trên bản vẽ'),'hvac')+
 sec('Nhận diện',row([['Mã',d.k],['Loại',d.t+(d.ty?' · '+d.ty:'')],['Tầng',FLN[d.fl]||d.fl],['Khu vực',d.kv]]),[src('Bảng kê thiết bị HVAC')])+
 (d.rm&&d.rm.length?roomSec(d):'')+
 sec('Thiết bị',row([['Model theo BOQ',d.boq],['Model đệ trình được duyệt',d.mo],['Số lượng',d.q],['Hồ sơ phê duyệt',d.hs],['Ghi chú',d.gc]]),[src('BOQ và hồ sơ đệ trình, mã hồ sơ '+(d.hs||'—'))])+
 sec('Vị trí trên bản vẽ cơ khí (MVAC)',row(pg),pg.slice(0,4).map(x=>src(x[0]+' · '+x[1])));
}
const PST={m:'Đã lắp đặt cơ khí',h:'Hoàn tất, chưa T&C',t:'Đang T&C',k:'Đã kéo điện',ok:'Đã T&C',x:'Chưa cập nhật'};
const pcaUnits=n=>(D.pca.units||[]).filter(u=>u.g===n).sort((a,b)=>a.arm<b.arm?-1:1);
const pcaRows=us=>us.map(u=>[u.arm+' · '+u.pca,'GPU '+u.gpu+', Air Coil '+u.coil+', PWS '+u.pws+' · bản vẽ '+u.dwg+' · '+(PST[u.st]||'')]);
const PSRC=()=>src('Bản vẽ lắp đặt SDS-0134 (trang 9, 10) và báo cáo tiến độ PCA '+((D.pca.status||{}).date||'')+' · mở trang ASE > PCA > Vị trí lắp đặt');
function cardStand(n){
 const v=D.stOf[n]||[],p=D.pbb.pbb.filter(x=>x.st===n);
 return head('Bãi đỗ '+n,'',v.length+' VDGS · '+p.length+' cầu PBB','ase')+
 sec('VDGS',row(v.map(x=>[x.l,(x.sn?'S/N '+x.sn:'chưa có S/N')+' · '+(x.f||'')])),[src('Bảng thống kê VDGS')])+
 sec('Cầu dẫn PBB',row(p.map(x=>[x.id,x.model+' · '+x.brand+' · '+x.min+'–'+x.max+' m'])),[src('Dữ liệu cầu dẫn PBB')])+
 (pcaUnits(n).length?sec('PCA cấp khí lạnh',row(pcaRows(pcaUnits(n))),[PSRC()]):'');
}
function pcaDocs(ids){return ids.map(i=>src(D.pca.docs[i].t+' ('+i+', '+D.pca.docs[i].p+' trang)',omUrl(i)))}
function cardPcaG(){
 const M=D.pca.models||[];
 return head('PCA ITW GSE 3500','Thiết bị cấp khí lạnh cho tàu bay (Pre-Conditioned Air)','44 bộ · 32 vị trí','ase')+
 sec('Thông số chung',row([['Dòng sản phẩm','ITW GSE 3500, loại AEF (150/2, 150/2X, 210/3, 210/4; bản H có sưởi)'],['Máy nén','45, 60, 90 hoặc 120 tấn tùy loại'],['Lưu lượng','150 hoặc 210 kg/phút, áp suất ra 10.000 Pa'],['Điện áp vào','3x400 V 50 Hz (CE) hoặc 3x480 V 60 Hz (UL)'],['Môi chất lạnh','R410A hoặc R454B'],['Nhiệt độ cấp khí','Xuống tới 0 °C']]),[src(D.pca.docs['572610CB'].t+' · mục 5, trang 47 và 48',omUrl('572610CB',47))],'<p class="cnote">Tài liệu chưa ghi mã loại và số serial của từng bộ tại Long Thành.</p>')+
 sec('Cấu hình vị trí',row([['Tổng số bộ',D.pca.units.length+' (L2: 32, L1: '+D.pca.units.filter(u=>u.arm==='L1').length+')'],['PCA 210/3',D.pca.units.filter(u=>u.pca==='PCA 210/3').length+' bộ'],['PCA 150/2',D.pca.units.filter(u=>u.pca==='PCA 150/2').length+' bộ'],['PCA 210/4',D.pca.units.filter(u=>u.pca==='PCA 210/4').length+' bộ (cổng 15, 17)'],['Tiến độ',['m','h','t'].map(k=>PST[k]+': '+D.pca.units.filter(u=>u.st===k).length).join(' · ')]]),[PSRC()])+
 sec('Tài liệu PCA','',[],'<div class="comd"><ul>'+pcaDocs(Object.keys(D.pca.docs)).map(x=>'<li>'+x+'</li>').join('')+'</ul></div>');
}
function cardPca(d){
 const sp=D.pbb.pbb.filter(p=>p.st===d.n),us=pcaUnits(d.n);
 return head('PCA vị trí '+d.n,'Thiết bị cấp khí lạnh',us.length?us.length+' bộ ('+us.map(u=>u.arm).join(', ')+')':'chưa có PCA','ase')+
 (us.length?sec('Bộ PCA tại vị trí '+d.n,row(pcaRows(us)),[PSRC()]):sec('Bộ PCA tại vị trí '+d.n,row([['Trạng thái','Không có PCA tại vị trí này theo bản vẽ']]),[PSRC()]))+
 (us.length?sec('Cấu hình cầu dẫn',row(us.map(u=>[u.arm,u.pbb+' · '+u.gt+' · cao rotunda '+u.h+' mm'])),[PSRC()]):'')+
 sec('Thông số dòng thiết bị','',[],'<p class="cnote">Dòng ITW GSE 3500 (AEF). Lưu lượng 150 hoặc 210 kg/phút, áp suất ra 10.000 Pa, điện áp 3x400 V 50 Hz. Số serial từng bộ chưa có trong tài liệu.</p><div class="cdocs"><b>Nguồn:</b> '+src(D.pca.docs['572610CB'].t+' · trang 47 và 48',omUrl('572610CB',47))+'</div>')+
 (sp.length?sec('Cầu PBB cùng vị trí',row(sp.map(x=>[x.id,x.model+' · '+x.brand])),[src('Dữ liệu cầu dẫn PBB')]):'')+
 sec('Tài liệu','',[],'<div class="comd"><ul>'+pcaDocs(['572610CB','574510BB','672615BB','674511B','0134']).map(x=>'<li>'+x+'</li>').join('')+'</ul></div>');
}
function cardPerr(e){
 const steps=e.x.filter(l=>/^\d+\.\s/.test(l)),other=e.x.filter(l=>!/^\d+\.\s/.test(l)&&!/^Corrective actions/i.test(l));
 return head('PCA mã lỗi '+e.a+(e.b!==e.a?' – '+e.b:''),e.t,'Lỗi PCA','ase')+
 sec('Mô tả',row([['Nhóm lỗi',e.t],['Mô tả',other.join(' · ')]]),[src(D.pca.docs['572610CB'].t+' · mục 9.2, trang '+e.p,omUrl('572610CB',e.p))])+
 sec('Xử lý theo thứ tự','',[],'<ol class="cstep">'+steps.map(x=>'<li>'+esc(x.replace(/^\d+\.\s*/,''))+'</li>').join('')+'</ol><div class="cdocs"><b>Nguồn:</b> '+src('Sổ tay 572.610CB · trang '+e.p,omUrl('572610CB',e.p))+'</div>');
}
const roomMap=(q)=>q&&q.pg?'<div class="rmap"><img loading="lazy" alt="Vị trí phòng" src="hvac/ahu/'+q.pg+'.webp" style="left:calc(50% - '+(q.x*500).toFixed(1)+'%);top:calc(50% - '+(q.y*(q.pg==='apron'?571.5:687)).toFixed(1)+'%)"><i class="rmk"></i></div><p class="cnote">Ảnh cắt từ bản vẽ tổng thể '+(FLN[q.fl]||q.fl)+'.</p>':'';
function cardHvr(e){
 const id=e.id,q=D.hv.ar[id]||{},rows=D.hv.rows.filter(r=>(r.rm||[]).some(m=>m.r===id));
 const zc=[...new Set(rows.flatMap(r=>r.rm.filter(m=>m.r===id).map(m=>[m.z,m.c].filter(Boolean).join(' · '))))].join(' ; ');
 const grp=t=>rows.filter(r=>r.t===t).map(r=>r.k).join(', ');
 return head(id,(q.pump?'Phòng bơm':'Phòng kỹ thuật AHU')+' · '+(FLN[q.fl]||q.fl),q.pg?'Có trên bản vẽ':'Không có trên bản vẽ tổng thể','hvac')+
 sec('Phòng',row([['Phòng',id],['Tầng',FLN[q.fl]||q.fl],['Zone / nhà thầu',zc],['Trục',q.gl],['Cầu ống lồng',q.stand],['Số thiết bị',rows.length]])+roomMap(q),[src('Danh sách thiết bị phòng AHU, bản vẽ HVAC_ROOM')])+
 sec('Thiết bị trong phòng',row([['AHU / MAU / PAU',grp('AHU')],['Quạt',grp('Quạt')]]),[src('Danh sách thiết bị phòng AHU')]);
}
const CARD={hvr:cardHvr,pcag:cardPcaG,pca:cardPca,perr:cardPerr,bhs:cardBhs,el:cardEl,th:cardTh,vd:cardVd,pbb:cardPbb,hv:cardHv,stand:e=>cardStand(e)};

/* ---------- giao diện ---------- */
let box,list,inp,open=false,busy=false;
function msg(cls,html){const m=document.createElement('div');m.className='cm '+cls;m.innerHTML=html;list.appendChild(m);list.scrollTop=list.scrollHeight;return m}
function chips(a,pre){return `<div class="cch">${a.map(x=>`<button type="button" class="cc" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
const HELP='Tôi tra trong toàn bộ dữ liệu của web: BHS, thang, VDGS, PBB, PCA, HVAC và sổ tay O&M và Báo cáo Thiết kế kỹ thuật dự án (1404 trang). Tôi luôn trả lời bằng tiếng Việt. Gõ mã thiết bị (ví dụ <b>EL-12</b>, <b>TB 1412.1.1</b>, <b>VDGS 12</b>) hoặc hỏi tự do, ví dụ "băng tải TB thay belt thế nào".';
function fold(w){
 w.querySelectorAll('.ccard').forEach(c=>{
  const ss=[...c.querySelectorAll(':scope > .csec')];
  if(ss.length<=2)return;
  const rest=ss.slice(2),d=document.createElement('details');d.className='cmore';
  d.innerHTML='<summary>Xem thêm '+rest.length+' mục</summary>';
  rest[0].before(d);rest.forEach(x=>d.appendChild(x));
 });
 w.querySelectorAll('.csec .cdocs').forEach(x=>{if(!x.closest('details'))x.style.display='none'});
}

/* ===== Tổng hợp câu trả lời (Trả lời nhanh) ===== */
const wantOf=q=>{const n=norm(q);return{pos:/o dau|vi tri|nam o|ban ve|map|phong nao|khu vuc|tang/.test(n),spec:/thong so|model|cong suat|kw|hang|nha san xuat|kich thuoc|luu luong|cot ap/.test(n),who:/nha thau|zone|ai (lap|thi cong)|don vi/.test(n),st:/trang thai|tinh trang|tien do|da (lap|t&c)|hoan thanh/.test(n)}};
function quick(first,q){
 const d=first.d,w=wantOf(q);let t='';
 try{
 if(first.s==='hv'){
  const fl=FLN[d.fl]||d.fl,rms=(d.rm||[]).map(m=>m.r),zs=[...new Set((d.rm||[]).map(m=>[m.z,m.c].filter(Boolean).join(' / ')))].filter(Boolean);
  const nSheet=(d.p||[]).filter(p=>/^2:(5|6|7|8|9|10|11|12|13|14|15)$/.test(p[0])).length;
  t='<b>'+esc(d.k)+'</b> là '+esc(d.t==='Quạt'?'quạt':d.t)+(d.ty?' ('+esc(d.ty)+')':'')+' thuộc '+esc(fl)+(d.kv&&d.kv!==d.fl?', khu '+esc(d.kv):'')+'.';
  if(rms.length)t+=' Thiết bị đặt trong phòng kỹ thuật <b>'+esc(rms.join(', '))+'</b>'+(zs.length?' ('+esc(zs.join('; '))+')':'')+'.';
  if(d.mo||d.boq)t+=' Model được duyệt: <b>'+esc(d.mo||d.boq)+'</b>'+(d.q?', số lượng '+esc(d.q):'')+'.';
  t+=nSheet?' Vị trí phục vụ được thể hiện trên '+nSheet+' tờ phân vùng HVAC, mở thẻ bên dưới để xem vòng sáng.':(d.p&&d.p.length?' Có '+d.p.length+' bản vẽ liên quan, nhưng chưa có tờ phân vùng.':' Chưa tìm thấy thiết bị này trên bản vẽ cơ khí.');
 }else if(first.s==='hvr'){
  const id=d.id,a=D.hv.ar[id]||{},rows=D.hv.rows.filter(r=>(r.rm||[]).some(m=>m.r===id)),ahu=rows.filter(r=>r.t==='AHU').map(r=>r.k),fan=rows.filter(r=>r.t!=='AHU').length;
  t='Phòng <b>'+esc(id)+'</b> là '+(a.pumpRoom?'phòng bơm nước lạnh':'phòng kỹ thuật AHU')+' ở '+esc(FLN[a.fl]||a.fl)+(a.gl?', trục '+esc(a.gl):'')+'. ';
  t+=rows.length?'Trong phòng có '+ahu.length+' AHU/MAU/PAU'+(ahu.length?' ('+esc(ahu.slice(0,6).join(', '))+(ahu.length>6?'…':'')+')':'')+(fan?' và '+fan+' quạt':'')+'.':'Chưa gắn thiết bị nào vào phòng này.';
  t+=a.pg?' Vị trí phòng đã được đánh dấu trên bản vẽ '+(a.pg==='apron'?'stand':'tổng thể')+'.':' Phòng chưa có vị trí trên bản vẽ tổng thể.';
 }else if(first.s==='bhs'){
  t='<b>'+esc(d.k)+'</b> là '+esc(d.t||'thiết bị')+(d.s?' thuộc nhóm '+esc(d.s):'')+(d.kh?', khu '+esc(d.kh):'')+(d.vt?' ('+esc(d.vt)+')':'')+(d.z?', zone '+esc(d.z):'')+'.'+(d.m?' Model: <b>'+esc(d.m)+'</b>.':'')+(d.st?' Trạng thái hiện tại: <b>'+esc(d.st)+'</b>.':'');
 }else if(first.s==='el'){
  t='<b>'+esc(d.n)+'</b>'+(d.vn?' ('+esc(d.vn)+')':'')+' là '+esc(d.model||'thiết bị điện')+(d.plc?', địa chỉ PLC '+esc(d.plc):'')+(d.nodes&&d.nodes!=='0'?', '+esc(d.nodes)+' node mạng':'')+'.';
 }
 }catch(e){t=''}
 return t?'<p class="cquick"><span>Trả lời nhanh</span> '+t+'</p>':'';
}
const AI_URL='https://claude.ai/artifact/KdpMP81SzGnezGnwGdru7h';
const aiBtn=(q,ctx)=>'<p class="cai"><a href="'+AI_URL+'?q='+encodeURIComponent(q)+(ctx?'&c='+encodeURIComponent(String(ctx).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,900)):'')+'" target="_blank" rel="noopener">🌐 Tổng hợp sâu bằng Claude, có tra internet</a></p>';
async function ask(q){
 q=q.trim();if(!q||busy)return;busy=true;
 msg('u',esc(q));const w=msg('b','<span class="cdot">Đang tra cứu…</span>');
 try{
  await dataLoad();
  const r=lookup(q);
  let out='';
  if(r.hit.length){
   const top=r.hit.filter(e=>e.s!=='stand');
   const stand=r.hit.filter(e=>e.s==='stand')[0];
   const first=top.length?top[0]:stand;
   out+=quick(first,q);out+='<div class="ccard">'+await CARD[first.s](first.d)+'</div>';
   const more=r.hit.filter(e=>e!==first&&e.k).slice(0,6);
   if(more.length)out+='<p class="cnote">Kết quả khác:</p>'+chips(more.map(e=>e.k));
   if(/so tay|manual|o&m|tai lieu|huong dan|bao tri|van hanh/.test(norm(q))&&top[0]&&top[0].s==='bhs'){/* đã có mục tài liệu */}
  }else if(r.part.length){
   out='<p>Chưa thấy đúng mã này. Có phải bạn muốn hỏi:</p>'+chips(r.part.map(e=>e.k))+aiBtn(q);
  }else{
   const toks=(window.KB?KB.tok(q,false):r.t).filter(x=>x.length>=3&&!STOP.has(x));
   const kb=window.KB?await KB.html(q,2):'';
   const ens=window.KB?KB.en(q):[];
   const HV=/\b(ahu|pau|mau|fcu|vav|picv|crah|acmv|lbms|chiller|may lanh|thap giai nhiet|cam bien|sensor|dieu hoa|thong gio|quat|bom|nuoc lanh|belimo|veris)\b/.test(norm(q));
   let ac='';if(HV&&toks.length){const OL=['ACMV-OM','LBMS-SNS'];ac=await omPass(toks,null,2,OL);if(!ac&&ens.length)ac=await omPass(ens,null,2,OL)}
   const sn=(ens.length||toks.length)?await omPass(ens.length?ens:toks,null,2):'';
   out=(kb||'')+(ac?`<p><b>Hồ sơ ACMV và cảm biến LBMS (nhà thầu VIETUR)</b> có các đoạn liên quan (trang theo bản PDF gốc của bạn, chưa đưa lên web):</p>${ac}`:'')+(sn?`<p>${kb?'Ngoài ra, trong':'Trong'} <b>sổ tay O&M của nhà cung cấp</b> (tài liệu gốc bằng tiếng Anh) có các đoạn liên quan, tôi giữ nguyên văn để bạn đối chiếu:</p>${sn}`:'');
   out=out?out+aiBtn(q,out):`<p>Tôi chưa tìm thấy thông tin phù hợp trong tài liệu hiện có.</p>`+aiBtn(q)+`<p class="cnote">${HELP}</p>`;
  }
  w.innerHTML=out;fold(w);list.scrollTop=Math.max(0,w.offsetTop-10);
 }catch(e){w.innerHTML='<p>Không tải được dữ liệu, hãy kiểm tra mạng rồi thử lại.</p>'}
 busy=false;
}

/* ===== Chủ đề theo mùa / ngày lễ ===== */
function lunarOf(d){try{const f=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric'}).formatToParts(d);let m='',dd='';f.forEach(x=>{if(x.type==='month')m=x.value;if(x.type==='day')dd=x.value});if(/bis/i.test(m))return null;return{m:parseInt(m),d:parseInt(dd)}}catch(e){return null}}
const THEMES={
 tet:{n:'Tết Nguyên Đán',b:'🧧',p:['🌸','🧧','✨','🌼'],g:'linear-gradient(135deg,#9d0b16,#e0301e)',bg:'#fff4e6',ring:'rgba(255,196,0,.9)',hi:'Chúc mừng năm mới! Vạn sự như ý, an khang thịnh vượng.',tip:'Chúc mừng năm mới! 🧧'},
 trungthu:{n:'Tết Trung thu',b:'🏮',p:['🏮','⭐','🌕','✨'],g:'linear-gradient(135deg,#2a1a5e,#6a3fb5)',bg:'#fff8e1',ring:'rgba(255,214,64,.9)',hi:'Vui Tết Trung thu! Chúc các bé và cả nhà đêm rằm thật vui.',tip:'Vui Tết Trung thu! 🏮'},
 thieunhi:{n:'Quốc tế Thiếu nhi',b:'🎈',p:['🎈','🎈','🎉','⭐'],g:'linear-gradient(135deg,#ff7a18,#e63e8b)',bg:'#fff0f7',ring:'rgba(255,105,180,.85)',hi:'Chúc mừng ngày Quốc tế Thiếu nhi 1/6!',tip:'Chúc mừng 1/6! 🎈'},
 quockhanh:{n:'Quốc khánh 2/9',b:'🇻🇳',p:['🇻🇳','⭐','🎆'],g:'linear-gradient(135deg,#b3001b,#e8222f)',bg:'#fff3f3',ring:'rgba(255,205,0,.9)',hi:'Chào mừng Quốc khánh 2/9!',tip:'Mừng Quốc khánh 2/9 🇻🇳'},
 lễ304:{n:'30/4 - 1/5',b:'🇻🇳',p:['🇻🇳','⭐','🌹'],g:'linear-gradient(135deg,#b3001b,#e8222f)',bg:'#fff3f3',ring:'rgba(255,205,0,.9)',hi:'Mừng ngày Giải phóng miền Nam 30/4 và Quốc tế Lao động 1/5!',tip:'Mừng 30/4 - 1/5 🇻🇳'},
 giangsinh:{n:'Giáng sinh',b:'🎅',p:['❄️','❄️','⭐','🎄'],g:'linear-gradient(135deg,#0b5d2a,#c0242b)',bg:'#f1faf4',ring:'rgba(220,40,40,.85)',hi:'Giáng sinh an lành!',tip:'Giáng sinh vui vẻ! 🎄'},
 nam:{n:'Năm mới',b:'🎆',p:['🎆','✨','🥂'],g:'linear-gradient(135deg,#0b2f5c,#7a3fc0)',bg:'#f5f3ff',ring:'rgba(255,214,64,.9)',hi:'Chúc mừng năm mới! Một năm vận hành an toàn, thông suốt.',tip:'Chúc mừng năm mới! 🎆'},
 phunu:{n:'Quốc tế Phụ nữ 8/3',b:'🌷',p:['🌷','🌸','💐'],g:'linear-gradient(135deg,#c2185b,#f06292)',bg:'#fff0f5',ring:'rgba(255,105,180,.85)',hi:'Chúc mừng ngày Quốc tế Phụ nữ 8/3!',tip:'Chúc mừng 8/3 🌷'},
 phunuvn:{n:'Phụ nữ Việt Nam 20/10',b:'🌹',p:['🌹','🌸','💐'],g:'linear-gradient(135deg,#c2185b,#f06292)',bg:'#fff0f5',ring:'rgba(255,105,180,.85)',hi:'Chúc mừng ngày Phụ nữ Việt Nam 20/10!',tip:'Chúc mừng 20/10 🌹'},
 nhagiao:{n:'Nhà giáo Việt Nam 20/11',b:'🎓',p:['🌻','📚','🌸'],g:'linear-gradient(135deg,#0b5ea8,#27a3d8)',bg:'#f0f9ff',ring:'rgba(255,196,0,.9)',hi:'Chúc mừng ngày Nhà giáo Việt Nam 20/11!',tip:'Chúc mừng 20/11 🎓'},
 mua:{n:'Mùa mưa',b:'☔',p:['💧','💧','💧'],g:'linear-gradient(135deg,#0b3a5c,#2a7fb0)',bg:'#eef6fb',ring:'rgba(80,160,220,.7)',hi:'',tip:'Trời mưa, nhớ mang áo mưa nhé ☔'},
 kho:{n:'Mùa khô',b:'☀️',p:['☀️','🍃'],g:'linear-gradient(135deg,#0b2f5c,#0b63ce)',bg:'',ring:'rgba(255,159,67,.65)',hi:'',tip:''}
};
function pickTheme(d){
 const q=new URLSearchParams(location.search).get('theme');if(q&&THEMES[q])return q;
 const m=d.getMonth()+1,day=d.getDate(),L=lunarOf(d);
 if(L){if((L.m===12&&L.d>=23)||(L.m===1&&L.d<=10))return'tet';if(L.m===8&&L.d>=8&&L.d<=16)return'trungthu'}
 if((m===5&&day>=29)||(m===6&&day===1))return'thieunhi';
 if((m===8&&day>=28)||(m===9&&day<=3))return'quockhanh';
 if((m===4&&day>=28)||(m===5&&day<=2))return'lễ304';
 if(m===12&&day>=15&&day<=26)return'giangsinh';
 if((m===12&&day>=27)||(m===1&&day<=2))return'nam';
 if(m===3&&day>=6&&day<=8)return'phunu';
 if(m===10&&day>=18&&day<=20)return'phunuvn';
 if(m===11&&day>=18&&day<=20)return'nhagiao';
 return(m>=5&&m<=10)?'mua':'kho';
}
function applyTheme(fab,box,d){
 const id=pickTheme(d||new Date()),T=THEMES[id];document.documentElement.dataset.mtheme=id;
 box.querySelector('header').style.background=T.g;
 const wi=box.querySelector('.cwel'),key=({tet:'m02',trungthu:'trungthu',nam:'m01',giangsinh:'m12'})[id]||('m'+String((d||new Date()).getMonth()+1).padStart(2,'0'));if(wi){const fb=wi.getAttribute('src');wi.onerror=()=>{wi.onerror=null;wi.src=fb};wi.src='assets/meo/'+key+'.webp'}
 if(T.bg)box.querySelector('#clist').style.background=T.bg;
 fab.style.setProperty('--mring',T.ring);
 const bd=document.createElement('span');bd.className='cbadge';bd.textContent=T.b;fab.appendChild(bd);
 const cav=box.querySelector('.cav');if(cav){const b2=document.createElement('span');b2.className='cbadge s';b2.textContent=T.b;cav.parentNode.insertBefore(b2,cav.nextSibling);cav.parentNode.style.position='relative'}
 if(T.tip){const t=fab.querySelector('.ctip');if(t)t.textContent=T.tip}
 const fx=document.createElement('div');fx.className='cfx';fx.setAttribute('aria-hidden','true');
 const n=id==='mua'?16:12;for(let i=0;i<n;i++){const s=document.createElement('i');s.textContent=T.p[i%T.p.length];s.style.cssText='left:'+Math.round(Math.random()*96)+'%;animation-delay:'+(-Math.random()*9).toFixed(1)+'s;animation-duration:'+(7+Math.random()*6).toFixed(1)+'s;font-size:'+(12+Math.round(Math.random()*10))+'px';fx.appendChild(s)}
 box.insertBefore(fx,box.querySelector('#clist'));
 if(T.hi){const w=box.querySelector('.cm.b');if(w){const p=document.createElement('p');p.className='chol';p.innerHTML='<b>'+T.b+' '+T.hi+'</b>';w.insertBefore(p,w.querySelector('p'))}}
}
function build(){
 const fab=document.createElement('button');fab.type='button';fab.id='cfab';fab.setAttribute('aria-label','Mở trợ lý Mèo LTIA');fab.innerHTML=MASCOT+'<span class="ctip">Meo! Hỏi mình về thiết bị nhé</span>';
 box=document.createElement('section');box.id='cbox';box.hidden=true;box.setAttribute('aria-label','Trợ lý hỏi đáp Long Thành');
 box.innerHTML=`<header><span class="cav">${MASCOT}</span><div><b>Mèo LTIA · Trợ lý</b><small>Tra thiết bị, kèm nguồn tài liệu</small></div><button type="button" id="cx" aria-label="Đóng">×</button></header><div id="clist" role="log" aria-live="polite"></div><form id="cform"><input id="cin" type="text" autocomplete="off" placeholder="Gõ mã hoặc câu hỏi, ví dụ EL-12" aria-label="Câu hỏi"><button type="submit" aria-label="Gửi">➤</button></form>`;
 document.body.appendChild(fab);document.body.appendChild(box);
 list=$('#clist');inp=$('#cin');
 msg('b',`<img class="cwel" src="assets/mascot_full.webp" alt="Mèo LTIA" draggable="false"><p>Xin chào, mình là <b>Mèo LTIA</b>. Gõ mã thiết bị hoặc hỏi tự do, mình tra tài liệu và ghi nguồn.</p>${chips(SUG.slice(0,4))}<p class="cnote" style="margin:8px 0 2px">Hoặc hỏi về dự án:</p>${chips(QSUG.slice(0,2))}`);
 try{applyTheme(fab,box)}catch(e){}
 const toggle=v=>{open=v===undefined?!open:v;box.hidden=!open;fab.classList.toggle('on',open);if(open){setTimeout(()=>inp.focus(),50);const t=fab.querySelector('.ctip');if(t)t.classList.remove('show')}};
 fab.onclick=()=>toggle();$('#cx').onclick=()=>toggle(false);
 $('#cform').onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';ask(v)};
 list.addEventListener('click',e=>{const c=e.target.closest('.cc');if(c){ask(c.dataset.q);return}const g=e.target.closest('.cgo');if(g&&window.sysgo){window.sysgo(g.dataset.go);toggle(false)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)toggle(false)});
 setTimeout(()=>{const t=fab.querySelector('.ctip');if(t&&!open)t.classList.add('show');setTimeout(()=>t&&t.classList.remove('show'),5200)},1800);
 dataLoad().catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
