// Tìm tuyến trong mô hình 3D: ghép các đoạn băng (flow.json) theo chiều chạy.
function net3(D){
  const X=[],Y=[],Z=[],K=[],A=[],L=[],Ux=[],Uy=[],E=[],first=[],last=[];
  const add=(x,y,z,k,a,l)=>{X.push(x);Y.push(y);Z.push(z);K.push(k);A.push(a);L.push(l);E.push([]);return X.length-1};
  D.duong.forEach((q,li)=>{const p=q[2];let pr=-1,f=-1;
    for(let i=0;i<p.length;i+=3){
      if(i){const l=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2],p[i+2]-p[i-1]),n=Math.max(1,Math.round(l/70));
        for(let k=1;k<=n;k++){const u=k/n,v=add(p[i-3]+(p[i]-p[i-3])*u,p[i-2]+(p[i+1]-p[i-2])*u,p[i-1]+(p[i+2]-p[i-1])*u,q[0],D.khu[q[1]],li);E[pr].push([v,l/n]);pr=v}}
      else pr=f=add(p[0],p[1],p[2],q[0],D.khu[q[1]],li)}
    first.push(f);last.push(pr);
    for(let v=f;v<=pr;v++){const a=Math.max(f,v-1),b=Math.min(pr,v+1),h=Math.hypot(X[b]-X[a],Y[b]-Y[a])||1;Ux[v]=(X[b]-X[a])/h;Uy[v]=(Y[b]-Y[a])/h}});
  const G=new Map(),C=200,key=(x,y)=>Math.floor(x/C)+','+Math.floor(y/C);X.forEach((x,i)=>{const k=key(x,Y[i]);G.has(k)?G.get(k).push(i):G.set(k,[i])});
  const around=(i,r,f)=>{const cx=Math.floor(X[i]/C),cy=Math.floor(Y[i]/C),m=Math.ceil(r/C);for(let a=-m;a<=m;a++)for(let b=-m;b<=m;b++)for(const j of G.get((cx+a)+','+(cy+b))||[])if(L[j]!==L[i]){const d=Math.hypot(X[j]-X[i],Y[j]-Y[i]);if(d<=r&&Math.abs(Z[j]-Z[i])<=12+d*.35)f(j,d)}};
  const link=(a,b,d)=>{if(d>25){const dx=(X[b]-X[a])/d,dy=(Y[b]-Y[a])/d;if(dx*Ux[a]+dy*Uy[a]<.35||dx*Ux[b]+dy*Uy[b]<.35)return}if(Ux[a]*Ux[b]+Uy[a]*Uy[b]<-.2)return;E[a].push([b,d*2.2+8])};
  last.forEach(e=>around(e,230,(j,d)=>link(e,j,d)));first.forEach(s=>around(s,230,(j,d)=>{if(j!==last[L[j]])link(j,s,d)}));
  const near=(p,f,r=1e9)=>{let b=-1,q=r;for(let i=0;i<X.length;i++){if(f&&!f(i))continue;const d=Math.hypot(X[i]-p[0],Y[i]-p[1],(Z[i]-p[2])*.5);if(d<q){q=d;b=i}}return b};
  function leg(s,T,o={}){const dist=new Float64Array(X.length).fill(1e18),pv=new Int32Array(X.length).fill(-1),h=[];const t=new Set(T);
    const push=(c,k)=>{h.push([c,k]);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i,a=2*i+1;if(a<h.length&&h[a][0]<h[m][0])m=a;if(a+1<h.length&&h[a+1][0]<h[m][0])m=a+1;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return r};
    for(const q of s){dist[q]=0;push(0,q)}
    while(h.length){const[c,n]=pop();if(c>dist[n])continue;if(t.has(n)){const r=[n];let q=n;while(pv[q]>=0)r.push(q=pv[q]);return r.reverse()}
      for(const[v,w]of E[n]){if(o.ban&&o.ban(v)&&!t.has(v))continue;const c2=c+w*(o.cost?o.cost(v):1);if(c2<dist[v]){dist[v]=c2;pv[v]=n;push(c2,v)}}}
    return null}
  function path(W){let cur=W[0],o=[];for(let i=1;i<W.length;i++){const w=W[i],r=leg(cur,w.n||w,w.o);if(!r)return null;o=o.concat(o.length?r.slice(1):r);cur=[r[r.length-1]]}return o}
  const len=q=>q.reduce((a,b,i)=>i?a+Math.hypot(X[b]-X[q[i-1]],Y[b]-Y[q[i-1]],Z[b]-Z[q[i-1]])/100:0,0);
  const areas=q=>{const o=[];for(const v of q)if(A[v]!==o[o.length-1])o.push(A[v]);return o};
  return{X,Y,Z,K,A,L,E,near,leg,path,len,areas}}
if(typeof module!=='undefined')module.exports={net3};
