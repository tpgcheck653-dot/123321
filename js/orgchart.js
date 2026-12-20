(function(){
/* Sơ đồ tổ chức đội: dữ liệu ở data/orgchart.json (ô để trống hiện "Chưa cập nhật"). */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=(n,c,t)=>'<div class="nd '+(c||'')+(n?'':' e')+'">'+(t?'<small>'+t+'</small>':'')+esc(n||'Chưa có tên')+'</div>';
function leaves(a,n,c){const x=a.slice();while(x.length<n)x.push('');return '<ul class="og-v">'+x.map(v=>'<li>'+N(v,'p '+c)+'</li>').join('')+'</ul>'}
function html(d){
 const pho=d.doipho.map((n,i)=>'<li>'+N(n,'dp','Đội phó '+(i+1))+'</li>').join('');
 const nh=d.nhom.map(g=>{const m=g.mau;return '<li><div class="nd '+m+'">'+esc(g.ten)+'<small style="margin:2px 0 0">'+(g.nkysu+g.nnv)+' người</small></div><ul>'+
  '<li><div class="nd '+m+'2">Kỹ sư<b>'+g.nkysu+'</b></div>'+leaves(g.kysu,g.nkysu,m+'3')+'</li>'+
  '<li><div class="nd '+m+'2">Nhân viên<b>'+g.nnv+'</b></div>'+leaves(g.nhanvien,g.nnv,m+'3')+'</li></ul></li>'}).join('');
 const tong=1+d.doipho.filter(Boolean).length+d.nhom.reduce((s,g)=>s+g.nkysu+g.nnv,0);
 return '<div class="og"><ul class="tr"><li>'+N(d.doitruong,'dt',d.chucvu||'Đội trưởng')+'<ul>'+pho+nh+'</ul></li></ul>'+
  '<p class="hint">Tổng '+tong+' người: 1 '+esc((d.chucvu||'đội trưởng').toLowerCase())+', '+d.doipho.length+' vị trí đội phó (chưa có tên), '+d.nhom.map(g=>g.nkysu+' kỹ sư và '+g.nnv+' nhân viên '+g.ten.toLowerCase()).join(', ')+'. Ô nét đứt là chưa có tên, điền trong data/orgchart.json.</p></div>';
}
let D=null;
window.orgOpen=async function(){
 const b=document.getElementById('devbody');if(!b)return;
 const sx=document.querySelector('.soonx');if(sx)sx.style.display='none';
 b.innerHTML='<div class="empty">Đang tải…</div>';
 try{if(!D)D=await (await fetch('data/orgchart.json')).json();b.innerHTML=html(D)}catch(e){b.innerHTML='<div class="empty">Không tải được sơ đồ tổ chức.</div>'}
};
})();
