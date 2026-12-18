(function(){
/* Hệ ASE gồm các thẻ PBB, PCA, VDGS (GPU, PWS sắp có); hệ HVAC là trang riêng. Mỗi trang nhúng bằng iframe, nạp khi mở lần đầu. */
const TABS={
 vdgs:{src:'ase/vdgs.html',title:'Bản đồ VDGS và mô hình 3D',hint:'Cần kết nối mạng để tải thư viện 3D. Gõ vị trí như VDGS 12, 2-2 hoặc một đoạn số S/N vào ô tìm kiếm.'},
 pbb:{src:'ase/pbb/index.html',title:'Cầu dẫn hành khách PBB',hint:'Cần kết nối mạng để tải thư viện 3D và phông chữ. Gõ mã như PBB 1L1 vào ô tra cứu, hoặc bấm vào vị trí trên bản vẽ.'},
 pca:{src:'ase/pca/index.html',title:'Thiết bị cấp khí lạnh PCA',hint:'Gõ mã lỗi như 4300 hoặc từ khóa trong thẻ Mã lỗi, hoặc tìm trực tiếp trong sổ tay ở thẻ Tài liệu và tra cứu.'}
};
const made={};let cur='';
function show(k){
 if(!TABS[k])k='pbb';
 const box=document.getElementById('asebox');
 if(!box)return;
 for(const j in TABS){
  if(!made[j]&&j===k){
   const w=document.createElement('div');w.dataset.a=j;
   w.innerHTML='<iframe class="aseframe" src="'+TABS[j].src+'" title="'+TABS[j].title+'" loading="eager" allow="fullscreen"></iframe><p class="hint">'+TABS[j].hint+'</p>';
   box.appendChild(w);made[j]=w;
  }
  if(made[j])made[j].hidden=j!==k;
 }
 document.querySelectorAll('#asetabs .btn').forEach(b=>b.classList.toggle('on',b.dataset.a===k));
 const o=document.getElementById('aseopen');if(o)o.href=TABS[k].src;
 cur=k;
}
window.aseInit=function(s){
  if(!cur)show('pbb');
};
document.addEventListener('click',e=>{const b=e.target.closest('#asetabs .btn');if(b)show(b.dataset.a)});
})();
