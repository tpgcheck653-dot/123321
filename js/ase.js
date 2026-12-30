(function(){
/* Hệ ASE gồm các thẻ PBB, PCA, VDGS, gate, PWS, GPU; hệ HVAC là trang riêng. Mỗi trang nhúng bằng iframe, nạp khi mở lần đầu. */
const TABS={
 fdr:{src:'ase/fdr/index.html',title:'Quản lý FDR 32 cầu ống',hint:'Dữ liệu tiến độ lưu ngay trên trình duyệt đang dùng. Hồ sơ tủ, sơ đồ cổng mạng và mô phỏng đấu dây có sẵn đầy đủ.'},
 pws:{src:'ase/pws/index.html',title:'Hệ thống cấp nước sạch PWS',hint:'Tab Mô hình 3D: bấm vào bộ phận để xem mô tả và ảnh thật. Tab Ảnh thực tế: bấm ảnh để phóng to.'},
 gpu:{src:'ase/gpu/index.html',title:'Cấp điện tàu bay GPU 400 Hz (Skywinder Power)',hint:'Tab Mô hình 3D: bấm bộ phận để xem mô tả, mở cửa, ẩn vỏ, kéo cáp ra. Tab Mã lỗi: tra cứu 45 cảnh báo và cách xử lý.'},
 gate:{src:'ase/gate/index.html',title:'Vị trí cửa gate nhà ga',hint:'Chọn tầng, dùng hai ngón hoặc cuộn chuột để phóng to, kéo để di chuyển. Bản vẽ gốc: LTIA-PTB-1-SI (bản vẽ đồ họa và bảng hiệu).'},
 vdgs:{src:'ase/vdgs.html',title:'Bản đồ VDGS và mô hình 3D',hint:'Cần kết nối mạng để tải thư viện 3D. Gõ vị trí như VDGS 12, 2-2 hoặc một đoạn số S/N vào ô tìm kiếm.'},
 pbb:{src:'ase/pbb/index.html',title:'Cầu dẫn hành khách PBB',hint:'Cần kết nối mạng để tải thư viện 3D và phông chữ. Gõ mã như PBB 1L1 vào ô tra cứu, hoặc bấm vào vị trí trên bản vẽ.'},
 pca:{src:'ase/pca/index.html',title:'Thiết bị cấp khí lạnh PCA',hint:'Gõ mã lỗi như 4300 hoặc từ khóa trong thẻ Mã lỗi, hoặc tìm trực tiếp trong sổ tay ở thẻ Tài liệu và tra cứu.'}
};
const made={};let cur='';
function show(k){
 const y0=window.scrollY;requestAnimationFrame(()=>{try{window.scrollTo(0,y0)}catch(e){}});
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
document.addEventListener('click',e=>{const b=e.target.closest('#asetabs .btn');if(b&&b.tagName!=='A')show(b.dataset.a)});
})();
