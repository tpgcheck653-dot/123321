/* Cai dat thanh ung dung + ho tro offline */
(function(){
 if('serviceWorker' in navigator&&location.protocol!=='file:'){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
 var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(standalone)return;
 var ev=null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent),btn;
 try{if(localStorage.getItem('pwaNo')==='1')return}catch(e){}
 function show(txt,fn){if(btn)return;btn=document.createElement('button');btn.type='button';btn.id='pwabtn';btn.innerHTML='<span>📲</span> '+txt+'<i aria-label="Ẩn">×</i>';
  btn.onclick=function(e){if(e.target.tagName==='I'){btn.remove();try{localStorage.setItem('pwaNo','1')}catch(_){}return}fn()};document.body.appendChild(btn)}
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;show('Cài ứng dụng',function(){ev.prompt();ev.userChoice.finally(function(){btn&&btn.remove()})})});
 addEventListener('appinstalled',function(){btn&&btn.remove()});
 if(ios)addEventListener('load',function(){setTimeout(function(){show('Cài ứng dụng',function(){alert('Trên iPhone: bấm nút Chia sẻ (ô vuông có mũi tên) rồi chọn "Thêm vào MH chính".')})},2500)});
})();
