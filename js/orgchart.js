(function(){
/* Sơ đồ tổ chức đội: dữ liệu ở data/orgchart.json (ô để trống hiện "Chưa cập nhật"). */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=(n,c,t)=>'<div class="nd '+(c||'')+(n?'':' e')+'">'+(t?'<small>'+t+'</small>':'')+esc(n||'Chưa có tên')+'</div>';
function leaves(a,n,c){const x=a.slice();while(x.length<n)x.push('');return '<ul class="og-v">'+x.map(v=>'<li>'+N(v,'p '+c)+'</li>').join('')+'</ul>'}
function html(d){
 const km=n=>n&&n===d.doitruong,pho=d.doipho.map((n,i)=>'<li>'+N(n,'dp'+(km(n)?' km':''),(km(n)&&d.tamgiao?'Tạm giao quyền đội phó':'Đội phó '+(i+1))+(km(n)?' · kiêm nhiệm':''))+'</li>').join('');
 const kmi=d.doipho.findIndex(km);
 const nh=d.nhom.map(g=>{const m=g.mau;return '<li><div class="nd '+m+'">'+esc(g.ten)+'<small style="margin:2px 0 0">'+(g.nkysu+g.nnv)+' người</small></div><ul>'+
  '<li><div class="nd '+m+'2">Kỹ sư<b>'+g.nkysu+'</b></div>'+leaves(g.kysu,g.nkysu,m+'3')+'</li>'+
  '<li><div class="nd '+m+'2">Nhân viên<b>'+g.nnv+'</b></div>'+leaves(g.nhanvien,g.nnv,m+'3')+'</li></ul></li>'}).join('');
 const tong=1+d.doipho.filter(n=>!km(n)).length+d.nhom.reduce((s,g)=>s+g.nkysu+g.nnv,0);
 return '<div class="og"><ul class="tr"><li>'+N(d.doitruong,'dt',(d.tamgiao?'Tạm giao quyền đội trưởng':'Đội trưởng')+(kmi>=0?' · kiêm '+(d.tamgiao?'quyền đội phó':'đội phó '+(kmi+1)):''))+'<ul>'+pho+nh+'</ul></li></ul>'+
  '<p class="hint">Tổng '+tong+' người: 1 '+(d.tamgiao?'người tạm giao quyền đội trưởng':'đội trưởng')+(kmi>=0?' (kiêm '+(d.tamgiao?'quyền ':'')+'đội phó)':'')+', '+d.doipho.filter(n=>!km(n)).length+' đội phó chuyên trách, '+d.nhom.map(g=>g.nkysu+' kỹ sư và '+g.nnv+' nhân viên '+g.ten.toLowerCase()).join(', ')+'. Ô nét đứt là chưa có tên, điền trong data/orgchart.json.</p></div>';
}
let D=null;
window.orgOpen=async function(){
 const b=document.getElementById('devbody');if(!b)return;
 const sx=document.querySelector('.soonx');if(sx)sx.style.display='none';
 b.innerHTML='<div class="empty">Đang tải…</div>';
 try{if(!D)D=await (await fetch('data/orgchart.json')).json();b.innerHTML=html(D)}catch(e){b.innerHTML='<div class="empty">Không tải được sơ đồ tổ chức.</div>'}
};
})();
