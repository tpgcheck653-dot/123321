// Tìm tuyến trên mạng băng tải lấy từ bản vẽ MFD (cạnh có hướng theo mũi tên).
function makeRouter(D){
  const N=D.N,adj=N.map(()=>[]),deg=N.map(()=>0),len=(a,b)=>Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);
  // kind: 1 cùng chiều mũi tên, 0 không ghi chiều, -1 ngược chiều
  D.E.forEach(([u,v,d,t,a])=>{adj[u].push([v,d?1:0,t,a]);adj[v].push([u,d?-1:0,t,a]);deg[u]++;deg[v]++});
  const dn=new Set(D.V.flatMap(v=>v.m||[v.n]));
  const ang=(a,b,c)=>{const x=N[b][0]-N[a][0],y=N[b][1]-N[a][1],p=N[c][0]-N[b][0],q=N[c][1]-N[b][1];return Math.abs(Math.atan2(x*q-y*p,x*p+y*q))*180/Math.PI};
  function leg(src,dst,opt={}){
    const T=new Set(dst),cost=new Map(),from=new Map(),heap=[];
    const push=(k,c)=>{heap.push([c,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
    const pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i,a=2*i+1;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(a+1<heap.length&&heap[a+1][0]<heap[m][0])m=a+1;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return r};
    const M=N.length;
    for(const s of src){cost.set(s*M+s,0);push(s*M+s,0)}
    while(heap.length){
      const [c,k]=pop();if(c>cost.get(k))continue;
      const p=Math.floor(k/M),n=k%M;
      if(T.has(n)){const out=[n];let q=k;while(from.has(q)){q=from.get(q);out.push(q%M)}return out.reverse()}
      for(const [v,dir,t] of adj[n]){
        if(v===p)continue;
        if(opt.ban&&opt.ban.has(v)&&!T.has(v))continue;
        let w=len(n,v);
        if(dir<0){if(!(opt.rev&&opt.rev(N[v])))continue;w*=2}
        else if(!dir)w=w*1.6+.5;
        if(p!==n&&deg[n]===4&&!dn.has(n)&&ang(p,n,v)>65)continue;
        if(opt.tray){if(t==='F'||t==='R')w*=30}else if(t==='E')w*=60;
        const z=n*M+v,nc=c+w;
        if(!(nc>=cost.get(z))){cost.set(z,nc);from.set(z,k);push(z,nc)}
      }}
    return null}
  function path(way,opt={}){ // way: mảng các tập nút
    let cur=way[0],out=[];
    for(let i=1;i<way.length;i++){const w=way[i],s=leg(cur,w.n||w,{...opt,...(w.opt||{})});if(!s)return null;out=out.concat(out.length?s.slice(1):s);cur=[s[s.length-1]]}
    return out}
  const edge=(a,b)=>adj[a].find(e=>e[0]===b);
  return {leg,path,ang,deg,adj,edge,len};
}
// Danh sách thiết bị mà một đường đi qua, theo thứ tự
function along(D,R,nodes,o={}){
  const P=nodes.map(i=>D.N[i]),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const hit=[];
  D.V.forEach((v,vi)=>{
    const [x0,y0,x1,y1]=v.b,cx=(x0+x1)/2,cy=(y0+y1)/2,sh=['FS','FSS','SS'].includes(v.k);
    if(['CK','SBD','TUB','FLS','RFID'].includes(v.k)&&!(o.tub&&v.k==='TUB'))return;
    let best=1e9,bs=0,runs=[];
    for(let i=1;i<P.length;i++){
      const a=P[i-1],b=P[i],l=S[i]-S[i-1];if(!l)continue;
      if(Math.min(a[0],b[0])>x1+3||Math.max(a[0],b[0])<x0-3||Math.min(a[1],b[1])>y1+3||Math.max(a[1],b[1])<y0-3)continue;
      const u=Math.max(0,Math.min(1,((cx-a[0])*(b[0]-a[0])+(cy-a[1])*(b[1]-a[1]))/l/l)),x=a[0]+u*(b[0]-a[0]),y=a[1]+u*(b[1]-a[1]);
      const d=Math.hypot(x-cx,y-cy),s=S[i-1]+u*l;
      const ok=sh?(x>=x0-.3&&x<=x1+.3&&y>=y0-.3&&y<=y1+.3):d<3;
      if(ok){const r=runs[runs.length-1];if(r&&s-r[1]<40){if(d<r[0]){r[0]=d;r[1]=s}}else runs.push([d,s])}
    }
    runs.forEach(r=>hit.push({v:vi,s:r[1]}));
  });
  const turn=[];
  for(let i=1;i<nodes.length-1;i++){const n=nodes[i];if(R.deg[n]<3||R.ang(nodes[i-1],n,nodes[i+1])<18)continue;
    const a=R.ang(nodes[i-1],n,nodes[i+1]),oth=R.adj[n].filter(e=>e[0]!==nodes[i-1]&&e[0]!==nodes[i+1]&&e[1]!==0);
    if(!oth.length||hit.some(h=>Math.abs(h.s-S[i])<4))continue;
    const div=oth.some(e=>e[1]>0);
    if(turn.length&&S[i]-turn[turn.length-1].s<3)continue;
    turn.push({turn:div?'D':'M',deg:a>65?'90°':'30°/45°',s:S[i],n})}
  return {P,S,L:S[S.length-1],hit:hit.sort((a,b)=>a.s-b.s),turn}}
// Lựa chọn và điểm trung gian của từng luồng
function makePlan(D,R){
  const V=D.V,c=v=>[(v.b[0]+v.b[2])/2,(v.b[1]+v.b[3])/2],by=(k,f=()=>1)=>V.map((v,i)=>i).filter(i=>V[i].k===k&&f(V[i],c(V[i])));
  const st=Object.fromEntries(V.map((v,i)=>[v.s,i]).filter(x=>x[0])),nd=i=>V[i].m||[V[i].n];
  const near=(p,l)=>l.reduce((a,b)=>Math.hypot(c(V[a])[0]-p[0],c(V[a])[1]-p[1])<Math.hypot(c(V[b])[0]-p[0],c(V[b])[1]-p[1])?a:b);
  const lines=[];D.N.forEach((p,i)=>{if(p[1]>100&&p[1]<106&&R.deg[i]===1)lines.push(i)});lines.sort((a,b)=>D.N[a][0]-D.N[b][0]);
  const recBit=by('BIT',v=>v.u==='rec'),lc=by('LCME'),mes=by('MES'),l3=by('EDS3'),bis=by('BIS'),un=by('UN');
  const end=(name,p)=>{let b=-1,bd=1e9;D.N.forEach((q,i)=>{if(R.deg[i]===1){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=i}}});return b};
  const dest={};
  for(let i=1;i<=16;i++)dest['C'+i]={n:D.C['C'+i].n,name:'C'+i,st:'DEP_MU'+String(i).padStart(2,'0'),c:1};
  for(const s in D.J)dest[s]={n:nd(st[s]),name:D.J[s],st:s};
  dest.REC02={n:nd(st.DEP_REC02),name:'Reconciliation Domestic',st:'DEP_REC02'};
  const rec01=end('r',[862,313]);
  const op=by('BIT',v=>v.u==='op').sort((a,b)=>c(V[a])[0]-c(V[b])[0]),banB=new Set(),banL3=new Set(by('S270').flatMap(nd));
  D.N.forEach((p,i)=>{if(op.some(o=>Math.abs(p[0]-c(V[o])[0])<3&&p[1]>V[o].b[3]&&p[1]<V[o].b[3]+18))banB.add(i)});
  const ban=new Set([...banB,...banL3]);
  const all=l=>l.flatMap(nd);
  // situation -> các chặng trung gian cho một dây check-in li (0..15; -1 = nối chuyến)
  function way(start,li,sit,dst){
    const to=n=>({n,opt:{ban}}),b=li>=0?op[li]:-1;
    const S={ok:()=>[start,to(dst)],
      bit:()=>{const x=V[b].b,rc=near(c(V[b]),recBit),y=V[rc].b;return [start,{n:nd(b),opt:{ban:banL3}},{n:nd(rc),opt:{ban:banL3}},{n:nd(b),opt:{ban:banL3,rev:p=>p[0]>Math.min(x[0],y[0])-3&&p[0]<Math.max(x[2],y[2])+3&&p[1]>y[1]-6&&p[1]<x[3]+2}},{n:dst,opt:{ban:banL3,rev:p=>p[0]>x[0]-3&&p[0]<x[2]+3&&p[1]>x[1]&&p[1]<x[3]+50}}]},
      recL0:()=>[start,{n:nd(b),opt:{ban:banL3}},{n:nd(near(c(V[b]),recBit)),opt:{ban:banL3}}],
      lc:()=>[start,to(all(lc)),to(dst)],mes:()=>[start,to(all(mes)),to(dst)],
      l3:()=>[start,{n:all(l3),opt:{ban:banB}},to(dst)],
      l4:()=>[start,{n:all(l3),opt:{ban:banB}},to(all(bis)),to(dst)],
      rec:()=>[start,{n:all(l3),opt:{ban:banB}},to(all(bis)),to([rec01])],
      des:()=>[start,{n:all(l3),opt:{ban:banB}},to(all(bis)),to(nd(st.DEP_DES01))]};
    return S[sit]()}
  // khay thuộc bên nào (West/East, theo đảo check-in hoặc Loader xuất phát) thì về kho bên đó
  const mid=848,west=i=>c(V[i])[0]<mid,sdk=k=>by('SD',v=>v.t[0]===k),pick=(l,w)=>l.filter(i=>west(i)===w).flatMap(nd);
  const back=(un,w,full)=>{const no=new Set([...pick(sdk('S'),!w),...pick(by('TUB'),!w)]);
    return R.path([nd(un),pick(sdk('S'),w),pick(by('TUB'),w),...(full?[pick(sdk('D'),w),pick(by('LD'),w)]:[])],{tray:1,ban:no})};
  // J 1.x, J 2.x và Reconciliation Domestic nằm sát kho, băng khay chỉ dẫn về kho cùng bên
  const wait=ldv=>{const p=c(V[ldv]),w=p[0]<mid,near=(k,f)=>by(k,v=>Math.hypot(c(v)[0]-p[0],c(v)[1]-p[1])<(f||90)),dn=near('SD',45).filter(i=>V[i].t[0]==='D').flatMap(nd),ln=near('LD',30).flatMap(nd),tub=pick(by('TUB'),w);
    for(const T of[ln,dn]){const q=dn.length&&tub.length&&R.path([tub,T],{tray:1});if(q&&q.length>1)return{q,end:T===ln}}return null} // khay rỗng từ kho khay trống tới bộ tách chồng khay rồi Loader
  const side=(un,w)=>back(un,w)?w:!w,tray=(un,w,full)=>back(un,side(un,w),full);
  return {way,tray,wait,side,op,V,c,by,st,nd,near,lines,recBit,lc,mes,l3,bis,un,dest,rec01}}
if(typeof module!=='undefined')module.exports={makeRouter,along,makePlan};
