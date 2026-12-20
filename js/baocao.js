(function(){
/* Báo cáo công việc hàng ngày: mỗi thành viên nhập trên điện thoại, đội trưởng xem cả đội, sao chép sang Google Sheet / Zalo hoặc tải bảng tháng. */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const vd=s=>{const p=s.split('-');return p[2]+'/'+p[1]+'/'+p[0]};
const KS='ltia.bc.v1',KM='ltia.bc.me',KU='ltia.bc.url';
const mem={};const ld=(k,d)=>{try{const v=localStorage.getItem(k);if(v!=null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d};
const sv=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const CHIPS=['Làm việc tại công trường','Đi site rà soát tiến độ','Làm báo cáo','Họp / học tập','Trực','Nghỉ phép'];
let ORG=null,date=ymd(new Date()),me=ld(KM,''),store=ld(KS,{});
function roster(){const g=[];g.push({t:'Đội Cơ - Điện lạnh',m:ORG.doitruong?[ORG.doitruong]:[]});
 ORG.nhom.forEach(n=>g.push({t:'Tổ '+n.ten.toLowerCase(),m:[].concat(n.kysu,n.nhanvien).filter(Boolean)}));
 return g.filter(x=>x.m.length)}
const all=()=>roster().reduce((a,g)=>a.concat(g.m),[]);
const get=(d,n)=>((store[d]||{})[n])||'';
function set(d,n,v){(store[d]=store[d]||{});if(v.trim())store[d][n]=v;else delete store[d][n];sv(KS,store)}
function toast(t){const e=$('#bct');if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,2200)}
function copy(t){const done=()=>toast('Đã sao chép');if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,()=>fb());else fb();
 function fb(){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){toast('Không sao chép được')}a.remove()}}
const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
function colText(){return all().map(n=>{const v=get(date,n);return v?q(v):''}).join('\n')}                // dán 1 cột vào Google Sheet theo đúng thứ tự tên
function zalo(){let s='BÁO CÁO CÔNG VIỆC NGÀY '+vd(date)+'\n';let k=0;roster().forEach(g=>{s+='\n'+g.t.toUpperCase()+'\n';g.m.forEach(n=>{k++;const v=get(date,n);s+=k+'. '+n+': '+(v?v.replace(/\n+/g,'; '):'(chưa báo cáo)')+'\n'})});return s}
function monthCsv(){const d0=new Date(date+'T00:00:00'),y=d0.getFullYear(),m=d0.getMonth(),nd=new Date(y,m+1,0).getDate(),ds=[];for(let i=1;i<=nd;i++)ds.push(y+'-'+pad(m+1)+'-'+pad(i));
 const rows=[['BÁO CÁO CÔNG VIỆC HÀNG NGÀY THÁNG '+pad(m+1)+'/'+y],['STT','HỌ TÊN'].concat(ds.map(vd))];let k=0;
 roster().forEach(g=>{rows.push([g.t.toUpperCase()]);g.m.forEach(n=>{k++;rows.push([k,n].concat(ds.map(d=>get(d,n))))})});
 return rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\r\n')}
function dl(name,text){const b=new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
async function send(){const url=ld(KU,'');if(!url){toast('Chưa cài địa chỉ Google Sheet');return}
 const items=all().filter(n=>get(date,n)).filter(n=>!me||n===me).map(n=>({name:n,text:get(date,n)}));if(!items.length){toast('Chưa có nội dung để gửi');return}
 try{let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({date:vd(date),items}),redirect:'follow'})}catch(e){await fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({date:vd(date),items})});toast('Đã gửi nhưng chưa xác nhận được, hãy mở Google Sheet kiểm tra');return}
  const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){toast('Địa chỉ Apps Script sai hoặc chưa triển khai "Bất kỳ ai" (phản hồi không phải JSON)');return}
  if(!j.ok){toast('Lỗi: '+(j.error||'không rõ'));return}
  toast('Đã ghi '+j.done+'/'+items.length+' vào Google Sheet'+(j.missing&&j.missing.length?' – không thấy tên: '+j.missing.join(', '):''))}catch(e){toast('Không gửi được: '+e.message)}}
function render(){const b=$('#devbody');if(!b)return;
 const names=all(),mine=me&&names.includes(me);
 const done=names.filter(n=>get(date,n)).length;
 let h='<style>.bc{max-width:760px}.bc .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.bc label{font-weight:600;font-size:14px;color:#fff}.bc input[type=date],.bc select{font:inherit;padding:8px 10px;border:1px solid #cfd8e6;border-radius:8px;background:#fff;color:#0b2f5c;min-width:0}.bc .btn{font:inherit;font-weight:600;padding:8px 12px;border:1px solid #cfd8e6;border-radius:8px;background:#fff;color:#0b2f5c;cursor:pointer}.bc .btn.p{background:#0b63ce;border-color:#0b63ce;color:#fff}.bc h3{margin:16px 0 6px;font-size:15px;color:#0b2f5c;background:#e8f1fc;padding:6px 10px;border-radius:6px}.bc .p1{border:1px solid #dbe3ef;border-radius:10px;padding:8px 10px;margin:0 0 8px;background:#fff;color:#0b2f5c}.bc .p1.ok{border-left:4px solid #1d9e57}.bc .p1 b{font-size:14px;color:#0b2f5c}.bc textarea{width:100%;box-sizing:border-box;min-height:64px;margin-top:6px;font:inherit;font-size:16px;padding:8px;border:1px solid #cfd8e6;border-radius:8px;background:#fff;color:#111;resize:vertical}.bc .ch{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.bc .ch button{font:inherit;font-size:12px;padding:4px 8px;border:1px solid #cfd8e6;border-radius:999px;background:#f5f8fc;color:#0b2f5c;cursor:pointer}.bc .sm{font-size:13px;color:#b8c7dd}#bct{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#0b2f5c;color:#fff;padding:8px 14px;border-radius:999px;font-size:14px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:99}</style><div class="bc">';
 h+='<div class="row"><label for="bcd">Ngày</label><input type="date" id="bcd" value="'+date+'"><label for="bcm">Tôi là</label><select id="bcm"><option value="">Xem cả đội</option>'+names.map(n=>'<option'+(n===me?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>';
 h+='<p class="sm">Ngày '+vd(date)+': đã báo cáo <b>'+done+'/'+names.length+'</b> người. Nội dung lưu ngay trên máy này; dùng các nút bên dưới để gửi cho đội trưởng hoặc dán vào bảng Google Sheet.</p>';
 roster().forEach(g=>{const ms=g.m.filter(n=>!mine||n===me);if(!ms.length)return;h+='<h3>'+esc(g.t)+'</h3>';
  ms.forEach(n=>{const v=get(date,n);h+='<div class="p1'+(v?' ok':'')+'"><b>'+esc(n)+(v?' ✓':'')+'</b><textarea data-n="'+esc(n)+'" placeholder="Nội dung công việc ngày '+vd(date)+'">'+esc(v)+'</textarea><div class="ch">'+CHIPS.map(c=>'<button type="button" data-n="'+esc(n)+'" data-c="'+esc(c)+'">+ '+esc(c)+'</button>').join('')+'</div></div>'})});
 h+='<div class="row" style="margin-top:14px"><button class="btn p" id="bcz" type="button">Sao chép tin nhắn Zalo</button><button class="btn" id="bcc" type="button">Sao chép cột ngày (dán vào Google Sheet)</button><button class="btn" id="bcm2" type="button">Tải bảng cả tháng (Excel/CSV)</button><button class="btn" id="bcg" type="button">Gửi lên Google Sheet</button><button class="btn" id="bcu" type="button">Cài địa chỉ Google Sheet</button></div>';
 h+='<p class="sm">Cột ngày dán vào Google Sheet: bấm vào ô của người đầu tiên trong cột ngày rồi dán, các dòng sẽ khớp theo thứ tự: Phạm Văn Phúc, Tổ cơ khí (kỹ sư rồi nhân viên), Tổ điện lạnh. Nếu bảng của bạn có dòng tiêu đề tổ xen giữa thì dùng nút Gửi lên Google Sheet.</p><div id="bct"></div></div>';
 b.innerHTML=h;
 $('#bcd').onchange=e=>{date=e.target.value||date;render()};
 $('#bcm').onchange=e=>{me=e.target.value;sv(KM,me);render()};
 b.querySelectorAll('textarea').forEach(t=>t.addEventListener('input',()=>{set(date,t.dataset.n,t.value);const c=t.closest('.p1');c.classList.toggle('ok',!!t.value.trim());c.querySelector('b').textContent=t.dataset.n+(t.value.trim()?' ✓':'')}));
 b.onclick=e=>{const c=e.target.closest('button[data-c]');if(!c)return;const t=b.querySelector('textarea[data-n="'+CSS.escape(c.dataset.n)+'"]');t.value=(t.value?t.value.replace(/\n?$/,'\n'):'')+'- '+c.dataset.c;t.dispatchEvent(new Event('input'));t.focus()};
 $('#bcz').onclick=()=>copy(zalo());$('#bcc').onclick=()=>copy(colText());
 $('#bcm2').onclick=()=>dl('bao_cao_cong_viec_'+date.slice(0,7)+'.csv',monthCsv());
 $('#bcg').onclick=send;$('#bcu').onclick=()=>{const u=prompt('Dán địa chỉ Web app của Google Apps Script (kết thúc bằng /exec):',ld(KU,''));if(u!==null){sv(KU,u.trim());toast(u.trim()?'Đã lưu địa chỉ':'Đã xóa địa chỉ')}};
}
window.dailyOpen=async function(){const b=$('#devbody');if(!b)return;const sx=document.querySelector('.soonx');if(sx)sx.style.display='none';
 b.innerHTML='<div class="empty">Đang tải…</div>';
 try{if(!ORG)ORG=await (await fetch('data/orgchart.json')).json();render()}catch(e){b.innerHTML='<div class="empty">Không tải được danh sách thành viên.</div>'}};
})();
