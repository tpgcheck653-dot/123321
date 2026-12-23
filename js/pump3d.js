/* Mo hinh 3D bom ly tam vo xe ngang (minh hoa theo thong so, khong phai hinh hoc hang) */
(function(){
let T=null;const load=()=>T?Promise.resolve(T):import('./lib/three.module.min.js').then(m=>T=m);
function dims(g){const m=/LS\s+(\d+)-(\d+)-(\d+)/.exec(g.md)||[0,300,250,380];const DN1=+m[1],DN2=+m[2],D=+m[3]/1000,kw=+g.kw;
 const R=D*0.95,cl=R*1.5;const mD=0.42+kw/420,mL=0.8+kw/170;return{DN1,DN2,R,cl,mD,mL,kw}}
function build(g,role,col,opt){
 opt=opt||{};const d=dims(g),grp=new T.Group();
 const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:.55,roughness:.42},o||{}));
 const body=M(col),bodyD=M(new T.Color(col).multiplyScalar(.8)),steel=M(0x4a5059,{metalness:.7,roughness:.35}),bolt=M(0x6d747d,{metalness:.8,roughness:.3}),face=M(0xb08b9c,{metalness:.2,roughness:.6}),bore=M(0x5b1f22,{metalness:.1,roughness:.8,side:T.BackSide}),yel=M(0xe0a800,{metalness:.2}),mag=M(0xc81ec8,{metalness:.2,roughness:.45}),flg=M(0xa21aa2,{metalness:.3});
 const cyl=(r,l,m,ax,seg)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,l,seg||40),m);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;return o};
 const box=(x,y,z,m,p)=>{const o=new T.Mesh(new T.BoxGeometry(x,y,z),m);if(p)o.position.set(p[0],p[1],p[2]);return o};
 const add=(o,p)=>{if(p)o.position.set(p[0],p[1],p[2]);grp.add(o);return o};
 const hex=(r,l,ax,p)=>{const o=cyl(r,l,bolt,ax,6);o.position.set(p[0],p[1],p[2]);grp.add(o)};
 const Df=d.DN1/1000*1.38,Df2=d.DN2/1000*1.38;      // duong kinh ngoai bich
 const bh=0.3*Df+0.04,ya=bh+0.9*Df;                  // cao day khung / cao truc
 const Rl=0.9*Df,cl=1.2*Df;                         // ban kinh vo, chieu dai vo
 const Dm=1.12*Df+d.kw/2500,Lb=1.25*Df+d.kw/700;      // dong co
 const gx0=cl/2+0.3*Df,gl=0.62*Df,xm0=gx0+gl+0.06*Df,xm=xm0+Lb/2;
 const xL=-cl/2-0.45*Df,xR=xm0+Lb+0.62*Df,Lbase=xR-xL,cxb=(xL+xR)/2,bw=1.5*Df+0.1;
 // ===== khung de (2 thep chu C + giang ngang) =====
 [-1,1].forEach(sg=>{const z=sg*bw/2;
  add(box(Lbase,bh,0.035,body,[cxb,bh/2,z]));
  [0.0175,bh-0.0175].forEach(y=>add(box(Lbase,0.035,0.16*Df+0.05,body,[cxb,y,z-sg*(0.08*Df+0.025)])));
  [xL+0.2*Df,xR-0.2*Df].forEach(x=>{const c=cyl(0.035*Df+0.01,0.04,M(0x15181c),'z');c.position.set(x,bh*0.5,z+sg*0.02);grp.add(c)})});
 for(let i=0;i<7;i++)add(box(0.1,0.04,bw,body,[xL+0.15+i*(Lbase-0.3)/6,bh-0.02,0]));
 add(box(Lbase,0.03,bw,bodyD,[cxb,bh-0.015,0]));
 // ===== vo bom =====
 const lo=cyl(Rl,cl*0.92,body,'x',56);add(lo,[0,ya,0]);
 [-1,1].forEach(sx=>{const cn=new T.Mesh(new T.CylinderGeometry(Rl*0.55,Rl*0.98,0.22*Df,48),body);cn.rotation.z=sx>0?-Math.PI/2:Math.PI/2;cn.position.set(sx*(cl*0.46+0.11*Df),ya,0);grp.add(cn)});
 const sp=box(cl*1.04,0.07*Df+0.02,2*Rl*1.14,bodyD,[0,ya,0]);grp.add(sp);                // mat bich xe ngang
 const nb=9;for(let i=0;i<nb;i++)[-1,1].forEach(sg=>{hex(0.03*Df+0.01,0.06*Df,'y',[(-0.46+0.92*i/(nb-1))*cl,ya+0.06*Df,sg*Rl*1.05])});
 for(let i=0;i<4;i++)[-1,1].forEach(sx=>hex(0.022*Df+0.008,0.05*Df,'y',[sx*cl*0.5,ya+0.05*Df,(-0.6+1.2*i/3)*Rl]));
 const topc=cyl(Rl*0.8,cl*0.8,body,'x',48);add(topc,[0,ya+Rl*0.12,0]);
 add(box(0.42*Df,0.35*Df,0.55*Df,body,[0.05*Df,ya+Rl*0.12+Rl*0.8+0.08*Df,0]));         // cuc tren dinh vo
 const lug=new T.Mesh(new T.TorusGeometry(0.07*Df,0.018*Df+0.006,12,24),bolt);lug.position.set(0.05*Df,ya+Rl*0.12+Rl*0.8+0.3*Df,0);lug.rotation.y=Math.PI/2;grp.add(lug);
 // chan do vo (thanh xien)
 [-1,1].forEach(sx=>[-1,1].forEach(sz=>{const L=0.5*Df,br=box(0.09*Df+0.03,L,0.05*Df+0.03,body);br.position.set(sx*cl*0.28,bh+L/2*0.82+0.12*Df,sz*(Rl*0.78));br.rotation.x=-sz*0.55;grp.add(br);add(box(0.2*Df,0.025,0.12*Df,body,[sx*cl*0.28,bh+0.012,sz*(Rl*0.95)]))}));
 // ===== cua hut / day =====
 const nz=(DNm,Dfn,sg)=>{const Rf=Dfn/2,zf=sg*(Rl+0.16*Df),ri=DNm/2000;
  add(cyl(Rf*0.82,Rl+0.16*Df,body,'z'),[0,ya,sg*(Rl+0.16*Df)/2]);
  add(cyl(Rf,0.07*Df+0.02,body,'z'),[0,ya,zf]);
  const fc=new T.Mesh(new T.RingGeometry(ri,Rf*0.995,56),face);fc.position.set(0,ya,zf+sg*(0.035*Df+0.011));if(sg<0)fc.rotation.y=Math.PI;grp.add(fc);
  const tb=new T.Mesh(new T.CylinderGeometry(ri,ri,0.5*Df,40,1,true),bore);tb.rotation.x=Math.PI/2;tb.position.set(0,ya,zf-sg*0.2*Df);grp.add(tb);
  const nbh=Math.max(8,Math.round(DNm/40));for(let i=0;i<nbh;i++){const a=i/nbh*Math.PI*2,rr=(ri+Rf)/2*1.02;const h=new T.Mesh(new T.CircleGeometry(Rf*0.055,14),M(0x1a1c20,{metalness:.2,roughness:.9}));h.position.set(Math.cos(a)*rr,ya+Math.sin(a)*rr,zf+sg*(0.035*Df+0.0125));if(sg<0)h.rotation.y=Math.PI;grp.add(h)}
  return new T.Vector3(0,ya,zf+sg*(0.035*Df+0.011))};
 const ps=nz(d.DN1,Df,1),pd=nz(d.DN2,Df2,-1);
 // ===== o truc 2 dau =====
 [[-1,.34,.28],[1,.36,.26]].forEach(([sx,r,l])=>{const x=sx*(cl*0.46+0.22*Df+l*Df/2);add(cyl(r*Df,l*Df,body,'x'),[x,ya,0]);
  add(cyl(r*Df*1.35,0.05*Df,body,'x'),[sx*(cl*0.46+0.22*Df+0.02*Df),ya,0]);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;hex(0.015*Df+0.006,0.05*Df,'x',[sx*(cl*0.46+0.22*Df+0.02*Df),ya+Math.sin(a)*r*Df*1.2,Math.cos(a)*r*Df*1.2])}
  add(cyl(r*Df*0.55,0.12*Df,steel,'x'),[sx*(cl*0.46+0.22*Df+l*Df+0.04*Df),ya,0])});
 add(cyl(0.05*Df,0.12*Df,bolt,'y'),[-(cl*0.46+0.22*Df+0.1*Df),ya+0.25*Df,0.12*Df]);
 // ===== che khop noi (hop ton) =====
 add(box(gl,ya+0.52*Df-bh,0.95*Df,body,[gx0+gl/2,bh+(ya+0.52*Df-bh)/2,0]));
 add(box(gl*1.04,0.03,0.99*Df,bodyD,[gx0+gl/2,ya+0.52*Df,0]));
 // ===== dong co =====
 const mR=Dm/2,mt=cyl(mR*0.92,Lb,body,'x',56);add(mt,[xm,ya,0]);
 const nr=30;for(let i=0;i<nr;i++){const a=i/nr*Math.PI*2;const r=box(Lb*0.92,0.07*Dm,0.022*Dm,bodyD);r.position.set(xm,ya+Math.sin(a)*mR*0.965,Math.cos(a)*mR*0.965);r.rotation.x=-a+Math.PI/2*0;r.rotation.x=a;r.lookAt;grp.add(r)}
 add(cyl(mR*0.98,0.1*Df,body,'x',56),[xm0+0.05*Df,ya,0]);                      // nap dau truc
 add(cyl(mR*1.0,0.62*Df,body,'x',56),[xm0+Lb+0.31*Df,ya,0]);                   // chup quat sau
 add(cyl(mR*1.04,0.06*Df,bodyD,'x',56),[xm0+Lb+0.02*Df,ya,0]);
 add(cyl(mR*0.95,0.05*Df,steel,'x',56),[xm0+Lb+0.62*Df,ya,0]);
 // chan dong co + khung do
 const my=ya-mR;
 [-1,1].forEach(sz=>{add(box(Lb*0.7,0.045*Df+0.02,0.14*Df,body,[xm,my+0.01,sz*mR*0.62]));
  [-0.3,0.3].forEach(k=>{const px=xm+k*Lb;[0,1].forEach(()=>0);hex(0.022*Df+0.008,0.06*Df,'y',[px,my+0.05*Df,sz*mR*0.62]);
   add(box(0.1*Df,my-0.045*Df-bh,0.1*Df,body,[px,bh+(my-0.045*Df-bh)/2,sz*mR*0.62]));add(box(0.2*Df,0.03,0.18*Df,bodyD,[px,bh+0.015,sz*mR*0.62]))});
  add(box(Lb*0.75,0.07*Df,0.07*Df,body,[xm,my-0.035*Df,sz*mR*0.62]))});
 add(box(Lb*0.7,0.06*Df,mR*1.34,bodyD,[xm,my-0.03*Df,0]));
 // hop dau day + vong treo
 add(box(0.5*Dm,0.28*Dm,0.5*Dm,body,[xm-0.12*Lb,ya+mR*0.92+0.14*Dm,0]));
 add(box(0.54*Dm,0.04*Dm,0.54*Dm,bodyD,[xm-0.12*Lb,ya+mR*0.92+0.3*Dm,0]));
 [-1,1].forEach(k=>add(cyl(0.03*Dm,0.07*Dm,steel,'z'),[xm-0.12*Lb+k*0.1*Dm,ya+mR*0.92+0.16*Dm,0.28*Dm]));
 const eye=new T.Mesh(new T.TorusGeometry(0.06*Dm,0.014*Dm,10,20),bolt);eye.position.set(xm+0.3*Lb,ya+mR*0.96+0.04*Dm,0);eye.rotation.y=Math.PI/2;grp.add(eye);
 // ===== ong noi (tuy chon) =====
 if(opt.pipes){const P=(DNm,v)=>{const r=DNm/2000,rb=r*1.8,sg=v.z>0?1:-1,zs=v.z+sg*0.02,run=0.7+DNm/1000;
   add(cyl(r,run,mag,'z'),[0,ya,zs+sg*run/2]);const ez=zs+sg*run;const eg=new T.Group();eg.position.set(0,ya+rb,ez);eg.rotation.y=sg>0?-Math.PI/2:Math.PI/2;
   const em=mag.clone();em.side=T.DoubleSide;const tor=new T.Mesh(new T.TorusGeometry(rb,r,24,32,Math.PI/2),em);tor.scale.y=-1;eg.add(tor);grp.add(eg);
   const up=1.4+DNm/1000;add(cyl(r,up,mag,'y'),[0,ya+rb+up/2,ez+sg*rb]);add(cyl(r*1.4,0.06,flg,'y'),[0,ya+rb+up*0.5,ez+sg*rb])};
  P(d.DN1,ps);P(d.DN2,pd)}
 grp.userData={ps,pd,axisY:ya,len:Lbase,wid:bw,x0:xL,R:Rl};
 return grp}
function mount(el,g,opt){
 opt=opt||{};return load().then(()=>{
  el.innerHTML='';const W=el.clientWidth||600,Hh=Math.min(560,Math.max(340,W*0.72));
  const r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(W,Hh);r.domElement.style.cssText='display:block;width:100%;touch-action:none;border-radius:12px;background:linear-gradient(#e7eef7,#c9d6e6);cursor:grab';el.appendChild(r.domElement);
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x8a97a8,1.9));const dl=new T.DirectionalLight(0xffffff,3.2);dl.position.set(5,9,7);sc.add(dl);const d2=new T.DirectionalLight(0xdbe6ff,1.8);d2.position.set(-7,4,-5);sc.add(d2);const d3=new T.DirectionalLight(0xffffff,1.2);d3.position.set(0,2,8);sc.add(d3);
  const fl=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0xe9eef4,roughness:1,metalness:0}));fl.rotation.x=-Math.PI/2;
  const cols=opt.cols||[0x23272d,0x23272d],roles=opt.roles||['Chạy','Dự phòng'];const pumps=[];
  const gp=build(g,roles[0],cols[0],opt),u=gp.userData;gp.position.set(-u.len/2-u.x0,0,0);const run=new T.Group();run.add(gp);sc.add(run);
  const gap=u.wid+Math.max(dims(g).DN1,dims(g).DN2)/1000+0.9;
  if(opt.pair){const g2=build(g,roles[1],cols[1],opt);g2.position.set(-u.len/2-u.x0,0,gap);run.add(g2);run.position.z=-gap/2}
  const tag=(txt,c)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=72;const x=cv.getContext('2d');x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(4,4,248,64,14):x.rect(4,4,248,64);x.fill();x.fillStyle='#fff';x.font='700 36px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,38);const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false}));sp.scale.set(u.len*0.2,u.len*0.2*0.28,1);sp.renderOrder=9;return sp};
  const L1=tag(opt.pair?roles[0].toUpperCase():(opt.role||'BƠM').toUpperCase(),opt.pair?'#128a4a':'#1b5fc0');L1.position.set(u.x0+u.len*0.28,u.axisY*2.05+u.len*0.07,0);gp.add(L1);
  if(opt.pair){const L2=tag(roles[1].toUpperCase(),'#d98a00');const g2=run.children[1];L2.position.copy(L1.position);g2.add(L2)}
  const lbl=document.createElement('div');lbl.style.cssText='position:relative;margin-top:-34px;padding:0 10px;font:600 12px system-ui;color:#35506b;pointer-events:none;text-align:center';lbl.textContent=(opt.title||'')+' · kéo để xoay · cuộn / chụm để phóng to';el.appendChild(lbl);
  const cam=new T.PerspectiveCamera(40,W/Hh,.1,200);let th=.55,ph=1.12,dist=Math.max(u.len,u.wid*1.6)*(opt.pair?1.7:1.45)+1.5;const tgt=new T.Vector3(0,u.axisY*0.85,0);
  const upd=()=>{cam.position.set(tgt.x+dist*Math.sin(ph)*Math.sin(th),tgt.y+dist*Math.cos(ph),tgt.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tgt);r.render(sc,cam)};upd();
  const cv=r.domElement,P=new Map();let pd0=0,auto=opt.auto!==false,raf=0,t0=performance.now();
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);auto=false;cv.style.cursor='grabbing';if(P.size===2){const a=[...P.values()];pd0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size===1){th-=(e.clientX-o[0])*.008;ph=Math.min(1.5,Math.max(.15,ph-(e.clientY-o[1])*.008))}
   else if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd0)dist=Math.min(40,Math.max(2,dist*pd0/d));pd0=d}upd()});
  const up=e=>{P.delete(e.pointerId);cv.style.cursor='grab'};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(40,Math.max(2,dist*(e.deltaY>0?1.1:.91)));upd()},{passive:false});
  const loop=()=>{if(!cv.isConnected){r.dispose();return}if(auto){th+=.004;upd()}raf=requestAnimationFrame(loop)};loop();
  return {stop(){auto=false},render:upd,set(t,p,d){th=t;ph=p;if(d)dist=d;upd()},canvas:cv}
 })}
window.Pump3D={mount,dims};
})();
