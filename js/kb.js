/* Kho kiến thức dự án Cảng HKQT Long Thành: tìm trong Báo cáo Thiết kế kỹ thuật (data/tdr_text.json, 1404 trang)
   và dịch từ khóa tiếng Việt sang tiếng Anh để tìm trong sổ tay O&M. Chạy hoàn toàn trên trình duyệt. */
(function(){
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STOP=new Set(('la gi cho toi hay nao the nao cua o dau thong tin ve xem hoi tim cac nhung va co khong duoc nhu sao bao nhieu tai trong voi mot hai ba nay do de khi neu thi hoac bang tu den cung se da dang can phai nhung gom nhu the vi sao tai sao ra vao len xuong cua nhung hoac ma thuoc theo bi boi cho den roi con nen rat qua lai nua vay a oi ban minh em anh chi muon biet giai thich cho biet noi ve cho hoi tom tat xin chao hom troi dep cam on giup').split(' '));
const hasAcc=s=>/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(s);
const tok=(s,acc)=>(acc?String(s||'').toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u):norm(s).split(/[^a-z0-9]+/)).filter(x=>x.length>1&&!STOP.has(norm(x)));
let K=null,P=null;const IX={};
async function load(){if(K)return K;if(P)return P;
 P=fetch('data/tdr_text.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{K={j,N:j.p.length};return K});return P}
function index(acc){const m=acc?'a':'n';if(IX[m])return IX[m];const {j,N}=K,df=new Map(),docs=j.p.map(t=>{const w=tok(t,acc),tf=new Map();
  for(let i=0;i<w.length;i++){tf.set(w[i],(tf.get(w[i])||0)+1);if(i+1<w.length){const b=w[i]+'_'+w[i+1];tf.set(b,(tf.get(b)||0)+1)}}
  tf.forEach((_,k)=>df.set(k,(df.get(k)||0)+1));return {tf,len:w.length||1}});
 let avg=0;docs.forEach(d=>avg+=d.len);avg/=N;return IX[m]={df,docs,avg}}
function search(q,max){const acc=hasAcc(q),{df,docs,avg}=index(acc),{N}=K,qt=tok(q,acc);if(!qt.length)return {qt,res:[],acc};
 const terms=[];qt.forEach(t=>terms.push([t,1]));for(let i=0;i+1<qt.length;i++)terms.push([qt[i]+'_'+qt[i+1],2.4]);
 const res=[];
 for(let d=0;d<N;d++){const D=docs[d];let sc=0,hit=0,bh=0;
  for(const [t,w] of terms){const f=D.tf.get(t);if(!f)continue;if(w>1)bh++;const n=df.get(t),idf=Math.log(1+(N-n+.5)/(n+.5));sc+=w*idf*(f*2.2)/(f+1.2*(.25+.75*D.len/avg));if(w===1)hit++}
  if(sc>0)res.push({p:d,sc:sc*(1+hit/qt.length)*(1+bh*.15),hit,bh})}
 res.sort((a,b)=>b.sc-a.sc);return {qt,res:res.slice(0,max||5),n:qt.length,acc}}
function excerpt(p,qt,span,acc){const w=K.j.p[p].split(' '),nw=w.map(x=>acc?x.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,''):norm(x).replace(/[^a-z0-9]/g,'')),S=new Set(qt);span=span||58;
 if(w.length<=span+10)return w.map((x,i)=>S.has(nw[i])?'<mark>'+esc(x)+'</mark>':esc(x)).join(' ');
 let best=0,bs=-1;for(let i=0;i<=w.length-span;i+=6){const seen=new Set();let c=0;for(let k=i;k<i+span;k++)if(S.has(nw[k])){c++;seen.add(nw[k])}const s=seen.size*4+c;if(s>bs){bs=s;best=i}}
 const a=Math.max(0,best-4),b=Math.min(w.length,a+span+8);
 return (a?'… ':'')+w.slice(a,b).map((x,i)=>S.has(nw[a+i])?'<mark>'+esc(x)+'</mark>':esc(x)).join(' ')+(b<w.length?' …':'')}
const QUICK=`<div class="ckb"><p><b>Tổng quan Nhà ga hành khách (PTB) Cảng HKQT Long Thành, giai đoạn 1</b></p><dl>
<dt>Công suất thiết kế</dt><dd>25 triệu hành khách mỗi năm (mức dịch vụ "Tối ưu" theo IATA)</dd>
<dt>Quy mô</dt><dd>4 tầng và 3 cánh; chiều cao khoảng 45,55 m</dd>
<dt>Khu đất giai đoạn I</dt><dd>1.810,41 ha, tỉnh Đồng Nai</dd>
<dt>Diện tích sàn</dt><dd>Khoảng 376.451 m² (Tầng trệt 92.213,55 m²; Tầng 1 113.942,69 m²; Tầng 2 96.173,08 m²; Tầng 3 73.184,97 m²; Tầng 4 phần còn lại) theo thiết kế kỹ thuật</dd>
<dt>Ý tưởng kiến trúc</dt><dd>Lấy cảm hứng từ hoa sen Việt Nam; khu sảnh khởi hành và sảnh đến riêng biệt</dd>
<dt>Tiến độ thiết kế</dt><dd>18/06/2021 ~ 18/08/2025 (thiết kế kỹ thuật 18/06/2021 ~ 18/08/2022; giám sát tác giả 02/2022 ~ 12/2025)</dd>
</dl><div class="csn"><span class="cs">📘 Báo cáo TKKT · trang 20, 21, 22</span></div></div>`;
const OV=/(tong quan|gioi thieu|nha ga|san bay|cang hang khong|ptb|ltia).*(la gi|bao nhieu tang|may tang|cong suat|dien tich|chieu cao|quy mo|tien do|y tuong|hoa sen)|(cong suat|dien tich|bao nhieu tang|quy mo).*(nha ga|san bay|long thanh|ptb)|^(tong quan|gioi thieu) (du an|long thanh)|(bao nhieu tang|may tang)/;
async function html(q,max){
 const ov=OV.test(norm(q))?QUICK:'';
 try{await load()}catch(e){return ov}
 const {qt,res,n,acc}=search(q,max||4);if(!res.length)return ov;
 const top=res[0];if(top.hit<Math.min(n,Math.max(2,Math.ceil(n*.6)))||(n>=3&&!top.bh))return ov;
 const used=new Set();
 return ov+`<div class="ckb"><p>Theo <b>Báo cáo Thiết kế kỹ thuật dự án Nhà ga hành khách, Gói thầu 5.2</b>, tôi tìm thấy các nội dung sau:</p>`+
  res.filter(r=>r.sc>=top.sc*.35).map(r=>{const h=K.j.h[r.p];if(used.has(r.p))return '';used.add(r.p);
   return `<div class="csn"><span class="cs">📘 Báo cáo TKKT · trang ${r.p+1}${h?' · '+esc(h.length>70?h.slice(0,70)+'…':h):''}</span><p>${excerpt(r.p,qt,0,acc)}</p></div>`}).join('')+
  `<p class="cnote">Số trang là số trang trong file PDF "100 Technical Design Report VN" (1404 trang). Tìm đúng nội dung ở trang đó để đọc đầy đủ.</p></div>`}
/* Từ điển Việt → Anh để tìm trong sổ tay O&M tiếng Anh */
const EN={'bang tai':['conveyor'],'hanh ly':['baggage','bag'],'thang may':['elevator','lift'],'thang cuon':['escalator'],'bang chuyen':['conveyor'],'cau dan':['boarding','bridge'],'cau ong':['boarding','bridge'],'tau bay':['aircraft'],'may bay':['aircraft'],'dieu hoa':['air','conditioning'],'thong gio':['ventilation'],'bao tri':['maintenance'],'van hanh':['operation','operator'],'sua chua':['repair'],'loi':['error','fault'],'canh bao':['alarm','warning'],'an toan':['safety'],'phong chay':['fire'],'tu dien':['cabinet','panel'],'bien ap':['transformer'],'dong co':['motor'],'cam bien':['sensor'],'thay':['replace'],'thong so':['specification'],'khoi dong':['start'],'dung khan cap':['emergency','stop'],'bien tan':['inverter','drive'],'bang dien tro':['resistor'],'bo dieu khien':['controller'],'ket noi mang':['network'],'kiem tra':['inspection','check'],'thay the':['replace','replacement'],'boi tron':['lubrication'],'dau mo':['grease','oil'],'day curoa':['belt'],'day dai':['belt'],'con lan':['roller'],'xich':['chain'],'phanh':['brake'],'hop so':['gearbox'],'may nen khi':['compressor'],'quat':['fan'],'nguon dien':['power','supply'],'ngat dien':['circuit','breaker'],'tiep dia':['earthing'],'sa thai':['rejection'],'vi tri':['position']};
function en(q){const n=' '+norm(q).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ')+' ',out=new Set();for(const k in EN)if(n.indexOf(' '+k+' ')>=0)EN[k].forEach(x=>out.add(x));return [...out]}
window.KB={html,en,load,tok,STOP};
})();
