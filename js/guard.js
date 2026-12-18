/* Lop can tro sao chep (deterrent). Khong thay the viec gioi han truy cap bang Cloudflare Access.
   Sua ALLOW neu doi ten mien. */
(function(){
 var ALLOW=[];   /* de trong = tat khoa ten mien. Muon bat: dien vi du ['tpgcheck653','localhost'] */
 var h=location.hostname;
 if(ALLOW.length&&location.protocol!=='file:'&&!ALLOW.some(function(a){return h.indexOf(a)>-1})){
  document.documentElement.innerHTML='<body style="font:16px sans-serif;padding:40px;text-align:center">Nội dung này chỉ hiển thị trên tên miền chính thức của hệ thống.</body>';
  throw new Error('blocked');}
 var ok=function(t){return t&&t.closest&&t.closest('input,textarea,[contenteditable],[data-copy]')};
 ['contextmenu','copy','cut','dragstart'].forEach(function(ev){document.addEventListener(ev,function(e){if(!ok(e.target))e.preventDefault()},true)});
 document.addEventListener('selectstart',function(e){if(!ok(e.target)&&!(e.target.closest&&e.target.closest('table,#info')))e.preventDefault()},true);
 document.addEventListener('keydown',function(e){var k=(e.key||'').toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(k==='f12'||(c&&e.shiftKey&&'ijcek'.indexOf(k)>-1)||(c&&(k==='u'||k==='s'))||(e.metaKey&&e.altKey&&'iuj'.indexOf(k)>-1))e.preventDefault()},true);
 try{console.log('%cDừng lại','color:#c00;font:700 28px sans-serif');console.log('Mã nguồn và nội dung thuộc bản quyền, chỉ dùng nội bộ ACV LTIA. Nghiêm cấm sao chép.')}catch(_){}
})();
