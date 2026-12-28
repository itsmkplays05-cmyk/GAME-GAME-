(function(){
const T=THREE,PI=Math.PI,TRE=[],$=id=>document.getElementById(id);
let seed=77;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},rr=(a,b)=>a+rand()*(b-a);
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx,ry)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;t.encoding=T.sRGBEncoding;return t};
const R=new T.WebGLRenderer({canvas:$('c'),antialias:devicePixelRatio<1.5,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.5,9000);
function rs(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const hemi=new T.HemisphereLight(0xbfd6ff,0x7a7a55,.9),sun=new T.DirectionalLight(0xfff0d8,2.2);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;const sc=sun.shadow.camera;sc.left=sc.bottom=-45;sc.right=sc.top=45;sc.far=500;scene.add(hemi,sun,sun.target);
// ---------- SKY ----------
const sd=new T.Vector3(-.5,.4,.77).normalize();
const skyT=(()=>{const th=Math.acos(sd.y),ph=Math.atan2(sd.z,-sd.x),u=((ph/(2*PI))+1)%1,fy=th/PI;
 const t=new T.CanvasTexture(cv(1024,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3c74c4');gr.addColorStop(.28,'#8db4e6');gr.addColorStop(.49,'#efe0d6');gr.addColorStop(.5,'#9aa8c0');gr.addColorStop(1,'#9aa8c0');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){g.fillStyle=`rgba(255,255,255,${.1+rand()*.2})`;g.beginPath();g.ellipse(rand()*w,rr(.12,.46)*h,rr(40,110),rr(5,12),0,0,7);g.fill()}
  const rg=g.createRadialGradient(u*w,fy*h,0,u*w,fy*h,170);rg.addColorStop(0,'rgba(255,226,190,.95)');rg.addColorStop(.2,'rgba(255,226,190,.4)');rg.addColorStop(1,'rgba(255,226,190,0)');g.fillStyle=rg;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(u*w,fy*h,13,0,7);g.fill()}));t.encoding=T.sRGBEncoding;return t})();
let env=null;try{env=new T.PMREMGenerator(R).fromEquirectangular(skyT).texture}catch(e){}
const skyMesh=new T.Mesh(new T.SphereGeometry(8500,32,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));skyMesh.renderOrder=-1;scene.add(skyMesh);
scene.fog=new T.FogExp2(0xb3c2dc,.00055);
// ---------- RANDOM WORLD: terrain, towns, road network ----------
const hs=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
// ---------- ISLAND traced from the supplied map photo ----------
const IS=window.ISLAND,ISD=Uint8Array.from(atob(IS.data),c=>c.charCodeAt(0)),SEA=-4;
const sdf=(x,z)=>{const u=(x/IS.mw+.5)*IS.w-.5,v=(z/IS.mh+.5)*IS.h-.5;if(u<0||v<0||u>=IS.w-1||v>=IS.h-1)return-600;const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,k=j*IS.w+i,q=(ISD[k]*(1-fu)+ISD[k+1]*fu)*(1-fv)+(ISD[k+IS.w]*(1-fu)+ISD[k+IS.w+1]*fu)*fv;const t=(q-127.5)/127.5;return Math.sign(t)*t*t*1200};
const rg=(x,z)=>{let a=0,amp=1,f=1,w=0;for(let o=0;o<4;o++){const n=1-Math.abs(2*vn(x*.0011*f+7+o*11,z*.0011*f+3-o*5)-1);a+=n*n*amp;w+=amp;amp*=.5;f*=2.1}return a/w};
const bh0=(x,z)=>{const s=sdf(x,z);let b=38*vn(x*.0028+3,z*.0028+7)+14*vn(x*.009,z*.009)+4*vn(x*.03,z*.03)-10;if(b<3)b=3+(b-3)*.15;
 b+=330*ss(.54,.8,vn(x*.0004+9,z*.0004+4))*ss(350,1100,s)*(.25+1.0*rg(x,z));b+=22*Math.pow(1-Math.abs(2*vn(x*.0016+11,z*.0016+3)-1),3)*ss(200,500,s);
 const w=ss(40,420,s);b=b*w+(3.2+1.2*vn(x*.01,z*.01))*(1-w);const sea=SEA-18*ss(0,-520,s),m=ss(-40,120,s);return sea*(1-m)+b*m};
const gentle=(x,z,m)=>Math.max(Math.abs(bh0(x+60,z)-bh0(x-60,z)),Math.abs(bh0(x,z+60)-bh0(x,z-60)))<m;
// ---------- RIVERS (flow downhill from the mountains to the sea / lakes) ----------
const RIVERS=[],RG=new Map(),RC=90,rk=(i,j)=>i*100003+j;
const riverQ=(x,z)=>{const ci=Math.floor(x/RC),cj=Math.floor(z/RC);let md=1e18,bp=null;for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const a=RG.get(rk(i,j));if(!a)continue;for(const p of a){const d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<md){md=d;bp=p}}}
 if(!bp)return[1e9,0,0,null];let by=bp.y,bw=bp.w;for(const q of[bp.pv,bp.nx]){const sx=q.x-bp.x,sz=q.z-bp.z,l2=sx*sx+sz*sz||1,t=Math.max(0,Math.min(1,((x-bp.x)*sx+(z-bp.z)*sz)/l2)),px=bp.x+sx*t-x,pz=bp.z+sz*t-z,dd=px*px+pz*pz;if(dd<md){md=dd;by=bp.y+(q.y-bp.y)*t;bw=bp.w+(q.w-bp.w)*t}}return[Math.sqrt(md),by,bw,bp]};
function traceRiver(sx,sz){const P=[{x:sx,z:sz}];let x=sx,z=sz,dx=0,dz=0;for(let k=0;k<420;k++){const e=90,gx=(bh0(x+e,z)-bh0(x-e,z))/(2*e),gz=(bh0(x,z+e)-bh0(x,z-e))/(2*e),l=Math.hypot(gx,gz)||1e-6;dx=dx*.65-gx/l*.35;dz=dz*.65-gz/l*.35;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;x+=dx*55;z+=dz*55;P.push({x,z});if(sdf(x,z)<25)return P}return null}
{const cands=[];for(let x=-6400;x<=6400;x+=200)for(let z=-5600;z<=5600;z+=200){if(sdf(x,z)<500)continue;const h=bh0(x,z);if(h>60)cands.push([h,x,z])}
 cands.sort((a,b)=>b[0]-a[0]);const used=[];
 for(const c of cands){if(RIVERS.length>=5)break;if(used.some(u=>Math.hypot(u[0]-c[1],u[1]-c[2])<1800))continue;const P=traceRiver(c[1],c[2]);if(!P||P.length<26)continue;used.push([c[1],c[2]]);
  const cu=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p.x,0,p.z))),len=cu.getLength(),n=Math.max(20,Math.ceil(len/20)),sp=cu.getSpacedPoints(n),y=sp.map(v=>bh0(v.x,v.z));
  for(let it=0;it<160;it++)for(let i=1;i<n;i++)y[i]=(y[i-1]+2*y[i]+y[i+1])/4;for(let i=1;i<=n;i++)y[i]=Math.min(y[i],y[i-1]);
  const pts=sp.map((v,i)=>{const t=i/n;let wy=y[i]-1.3;if(t>.8)wy+=(SEA+.25-wy)*((t-.8)/.2);return{x:v.x,z:v.z,y:wy,w:6+14*Math.pow(t,.8)}});
  pts.forEach((q,i)=>{q.pv=pts[Math.max(0,i-1)];q.nx=pts[Math.min(n,i+1)];const k=rk(Math.floor(q.x/RC),Math.floor(q.z/RC));let a=RG.get(k);if(!a){a=[];RG.set(k,a)}a.push(q)});RIVERS.push(pts)}}
const treeZone=(x,z)=>sdf(x,z)>130&&vn(x*.004+50,z*.004)>.38&&bh0(x,z)<150&&riverQ(x,z)[0]>40;
// ---------- towns / junctions ----------
const nodes=[];{let sx=0,sz=0,cn=0;for(let x=-6400;x<=6400;x+=160)for(let z=-5600;z<=5600;z+=160)if(sdf(x,z)>0){sx+=x;sz+=z;cn++}sx/=cn;sz/=cn;let best=1e18,c0=[0,0];for(let x=-6400;x<=6400;x+=80)for(let z=-5600;z<=5600;z+=80){if(sdf(x,z)<300)continue;const h=bh0(x,z);if(h<6||h>55||!gentle(x,z,6)||riverQ(x,z)[0]<300)continue;const d=Math.hypot(x-sx,z-sz);if(d<best){best=d;c0=[x,z]}}nodes.push({x:c0[0],z:c0[1],r:150,t:'town'})}
for(let t=0;t<20000&&nodes.length<72;t++){const x=rr(-6400,6400),z=rr(-5600,5600);if(sdf(x,z)>230){const h=bh0(x,z);if(h>6&&h<75&&gentle(x,z,7)&&riverQ(x,z)[0]>170&&nodes.every(n=>Math.hypot(n.x-x,n.z-z)>520))nodes.push({x,z,r:70,t:'v'})}}
let pk=1,pm=0;nodes.forEach((n,i)=>{const d=Math.hypot(n.x-nodes[0].x,n.z-nodes[0].z);if(i&&d>pm){pm=d;pk=i}});nodes[pk].r=225;nodes[pk].t='park';
nodes.forEach(n=>n.y=bh0(n.x,n.z));
let NORV=true;
const Hb=(x,z)=>{let h=bh0(x,z);if(!NORV){const r=riverQ(x,z);if(r[0]<r[2]+52){const bed=r[1]-2.8,w=ss(r[2]*.75,r[2]+50,r[0]);if(h>bed)h=bed*(1-w)+h*w}}for(const n of nodes){const d=Math.hypot(x-n.x,z-n.z);if(d<n.r)h+=(n.y-h)*(1-ss(n.r*.6,n.r,d))}return h};
// ---------- road network (planar, bridges over water) ----------
const edges=[],eset=new Set(),addE=(a,b)=>{const k=a<b?a+'-'+b:b+'-'+a;if(a===b||eset.has(k))return;eset.add(k);edges.push({a,b})};
const wetOf=(A,B)=>{const L=Math.hypot(B.x-A.x,B.z-A.z),n=Math.max(2,Math.ceil(L/25));let c=0;for(let k=1;k<n;k++){const t=k/n,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t;if(sdf(x,z)<28)c++;else{const r=riverQ(x,z);if(r[0]<r[2]+14)c++}}return c*L/n};
const ccw=(a,b,c)=>(c.z-a.z)*(b.x-a.x)-(b.z-a.z)*(c.x-a.x),hitE=(e,f)=>{if(e.a===f.a||e.a===f.b||e.b===f.a||e.b===f.b)return false;const A=nodes[e.a],B=nodes[e.b],C=nodes[f.a],D=nodes[f.b];return ccw(A,C,D)*ccw(B,C,D)<0&&ccw(A,B,C)*ccw(A,B,D)<0};
const OFF=(L,t,e)=>{if(e.o1===undefined){e.o1=rr(.5,1)*(rand()<.5?-1:1);e.o2=rr(0,6.28);e.o3=rr(1.2,2.6)}return L*(e.hwy?.02:.06)*e.o1*Math.sin(t*PI*e.o3+e.o2)*Math.sin(t*PI)};
{const N=nodes.length,par=nodes.map((_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},acc=[];
 const put=(a,b,hwy)=>{addE(a,b);const e=edges.find(q=>(q.a===a&&q.b===b)||(q.a===b&&q.b===a));if(hwy)e.hwy=1;acc.push(e);par[fd(a)]=fd(b)};
 const n0=nodes[0],cand=nodes.map((n,i)=>[Math.hypot(n.x-n0.x,n.z-n0.z),i,Math.atan2(n.z-n0.z,n.x-n0.x)]).filter(q=>q[1]&&q[0]>1400&&q[0]<5600&&wetOf(n0,nodes[q[1]])<=900).sort((p,q)=>q[0]-p[0]),far=[];
 for(const c of cand)if(far.length<4&&far.every(f=>{let d=Math.abs(f[2]-c[2]);d=Math.min(d,6.283-d);return d>.85}))far.push(c);
 far.forEach(f=>put(0,f[1],true));
 const C=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].z-nodes[j].z);if(d>5200)continue;const w=wetOf(nodes[i],nodes[j]);if(w>1300)continue;C.push({a:i,b:j,d,w,cost:d+w*6})}
 C.sort((p,q)=>p.cost-q.cost);
 for(const c of C){if(fd(c.a)===fd(c.b)||acc.some(f=>!f.hwy&&hitE(c,f)))continue;put(c.a,c.b,false)}
 nodes.forEach((n,i)=>{let k=0;for(const c of C){if(k>=3)break;if((c.a===i||c.b===i)&&c.w<=520&&c.d<2800){if(eset.has(c.a<c.b?c.a+'-'+c.b:c.b+'-'+c.a)){k++;continue}if(acc.some(f=>!f.hwy&&hitE(c,f)))continue;addE(c.a,c.b);acc.push(edges[edges.length-1]);k++}}})}
const buildEdge=e=>{const A=nodes[e.a],B=nodes[e.b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,k=Math.max(3,Math.floor(L/170)),c=[new T.Vector3(A.x,0,A.z)];
 for(let i=1;i<=k;i++){const t=i/(k+1),off=OFF(L,t,e);c.push(new T.Vector3(A.x+dx*t+nx*off,0,A.z+dz*t+nz*off))}c.push(new T.Vector3(B.x,0,B.z));
 const cu=new T.CatmullRomCurve3(c,false,'centripetal'),len=cu.getLength(),n=Math.max(8,Math.ceil(len/6)),sp=cu.getSpacedPoints(n);
 const P=e.pts=sp.map(v=>({x:v.x,z:v.z,y:0,br:false,hw:e.hwy?16:10.2}));e.n=n;e.len=len;e.step=len/n;
 const wt=P.map(q=>{if(sdf(q.x,q.z)<28)return 1;const r=riverQ(q.x,q.z);return r[0]<r[2]+14?2:0});e.wetLen=wt.filter(Boolean).length*e.step;
 if(e.wetLen>1500||wt[0]||wt[n]){e.bad=true;P.forEach((q,i)=>{q.pv=P[Math.max(0,i-1)];q.nx=P[Math.min(n,i+1)]});return}
 const y=P.map((q,i)=>wt[i]?NaN:Hb(q.x,q.z));
 for(let i=0;i<=n;i++)if(isNaN(y[i])){let a=i-1;while(a>=0&&isNaN(y[a]))a--;let b=i+1;while(b<=n&&isNaN(y[b]))b++;y[i]=y[a]+(y[b]-y[a])*(i-a)/(b-a)}
 for(let p=0;p<(e.hwy?500:380);p++)for(let i=1;i<n;i++)y[i]=(y[i-1]+2*y[i]+y[i+1])/4;
 const lim=()=>{const g=(e.hwy?.05:.075)*e.step;y[0]=A.y;y[n]=B.y;for(let it=0;it<4;it++){for(let i=1;i<=n;i++)y[i]=Math.max(y[i-1]-g,Math.min(y[i-1]+g,y[i]));for(let i=n-1;i>=0;i--)y[i]=Math.max(y[i+1]-g,Math.min(y[i+1]+g,y[i]));y[0]=A.y}};
 lim();let raised=false;P.forEach((q,i)=>{if(wt[i]){const md=wt[i]===1?SEA+8:riverQ(q.x,q.z)[1]+3.2;if(y[i]<md){y[i]=md;raised=true}}});if(raised)lim();
 e.bad=Math.abs(y[n]-B.y)>1.2;let dv=0;for(let i=0;i<=n;i+=3)if(!wt[i])dv=Math.max(dv,Math.abs(Hb(P[i].x,P[i].z)-y[i]));e.dev=dv;
 P.forEach((q,i)=>{q.y=y[i];let br=false;for(let k2=-3;k2<=3;k2++)if(wt[Math.max(0,Math.min(n,i+k2))])br=true;q.br=br;q.hwy=!!e.hwy&&i>=7&&i<=n-7;q.pv=P[Math.max(0,i-1)];q.nx=P[Math.min(n,i+1)]});
 e.spans=[];let s0=-1;for(let i=0;i<=n;i++){if(wt[i]&&s0<0)s0=i;if((!wt[i]||i===n)&&s0>=0){e.spans.push([Math.max(0,s0-2),Math.min(n,(wt[i]?i:i-1)+2)]);s0=-1}}};edges.forEach(buildEdge);
for(let i=edges.length-1;i>=0;i--)if(edges[i].bad||edges[i].dev>14)edges.splice(i,1);
for(let iter=0;iter<60;iter++){const par=nodes.map((_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};edges.forEach(e=>par[fd(e.a)]=fd(e.b));if(new Set(nodes.map((_,i)=>fd(i))).size<=1)break;
 const C=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(fd(i)===fd(j))continue;const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].z-nodes[j].z);if(d>9000)continue;const w=wetOf(nodes[i],nodes[j]);if(w>1800)continue;C.push({a:i,b:j,cost:d+w*6})}
 C.sort((p,q)=>p.cost-q.cost);let ok=false;for(const c of C.slice(0,80)){const key=c.a<c.b?c.a+'-'+c.b:c.b+'-'+c.a;if(eset.has(key))continue;addE(c.a,c.b);const ed=edges[edges.length-1];buildEdge(ed);if(ed.bad||ed.dev>26||ed.wetLen>1700){edges.pop();eset.delete(key);continue}ok=true;break}if(!ok)break}
NORV=false;
edges.forEach(e=>[nodes[e.a],nodes[e.b]].forEach(n=>e.pts.forEach(q=>{const d=Math.hypot(q.x-n.x,q.z-n.z);if(d<40){const w=ss(18,40,d);q.y=n.y*(1-w)+q.y*w}})));
const CELL=40,grid=new Map(),gk=(i,j)=>i*100003+j;
edges.forEach(e=>e.pts.forEach(p=>{const k=gk(Math.floor(p.x/CELL),Math.floor(p.z/CELL));let a=grid.get(k);if(!a){a=[];grid.set(k,a)}a.push(p)}));
const nearRoad=(x,z)=>{const ci=Math.floor(x/CELL),cj=Math.floor(z/CELL);let md=1e9,my=0,bp=null,ex=0,ez=0;for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const a=grid.get(gk(i,j));if(!a)continue;for(const p of a){const d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<md){md=d;my=p.y;bp=p;ex=p.x-x;ez=p.z-z}}}if(bp){let bd=md;for(const q of[bp.pv,bp.nx]){const sx=q.x-bp.x,sz=q.z-bp.z,l2=sx*sx+sz*sz||1,t=Math.max(0,Math.min(1,((x-bp.x)*sx+(z-bp.z)*sz)/l2)),px=bp.x+sx*t-x,pz=bp.z+sz*t-z,dd=px*px+pz*pz;if(dd<bd){bd=dd;my=bp.y+(q.y-bp.y)*t;ex=px;ez=pz}}md=bd}return[Math.sqrt(md),my,bp,ex,ez]};
const H=(x,z)=>{let h=Hb(x,z);const r=nearRoad(x,z);if(r[0]<40&&!(r[2]&&r[2].br)){const w=ss((r[2]?r[2].hw:10)+1,40,r[0]);h=(r[1]+.16)*(1-w)+h*w}return h};
// ---------- PETROL STATION PLACEMENT ----------
const STN=[],PRICE=104.9,TANK=50;
function tryStn(e,i,sd,tol,free){if(e.hwy||i<4||i>e.n-4||e.pts[i].br||e.pts[i-3].br||e.pts[i+3].br)return null;const p=e.pts[i],a=e.pts[i-1],b=e.pts[i+1];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
 if(Math.abs(e.pts[i-3].y-p.y)>.45||Math.abs(e.pts[i+3].y-p.y)>.45)return null;
 const zx=-sd*tx,zz=-sd*tz,th=Math.atan2(zx,zz),c=Math.cos(th),sn=Math.sin(th),ox=p.x+3.2*c,oz=p.z-3.2*sn,W=(lx,lz)=>[ox+lx*c+lz*sn,oz-lx*sn+lz*c];
 for(const lx of[8,20,32,44])for(const lz of[-15,0,15]){const[x,z]=W(lx,lz),h=H(x,z);if(h<-2||Math.abs(h-p.y)>tol)return null}
 const m=W(26,0);if(!free)for(const n of nodes)if(Math.hypot(n.x-m[0],n.z-m[1])<n.r+30)return null;
 for(const q of STN)if(Math.hypot(q.cx-m[0],q.cz-m[1])<500)return null;
 return{x:ox,z:oz,y:p.y+.2,th,c,s:sn,cx:m[0],cz:m[1]}}
{const se=(edges.find(q=>(q.a===0||q.b===0)&&!q.hwy)||edges.find(q=>q.a===0||q.b===0)||edges[0]),fa=se.a===0,si=fa?7:se.n-7,dr=fa?1:-1;
 outer:for(const tol of[1.2,2.2,3.5])for(let k=6;k<70;k+=2)for(const sd of[1,-1]){const q=tryStn(se,si+dr*k,sd,tol,true);if(q){STN.push(q);break outer}}}
for(const tol of[1.2,2.2])edges.forEach((e,ei)=>{if(STN.length>=16||e.n<12)return;for(let t=0;t<6;t++){const q=tryStn(e,4+Math.floor(hs(ei*3.1+t,tol*7)*(e.n-8)),hs(t,ei)<.5?1:-1,tol);if(q){STN.push(q);break}}});
// ramps on the stunt park pad
const PK=nodes[pk],RAMPS=[
{ox:-170,oz:-70,a:0,w:16,len:46,h0:0,h1:8},{ox:-94,oz:-70,a:0,w:20,len:50,h0:5,h1:0},
{ox:-170,oz:0,a:0,w:16,len:50,h0:0,h1:12},{ox:-50,oz:0,a:0,w:20,len:70,h0:8,h1:0},
{ox:-170,oz:70,a:0,w:14,len:36,h0:0,h1:5},{ox:20,oz:70,a:PI,w:14,len:36,h0:0,h1:5},
{ox:110,oz:-180,a:PI/2,w:24,len:120,h0:0,h1:30},{ox:110,oz:30,a:PI/2,w:30,len:100,h0:18,h1:0}];
RAMPS.forEach(r=>{r.x=PK.x+r.ox;r.z=PK.z+r.oz;r.y0=PK.y;r.c=Math.cos(r.a);r.s=Math.sin(r.a)});
const rampH=(r,x,z)=>{const dx=x-r.x,dz=z-r.z,u=dx*r.c+dz*r.s,v=-dx*r.s+dz*r.c;return(u>=0&&u<=r.len&&Math.abs(v)<=r.w/2)?r.y0+r.h0+(r.h1-r.h0)*u/r.len:-1e9};
let HM=null;const surf=(x,z)=>{const nr0=nearRoad(x,z);if(nr0[2]&&nr0[2].br&&nr0[0]<nr0[2].hw+.4)return nr0[1]+.16;let h=H(x,z);if(HM&&nr0[0]>(nr0[2]?nr0[2].hw+1.5:12)){const u=(x+7100)/35.5,v=(z+7100)/35.5,i=Math.floor(u),j=Math.floor(v);if(i>=0&&j>=0&&i<400&&j<400){const fu=u-i,fv=v-j,m=(HM[j*401+i]*(1-fu)+HM[j*401+i+1]*fu)*(1-fv)+(HM[(j+1)*401+i]*(1-fu)+HM[(j+1)*401+i+1]*fu)*fv;if(m>h)h=m}}if(Math.abs(x-PK.x)<260&&Math.abs(z-PK.z)<260)for(const r of RAMPS){const k=rampH(r,x,z);if(k>h)h=k}for(const q of STN){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz<2500){const lx=dx*q.c-dz*q.s,lz=dx*q.s+dz*q.c;if(lx>8.2&&lx<44&&Math.abs(lz)<15&&q.y>h)h=q.y}}return h};
// terrain mesh
const gT=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#bdbdbd';g.fillRect(0,0,w,h);for(let k=0;k<3;k++)for(let i=0;i<1500;i++){const v=52+rand()*42;g.fillStyle=`hsla(0,0%,${v}%,${.25+rand()*.35})`;const q=1+k*2;g.fillRect(rand()*w,rand()*h,q,q*(1+rand()*2))}}),1180,1180);
const tg=new T.PlaneGeometry(14200,14200,400,400).rotateX(-PI/2),tp=tg.attributes.position;
for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),d=nearRoad(x,z)[0];tp.setY(i,H(x,z)-.05-(d<34?.55*(1-ss(8,34,d)):0))}tg.computeVertexNormals();HM=new Float32Array(tp.count);for(let i=0;i<tp.count;i++)HM[i]=tp.getY(i);
{const nm=tg.attributes.normal,col=new Float32Array(tp.count*3),c=new T.Color(),c2=new T.Color(),c3=new T.Color();
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),h=tp.getY(i),ny=nm.getY(i),n=vn(x*.02,z*.02);
  const nz2=vn(x*.0017+5,z*.0017+9),nz3=vn(x*.011,z*.011),sl=1-ny,fo=(sdf(x,z)>130&&vn(x*.004+50,z*.004)>.38)?1:0;
  c.setHex(0x5a8c36).lerp(c2.setHex(0x8a9a4c),Math.min(1,nz2*.9+ss(8,55,h)*.5));if(fo)c.lerp(c2.setHex(0x2f5f2b),.55);
  c.lerp(c2.setHex(0x7e7552),ss(85,160,h)*.8);const rk=Math.max(ss(.16,.4,sl),ss(140,230,h)*.9);c.lerp(c2.setHex(0x77726a).lerp(c3.setHex(0x9b9288),nz3),Math.min(1,rk));
  c.lerp(c2.setHex(0xf4f7fb),ss(200,260,h-sl*140));c.lerp(c2.setHex(0xdcc99a),1-ss(0,6,h));if(h<1.2&&h>-4)c.lerp(c2.setHex(0xb7a77f),.5*ss(1.2,-1,h));if(h<-3)c.setHex(0xb9a97c).lerp(c2.setHex(0x0a3550),ss(-3,-16,h));
  const d=nearRoad(x,z)[0];if(d<19)c.lerp(c2.setHex(0x8b8070),1-ss(10,19,d));
  c.multiplyScalar(.85+rand()*.25);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 tg.setAttribute('color',new T.BufferAttribute(col,3))}
const ter=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,map:gT,roughness:1}));ter.receiveShadow=true;scene.add(ter);
// ---------- WATER: waves, depth colour, foam, reflections, underwater ----------
const WU={uTime:{value:0}},sdfTex=new T.DataTexture(ISD,IS.w,IS.h,T.LuminanceFormat);sdfTex.magFilter=T.LinearFilter;sdfTex.minFilter=T.LinearFilter;sdfTex.unpackAlignment=1;sdfTex.needsUpdate=true;
const WV=[[.8,.6,.045,1,.42],[-.5,.85,.08,1.4,.22],[.3,-.95,.14,1.9,.1],[-.9,-.4,.23,2.5,.045]];
const waveH=(x,z,t)=>{let h=0;for(const w of WV)h+=w[4]*Math.sin((w[0]*x+w[1]*z)*w[2]+t*w[3]);return h};
const W_FUN=`uniform float uTime;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(wh(i),wh(i+vec2(1.0,0.0)),u.x),mix(wh(i+vec2(0.0,1.0)),wh(i+vec2(1.0,1.0)),u.x),u.y);}
float wH(vec2 p,float t){float h=0.0;
 h+=0.42*sin(dot(vec2(0.8,0.6),p)*0.045+t*1.0);
 h+=0.22*sin(dot(vec2(-0.5,0.85),p)*0.08+t*1.4);
 h+=0.10*sin(dot(vec2(0.3,-0.95),p)*0.14+t*1.9);
 h+=0.045*sin(dot(vec2(-0.9,-0.4),p)*0.23+t*2.5);return h;}
vec2 wG(vec2 p,float t){vec2 g=vec2(0.0);
 g+=vec2(0.8,0.6)*0.42*0.045*cos(dot(vec2(0.8,0.6),p)*0.045+t*1.0);
 g+=vec2(-0.5,0.85)*0.22*0.08*cos(dot(vec2(-0.5,0.85),p)*0.08+t*1.4);
 g+=vec2(0.3,-0.95)*0.10*0.14*cos(dot(vec2(0.3,-0.95),p)*0.14+t*1.9);
 g+=vec2(-0.9,-0.4)*0.045*0.23*cos(dot(vec2(-0.9,-0.4),p)*0.23+t*2.5);return g;}`;
const W_VHEAD=`attribute float aEdge;attribute vec2 aFlow;varying vec3 vWP;varying float vEdge;varying vec2 vFlow;varying float vFade;
`+W_FUN;
const W_VBODY=`vec4 wp0=modelMatrix*vec4(transformed,1.0);float wfade=1.0-smoothstep(1700.0,2700.0,length(wp0.xz-cameraPosition.xz));
if(uKind<0.5){transformed.y+=wH(wp0.xz,uTime)*wfade;}
vWP=(modelMatrix*vec4(transformed,1.0)).xyz;vEdge=aEdge;vFlow=aFlow;vFade=(uKind<0.5)?wfade:0.0;`;
const W_HEAD=`uniform float uKind;uniform sampler2D tSDF;uniform vec2 uMS;uniform vec3 uShallow;uniform vec3 uDeep;
varying vec3 vWP;varying float vEdge;varying vec2 vFlow;varying float vFade;
`+W_FUN;
const W_COL=`float wDep=0.0;float wFoam=0.0;float wCrest=0.0;
if(uKind<0.5){vec2 suv=vWP.xz/uMS+0.5;float sv=-600.0;
 if(suv.x>0.0&&suv.x<1.0&&suv.y>0.0&&suv.y<1.0){float tq=(texture2D(tSDF,suv).r*255.0-127.5)/127.5;sv=sign(tq)*tq*tq*1200.0;}
 wDep=1.0-smoothstep(-300.0,-8.0,sv);
 float band=smoothstep(-40.0,-20.0,sv)*(1.0-smoothstep(-20.0,-6.0,sv));
 float nz=wn(vWP.xz*0.3+uTime*0.15);
 wFoam=band*(0.5+0.5*sin(uTime*1.4+vWP.x*0.05+vWP.z*0.04+wn(vWP.xz*0.2)*5.0))*(0.3+0.7*nz);
 wCrest=smoothstep(0.5,0.78,wH(vWP.xz,uTime))*smoothstep(0.45,0.8,wn(vWP.xz*0.12+uTime*0.1))*vFade*0.55;
}else{float ee=abs(vEdge);wDep=1.0-ee*ee;wFoam=smoothstep(0.55,0.95,ee)*(0.4+0.6*wn(vWP.xz*0.6-vFlow*uTime*1.5));}
vec3 wc=mix(uShallow,uDeep,wDep);wc*=0.9+0.2*wn(vWP.xz*0.07);
float wf=clamp(wFoam+wCrest,0.0,1.0);
diffuseColor.rgb=mix(wc,vec3(0.96,0.98,1.0),wf*0.9);
diffuseColor.a=max(mix(0.42,0.97,wDep),wf*0.95);
if(!gl_FrontFacing){diffuseColor.rgb=vec3(0.05,0.32,0.38);diffuseColor.a=0.82;}`;
const W_NRM=`vec2 wg=wG(vWP.xz,uTime)*vFade+vec2(wn(vWP.xz*0.55+uTime*0.22)-0.5,wn(vWP.xz*0.55+vec2(7.0,3.0)-uTime*0.19)-0.5)*0.22-vFlow*0.0;
if(uKind>0.5){wg=(vec2(wn(vWP.xz*0.7-vFlow*uTime*2.0)-0.5,wn(vWP.xz*0.7+vec2(5.0,9.0)-vFlow*uTime*2.4)-0.5))*0.6;}
vec3 wnW=normalize(vec3(-wg.x,1.0,-wg.y));
normal=normalize((viewMatrix*vec4(wnW,0.0)).xyz);
if(!gl_FrontFacing)normal=-normal;`;
let UWon=false;
function mkWater(kind){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide});if(env){m.envMap=env;m.envMapIntensity=1.35}
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=WU.uTime;sh.uniforms.tSDF={value:sdfTex};sh.uniforms.uMS={value:new T.Vector2(IS.mw,IS.mh)};sh.uniforms.uKind={value:kind};
  sh.uniforms.uShallow={value:kind?new T.Vector3(.22,.5,.46):new T.Vector3(.16,.6,.62)};sh.uniforms.uDeep={value:kind?new T.Vector3(.05,.2,.26):new T.Vector3(.01,.12,.27)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uKind;\n'+W_VHEAD).replace('#include <begin_vertex>','#include <begin_vertex>\n'+W_VBODY);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+W_HEAD).replace('#include <color_fragment>','#include <color_fragment>\n'+W_COL).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+W_NRM)};
 m.customProgramCacheKey=()=>'water2';return m}
const seaG=new T.Group();
{const sm=mkWater(0),grid=new T.Mesh(new T.PlaneGeometry(5600,5600,280,280).rotateX(-PI/2),sm);grid.renderOrder=1;grid.frustumCulled=false;seaG.add(grid);
 const E=40000,h=2800,P=[-E,0,-E,E,0,-E,-E,0,-h,E,0,-h,-E,0,h,E,0,h,-E,0,E,E,0,E,-E,0,-h,-h,0,-h,-E,0,h,-h,0,h,h,0,-h,E,0,-h,h,0,h,E,0,h],I=[0,2,1,1,2,3,4,6,5,5,6,7,8,10,9,9,10,11,12,14,13,13,14,15];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const fr=new T.Mesh(g,sm);fr.renderOrder=1;fr.frustumCulled=false;seaG.add(fr);seaG.position.y=SEA;scene.add(seaG)}
const seaUp=()=>seaG.position.set(Math.round(cam.position.x/20)*20,SEA,Math.round(cam.position.z/20)*20);
{const rm=mkWater(1);RIVERS.forEach(pts=>{const pos=[],ed=[],fl=[],idx=[],n=pts.length-1;pts.forEach((q,i)=>{const b=pts[Math.min(n,i+1)],a=pts[Math.max(0,i-1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx,hw=q.w+14;
  pos.push(q.x+nx*hw,q.y,q.z+nz*hw,q.x-nx*hw,q.y,q.z-nz*hw);ed.push(1,-1);fl.push(tx,tz,tx,tz);if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aEdge',new T.Float32BufferAttribute(ed,1));g.setAttribute('aFlow',new T.Float32BufferAttribute(fl,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,rm);m.renderOrder=2;m.frustumCulled=false;scene.add(m)})}
const surfW=(x,z)=>Math.max(surf(x,z),SEA+waveH(x,z,T0));
// ---------- ROADS ----------
const asph=()=>tex(cv(128,128,(g,w,h)=>{g.fillStyle='#38383d';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){g.fillStyle=`rgba(${rand()*100|0},${rand()*100|0},${rand()*100|0},.25)`;g.fillRect(rand()*w,rand()*h,2,2)}
 g.strokeStyle='rgba(20,20,22,.5)';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(rand()*w,0);g.lineTo(rand()*w,h);g.stroke()}
 g.fillStyle='rgba(0,0,0,.16)';for(const x of[24,44,80,100])g.fillRect(x,0,10,h);g.fillStyle='#dcdcdc';g.fillRect(7,0,3,h);g.fillRect(w-10,0,3,h);g.fillStyle='#e8d65a';g.fillRect(w/2-1.5,6,3,52);g.fillRect(w/2-1.5,70,3,52)}),1,1);
const roadMat=new T.MeshStandardMaterial({map:asph(),roughness:.92,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const nrm=(a,i)=>{const p=a[Math.max(0,i-1)],q=a[Math.min(a.length-1,i+1)];let tx=q.x-p.x,tz=q.z-p.z;const l=Math.hypot(tx,tz)||1;return[-tz/l,tx/l,tx/l,tz/l]};
roadMat.polygonOffset=true;roadMat.polygonOffsetFactor=-4;roadMat.polygonOffsetUnits=-4;const RMN=[0,1,2,3,4,5].map(k=>{const m=roadMat.clone();m.polygonOffsetFactor=-4-k*2;m.polygonOffsetUnits=-4-k*2;return m}),RMH=[];
const hwyMat=new T.MeshStandardMaterial({map:tex(cv(256,128,(g,w,h)=>{g.fillStyle='#34343a';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle=`rgba(${rand()*100|0},${rand()*100|0},${rand()*100|0},.22)`;g.fillRect(rand()*w,rand()*h,2,2)}
 g.fillStyle='#e8e8e8';g.fillRect(8,0,5,h);g.fillRect(w-13,0,5,h);g.fillStyle='#e8c63a';g.fillRect(w/2-5,0,3,h);g.fillRect(w/2+2,0,3,h);g.fillStyle='#e8e8e8';for(const x of[w/4,w*3/4]){g.fillRect(x-1.5,4,3,40);g.fillRect(x-1.5,68,3,40)}}),1,1),roughness:.9,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
edges.forEach((e,ei)=>{const pos=[],uv=[],idx=[],hw=e.hwy?16:10.2,oy=.16+(ei%4)*.004;e.pts.forEach((p,i)=>{const[nx,nz]=nrm(e.pts,i);pos.push(p.x+nx*hw,p.y+oy,p.z+nz*hw,p.x-nx*hw,p.y+oy,p.z-nz*hw);uv.push(0,i*e.step/16,1,i*e.step/16);if(i<e.n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();if(!RMH.length)for(let k=0;k<6;k++){const m=hwyMat.clone();m.polygonOffsetFactor=-6-k*2;m.polygonOffsetUnits=-6-k*2;RMH.push(m)}const m=new T.Mesh(g,(e.hwy?RMH:RMN)[ei%6]);m.receiveShadow=true;scene.add(m)});
const barM=new T.MeshStandardMaterial({color:0xb9b9b4,roughness:.85,side:T.DoubleSide}),railM=new T.MeshStandardMaterial({color:0xaab0b8,roughness:.4,metalness:.7,side:T.DoubleSide});
function strip(e,off,w,h,mat){const P=e.pts;let i=0;while(i<=e.n){if(!P[i].hwy){i++;continue}const a=i;while(i<=e.n&&P[i].hwy)i++;const b=i-1;if(b-a<3)continue;const pos=[],idx=[];
 for(let j=a;j<=b;j++){const p=P[j],[nx,nz]=nrm(P,j),y=p.y+.16,cx=p.x+nx*off,cz=p.z+nz*off,hw=w/2;for(const[d,yy]of[[-hw,0],[hw,0],[hw,h],[-hw,h]])pos.push(cx+nx*d,y+yy,cz+nz*d);if(j<b){const k=(j-a)*4;for(let q=0;q<4;q++){const q2=(q+1)%4;idx.push(k+q,k+4+q,k+q2,k+q2,k+4+q,k+4+q2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=true;scene.add(m)}}
edges.forEach(e=>{if(!e.hwy)return;e.pts.forEach(q=>{if(!q.hwy)return;const ci=Math.floor(q.x/CELL),cj=Math.floor(q.z/CELL);for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const a=grid.get(gk(i,j));if(!a)continue;for(const p of a)if(p.hw<10&&Math.hypot(p.x-q.x,p.z-q.z)<24)q.gap=1}});e.pts.forEach(q=>{if(q.gap)q.hwy=false})});
edges.forEach(e=>{if(!e.hwy)return;strip(e,-16.6,.25,.8,railM);strip(e,16.6,.25,.8,railM)});

const discM=new T.MeshStandardMaterial({color:0x38383d,roughness:.92,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const plainA=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#38383d';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){g.fillStyle=`rgba(${rand()*100|0},${rand()*100|0},${rand()*100|0},.25)`;g.fillRect(rand()*w,rand()*h,2,2)}}),6,6),jM=new T.MeshStandardMaterial({map:plainA,roughness:.92,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-14});
jM.map=tex(cv(512,512,(g,w)=>{g.fillStyle='#38383d';g.fillRect(0,0,w,w);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()*100|0},${Math.random()*100|0},${Math.random()*100|0},.25)`;g.fillRect(Math.random()*w,Math.random()*w,3,3)}g.strokeStyle='#e8e8e8';g.lineWidth=7;g.setLineDash([26,20]);g.beginPath();g.arc(256,256,226,0,7);g.stroke();g.setLineDash([]);g.lineWidth=6;g.beginPath();g.arc(256,256,64,0,7);g.stroke()}));
nodes.forEach((n,i)=>{const m=new T.Mesh(new T.CircleGeometry(edges.some(e=>e.hwy&&(e.a===i||e.b===i))?19:14,48).rotateX(-PI/2),jM);m.position.set(n.x,n.y+.178,n.z);m.receiveShadow=true;scene.add(m)});
// ---------- HOUSES / TOWERS / LAMPS / TREES ----------
const o=new T.Object3D(),BOX=[],occ=new Map(),ok=(x,z)=>occ.get(Math.floor(x/14)+','+Math.floor(z/14));
const mark=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=Math.floor((x+i*r)/14)+','+Math.floor((z+j*r)/14);occ.set(k,1)}};
const wallT=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#f3efe8';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=`rgba(120,110,95,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}
 for(let x=0;x<2;x++){const X=x*128;g.fillStyle='#7a8b6a';g.fillRect(X+8,40,12,108);g.fillRect(X+108,40,12,108);g.fillStyle='#fff';g.fillRect(X+22,36,84,116);g.fillStyle='#b9c4cf';g.fillRect(X+20,150,88,10);const gr=g.createLinearGradient(0,40,0,148);gr.addColorStop(0,'#7f9fc0');gr.addColorStop(1,'#2d4560');g.fillStyle=gr;g.fillRect(X+28,42,72,102);g.fillStyle='#fff';g.fillRect(X+62,42,4,102);g.fillRect(X+28,90,72,4);g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(X+28,42);g.lineTo(X+60,42);g.lineTo(X+28,100);g.fill()}
 g.fillStyle='#cfc8ba';g.fillRect(0,206,w,50)}),1,1);
const HC=[[9,6,7],[11,6.5,8.5],[13,7,9],[8,4.6,6.5],[15,9.5,10],[10,10,8]],hl=HC.map(()=>[]);
const WALL=[0xf1e6d2,0xe4c9a3,0xd9d4c8,0xc9d6e0,0xe8b9a0,0xf4f1ea,0xb7c8a8],ROOF=[0x7a3b2e,0x8b4a32,0x4b4b50,0x5a4636,0x6b2d2d];
const door=[],chim=[];
edges.forEach(e=>{if(true)return;for(let i=4;i<e.n-3;i+=4){const p=e.pts[i],[nx,nz]=nrm(e.pts,i);for(const side of[-1,1]){if(rand()>.55)continue;const cls=0|rand()*6,[w,h,d]=HC[cls],setb=8.6+rr(9,15)+d/2,x=p.x+nx*side*setb,z=p.z+nz*side*setb;
 if(Math.hypot(x-nodes[0].x,z-nodes[0].z)<135||(Math.hypot(x-PK.x,z-PK.z)<PK.r+10)||STN.some(q=>Math.hypot(q.cx-x,q.cz-z)<45))continue;if(ok(x,z))continue;if(nearRoad(x,z)[0]<8.6+d/2+4)continue;
 const gy=Hb(x,z),y2=H(x+w/2,z),y3=H(x-w/2,z),y4=H(x,z+d/2),y5=H(x,z-d/2);if(Math.max(y2,y3,y4,y5)-Math.min(y2,y3,y4,y5)>3||gy<-2)continue;
 const th=Math.atan2(-nx*side,-nz*side),c=Math.cos(th),s=Math.sin(th),y=(y2+y3+y4+y5)/4;mark(x,z,8);BOX.push({x,z,c,s,hw:w/2,hd:d/2});
 hl[cls].push({x,y,z,th,wc:WALL[0|rand()*7],rc:ROOF[0|rand()*5]});
 const lx=-w/4+rr(-1,1);door.push({x:x+lx*c+(d/2+.05)*s,y:y+1.15,z:z-lx*s+(d/2+.05)*c,th,c:[0x5b3a22,0x2b4a6b,0x7a1f1f,0x2d2d2d][0|rand()*4]});chim.push({x:x+(w*.25)*c+(-d*.15)*s,y:y+h+1.6,z:z-(w*.25)*s+(-d*.15)*c,th})}}});
HC.forEach(([w,h,d],cls)=>{const L=hl[cls];if(!L.length)return;const g=new T.BoxGeometry(w,h+2,d),uv=g.attributes.uv;
 for(let f=0;f<6;f++){const fw=f<2?d:w,su=f===2||f===3?1:Math.max(1,Math.round(fw/6.4)),sv=f===2||f===3?1:Math.max(1,Math.round(h/3.4));for(let v=0;v<4;v++){const n=f*4+v;uv.setXY(n,uv.getX(n)*su,uv.getY(n)*sv)}}
 const wm=new T.InstancedMesh(g,new T.MeshStandardMaterial({map:wallT,roughness:.85}),L.length),sh=new T.Shape(),rh=3;sh.moveTo(-d/2-.6,0);sh.lineTo(d/2+.6,0);sh.lineTo(0,rh);sh.lineTo(-d/2-.6,0);
 const rg=new T.ExtrudeGeometry(sh,{depth:w+1.2,bevelEnabled:false});rg.translate(0,0,-(w+1.2)/2);rg.rotateY(PI/2);const rm=new T.InstancedMesh(rg,new T.MeshStandardMaterial({roughness:.9}),L.length);
 L.forEach((q,i)=>{o.position.set(q.x,q.y+h/2-1,q.z);o.rotation.set(0,q.th,0);o.updateMatrix();wm.setMatrixAt(i,o.matrix);wm.setColorAt(i,new T.Color(q.wc));
  o.position.set(q.x,q.y+h,q.z);o.updateMatrix();rm.setMatrixAt(i,o.matrix);rm.setColorAt(i,new T.Color(q.rc))});wm.castShadow=rm.castShadow=true;scene.add(wm,rm)});
{const dm=new T.InstancedMesh(new T.BoxGeometry(1.3,2.3,.2),new T.MeshStandardMaterial({roughness:.7}),Math.max(1,door.length)),cm=new T.InstancedMesh(new T.BoxGeometry(.8,2.6,.8),new T.MeshStandardMaterial({color:0x8a5a48,roughness:1}),Math.max(1,chim.length));
 door.forEach((q,i)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.th,0);o.updateMatrix();dm.setMatrixAt(i,o.matrix);dm.setColorAt(i,new T.Color(q.c))});chim.forEach((q,i)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.th,0);o.updateMatrix();cm.setMatrixAt(i,o.matrix)});dm.count=door.length;cm.count=chim.length;scene.add(dm,cm)}
// downtown towers
const winT=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#b8bfc9';g.fillRect(0,0,w,h);for(let y=0;y<4;y++){g.fillStyle='#868d98';g.fillRect(0,y*64+58,w,6);for(let x=0;x<4;x++){const X=x*64+9,Y=y*64+8,q=g.createLinearGradient(X,Y,X+46,Y+46),lit=Math.random()<.12;q.addColorStop(0,lit?'#f0cd86':'#7fa3cc');q.addColorStop(.5,lit?'#b98a45':'#1b2c46');q.addColorStop(1,'#35547c');g.fillStyle='#3a414d';g.fillRect(X-3,Y-3,52,52);g.fillStyle=q;g.fillRect(X,Y,46,46);g.fillStyle='#3a414d';g.fillRect(X+22,Y,2,46)}}}),1,1);
const towers=[0xffffff,0xd8dfe8,0xe8dcc8,0xb8c4d6].map(c=>{const m=new T.MeshStandardMaterial({color:c,map:winT,roughness:.25,metalness:.45});if(env){m.envMap=env;m.envMapIntensity=.8}return m});
towers.forEach(m=>{if(env)m.envMapIntensity=.8});
const roofM=new T.MeshStandardMaterial({color:0x555555}),N0=nodes[0],tw=[];
for(let t=0;t<300&&tw.length<18;t++){const x=N0.x+rr(-125,125),z=N0.z+rr(-125,125);if(true||Math.hypot(x-N0.x,z-N0.z)>130||nearRoad(x,z)[0]<26||STN.some(q=>Math.hypot(q.cx-x,q.cz-z)<75))continue;if(tw.some(q=>Math.hypot(q.x-x,q.z-z)<54))continue;
 const w=rr(26,40),d=rr(26,40),h=rr(40,150)*(1.15-Math.hypot(x-N0.x,z-N0.z)/200),g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
 for(let f=0;f<6;f++){const fw=f<2?d:w,su=f===2||f===3?1:Math.max(1,Math.round(fw/6)),sv=f===2||f===3?1:Math.max(1,Math.round(h/5));for(let v=0;v<4;v++){const n=f*4+v;uv.setXY(n,uv.getX(n)*su,uv.getY(n)*sv)}}
 const a=towers[0|rand()*4],m=new T.Mesh(g,[a,a,roofM,roofM,a,a]);m.position.set(x,N0.y+h/2,z);m.castShadow=true;scene.add(m);tw.push({x,z});BOX.push({x,z,c:1,s:0,hw:w/2,hd:d/2});mark(x,z,30)}
// lamps
{const lp=[];edges.forEach(e=>{for(let i=10;i<e.n-8;i+=9){const p=e.pts[i],[nx,nz]=nrm(e.pts,i);if(p.br)continue;lp.push([p.x+nx*(e.hwy?14.8:9.8),p.y,p.z+nz*(e.hwy?14.8:9.8)])}});
 const a=new T.InstancedMesh(new T.CylinderGeometry(.08,.1,7,6).translate(0,3.5,0),new T.MeshStandardMaterial({color:0x44484c,metalness:.6}),lp.length),b=new T.InstancedMesh(new T.BoxGeometry(.9,.15,.35).translate(0,7.1,0),new T.MeshStandardMaterial({color:0xfff2cc,emissive:0xfff2cc,emissiveIntensity:.3}),lp.length);
 lp.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,0,0);o.updateMatrix();a.setMatrixAt(i,o.matrix);b.setMatrixAt(i,o.matrix)});scene.add(a,b)}
const mergeG=parts=>{const PA=[],NA=[],CA=[],UA=[];parts.forEach(([g,col])=>{const n=g.index?g.toNonIndexed():g,p=n.attributes.position,nn=n.attributes.normal,uv=n.attributes.uv,c=new T.Color(col);for(let i=0;i<p.count;i++){PA.push(p.getX(i),p.getY(i),p.getZ(i));NA.push(nn.getX(i),nn.getY(i),nn.getZ(i));CA.push(c.r,c.g,c.b);UA.push(uv?uv.getX(i):0,uv?uv.getY(i):0)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(PA,3));g.setAttribute('normal',new T.Float32BufferAttribute(NA,3));g.setAttribute('color',new T.Float32BufferAttribute(CA,3));g.setAttribute('uv',new T.Float32BufferAttribute(UA,2));return g};
const blob=(r,x,y,z,sy,sd)=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),l=Math.hypot(a,b,c)||1,k=1+.3*(hs(Math.round(a*60)+sd*17,Math.round(b*60)*3+Math.round(c*60))-.5);nn.setXYZ(i,a/l,b/l,c/l);p.setXYZ(i,a*k+x,b*k*sy+y,c*k+z)}return g};
{const concM=new T.MeshStandardMaterial({color:0xb8b6ae,roughness:.85,side:T.DoubleSide}),pierM=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});
 const ribGeo=(e,a,b,off,w,y0,h)=>{const pos=[],idx=[],hw=w/2;for(let i=a;i<=b;i++){const p=e.pts[i],[nx,nz]=nrm(e.pts,i),y=p.y+y0,cx=p.x+nx*off,cz=p.z+nz*off;for(const[d,yy]of[[-hw,0],[hw,0],[hw,h],[-hw,h]])pos.push(cx+nx*d,y+yy,cz+nz*d);if(i<b){const k=(i-a)*4;for(let q=0;q<4;q++){const q2=(q+1)%4;idx.push(k+q,k+4+q,k+q2,k+q2,k+4+q,k+4+q2)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
 edges.forEach(e=>(e.spans||[]).forEach(([a,b])=>{if(b-a<2)return;const hw=e.hwy?16:10.2;
  for(const[off,w,y0,h]of[[0,hw*2+.9,-1.15,1.15],[-(hw+.1),.45,.16,1.05],[hw+.1,.45,.16,1.05]]){const m=new T.Mesh(ribGeo(e,a,b,off,w,y0,h),concM);m.castShadow=true;m.receiveShadow=true;scene.add(m)}
  const parts=[];for(let i=a+1;i<b;i+=6){const p=e.pts[i],[nx,nz,tx,tz]=nrm(e.pts,i),fy=Hb(p.x,p.z);if(fy<p.y-3){const hh=p.y-1.15-(fy-1.5);parts.push([new T.BoxGeometry(hw*1.5,hh,2.6).rotateY(Math.atan2(tx,tz)).translate(p.x,fy-1.5+hh/2,p.z),0xa9a69e])}}
  if(parts.length){const m=new T.Mesh(mergeG(parts),pierM);m.castShadow=true;scene.add(m)}}))}
const TCH=[];
// trees
{const tr=[];for(let t=0;t<220000&&tr.length<7000;t++){const x=rr(-6500,6500),z=rr(-5700,5700);if(nearRoad(x,z)[0]<14||ok(x,z)||!treeZone(x,z)||STN.some(q=>Math.hypot(q.cx-x,q.cz-z)<42))continue;if(Math.hypot(x-N0.x,z-N0.z)<150||Math.hypot(x-PK.x,z-PK.z)<PK.r)continue;const h=H(x,z);if(h<-3)continue;{const sc=rr(1,2.1);tr.push([x,z,sc,h,h>55||rand()<.55]);TRE.push([x,z,.5*sc+.3])}}
 const pines=tr.filter(q=>q[4]),oaks=tr.filter(q=>!q[4]),bk=0x5a3f28;
 const oakG=mergeG([[new T.CylinderGeometry(.34,.55,4.2,7).translate(0,2.1,0),bk],[new T.CylinderGeometry(.14,.24,2.4,5).rotateZ(.7).translate(1,4.6,0),bk],[new T.CylinderGeometry(.14,.24,2.4,5).rotateZ(-.7).translate(-1,4.6,.2),bk],
  [blob(3.3,0,7,0,.85,1),0x3f7a2e],[blob(2.4,2.2,6,.6,.85,2),0x4c8c34],[blob(2.4,-2.1,6.1,-.5,.85,3),0x376c28],[blob(1.9,.3,8.4,-.6,.8,5),0x62a143]]);
 const pp=[[new T.CylinderGeometry(.28,.5,5,6).translate(0,2.5,0),0x4a3322]];[[3.6,5.2,3.5],[3,4.8,6],[2.4,4.4,8.4],[1.8,4,10.6],[1.1,3.4,12.6]].forEach(([r,h,y],i)=>pp.push([new T.ConeGeometry(r,h,9).rotateY(i*.7).translate(0,y+h/2,0),[0x24492b,0x2b5230,0x31592f,0x3a6633,0x42713a][i]]));
 const trM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
 const CH=500,putT=(base,L,sd)=>{const bk2=new Map();L.forEach((q,i)=>{const k=Math.floor(q[0]/CH)+','+Math.floor(q[1]/CH);let a=bk2.get(k);if(!a)bk2.set(k,a=[]);a.push([q,i])});
  bk2.forEach((a,k)=>{const[ci,cj]=k.split(',').map(Number),cx=(ci+.5)*CH,cz=(cj+.5)*CH,g=new T.BufferGeometry();for(const nm in base.attributes)g.setAttribute(nm,base.attributes[nm]);g.boundingSphere=new T.Sphere(new T.Vector3(0,60,0),520);
   const im=new T.InstancedMesh(g,trM,a.length);im.position.set(cx,0,cz);im.userData.cull=1;
   a.forEach(([q,i],j)=>{o.position.set(q[0]-cx,q[3]-.2,q[1]-cz);o.rotation.set(0,hs(i,sd)*6.28,0);const kk=q[2]*(.9+hs(sd,i)*.3);o.scale.set(kk,kk*(.9+hs(i,i+sd)*.3),kk);o.updateMatrix();im.setMatrixAt(j,o.matrix);im.setColorAt(j,new T.Color(.8+hs(i,sd+3)*.2,.88+hs(sd,i+5)*.12,.72+hs(i+2,sd)*.23))});im.castShadow=true;TCH.push([im,cx,cz]);scene.add(im)})};
 putT(oakG,oaks,1);putT(mergeG(pp),pines,2);o.scale.set(1,1,1)}
// ---------- PETROL STATION MODELS + FUEL ----------
let soundOn=true,shakeOn=true,AUTO=false,fuel=38,lowW=0,stuckT=0,sinkT=0,clu=null,INT=[],INTv=false;const FIL={on:false,p:null,f:null,L:0,t:0,last:0,side:1,hi:0},PUMPS=[];
const ct=c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t},stM=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r==null?.7:r,metalness:m||0});
const concM=new T.MeshStandardMaterial({map:tex(cv(128,128,(g,w,h)=>{g.fillStyle='#8c8e91';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){g.fillStyle=`rgba(${60+Math.random()*90|0},${60+Math.random()*90|0},${60+Math.random()*90|0},.22)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.strokeStyle='rgba(40,40,40,.35)';g.strokeRect(.5,.5,w-1,h-1)}),7,6),roughness:.9});
const hoseM=stM(0x151515,.6),nozM=stM(0x2b2b2b,.4,.6),redM=stM(0xc8102e,.45),whtM=stM(0xf2f2f2,.35),darkM=stM(0x2a2d31,.6,.3),kerbM=stM(0xbdbdb5,.8),chM=stM(0xdddddd,.2,1),
 glowM=new T.MeshStandardMaterial({color:0xfff4d6,emissive:0xfff4d6,emissiveIntensity:1.4}),shopW=stM(0xe9e4da,.8),
 shopG=new T.MeshStandardMaterial({color:0x9fd0e8,roughness:.05,metalness:.6,emissive:0xffe9b8,emissiveIntensity:.3}),
 signM=(t1,t2)=>new T.MeshBasicMaterial({map:ct(cv(512,256,(g,w,h)=>{g.fillStyle='#c8102e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,140,w,116);g.textAlign='center';g.font='bold 90px Arial';g.fillText(t1,w/2,108);g.fillStyle='#0b2a5a';g.font='bold 62px Arial';g.fillText(t2,w/2,218)}))});
function drawPump(p){const g=p.g,st=p.st;g.fillStyle='#d9dde2';g.fillRect(0,0,256,460);g.fillStyle='#10151a';g.fillRect(14,14,228,190);g.fillStyle='#4cff7a';g.textAlign='left';g.font='bold 20px Arial';g.fillText('LITRES',26,42);
 g.textAlign='right';g.font='bold 52px Courier New';g.fillText(st.L.toFixed(2),230,96);g.textAlign='left';g.font='bold 20px Arial';g.fillText('AMOUNT  Rs',26,132);g.textAlign='right';g.font='bold 46px Courier New';g.fillText((st.L*PRICE).toFixed(2),230,186);
 g.fillStyle='#1b2a3a';g.fillRect(14,214,228,56);g.fillStyle='#ffd84a';g.textAlign='center';g.font='bold 26px Arial';g.fillText('Rs '+PRICE.toFixed(2)+' / L',128,251);
 g.fillStyle='#c8102e';g.fillRect(14,284,228,110);g.fillStyle='#fff';g.font='bold 44px Arial';g.fillText('PETROL',128,346);g.font='bold 18px Arial';g.fillText('UNLEADED | CRIMSON',128,376);
 g.fillStyle=st.on?'#4cff7a':'#888';g.beginPath();g.arc(128,426,10,0,7);g.fill();p.t.needsUpdate=true}
const hoseSet=(f,tip)=>{if(f.h){f.h.geometry.dispose();f.G.remove(f.h)}const a=f.a,d=a.distanceTo(tip),sag=.22+d*.1,m1=a.clone().lerp(tip,.33),m2=a.clone().lerp(tip,.66);m1.y=Math.max(.1,m1.y-sag);m2.y=Math.max(.1,m2.y-sag*1.1);
 f.h=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a,m1,m2,tip]),16,.03,5),hoseM);f.h.castShadow=true;f.G.add(f.h)};
const mkNoz=()=>{const n=new T.Group();n.add(new T.Mesh(new T.BoxGeometry(.07,.2,.07),nozM),new T.Mesh(new T.CylinderGeometry(.014,.014,.34,6).rotateX(PI/2).translate(0,-.06,.2),chM));const gr=new T.Mesh(new T.BoxGeometry(.05,.08,.18),redM);gr.position.set(0,-.1,.04);n.add(gr);return n};
const MB=new Map();
STN.forEach(q=>{const G=new T.Group();G.position.set(q.x,q.y,q.z);G.rotation.y=q.th;scene.add(G);
 const W=(lx,lz)=>[q.x+lx*q.c+lz*q.s,q.z-lx*q.s+lz*q.c],bx=(w,h,d,m,x,y,z,cs)=>{let a=MB.get(m);if(!a){a=[];MB.set(m,a)}a.push([new T.BoxGeometry(w,h,d).translate(x,y,z),0xffffff]);return null},
 col=(lx,lz,hw,hd)=>{const[x,z]=W(lx,lz);BOX.push({x,z,c:q.c,s:q.s,hw,hd});mark(x,z,Math.max(hw,hd)+2)};
 bx(35.8,3,30,concM,26.1,-1.5,0,0);
 bx(20,.5,22,whtM,21,5.6,0);bx(20.4,.75,.3,redM,21,5.3,11);bx(20.4,.75,.3,redM,21,5.3,-11);bx(.3,.75,22.4,redM,10.9,5.3,0);bx(.3,.75,22.4,redM,31.1,5.3,0);
 for(const lx of[12.5,29.5])for(const lz of[-9.5,9.5]){bx(.5,5.4,.5,whtM,lx,2.7,lz);bx(.56,1,.56,redM,lx,.5,lz);col(lx,lz,.35,.35)}
 for(const lx of[15,21,27])for(const lz of[-6,6])bx(2.2,.06,.5,glowM,lx,5.3,lz,0);
 const sg=signM('CRIMSON','Rs 104.90 / L');bx(.4,9,.4,darkM,10,4.5,-13);col(10,-13,.5,.5);bx(.5,2.4,4.6,darkM,10,9.6,-13);
 for(const sd of[-1,1]){const pl=new T.Mesh(new T.PlaneGeometry(4.4,2.2),sg);pl.position.set(10+sd*.27,9.6,-13);pl.rotation.y=sd*PI/2;G.add(pl)}
 for(const ix of[15,27]){bx(1.4,.22,10,kerbM,ix,.11,0);col(ix,0,.75,5);
  for(const pz of[-2.8,2.8]){const p={G,q,ix,pz,st:{L:0,on:false},fs:[]},w=W(ix,pz);p.x=w[0];p.z=w[1];
   bx(.55,1.75,.95,whtM,ix,1.095,pz);bx(.62,.22,1.05,redM,ix,2.1,pz);bx(.62,.14,1.05,darkM,ix,.29,pz);
   const cvs=document.createElement('canvas');cvs.width=256;cvs.height=460;p.g=cvs.getContext('2d');p.t=ct(cvs);drawPump(p);const dm=new T.MeshBasicMaterial({map:p.t});
   for(const sd of[-1,1]){const pl=new T.Mesh(new T.PlaneGeometry(.5,.89),dm);pl.position.set(ix+sd*.28,1.45,pz);pl.rotation.y=sd*PI/2;G.add(pl);
    bx(.1,.3,.1,darkM,ix+sd*.34,1.2,pz-.3,0);const n=mkNoz(),f={sg:sd,G,n,a:new T.Vector3(ix+sd*.3,.8,pz+.3),h:null,rest:new T.Vector3(ix+sd*.4,1.3,pz-.3)};
    n.position.copy(f.rest);n.rotation.set(.9,0,0);G.add(n);hoseSet(f,f.rest.clone().add(new T.Vector3(0,.1,0)));p.fs.push(f)}
   PUMPS.push(p)}}
 bx(8,4.2,16,shopW,38,2.1,0);bx(9.6,.35,17.6,darkM,38,4.4,0);bx(.15,2.2,12.6,shopG,33.92,1.7,0,0);bx(.2,2.4,1.8,darkM,33.9,1.2,0,0);col(38,0,4,8);
 const yelM=stM(0xf2c200,.6),grnM=stM(0x2d7d46,.8);
 for(const ix of[15,27])for(const zz of[-5.6,5.6])bx(.35,.9,.35,yelM,ix,.45,zz);
 bx(.18,.03,11,yelM,21,.02,0);bx(.18,.03,11,yelM,12.4,.02,0);bx(.18,.03,11,yelM,29.8,.02,0);
 bx(2.2,.22,4.4,redM,32.9,3.1,0);bx(.2,3,.2,whtM,31.9,1.5,-2.1);bx(.2,3,.2,whtM,31.9,1.5,2.1);bx(1.6,.9,1.2,darkM,38,5.0,4);bx(.6,.9,.6,grnM,32.4,.45,6.6);bx(.7,1.4,.5,whtM,32.4,.7,-6.6);bx(.74,.3,.54,redM,32.4,1.5,-6.6);
 {const rs=new T.Mesh(new T.PlaneGeometry(7,1.7),signM('CRIMSON','FUEL & SHOP'));rs.position.set(33.7,5.5,0);rs.rotation.y=-PI/2;G.add(rs)}
 const sp=new T.Mesh(new T.PlaneGeometry(3.4,1.2),signM('SHOP','OPEN 24 HRS'));sp.position.set(33.85,3.6,0);sp.rotation.y=-PI/2;G.add(sp);MB.forEach((a,m)=>{const mesh=new T.Mesh(mergeG(a),m);mesh.castShadow=m!==concM;mesh.receiveShadow=true;G.add(mesh)});MB.clear()});
function drawClu(){if(!clu)return;const g=clu.g,sp=Math.hypot(S.vx,S.vz)*3.6;g.fillStyle='#05080c';g.fillRect(0,0,256,100);g.textAlign='center';g.fillStyle='#e8f2ff';g.font='bold 54px Arial';g.fillText(Math.round(sp),88,62);g.font='bold 14px Arial';g.fillStyle='#8fb4d8';g.fillText('km/h',88,86);
 g.fillStyle='#223';g.fillRect(150,16,92,12);g.fillStyle=fuel<TANK*.15?'#ff3b30':'#ffb02e';g.fillRect(150,16,92*fuel/TANK,12);g.fillStyle='#bcd';g.font='bold 13px Arial';g.fillText('FUEL '+fuel.toFixed(0)+' L',196,46);
 g.fillStyle='#223';g.fillRect(150,60,92,12);g.fillStyle='#35a7ff';g.fillRect(150,60,92*nit/100,12);g.fillStyle='#bcd';g.fillText('NITRO',196,90);clu.t.needsUpdate=true}
const SMK=[],smkTex=(()=>{const c=cv(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});return ct(c)})();
for(let i=0;i<90;i++){const q=new T.Sprite(new T.SpriteMaterial({map:smkTex,transparent:true,depthWrite:false,opacity:0,color:0xcccccc}));q.visible=false;q.userData={life:0,max:1,vx:0,vy:0,vz:0,s0:.4,s1:2};scene.add(q);SMK.push(q)}
let smkI=0,smkAcc=0;
function smokeUpd(dt,cin,sp,nos){const thr=cin.g?1:0;if(!onFoot&&fuel>0&&!FIL.on&&!menuOn){smkAcc+=dt*((thr?8:0)+(nos?34:0));car.updateMatrixWorld();while(smkAcc>=1){smkAcc-=1;for(const e of P.ex){const q=SMK[smkI++%SMK.length],u=q.userData,v=new T.Vector3(e[0],e[1],-P.r-.15);car.localToWorld(v);q.position.copy(v);
  u.vx=S.vx*.25-Math.sin(S.h)*(1.2+Math.random())+(Math.random()-.5)*.8;u.vz=S.vz*.25-Math.cos(S.h)*(1.2+Math.random())+(Math.random()-.5)*.8;u.vy=.7+Math.random()*.6;u.life=0;u.max=.9+Math.random()*.7-(nos?.2:0);u.s0=.25+(nos?.1:0);u.s1=(nos?1.4:1.9)+Math.random()*.8;q.material.color.setHex(nos?0xaec8ff:(thr&&sp<8?0x555555:0xc4c4c4));q.visible=true}}}
 for(const q of SMK){if(!q.visible)continue;const u=q.userData;u.life+=dt;if(u.life>=u.max){q.visible=false;continue}const k=u.life/u.max;q.position.x+=u.vx*dt;q.position.y+=u.vy*dt;q.position.z+=u.vz*dt;u.vy*=.985;const z=u.s0+(u.s1-u.s0)*k;q.scale.set(z,z,1);q.material.opacity=(1-k)*(1-k)*.32}}
function audioExtra(dt,cin,sp,nos){if(!ac||!A)return;const T1=ac.currentTime,E=ENG[CT]||ENG[0],on=!(onFoot||fuel<=0||FIL.on);
 if(A.sub){A.sub.frequency.setTargetAtTime(Math.max(22,A.rpm/60*.5),T1,.05);A.sg.gain.setTargetAtTime(on?.05+.07*Math.max(0,Math.min(1,(A.rpm-E.idle)/(E.red-E.idle))):0,T1,.08)}
 if(nos&&!A.nosPrev){sfxBurst('bandpass',400,3000,.55,.2,1.1);sfxThump(75,.4,.4)}if(!nos&&A.nosPrev){sfxBurst('highpass',3000,900,.45,.16,.8);sfxBurst('bandpass',4500,1500,.3,.1,2.2)}A.nosPrev=nos}
function unstick(){let bd=1e18,bp=null,be=null,bi=0;edges.forEach(e=>e.pts.forEach((p,i)=>{const d=(p.x-S.x)**2+(p.z-S.z)**2;if(d<bd){bd=d;bp=p;be=e;bi=i}}));if(!bp)return;
 const q=be.pts[Math.min(be.n,bi+1)],pv=be.pts[Math.max(0,bi-1)];let fx=q.x-pv.x,fz=q.z-pv.z;const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;if(fx*Math.sin(S.h)+fz*Math.cos(S.h)<0){fx=-fx;fz=-fz}
 S.x=bp.x-fz*3;S.z=bp.z+fx*3;S.h=Math.atan2(fx,fz);S.vx=S.vz=S.vy=0;S.y=bp.y+.3;air=false;say('Car was stuck - placed back on the road')}
function endFill(){const f=FIL.f,p=FIL.p;f.n.position.copy(f.rest);f.n.rotation.set(.9,0,0);hoseSet(f,f.rest.clone().add(new T.Vector3(0,.1,0)));p.st.on=false;drawPump(p);FIL.t=4;
 if(FIL.L>.01)say('Total Rs '+(FIL.L*PRICE).toFixed(2)+'  ('+FIL.L.toFixed(1)+' L)')}
function fuelStep(dt){let np=null,nd=1e9,sd=1e9;for(const q of STN){const d=Math.hypot(q.cx-S.x,q.cz-S.z);if(d<sd)sd=d}
 if(!onFoot)for(const p of PUMPS){const d=Math.hypot(p.x-S.x,p.z-S.z);if(d<nd){nd=d;np=p}}
 if(!FIL.hi){FIL.hi=1;say('Tank filled - drive! Red squares on the map are petrol pumps');msgT=3}
 const sp0=Math.hypot(S.vx,S.vz),can=!!np&&nd<7.5&&sp0<3&&!air,btn=$('FL'),full=fuel>=TANK-.01,txt=full?'TANK FULL':'HOLD: FILL PETROL';
 if(btn.dataset.t!==txt){btn.dataset.t=txt;btn.innerHTML='&#9981; '+txt}btn.style.display=can?'flex':'none';
 const want=can&&inp.fl&&!full;
 if(want&&!FIL.on){const q=np.q,lx=(S.x-q.x)*q.c-(S.z-q.z)*q.s;FIL.on=true;FIL.p=np;FIL.L=0;np.st.L=0;np.st.on=true;FIL.f=np.fs.find(f=>f.sg===(lx>np.ix?1:-1));FIL.side=((np.x-S.x)*Math.cos(S.h)-(np.z-S.z)*Math.sin(S.h))>=0?1:-1;FIL.last=0;say('Nozzle attached - fuelling')}
 if(FIL.on){if(!want||FIL.p!==np){FIL.on=false;endFill()}else{const add=Math.min(5.5*dt,TANK-fuel);fuel+=add;FIL.L+=add;FIL.p.st.L=FIL.L;
   car.updateMatrixWorld();const v=new T.Vector3(FIL.side*P.w/2,.9,-P.r*.6);car.localToWorld(v);FIL.p.G.worldToLocal(v);const cl=FIL.p.G.worldToLocal(car.getWorldPosition(new T.Vector3())),f=FIL.f;
   f.n.position.copy(v);f.n.rotation.set(.45,Math.atan2(cl.x-v.x,cl.z-v.z),0,'YXZ');hoseSet(f,v.clone().add(new T.Vector3(0,.12,0)));
   FIL.last+=dt;if(FIL.last>.05){FIL.last=0;drawPump(FIL.p)}
   if(fuel>=TANK-.01){FIL.on=false;endFill();say('TANK FULL - Rs '+(FIL.L*PRICE).toFixed(2))}}}
 if(!onFoot&&!FIL.on&&fuel>0){const was=fuel;fuel=Math.max(0,fuel-(.0015+(inp.g?.008+sp0*.0003:0)+(inp.n?.04:0))*dt);if(fuel<=0)say('OUT OF FUEL! Engine stopped - find a petrol pump');else if(fuel<TANK*.15&&!lowW){lowW=1;say('LOW FUEL! Find a petrol pump')}}
 if(fuel>TANK*.2)lowW=0;if(fuel<=0&&!onFoot&&(inp.g||inp.n)&&msgT<=0)say('No fuel - the engine will not start!');
 if(FIL.on||FIL.t>0){$('pm').style.display='block';$('pl').textContent=FIL.L.toFixed(2)+' L';$('pa').textContent='Rs '+(FIL.L*PRICE).toFixed(2);if(!FIL.on)FIL.t-=dt}else $('pm').style.display='none';
 $('ff').style.width=(fuel/TANK*100)+'%';$('ff').style.background=fuel<TANK*.15?'#ff3b30':'#ffb02e';$('fi').textContent='FUEL '+fuel.toFixed(1)+' L | PUMP '+(sd<1e8?Math.round(sd)+'m':'-')+(fmWP?' | WP '+Math.round(Math.hypot(fmWP.x-S.x,fmWP.z-S.z))+'m':'')}
// ---------- GRASS ----------
const gGeo=(()=>{const P=[],C=[],N=[],cb=new T.Color(0x3d6b25),cm=new T.Color(0x6a9a35),ctp=new T.Color(0xbcd96a);
 for(let b=0;b<9;b++){const a=hs(b,3)*6.283,r=hs(b,7)*.28,ox=Math.cos(a)*r,oz=Math.sin(a)*r,yw=hs(b,11)*6.283,h=.5+hs(b,13)*.55,w=.05+hs(b,17)*.035,ln=(hs(b,19)-.5)*.4,cy=Math.cos(yw),sy=Math.sin(yw);
  const v=[[-w,0,0,cb],[w,0,0,cb],[-w*.7,h*.5,ln*.4,cm],[w*.7,h*.5,ln*.4,cm],[0,h,ln,ctp]].map(q=>[ox+q[0]*cy+q[2]*sy,q[1],oz-q[0]*sy+q[2]*cy,q[3]]);
  for(const t of[[0,1,2],[1,3,2],[2,3,4]])for(const i of t){P.push(v[i][0],v[i][1],v[i][2]);C.push(v[i][3].r,v[i][3].g,v[i][3].b);N.push(0,1,0)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g})();
const grU={uTime:{value:0}},gmat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,emissive:0x1d2b10});
gmat.onBeforeCompile=sh=>{sh.uniforms.uTime=grU.uTime;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=sin(uTime*1.9+instanceMatrix[3].x*.55+instanceMatrix[3].z*.4)*.2*position.y*position.y;transformed.z+=cos(uTime*1.5+instanceMatrix[3].z*.5)*.12*position.y*position.y;')};
const GN=4200,gm=new T.InstancedMesh(gGeo,gmat,GN),gcol=new T.Color();gm.frustumCulled=false;gm.count=0;scene.add(gm);let glx=1e9,glz=1e9;
function grassTick(){}
// ramp meshes
const stripe=tex(cv(64,64,(g,w,h)=>{g.fillStyle='#e8a317';g.fillRect(0,0,w,h);g.fillStyle='#222';for(let i=-1;i<5;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+8,0);g.lineTo(i*16+24,h);g.lineTo(i*16+16,h);g.fill()}}),1,1);
RAMPS.forEach(r=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(r.len,0);s.lineTo(r.len,Math.max(.01,r.h1));s.lineTo(0,Math.max(.01,r.h0));s.lineTo(0,0);
 const g=new T.ExtrudeGeometry(s,{depth:r.w,bevelEnabled:false});g.translate(0,0,-r.w/2);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.8}));m.position.set(r.x,r.y0-.04,r.z);m.rotation.y=-r.a;m.castShadow=m.receiveShadow=true;scene.add(m);
 const L=Math.hypot(r.len,r.h1-r.h0),top=new T.Mesh(new T.PlaneGeometry(L,r.w).rotateX(-PI/2),new T.MeshStandardMaterial({map:stripe.clone(),roughness:.7}));top.material.map.repeat.set(L/6,r.w/6);top.material.map.needsUpdate=true;
 top.rotation.order='YZX';top.rotation.y=-r.a;top.rotation.z=Math.atan2(r.h1-r.h0,r.len);top.position.set(r.x+r.c*r.len/2,r.y0+(r.h0+r.h1)/2+.03,r.z+r.s*r.len/2);top.receiveShadow=true;scene.add(top)});
// ---------- CARS: BMW M4 / FERRARI / DEFENDER ----------
const PAINT=[0xd62828,0x1d4ed8,0xf3f5f7,0x111111,0xf59e0b,0x3a4d3a,0xfacc15,0x7c3aed],CCS=[2,0,5];
const TYPES=[
{n:'BMW M4',acc:9,pw:230,top:82,grip:7.6,st:.55,wr:.336,wb:1.6,w:1.64,f:2.52,r:2.73,hy:1.2,hz:.3,cb:10.8,cu:4,gs:1,snd:1,
 body:[[-2.4,.34],[2.35,.34],[2.45,.6],[2.38,.8],[1.4,.92],[1,.99],[-1.4,1.02],[-2.35,.99],[-2.47,.78],[-2.45,.55]],cab:[[-1.5,1],[-1.05,1.42],[.2,1.45],[1,1]],ex:[[.65,.45],[-.65,.45]]},
{n:'FERRARI',acc:11,pw:340,top:96,grip:8.2,st:.52,wr:.35,wb:1.4,w:1.86,f:2.5,r:2.48,hy:1.05,hz:.2,cb:9.5,cu:3.3,gs:1,snd:1.4,
 body:[[-2.3,.3],[2.25,.3],[2.4,.46],[2.3,.6],[1.5,.7],[.9,.76],[.2,.8],[-.4,.92],[-1.4,.98],[-2.2,.92],[-2.4,.62]],cab:[[-.7,.78],[-.25,1.12],[.55,1.14],[1.15,.74]],ex:[[.18,.52],[-.18,.52]]},
{n:'DEFENDER',acc:6,pw:130,top:55,grip:6.4,st:.5,wr:.46,wb:1.7,w:1.9,f:2.45,r:2.55,hy:2.05,hz:.4,cb:11,cu:4.4,gs:.7,snd:.65,
 body:[[-2.4,.5],[2.3,.5],[2.35,.8],[2.3,1.12],[1.45,1.18],[1.15,1.2],[-2.4,1.22]],cab:[[-2.4,1.18],[-2.4,2.05],[.95,2.05],[1.2,1.2]],ex:[[.7,.5],[-.7,.5]]}];
var WORLD_N=scene.children.length;let car=new T.Group();scene.add(car);let CT=0,CC=CCS[0],P=TYPES[0],wheels=[],fp=[],tl=[],flames=[],swh;
const blk=new T.MeshStandardMaterial({color:0x050505,roughness:.55}),chrome=new T.MeshStandardMaterial({color:0xdddddd,metalness:1,roughness:.12}),
 glassM=new T.MeshPhysicalMaterial({color:0x0b1118,metalness:.9,roughness:.04}),tireM=new T.MeshStandardMaterial({color:0x101010,roughness:.9}),white=new T.MeshBasicMaterial({color:0xffffff});
function ext(pts,depth,bev,mat){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});g.translate(0,0,-depth/2);g.rotateY(-PI/2);return new T.Mesh(g,mat)}
function loft(secs,n){const M=28,SUB=4,sm=[];for(let k=0;k<secs.length-1;k++)for(let j=0;j<SUB;j++){const t=j/SUB,a=secs[Math.max(0,k-1)],b=secs[k],c=secs[k+1],d=secs[Math.min(secs.length-1,k+2)],r=[];for(let q=0;q<4;q++){r.push(.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(-a[q]+3*b[q]-3*c[q]+d[q])*t*t*t))}sm.push(r)}sm.push(secs[secs.length-1]);
 const pos=[],idx=[];sm.forEach(([z,hw,y0,y1])=>{const cy=(y0+y1)/2,hh=(y1-y0)/2;for(let i=0;i<M;i++){const a=i/M*2*PI,c=Math.cos(a),s=Math.sin(a);pos.push(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+hh*Math.sign(s)*Math.pow(Math.abs(s),2/n),z)}});
 const K=sm.length;for(let k=0;k<K-1;k++)for(let i=0;i<M;i++){const a=k*M+i,b=k*M+(i+1)%M,c=(k+1)*M+i,d=(k+1)*M+(i+1)%M;idx.push(a,b,c,b,d,c)}
 for(const [k,f] of[[0,0],[K-1,1]]){const f0=sm[k],ci=pos.length/3;pos.push(0,(f0[2]+f0[3])/2,f0[0]);for(let i=0;i<M;i++){const a=k*M+i,b=k*M+(i+1)%M;f?idx.push(ci,a,b):idx.push(ci,b,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
function buildCar(){while(car.children.length)car.remove(car.children[0]);P=TYPES[CT];const col=new T.Color(PAINT[CC]);
 const body=new T.MeshPhysicalMaterial({color:col,metalness:.45,roughness:.22,clearcoat:1,clearcoatRoughness:.05});if(env)[body,glassM,chrome].forEach(m=>{m.envMap=env;m.envMapIntensity=1.1;m.needsUpdate=true});
 const bx=(w,h,d,mat,x,y,z,rx)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;car.add(m);return m},cy=(r,l,mat,x,y,z)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,l,16).rotateX(PI/2),mat);m.position.set(x,y,z);car.add(m);return m};
 const em=(c,i)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i}),hl=em(0xffffff,1.2),tm=em(0xff1111,.9);tl=[];
 if(CT){car.add(ext(P.body,P.w-.2,CT===2?.05:.08,body));car.add(ext(P.cab,P.w-.4,.03,CT===2?body:glassM))}
 if(CT===0){const dec=(b,Ty)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Ty(u.buffer)};
  window.M4G=window.M4G||{};const mk=(k,mat)=>{const d=window.M4&&window.M4[k];if(!d)return null;let g=window.M4G[k];if(!g){g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(dec(d.p,Float32Array),3));g.setIndex(new T.BufferAttribute(dec(d.i,Uint32Array),1));g.computeVertexNormals();window.M4G[k]=g}const m=new T.Mesh(g,mat);car.add(m);return m};
  const dark=col.getHSL({h:0,s:0,l:0}).l<.25,stM=new T.MeshPhysicalMaterial({color:dark?0xffffff:0x07070a,metalness:.3,roughness:.2,clearcoat:1}),
   gl=new T.MeshPhysicalMaterial({color:0x0a0f16,metalness:.7,roughness:.04,transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide}),
   bk=new T.MeshStandardMaterial({color:0x0d0d0f,roughness:.45,metalness:.2,side:T.DoubleSide}),ch=new T.MeshStandardMaterial({color:0xe6e6e6,metalness:1,roughness:.1,side:T.DoubleSide}),
   tlm=new T.MeshStandardMaterial({color:0x8a0000,emissive:0xff1010,emissiveIntensity:.9,side:T.DoubleSide}),lm=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4});
  body.side=T.DoubleSide;if(env)[gl,ch].forEach(m=>{m.envMap=env;m.envMapIntensity=1.3;m.needsUpdate=true});
  const pm=mk('paint',body);mk('glass',gl);mk('black',bk);mk('chrome',ch);mk('tail',tlm);mk('lamp',lm);tl=[{material:tlm}];
  if(pm){const op=car.position.clone(),orot=car.rotation.clone();car.position.set(0,0,0);car.rotation.set(0,0,0);car.scale.setScalar(1);car.updateMatrixWorld(true);const rc=new T.Raycaster(),up=new T.Vector3(0,1,0);
   for(const xs of[-.15,.15])for(let z=-2.62;z<2.5;z+=.17){rc.set(new T.Vector3(xs,3,z),new T.Vector3(0,-1,0));const h=rc.intersectObject(pm)[0];if(!h)continue;const y=h.point.y,n=h.face.normal;
    const okk=z>1.05?y>.95:z>-1.5?(y>1.3&&z<.15):y>.9;if(!okk||n.y<.55)continue;const s=new T.Mesh(new T.BoxGeometry(.13,.01,.2),stM);s.position.copy(h.point).addScaledVector(n,.006);s.quaternion.setFromUnitVectors(up,n);car.add(s)}
   const plM=new T.MeshBasicMaterial({map:tex(cv(256,64,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1b3a8a';g.fillRect(0,0,26,h);g.fillStyle='#111';g.font='bold 38px Arial';g.textAlign='center';g.fillText('MK 4 M4',144,46)}))});
   for(const[z0,dz,ry,yy]of[[4,-1,0,.5],[-4,1,PI,.66]]){rc.set(new T.Vector3(0,yy,z0),new T.Vector3(0,0,dz));const h=rc.intersectObjects(car.children.filter(c=>c.isMesh&&c.geometry.type==='BufferGeometry'))[0];if(h){const p=new T.Mesh(new T.PlaneGeometry(.55,.14),plM);p.position.set(0,yy,h.point.z-dz*.012);p.rotation.y=ry;car.add(p)}}
   car.position.copy(op);car.rotation.copy(orot)}
  }
 else if(CT===1){bx(1.2,.05,.8,body,0,1.16,.15);for(let k=0;k<6;k++)bx(.95,.012,.07,blk,0,1.035,-1-k*.17);
  for(const s of[-1,1]){bx(.04,.2,.8,blk,s*.92,.6,-.9);bx(.5,.05,.06,hl,s*.62,.58,2.34);cy(.09,.06,tm,s*.5,.74,-2.5);cy(.09,.06,tm,s*.85,.74,-2.5);bx(.18,.1,.1,body,s*1.0,1.0,.35)}
  tl.push(car.children[car.children.length-2],car.children[car.children.length-3]);
  bx(1.2,.1,.06,blk,0,.36,2.46);bx(.14,.16,.02,em(0xffd800,.6),0,.55,2.47);bx(1.4,.1,.3,blk,0,.36,-2.38);bx(1.4,.03,.22,blk,0,1.03,-2.28);cy(.07,.1,chrome,.18,.52,-2.5);cy(.07,.1,chrome,-.18,.52,-2.5)}
 else{bx(1.8,.5,2.9,glassM,0,1.62,-.65);bx(1.45,.6,.04,glassM,0,1.65,1.12,-.29);const gm=new T.MeshStandardMaterial({color:0x2a2a2a,roughness:.6});
  for(const s of[-1,1]){bx(.05,.05,2.5,blk,s*.7,2.12,-.7);cy(.17,.08,hl,s*.7,.95,2.36);cy(.2,.05,chrome,s*.7,.95,2.33);bx(.12,.5,.06,tm,s*.88,1.05,-2.6);bx(.2,.06,2.4,blk,s*(P.w/2+.02),.6,-.1);
   for(const zz of[1,-1])bx(.22,.1,1.15,blk,s*(P.w/2),1.02,zz*P.wb)}
  tl.push(car.children[car.children.length-1]);for(let k=0;k<6;k++)bx(1.45,.04,.05,blk,0,2.12,-1.9+k*.45);
  bx(1.1,.28,.05,blk,0,.92,2.4);bx(1.95,.22,.22,gm,0,.55,2.42);const sp=cy(.42,.25,tireM,0,1.2,-2.62);cy(.2,.27,chrome,0,1.2,-2.62);
  const sn=new T.Mesh(new T.CylinderGeometry(.06,.06,1.7,8),blk);sn.position.set(.92,1.5,1.25);car.add(sn)}
 if(CT)tl=[{material:tm}];wheels=[];fp=[];const tw=CT===1?.3:CT===0?.3:.28,rimM=CT===0?new T.MeshStandardMaterial({color:0x9a9da3,metalness:.95,roughness:.22}):CT===1?chrome:new T.MeshStandardMaterial({color:0x6a6e72,metalness:.7,roughness:.5});
 for(const[x,z,f]of[[1,1,1],[-1,1,1],[1,-1,0],[-1,-1,0]]){const piv=new T.Group();piv.position.set(x*(P.w/2-.02),P.wr,z*P.wb);const sp=new T.Group();
  sp.add(new T.Mesh(new T.CylinderGeometry(P.wr,P.wr,tw,28).rotateZ(PI/2),tireM),new T.Mesh(new T.CylinderGeometry(P.wr*(CT===2?.62:.7),P.wr*(CT===2?.62:.7),tw+.02,20).rotateZ(PI/2),rimM));
  const ns=[10,5,2][CT];for(let k=0;k<ns;k++){const s=new T.Mesh(new T.BoxGeometry(tw+.03,.05,P.wr*1.35),rimM);s.rotation.x=k*PI/ns;sp.add(s)}
  piv.add(sp);if(CT<2){const cal=new T.Mesh(new T.BoxGeometry(.07,.12,.2),new T.MeshStandardMaterial({color:CT?0xffd800:0xcc1111,roughness:.4}));cal.position.set(x>0?-.06:.06,0,.2);piv.add(cal)}car.add(piv);wheels.push(sp);if(f)fp.push(piv)}
 swh=new T.Mesh(new T.TorusGeometry(.17,.02,6,16),blk);swh.position.set(.36,P.hy-.28,P.hz+.28);swh.rotation.x=1.1;car.add(swh);if(CT)bx(1.4,.2,.5,blk,0,P.hy-.34,P.hz+.55);
 {const n0=car.children.length,hy=P.hy,hz=P.hz,dk=new T.MeshStandardMaterial({color:0x17171a,roughness:.7}),sm=new T.MeshStandardMaterial({color:CT===2?0x5a5040:0x222226,roughness:.8});
  bx(1.5,.12,.55,dk,0,hy-.42,hz+.65);bx(1.5,.34,.12,dk,0,hy-.3,hz+.93);bx(.46,.16,.34,dk,.36,hy-.3,hz+.66);bx(.3,.34,.9,dk,0,hy-.7,hz+.2);
  for(const x of[-.36,.36]){bx(.5,.12,.5,sm,x,hy-.78,hz-.3);bx(.5,.75,.12,sm,x,hy-.45,hz-.62,-.15);bx(.3,.22,.1,sm,x,hy-.02,hz-.7)}
  bx(1.4,.12,.5,sm,0,hy-.78,hz-1.35);bx(1.4,.7,.12,sm,0,hy-.45,hz-1.65,-.15);bx(.3,.06,.04,blk,0,hy+.3,hz+.55);
  const cc=document.createElement('canvas');cc.width=256;cc.height=100;clu={g:cc.getContext('2d'),t:ct(cc)};const pl=new T.Mesh(new T.PlaneGeometry(.38,.15),new T.MeshBasicMaterial({map:clu.t,side:T.DoubleSide}));pl.position.set(.36,hy-.2,hz+.47);pl.rotation.y=PI;car.add(pl);INT=car.children.slice(n0);INT.forEach(o=>o.visible=INTv)}
 flames=[];for(const e of P.ex){const g=new T.Group(),am=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}),cn=(r,l,c,o,z)=>{const m=new T.Mesh(new T.ConeGeometry(r,l,10).translate(0,l/2,0).rotateX(-PI/2),am(c,o));m.position.z=z||0;return m};
  g.add(cn(.2,2.1,0xff3d00,.28),cn(.11,1.5,0xff9a2a,.55),cn(.05,1.0,0xcfe8ff,.85));for(let k=1;k<=2;k++)g.add(cn(.07-k*.01,.3,0xbfe0ff,.6,k*.5));g.position.set(e[0],e[1],-P.r-.05);g.visible=false;car.add(g);flames.push(g)}
 flames.forEach(f=>f.visible=false);{const pv=wheels.map(w=>w.parent),bg=new T.Group();[...car.children].forEach(c=>pv.includes(c)||bg.add(c));car.add(bg);car.userData.body=bg}car.scale.setScalar(1.12);pbr(car);car.traverse(c=>{if(c.isMesh)c.castShadow=true})}
buildCar();
// ---------- exhaust smoke / tyre smoke ----------
const PN=400,PTX=(()=>{const c=cv(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});return new T.CanvasTexture(c)})();
const mkPS=col=>{const g=new T.BufferGeometry(),o={pos:new Float32Array(PN*3),sz:new Float32Array(PN),al:new Float32Array(PN),v:new Float32Array(PN*3),life:new Float32Array(PN),max:new Float32Array(PN),s0:new Float32Array(PN),s1:new Float32Array(PN),a0:new Float32Array(PN),head:0};
 g.setAttribute('position',new T.BufferAttribute(o.pos,3));g.setAttribute('aSize',new T.BufferAttribute(o.sz,1));g.setAttribute('aAlpha',new T.BufferAttribute(o.al,1));
 const m=new T.ShaderMaterial({uniforms:{map:{value:PTX},uCol:{value:new T.Color(col)},uK:{value:400}},transparent:true,depthWrite:false,
  vertexShader:`attribute float aSize;attribute float aAlpha;uniform float uK;varying float vA;void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=aSize*uK/max(1.0,-mv.z*0.414);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 uCol;varying float vA;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(uCol,t.a*vA);}`});
 o.pts=new T.Points(g,m);o.pts.frustumCulled=false;o.pts.renderOrder=6;o.mat=m;scene.add(o.pts);return o};
const EXS=mkPS(0x8d8d92),TYS=mkPS(0xf2f2f2);let emAcc=0,tyAcc=0;const pv3=new T.Vector3();
const emit=(o,x,y,z,vx,vy,vz,life,s0,s1,a0)=>{const i=o.head;o.head=(o.head+1)%PN;o.pos[i*3]=x;o.pos[i*3+1]=y;o.pos[i*3+2]=z;o.v[i*3]=vx;o.v[i*3+1]=vy;o.v[i*3+2]=vz;o.life[i]=o.max[i]=life;o.s0[i]=s0;o.s1[i]=s1;o.a0[i]=a0};
function psStep(o,dt){for(let i=0;i<PN;i++){if(o.life[i]>0){o.life[i]-=dt;const t=1-Math.max(0,o.life[i])/o.max[i];o.pos[i*3]+=o.v[i*3]*dt;o.pos[i*3+1]+=o.v[i*3+1]*dt;o.pos[i*3+2]+=o.v[i*3+2]*dt;const d=1-dt*1.1;o.v[i*3]*=d;o.v[i*3+2]*=d;o.v[i*3+1]=o.v[i*3+1]*d+.25*dt;o.sz[i]=o.s0[i]+(o.s1[i]-o.s0[i])*t;o.al[i]=o.a0[i]*Math.pow(1-t,1.4)}else o.al[i]=0}
 o.pts.geometry.attributes.position.needsUpdate=true;o.pts.geometry.attributes.aSize.needsUpdate=true;o.pts.geometry.attributes.aAlpha.needsUpdate=true}
function ptsUpd(dt,cin,sp,vfN,vr,nos,dep){psStep(EXS,dt);psStep(TYS,dt);EXS.mat.uniforms.uK.value=TYS.mat.uniforms.uK.value=R.domElement.height*.5||400;if(onFoot||fuel<=0||FIL.on)return;car.updateMatrixWorld(true);const fx=Math.sin(S.h),fz=Math.cos(S.h);
 emAcc+=((cin.g?14:0)+(nos?24:0))*dt;while(emAcc>1){emAcc--;for(const e of P.ex){pv3.set(e[0],e[1],-P.r-.05);car.localToWorld(pv3);const b=1.5+sp*.12;emit(EXS,pv3.x,pv3.y,pv3.z,-fx*b+S.vx*.35+(Math.random()-.5)*.7,.5+Math.random()*.6,-fz*b+S.vz*.35+(Math.random()-.5)*.7,.8+Math.random()*.9,.14,1+Math.random()*.6,nos?.42:cin.g?.3:.18)}}
 if(!air&&dep<.25){const ts=(Math.max(0,Math.abs(vr)-3)*8+(dr>0&&sp>10?40:0)+(cin.hb&&sp>7?22:0))*[.35,.6,1,2.2][gfx];tyAcc+=ts*dt;while(tyAcc>1){tyAcc--;for(const sd of[-1,1]){pv3.set(sd*P.w/2*.9,.15,-P.r*.55);car.localToWorld(pv3);emit(TYS,pv3.x,pv3.y,pv3.z,S.vx*.3+(Math.random()-.5)*1.4,.6+Math.random()*.5,S.vz*.3+(Math.random()-.5)*1.4,.9+Math.random()*.8,.5,2.6+Math.random()*1.6,.5)}}}}
// ---------- TRAFFIC on the road network ----------
const adj=nodes.map(()=>[]);edges.forEach((e,i)=>{adj[e.a].push([i,1]);adj[e.b].push([i,-1])});
const NC=[0xc0392b,0x2c3e50,0xf1c40f,0x7f8c8d,0x27ae60,0xe67e22,0x8e44ad,0xecf0f1];
function mkNpc(c){const g=new T.Group(),m=new T.MeshStandardMaterial({color:c,metalness:.5,roughness:.35}),b=new T.Mesh(new T.BoxGeometry(1.8,.6,4.3),m);b.position.y=.6;const cb=new T.Mesh(new T.BoxGeometry(1.5,.5,2.1),glassM);cb.position.set(0,1.1,-.2);g.add(b,cb);
 for(const[x,z]of[[.9,1.4],[-.9,1.4],[.9,-1.4],[-.9,-1.4]]){const w=new T.Mesh(new T.CylinderGeometry(.33,.33,.25,12).rotateZ(PI/2),blk);w.position.set(x,.33,z);g.add(w)}scene.add(g);return g}
const traffic=[];for(let i=0;i<24;i++){const ei=0|rand()*edges.length;traffic.push({m:mkNpc(NC[i%8]),e:ei,dir:rand()<.5?-1:1,s:rr(10,edges[ei].len-10),sp:rr(10,17),x:0,z:0,y:0,h:0,pause:0})}
function placeT(c,dt){const e=edges[c.e],i=Math.min(e.n-1,Math.max(0,Math.floor(c.s/e.step))),f=Math.min(1,Math.max(0,c.s/e.step-i)),p0=e.pts[i],p1=e.pts[i+1];let tx=(p1.x-p0.x)*c.dir,tz=(p1.z-p0.z)*c.dir;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
 c.x=p0.x+(p1.x-p0.x)*f-tz*3;c.z=p0.z+(p1.z-p0.z)*f+tx*3;c.y=p0.y+(p1.y-p0.y)*f+.1;const th=Math.atan2(tx,tz);let dh=th-c.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.h+=dh*Math.min(1,dt*6);
 c.m.position.set(c.x,c.y,c.z);c.m.rotation.set(-Math.atan((p1.y-p0.y)*c.dir/e.step),c.h,0,'YXZ')}
traffic.forEach(c=>placeT(c,1e3));
let qAcc=0,qN=0,qPR=Math.min(devicePixelRatio,1.5);const qMax=qPR;let qFix=false,qBest=1/60;
function qual(dt){qAcc+=dt;qN++;if(qN>=90){const a=qAcc/qN;qAcc=qN=0;qBest=Math.min(qBest,a);if(a>Math.min(.024,qBest*1.4)&&qPR>.6){qPR=Math.max(.85,qPR-.15);R.setPixelRatio(qPR);rs()}else if(a<qBest*1.1&&qPR<qMax){qPR=Math.min(qMax,qPR+.1);R.setPixelRatio(qPR);rs()}}}
scene.traverse(m=>{if(m.isInstancedMesh&&!m.userData.cull){m.frustumCulled=false;m.castShadow=false}});
// ---------- STATE ----------
const S={x:0,z:0,h:0,vx:0,vz:0,st:0,y:0,pi:0,ro:0,vy:0},inp={l:0,r:0,g:0,b:0,hb:0,hn:0,n:0,fl:0};let air=false,camMode=0,shake=0,nit=100,msgT=0,score=0,tleft=90,cp={x:0,z:0};
function spawn(){const e=(edges.find(q=>(q.a===0||q.b===0)&&!q.hwy)||edges.find(q=>q.a===0||q.b===0)||edges[0]),fa=e.a===0,i=fa?7:e.n-7,p=e.pts[i],q=fa?e.pts[i+1]:e.pts[i-1];let fx=q.x-p.x,fz=q.z-p.z;const l=Math.hypot(fx,fz);fx/=l;fz/=l;S.x=p.x-fz*3;S.z=p.z+fx*3;S.h=Math.atan2(fx,fz);S.vx=S.vz=S.vy=0;S.y=p.y+.1;air=false}
const ring=new T.Mesh(new T.TorusGeometry(5,.5,10,28),new T.MeshStandardMaterial({color:0x35a7ff,emissive:0x35a7ff,emissiveIntensity:1.5})),beam=new T.Mesh(new T.CylinderGeometry(3,3,200,12,1,true),new T.MeshBasicMaterial({color:0x35a7ff,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));scene.add(ring,beam);
function newCp(){for(let t=0;t<20;t++){const e=edges[0|rand()*edges.length],i=3+(0|rand()*(e.n-6)),p=e.pts[i],q=e.pts[i+1];if(Math.hypot(p.x-S.x,p.z-S.z)<200&&t<19)continue;cp.x=p.x;cp.z=p.z;ring.position.set(p.x,p.y+5.4,p.z);ring.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);beam.position.set(p.x,p.y+100,p.z);break}}
spawn();newCp();
const bind=(id,k)=>{const e=$(id),on=v=>ev=>{ev.preventDefault();inp[k]=v;e.classList.toggle('on',!!v);audioInit()};e.addEventListener('pointerdown',ev=>{try{e.setPointerCapture(ev.pointerId)}catch(_){}on(1)(ev)});['pointerup','pointercancel'].forEach(t=>e.addEventListener(t,on(0)))};
['L:l','Rt:r','G:g','B:b','HN:hn','NO:n','FL:fl'].forEach(s=>bind(...s.split(':')));
const say=t=>{$('msg').textContent=t;msgT=1.6},tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();audioInit();f()});
const nextCar=()=>{CT=(CT+1)%TYPES.length;CC=CCS[CT];buildCar();say(P.n)},nextCol=()=>{CC=(CC+1)%PAINT.length;buildCar()};
tap('CA',nextCar);tap('CO',nextCol);const DR={h:32,d:22};tap('C',()=>{camMode=(camMode+1)%5;say(['Chase view','Interior view','Far view','Bumper view','Drone view'][camMode]);$('DU').style.display=$('DD').style.display=camMode===4?'flex':'none'});tap('DU',()=>{DR.h=Math.min(140,DR.h+10)});tap('DD',()=>{DR.h=Math.max(8,DR.h-10)});tap('AU',()=>{AUTO=!AUTO;$('AU').classList.toggle('on',AUTO);say(AUTO?'Autopilot ON - press brake or steer to take over':'Autopilot OFF')});tap('X',spawn);
let menuOn=true,gfx=2;const GFX=['LOW','MEDIUM','HIGH','ULTRA'];
function menuShow(on,paused){menuOn=on;document.body.classList.toggle('mo',on);$('menu').style.display=on?'flex':'none';$('mGo').textContent=paused?'RESUME':'PLAY';menuUpd();$('mt2').textContent=paused?'PAUSED':'ITS_MK_PLAYS'}
function menuUpd(){$('mCar').innerHTML='CAR<span class="val">'+P.n+'</span>';$('mCol').innerHTML='CHANGE COLOR<span class="val sw" style="background:#'+PAINT[CC].toString(16).padStart(6,'0')+'"></span>';$('mGfx').textContent='GRAPHICS:  '+GFX[gfx]}
function setGfx(){qPR=Math.min(devicePixelRatio,[.75,1,1.5,2][gfx]);R.setPixelRatio(qPR);rs();sun.castShadow=gfx>0;const m=gfx===3?2048:1024,s=sun.shadow;if(s.mapSize.x!==m){s.mapSize.set(m,m);s.map&&s.map.dispose();s.map=null}cam.far=[2500,4500,9000,9000][gfx];scene.fog.density=[.0009,.0007,.00055,.00055][gfx];cam.updateProjectionMatrix();qFix=gfx===3;if(ENV)scene.environment=gfx>1?ENV:null}
$('mCar').onclick=()=>{nextCar();menuUpd()};$('mCol').onclick=()=>{nextCol();menuUpd()};$('mGfx').onclick=()=>{gfx=(gfx+1)%4;OPT.g2=gfx;SV('ccOpt',OPT);setGfx();menuUpd();apply()};
$('mGo').onclick=()=>menuShow(false);$('mHelp').onclick=()=>{const h=$('mhelp');h.style.display=h.style.display==='block'?'none':'block'};
tap('MN',()=>menuShow(true,true));addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P')menuShow(!menuOn,true)});
$('mSet').onclick=()=>{const m=$('mset');m.style.display=m.style.display==='block'?'none':'block'};$('mSetX').onclick=()=>{$('mset').style.display='none'};
$('mSnd').onclick=()=>{soundOn=!soundOn;$('mSnd').textContent='SOUND:  '+(soundOn?'ON':'OFF');if(A&&A.M)A.M.gain.value=soundOn?.9:0};$('mShk').onclick=()=>{shakeOn=!shakeOn;$('mShk').textContent='CAMERA SHAKE:  '+(shakeOn?'ON':'OFF')};
menuUpd();menuShow(true,false);
// ---------- 3D MAP VIEW: orbit camera over the real game world ----------
let v3On=false,v3Spin=false,v3Ex=2,v3bc=null,v3a=null,v3l2=null;const V3={theta:0,phi:.9,dist:17500,tx:0,ty:0,tz:0},V3HOME={theta:0,phi:.9,dist:17500,tx:0,ty:0,tz:0},v3p=new Map();
function v3Beacons(){if(v3bc)return;v3bc=new T.Group();const mk=(c,r)=>new T.Mesh(new T.CylinderGeometry(r,r,600,8,1,true).translate(0,300,0),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}));
 STN.forEach(q=>{const b=mk(0xff3b30,9);b.position.set(q.cx,q.y,q.cz);v3bc.add(b)});v3bc.car=mk(0x35a7ff,14);v3bc.add(v3bc.car);v3bc.visible=false;scene.add(v3bc)}
function v3Open(){R.setPixelRatio(1);rs();R.shadowMap.autoUpdate=false;fmOn=false;fm.style.display='none';v3Beacons();v3On=true;document.body.classList.add('v3');$('v3').style.display='flex';skyMesh.visible=false;R.setClearColor(0x9db7d6);scene.fog.color.setHex(0x9db7d6);scene.fog.density=.000022;sun.castShadow=false;sun.position.set(-5200,4200,-3600);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();v3bc.visible=true;for(const c of TCH)c[0].visible=true;
 Object.assign(V3,V3HOME);v3Ex=2.6;scene.scale.y=v3Ex;v3a=null}
function v3Close(){R.setPixelRatio(qPR);rs();R.shadowMap.autoUpdate=true;v3On=false;document.body.classList.remove('v3');$('v3').style.display='none';skyMesh.visible=true;R.setClearColor(0x000000);scene.fog.color.setHex(0xb3c2dc);scene.fog.density=.00055;sun.castShadow=gfx>0;v3bc.visible=false;scene.scale.y=1;cam.far=9000;cam.near=.5;cam.updateProjectionMatrix()}
function v3Place(dt){if(v3a){v3a.t=Math.min(1,v3a.t+dt/1.0);const k=v3a.t*v3a.t*(3-2*v3a.t);for(const key of['tx','ty','tz','dist','theta','phi'])V3[key]=v3a.a[key]+(v3a.b[key]-v3a.a[key])*k;if(v3a.t>=1)v3a=null}
 if(v3Spin&&!v3a&&v3p.size===0)V3.theta+=dt*.15;V3.phi=Math.max(.02,Math.min(1.52,V3.phi));V3.dist=Math.max(250,Math.min(32000,V3.dist));V3.tx=Math.max(-7500,Math.min(7500,V3.tx));V3.tz=Math.max(-6000,Math.min(6000,V3.tz));
 const sp=Math.sin(V3.phi),ty=V3.ty*v3Ex;cam.position.set(V3.tx+V3.dist*sp*Math.sin(V3.theta),ty+V3.dist*Math.cos(V3.phi),V3.tz+V3.dist*sp*Math.cos(V3.theta));cam.lookAt(V3.tx,ty,V3.tz);
 cam.near=Math.max(8,Math.min(400,V3.dist*.012));cam.far=V3.dist*12+60000;cam.updateProjectionMatrix();if(v3bc&&v3bc.car){v3bc.car.position.set(onFoot?PL.x:S.x,onFoot?PL.y:S.y,onFoot?PL.z:S.z)}}
const v3Go=b=>{v3a={t:0,a:Object.assign({},V3),b:Object.assign({},V3,b)}};
$('fm3').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();v3Open()});
$('v3x').onclick=v3Close;$('v3t').onclick=()=>v3Go({phi:.02});$('v3l').onclick=()=>v3Go({phi:.85});$('v3s').onclick=()=>{v3Spin=!v3Spin};$('v3r').onclick=()=>{v3Ex=v3Ex<1.5?2:v3Ex<3?3.5:1;scene.scale.y=v3Ex};
$('v3u').onclick=()=>{const px=onFoot?PL.x:S.x,pz=onFoot?PL.z:S.z,py=onFoot?PL.y:S.y;v3Go({tx:px,tz:pz,ty:py,dist:2200,phi:1})};
const v3Pan=(dx,dy)=>{const k=V3.dist*.0016,rx=Math.cos(V3.theta),rz=-Math.sin(V3.theta),fx=-Math.sin(V3.theta),fz=-Math.cos(V3.theta);V3.tx-=rx*dx*k;V3.tz-=rz*dx*k;V3.tx+=fx*dy*k;V3.tz+=fz*dy*k};
$('c').addEventListener('pointerdown',e=>{if(!v3On)return;v3p.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button,sh:e.shiftKey});v3a=null;v3l2=null});
$('c').addEventListener('pointerup',e=>{v3p.delete(e.pointerId);v3l2=null});$('c').addEventListener('pointercancel',e=>{v3p.delete(e.pointerId);v3l2=null});
$('c').addEventListener('pointermove',e=>{if(!v3On)return;const p=v3p.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(v3p.size===1){if(p.b===2||p.sh)v3Pan(dx,dy);else{V3.theta-=dx*.005;V3.phi-=dy*.005}}
 else if(v3p.size===2){const a=[...v3p.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;if(v3l2){if(v3l2.d>0&&d>0)V3.dist*=v3l2.d/d;v3Pan(mx-v3l2.mx,my-v3l2.my)}v3l2={d,mx,my}}});
$('c').addEventListener('wheel',e=>{if(!v3On)return;e.preventDefault();V3.dist*=Math.pow(1.0015,e.deltaY)},{passive:false});

const km={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'g',w:'g',ArrowDown:'b',s:'b',h:'hn',Shift:'n',f:'fl'};
addEventListener('keydown',e=>{const k=e.key.length>1?e.key:e.key.toLowerCase();if(km[k]){inp[km[k]]=1;audioInit()}if(k==='c')camMode=(camMode+1)%4;if(k==='r')spawn();if(k==='1')nextCar();if(k==='2')nextCol()});
addEventListener('keyup',e=>{const k=e.key.length>1?e.key:e.key.toLowerCase();if(km[k])inp[km[k]]=0});
let ac,A=null,hr1,hr2,hg,pa,pg;
const ENG=[{idle:850,red:7400,pulses:3,tone:1,vol:1},{idle:1000,red:8800,pulses:4,tone:1.35,vol:1.05},{idle:700,red:4300,pulses:2,tone:.7,vol:1.1}];
function audioInit(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();A={ps:0,gear:1,rpm:900,shiftT:0,nos:false,stp:false,inw:false,lastThr:0};
 const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;A.nb=nb;
 const M=ac.createGain();M.gain.value=soundOn?.9:0;A.M=M;const V=ac.createGain(),E=ac.createGain(),X=ac.createGain();V.connect(ac.destination);M.connect(V);E.connect(M);X.connect(M);A.V=V;A.E=E;A.X=X;V.gain.value=OPT.vm;E.gain.value=OPT.ve;X.gain.value=OPT.vx;
 const noise=(type,f,q)=>{const sr=ac.createBufferSource();sr.buffer=nb;sr.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=ac.createGain();g.gain.value=0;sr.connect(fl);fl.connect(g);g.connect(E);sr.start();return{fl,g}};
 const sh=ac.createWaveShaper(),cc=new Float32Array(256);for(let i=0;i<256;i++){cc[i]=Math.tanh((i/128-1)*2.2)}sh.curve=cc;
 const ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=1200;ef.Q.value=.8;const eg=ac.createGain();eg.gain.value=0;sh.connect(ef);ef.connect(eg);eg.connect(E);A.ef=ef;A.eg=eg;
 A.osc=[['sawtooth',1,.5],['square',2,.2],['sawtooth',.5,.45],['triangle',3,.12]].map(([t,m,w])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=t;g.gain.value=w;o.connect(g);g.connect(sh);o.start();return{o,m}});
 A.lfo=ac.createOscillator();A.lg=ac.createGain();A.lg.gain.value=0;A.lfo.frequency.value=20;A.lfo.connect(A.lg);A.lg.connect(eg.gain);A.lfo.start();
 A.en=noise('bandpass',700,.6);A.wind=noise('lowpass',650,.5);A.road=noise('lowpass',180,.7);A.scr=noise('bandpass',1900,5);A.nit=noise('bandpass',1000,.9);A.wat=noise('bandpass',520,.8);
 A.sub=ac.createOscillator();A.sg=ac.createGain();A.sub.type='sine';A.sg.gain.value=0;A.sub.connect(A.sg);A.sg.connect(E);A.sub.start();A.turbo=ac.createOscillator();A.turbo.type='sine';A.turbo.frequency.value=1500;A.tg=ac.createGain();A.tg.gain.value=0;A.turbo.connect(A.tg);A.tg.connect(E);A.turbo.start();
 hr1=ac.createOscillator();hr2=ac.createOscillator();hg=ac.createGain();hr1.type=hr2.type='square';hr1.frequency.value=440;hr2.frequency.value=554;hg.gain.value=0;hr1.connect(hg);hr2.connect(hg);hg.connect(E);hr1.start();hr2.start();
 pa=ac.createOscillator();pg=ac.createGain();pa.type='sawtooth';pa.frequency.value=55;pg.gain.value=0;pa.connect(pg);pg.connect(E);pa.start()}catch(e){ac=null}}
function sfxBurst(type,f0,f1,dur,gain,q){if(!ac||!A)return;const sr=ac.createBufferSource();sr.buffer=A.nb;const fl=ac.createBiquadFilter();fl.type=type;fl.Q.value=q||1;const g=ac.createGain(),t=ac.currentTime;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);sr.connect(fl);fl.connect(g);g.connect(A.X);sr.start(t,Math.random()*1.5);sr.stop(t+dur+.05)}
function sfxThump(f,dur,gain){if(!ac||!A)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(30,t+dur);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(A.X);o.start(t);o.stop(t+dur+.02)}
function audioUpd(dt,cin,sp,vfN,vr,nos,dep){if(!ac||!A)return;const T1=ac.currentTime,SP=(pm,v,tc)=>pm.setTargetAtTime(v,T1,tc||.06),E=ENG[CT]||ENG[0],on=!(onFoot||fuel<=0||FIL.on),v=Math.abs(vfN),top=Math.max(20,P.top),thr=cin.g?1:0,lim=[.2,.34,.5,.67,.84,1.02],vmax=i=>top*lim[i-1];
 let g=A.gear;if(g<6&&v>vmax(g)*.97&&thr){g++;A.shiftT=.2;sfxBurst('bandpass',900,250,.12,.05,2)}else if(g>1&&v<vmax(g-1)*.6)g--;A.gear=g;if(A.shiftT>0)A.shiftT-=dt;
 const lo=g>1?vmax(g-1)*.6:0,tn=Math.max(0,Math.min(1,(v-lo)/(vmax(g)-lo)));let tr=E.idle+(E.red-E.idle)*(.15+.85*tn)+(thr&&v<4?(E.red-E.idle)*.35:0);if(v<.6&&!thr)tr=E.idle;if(nos)tr*=1.08;if(A.shiftT>0)tr*=.78;tr=Math.min(tr,E.red*1.02);
 A.rpm+=(tr-A.rpm)*Math.min(1,dt*(thr?7:4));const rn=Math.max(0,Math.min(1.05,(A.rpm-E.idle)/(E.red-E.idle))),f=A.rpm/60*E.pulses;
 A.osc.forEach(q=>q.o.frequency.setTargetAtTime(f*q.m,T1,.03));A.lfo.frequency.setTargetAtTime(Math.max(8,f*.5),T1,.05);
 let eg=on?(.05+.1*rn*(thr?1:.55)+(thr?.05:0)+(nos?.05:0))*E.vol:0;if(A.shiftT>0)eg*=.35;
 if(on&&!thr&&A.lastThr&&rn>.5)sfxBurst('bandpass',700,200,.09,.09,1.5);A.lastThr=thr;if(on&&!thr&&rn>.45&&Math.random()<dt*7)sfxBurst('bandpass',500+Math.random()*500,150,.06,.07,1.2);
 SP(A.eg.gain,eg,.04);SP(A.lg.gain,eg*.3,.05);A.ef.frequency.setTargetAtTime((700+rn*2600+(thr?900:0))*E.tone,T1,.05);SP(A.en.g.gain,on?.015+.05*rn*(thr?1:.4):0,.05);A.en.fl.frequency.setTargetAtTime(500+rn*1800,T1,.1);
 SP(A.wind.g.gain,Math.min(.16,Math.pow(sp/70,2)*.15),.1);A.wind.fl.frequency.setTargetAtTime(500+sp*10,T1,.2);SP(A.road.g.gain,dep>.25?0:Math.min(.1,sp/60*.09),.1);SP(A.wat.g.gain,dep>.25?Math.min(.18,.03+sp/25*.15):0,.1);
 const slip=Math.max(0,Math.abs(vr)-2.5)+(cin.hb?Math.max(0,sp-6)*.15:0)+(thr&&sp<9&&sp>.5&&!air&&dep<.25?2:0);SP(A.scr.g.gain,air||dep>.25?0:Math.min(.16,slip*.025),.05);A.scr.fl.frequency.setTargetAtTime(1500+Math.min(900,sp*18),T1,.1);
 if(nos&&!A.nos){sfxBurst('bandpass',4200,1200,.5,.3,1.2);sfxThump(120,.25,.25)}if(!nos&&A.nos)sfxBurst('bandpass',3000,900,.4,.2,1);A.nos=nos;
 SP(A.nit.g.gain,nos?.2:0,.05);A.nit.fl.frequency.setTargetAtTime(nos?700+Math.random()*300:700,T1,.05);A.turbo.frequency.setTargetAtTime(900+rn*2600+(nos?1000:0),T1,.1);SP(A.tg.gain,on&&thr?.012+.02*rn+(nos?.02:0):0,.1);
 hg.gain.value=cin.hn?.06:0;pg.gain.value=FIL.on?.02:0;pa.frequency.value=52+((T0*9)%1)*10;
 if(shake>.4&&shake>A.ps+.12){sfxBurst('lowpass',900,150,.3,Math.min(.4,shake*.4),1);sfxThump(90,.3,Math.min(.5,shake*.5))}A.ps=shake;
 if(dep>.25&&!A.inw&&sp>3)sfxBurst('bandpass',1400,300,.6,.25,.8);A.inw=dep>.25;
 if(onFoot&&PL.g){const sg2=Math.sin(PL.ph)>0;if(sg2!==A.stp&&Math.hypot(PL.vx,PL.vz)>.8)sfxBurst('lowpass',1100,250,.07,.05,1);A.stp=sg2}}
const mm=$('mini').getContext('2d'),WH=7100,MS=1024,MK=MS/(2*WH),CSZ=2*WH/400,fm=$('fm'),fc=$('fmc'),fg=fc.getContext('2d');let MAPC=null,fr=0,fmOn=false;
function buildMap(){const c=document.createElement('canvas');c.width=c.height=MS;const g=c.getContext('2d'),im=g.createImageData(MS,MS),d=im.data;
 for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){const a=Math.min(399,Math.floor(i/MK/CSZ)),b=Math.min(399,Math.floor(j/MK/CSZ)),h=HM[b*401+a];let r,gg,bb;
  if(h<-3){r=58;gg=120;bb=165}else if(h>150){r=150;gg=146;bb=138}else if(h>70){r=130;gg=118;bb=86}else{const t=Math.min(1,Math.max(0,h/60));r=78+t*60;gg=118+t*10;bb=62+t*10}
  const k=(j*MS+i)*4;d[k]=r;d[k+1]=gg;d[k+2]=bb;d[k+3]=255}g.putImageData(im,0,0);g.scale(MK,MK);g.translate(WH,WH);g.lineJoin='round';g.lineCap='round';
 g.strokeStyle='#3a78a5';g.lineWidth=60;RIVERS.forEach(pts=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q.x,q.z):g.moveTo(q.x,q.z));g.stroke()});
 edges.forEach(e=>{g.strokeStyle=e.hwy?'#f4b63a':'#ececec';g.lineWidth=e.hwy?60:34;g.beginPath();e.pts.forEach((p,i)=>{if(i%3===0||i===e.n){i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z)}});g.stroke()});
 g.fillStyle='#e8a317';RAMPS.forEach(r=>{g.save();g.translate(r.x,r.z);g.rotate(r.a);g.fillRect(0,-r.w/2,r.len,r.w);g.restore()});
 STN.forEach(q=>{g.fillStyle='#fff';g.fillRect(q.cx-55,q.cz-55,110,110);g.fillStyle='#e0202a';g.fillRect(q.cx-38,q.cz-38,76,76)});MAPC=c}
function mini(){if(!MAPC)buildMap();mm.clearRect(0,0,220,220);mm.save();mm.beginPath();mm.arc(110,110,110,0,7);mm.clip();mm.translate(110,110);mm.rotate(S.h-PI);mm.scale(.22,.22);mm.translate(-S.x,-S.z);
 mm.drawImage(MAPC,-WH,-WH,2*WH,2*WH);mm.fillStyle='#fff';traffic.forEach(c=>mm.fillRect(c.x-10,c.z-10,20,20));mm.fillStyle='#35ff6a';NET.P.forEach(r=>{if(r.car)mm.fillRect(r.car.position.x-45,r.car.position.z-45,90,90)});{const q=nearP()[1];if(q){mm.strokeStyle='#ffd21f';mm.lineWidth=22;mm.beginPath();mm.arc(q.cx,q.cz,70,0,7);mm.stroke()}}if(fmWP){mm.fillStyle='#ff3df0';mm.beginPath();mm.arc(fmWP.x,fmWP.z,48,0,7);mm.fill()}mm.restore();
 mm.fillStyle='#ff3b30';mm.beginPath();mm.moveTo(110,98);mm.lineTo(101,120);mm.lineTo(119,120);mm.fill()}
let fmS=1.5,fmCX=0,fmCZ=0,fmWP=null,fmP2=null;const fmPts=new Map();
const fmK=()=>Math.min(fc.width,fc.height)*.94/(2*WH)*fmS,fmClamp=()=>{fmCX=Math.max(-WH,Math.min(WH,fmCX));fmCZ=Math.max(-WH,Math.min(WH,fmCZ))};
function drawFull(){const W=fc.width=innerWidth,Hh=fc.height=innerHeight,k=fmK(),X=x=>W/2+(x-fmCX)*k,Z=z=>Hh/2+(z-fmCZ)*k;
 fg.fillStyle='#0b1a24';fg.fillRect(0,0,W,Hh);fg.drawImage(MAPC,X(-WH),Z(-WH),2*WH*k,2*WH*k);
 fg.strokeStyle='rgba(255,255,255,.07)';fg.lineWidth=1;for(let q=-6000;q<=6000;q+=2000){fg.beginPath();fg.moveTo(X(q),0);fg.lineTo(X(q),Hh);fg.moveTo(0,Z(q));fg.lineTo(W,Z(q));fg.stroke()}
 fg.fillStyle='#35a7ff';fg.strokeStyle='#fff';fg.lineWidth=2;
 if(fmWP){const wx=X(fmWP.x),wz=Z(fmWP.z);fg.fillStyle='#ff3df0';fg.beginPath();fg.arc(wx,wz,9,0,7);fg.fill();fg.stroke();fg.font='bold 13px Arial';fg.fillStyle='#fff';fg.textAlign='left';fg.fillText(Math.round(Math.hypot(fmWP.x-S.x,fmWP.z-S.z))+' m',wx+13,wz+4)}
 fg.fillStyle='#35ff6a';NET.P.forEach(r=>{if(r.car){fg.beginPath();fg.arc(X(r.car.position.x),Z(r.car.position.z),7,0,7);fg.fill()}});{const q=nearP()[1];if(q){fg.strokeStyle='#ffd21f';fg.lineWidth=3;fg.beginPath();fg.arc(X(q.cx),Z(q.cz),13,0,7);fg.stroke()}}const px=onFoot?PL.x:S.x,pz=onFoot?PL.z:S.z,hh=onFoot?PL.h:S.h;fg.save();fg.translate(X(px),Z(pz));fg.rotate(PI-hh);fg.fillStyle='#ff3b30';fg.strokeStyle='#fff';fg.lineWidth=2;fg.beginPath();fg.moveTo(0,-13);fg.lineTo(-9,10);fg.lineTo(9,10);fg.closePath();fg.fill();fg.stroke();fg.restore();
 fg.font='bold 14px Arial';fg.textAlign='left';fg.fillStyle='#fff';fg.fillText('CRIMSON CITY MAP  |  drag: move  |  pinch or +/-: zoom  |  tap: set waypoint',12,24);
 const L=[['#e0202a','Petrol pump'],['#f4b63a','Highway'],['#ececec','Road'],['#3a78a5','Water'],['#35a7ff','Checkpoint'],['#ff3df0','Waypoint'],['#ff3b30','You']];L.forEach((q,i)=>{fg.fillStyle=q[0];fg.fillRect(12,40+i*20,14,12);fg.fillStyle='#fff';fg.fillText(q[1],34,51+i*20)})}
$('mini').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!MAPC)buildMap();fmOn=true;fm.style.display='block';fmS=1.6;fmMe()});
fc.addEventListener('pointerdown',e=>{e.preventDefault();fc.setPointerCapture&&fc.setPointerCapture(e.pointerId);fmPts.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});fmP2=null});
fc.addEventListener('pointermove',e=>{const p=fmPts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(fmPts.size===1){const k=fmK();fmCX-=dx/k;fmCZ-=dy/k}else if(fmPts.size===2){const a=[...fmPts.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(fmP2&&fmP2>0&&d>0)fmS=Math.max(.8,Math.min(9,fmS*d/fmP2));fmP2=d}fmClamp();drawFull()});
const fmEnd=e=>{const p=fmPts.get(e.pointerId);if(p&&fmPts.size===1&&Math.hypot(p.x-p.sx,p.y-p.sy)<8){const k=fmK();fmWP={x:fmCX+(p.x-fc.width/2)/k,z:fmCZ+(p.y-fc.height/2)/k}}fmPts.delete(e.pointerId);fmP2=null;if(fmOn)drawFull()};
fc.addEventListener('pointerup',fmEnd);fc.addEventListener('pointercancel',fmEnd);fc.addEventListener('wheel',e=>{e.preventDefault();fmS=Math.max(.8,Math.min(9,fmS*Math.pow(1.0015,-e.deltaY)));drawFull()},{passive:false});
const fmClose=()=>{fmOn=false;fm.style.display='none'},fmMe=()=>{fmCX=onFoot?PL.x:S.x;fmCZ=onFoot?PL.z:S.z;fmClamp();drawFull()};
$('fmx').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fmClose()});$('fmp').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fmS=Math.min(9,fmS*1.4);drawFull()});$('fmm').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fmS=Math.max(.8,fmS/1.4);drawFull()});$('fme').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fmMe()});
const glow=$('glow'),tmp=new T.Vector3(),cd=new T.Vector3();let last=performance.now(),T0=0;
// ---------- ON-FOOT PLAYER + FREE LOOK ----------
let onFoot=false;const PL={x:0,z:0,y:0,h:0,vx:0,vz:0,vy:0,g:true,ph:0},LK={yaw:0,pitch:0,t:0};let drg=null,plg=null,pj={};
const gp=p=>new T.Vector3(p[0]*.9,p[2]*.9,-p[1]*.9);
function buildPlayer(){if(!window.PM)return;plg=new T.Group();plg.userData.pw=new T.Vector3();plg.visible=false;scene.add(plg);
 const mt=c=>new T.MeshStandardMaterial({color:c,roughness:.75,flatShading:true,side:T.DoubleSide}),M={skin:mt(0xe0ac86),shirt:mt(0x2f6fd0),pants:mt(0x2b2f3a),shoes:mt(0x141414)},GC={};
 const dec=(b,Ty)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Ty(u.buffer)};
 const J=(par,pv,parts,mat)=>{const g=new T.Group(),pw=gp(pv);g.userData.pw=pw;g.position.copy(pw).sub(par.userData.pw);par.add(g);
  parts.forEach(n=>{const d=window.PM[n];if(!d)return;let geo=GC[n];if(!geo){geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(dec(d.p,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));geo.computeVertexNormals();GC[n]=geo}
   const m=new T.Mesh(geo,mat);m.position.copy(pw).negate();m.castShadow=true;g.add(m)});return g};
 pj.hip=J(plg,[0,0,1.08],['hip'],M.pants);pj.chest=J(pj.hip,[0,0,1.31],['chest'],M.shirt);pj.head=J(pj.chest,[0,0,1.67],['head'],M.skin);
 for(const s of[1,-1]){const q=s>0?'L':'R',x=s>0?'_L':'_R';
  pj['arm'+q]=J(pj.chest,[.19*s,.1,1.6],['upper_arm'+x],M.shirt);pj['fore'+q]=J(pj['arm'+q],[.35*s,.13,1.31],['lower_arm'+x],M.skin);
  pj['hand'+q]=J(pj['fore'+q],[.5*s,.14,1.03],['hand_a','hand_b','hand_c','thumb_a','thumb_b'].map(n=>n+x),M.skin);
  pj['leg'+q]=J(pj.hip,[.11*s,0,1.07],['upper_leg'+x],M.pants);pj['shin'+q]=J(pj['leg'+q],[.14*s,.06,.6],['lower_leg'+x],M.pants);pj['foot'+q]=J(pj['shin'+q],[.15*s,.06,.12],['foot_a'+x,'foot_b'+x],M.shoes)}}
buildPlayer();
const LKd=$('c');LKd.addEventListener('pointerdown',e=>{drg={id:e.pointerId,x:e.clientX,y:e.clientY};try{LKd.setPointerCapture(e.pointerId)}catch(_){}});
LKd.addEventListener('pointermove',e=>{if(drg&&e.pointerId===drg.id){LK.yaw-=(e.clientX-drg.x)*.008;LK.pitch=Math.max(-.5,Math.min(1.1,LK.pitch+(e.clientY-drg.y)*.006));drg.x=e.clientX;drg.y=e.clientY;LK.t=0}});
['pointerup','pointercancel'].forEach(t=>LKd.addEventListener(t,e=>{if(drg&&e.pointerId===drg.id)drg=null}));
function setMode(){$('G').innerHTML=onFoot?'WALK':'GAS';$('B').innerHTML=onFoot?'BACK':'BRAKE<br>/REVERSE';$('NO').innerHTML=onFoot?'RUN':'NITRO';$('EX').innerHTML=onFoot?'ENTER':'EXIT';$('H').style.display=onFoot?'none':'flex';$('JP').style.display=onFoot?'flex':'none';document.body.classList.toggle('foot',onFoot);if(plg)plg.visible=onFoot}
function toggleCar(){if(!onFoot){S.vx=S.vz=0;
  {const lx=S.x+Math.cos(S.h)*2.8,lz=S.z-Math.sin(S.h)*2.8,rx2=S.x-Math.cos(S.h)*2.8,rz2=S.z+Math.sin(S.h)*2.8;const yl=surf(lx,lz),yr=surf(rx2,rz2);if(yl>=yr-.3){PL.x=lx;PL.z=lz;PL.y=yl}else{PL.x=rx2;PL.z=rz2;PL.y=yr}}PL.h=S.h;PL.vx=PL.vz=PL.vy=0;PL.g=true;onFoot=true;LK.yaw=0;say('You got out')}
 else{if(Math.hypot(PL.x-S.x,PL.z-S.z)>6.5){say('Go closer to the car');return}onFoot=false;LK.yaw=0;say('You got in')}setMode()}
const jump=()=>{if(onFoot&&PL.g){PL.vy=7.4;PL.g=false}};
{const joy=$('joy'),knob=$('knob');const jm=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}JOY.x=dx;JOY.y=-dy;knob.style.transform='translate('+dx*45+'px,'+dy*45+'px)'};
 joy.addEventListener('pointerdown',e=>{e.preventDefault();joy.setPointerCapture&&joy.setPointerCapture(e.pointerId);JOY.id=e.pointerId;jm(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===JOY.id)jm(e)});
 const je=e=>{if(e.pointerId===JOY.id){JOY.id=null;JOY.x=JOY.y=0;knob.style.transform=''}};joy.addEventListener('pointerup',je);joy.addEventListener('pointercancel',je)}
tap('EX',toggleCar);tap('JP',jump);addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='e')toggleCar();if(k==='j'||(k===' '&&onFoot))jump()});
const JOY={x:0,y:0,id:null};
function updPlayer(dt){const jx=JOY.x+(inp.r-inp.l),jy=JOY.y+(inp.g?1:0)-(inp.b?1:0),mg=Math.min(1,Math.hypot(jx,jy)),run=(inp.n&&mg>.1)||mg>.88;
 if(mg>.12){const th=PL.h+LK.yaw-Math.atan2(jx,jy);let dh=th-PL.h;while(dh>PI)dh-=2*PI;while(dh<-PI)dh+=2*PI;dh*=Math.min(1,dt*9);PL.h+=dh;LK.yaw-=dh;LK.yaw=Math.atan2(Math.sin(LK.yaw),Math.cos(LK.yaw));if(jy>-.3)LK.yaw*=1-Math.min(1,dt*(.3+1.4*Math.max(0,jy)))}
 const sp=mg<.12?0:(run?6.2:1.5+1.3*Math.min(1,mg/.85)),tx=Math.sin(PL.h)*sp,tz=Math.cos(PL.h)*sp,k=Math.min(1,dt*(sp?6:11));PL.vx+=(tx-PL.vx)*k;PL.vz+=(tz-PL.vz)*k;
 const ox=PL.x,oz=PL.z;let nx=PL.x+PL.vx*dt,nz=PL.z+PL.vz*dt;const hn=surf(nx,nz);
 if(hn<-1.6||(PL.g&&hn-PL.y>.75)){nx=ox;nz=oz;PL.vx=PL.vz=0}
 const push=(cx,cz,r)=>{const dx=nx-cx,dz=nz-cz,d=Math.hypot(dx,dz);if(d<r&&d>.001){nx+=dx/d*(r-d);nz+=dz/d*(r-d)}};
 for(const b of BOX){if(Math.abs(b.x-nx)>40||Math.abs(b.z-nz)>40)continue;const dx=nx-b.x,dz=nz-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,cx=Math.max(-b.hw,Math.min(lx,b.hw)),cz=Math.max(-b.hd,Math.min(lz,b.hd)),ex=lx-cx,ez=lz-cz,d=Math.hypot(ex,ez);if(d<.55&&d>.0001){const p=(.55-d)/d;nx+=(ex*b.c+ez*b.s)*p;nz+=(-ex*b.s+ez*b.c)*p}}
 for(const t of TRE)if(Math.abs(t[0]-nx)<4&&Math.abs(t[1]-nz)<4)push(t[0],t[1],t[2]+.5);
 const fx=Math.sin(S.h),fz=Math.cos(S.h);for(const o of[-1.7,0,1.7])push(S.x+fx*o,S.z+fz*o,1.55);
 PL.x=Math.max(-7040,Math.min(7040,nx));PL.z=Math.max(-7040,Math.min(7040,nz));
 const gh=surf(PL.x,PL.z);if(PL.g&&PL.y-gh<.6&&PL.vy<=0)PL.y=gh;else{PL.vy-=22*dt;PL.y+=PL.vy*dt;if(PL.y<=gh){PL.y=gh;PL.vy=0;PL.g=true}else PL.g=false}
 const v=Math.hypot(PL.vx,PL.vz);PL.ph+=v*dt*(run?2.3:3.6);const am=Math.min(1,v/3.5)*(run?1.45:1)*.75,s=Math.sin(PL.ph)*am,c=Math.cos(PL.ph),q=pj;
 if(!plg)return;plg.position.set(PL.x,PL.y,PL.z);plg.rotation.y=PL.h;
 if(!PL.g){q.legL.rotation.x=-.7;q.legR.rotation.x=.25;q.shinL.rotation.x=.9;q.shinR.rotation.x=.5;q.armL.rotation.x=-1.9;q.armR.rotation.x=-1.9;q.foreL.rotation.x=-.3;q.foreR.rotation.x=-.3;q.chest.rotation.x=.05}
 else{q.legL.rotation.x=-s;q.legR.rotation.x=s;q.shinL.rotation.x=Math.max(0,c)*am*1.1+.05;q.shinR.rotation.x=Math.max(0,-c)*am*1.1+.05;
  q.armL.rotation.x=s*1.1;q.armR.rotation.x=-s*1.1;q.foreL.rotation.x=-.25-am*.5;q.foreR.rotation.x=-.25-am*.5;q.chest.rotation.x=(run?.18:.03)+Math.sin(T0*2)*.015*(1-Math.min(1,v));q.chest.rotation.y=s*.18}
 q.armL.rotation.z=-.28;q.armR.rotation.z=.28;q.head.rotation.y=-q.chest.rotation.y*.7;q.hip.position.y=.97+(PL.g?Math.abs(c)*am*.045:0)-(PL.g?0:.05);q.hip.rotation.y=-s*.12}
function frame(t){requestAnimationFrame(frame);window.__run=1;const raw=Math.min(.05,(t-last)/1000||0);last=t;step(raw,true,t)}
function step(dt,draw,t){T0+=dt;if(fmOn){if(draw){fr++;drawFull()}return}if(v3On){v3Place(dt);seaUp();draw&&R.render(scene,cam);return}if(T0>4&&!qFix&&!menuOn)qual(dt);if((fr&15)===0){const vx=S.x,vz=S.z;for(const c of TCH)c[0].visible=Math.hypot(c[1]-vx,c[2]-vz)<1250}if(menuOn){if(!MAPC)buildMap();const a=T0*.35;car.position.set(S.x,S.y,S.z);car.rotation.y=S.h;cam.near=.5;cam.position.set(S.x+Math.sin(a)*7.5,S.y+2.4,S.z+Math.cos(a)*7.5);cam.lookAt(S.x,S.y+.7,S.z);cam.updateProjectionMatrix();seaUp();grassTick();draw&&R.render(scene,cam);return}
 const fx=Math.sin(S.h),fz=Math.cos(S.h),rx=-Math.cos(S.h),rz=Math.sin(S.h);fuelStep(dt);let cin=onFoot?{l:0,r:0,g:0,b:0,hb:1,hn:inp.hn,n:0}:((fuel<=0||FIL.on)?Object.assign({},inp,{g:0,n:0,hb:FIL.on?1:inp.hb}):inp);if(AUTO&&!onFoot&&fuel>0&&!FIL.on){if(inp.l||inp.r||inp.b){AUTO=false;$('AU').classList.remove('on');say('Autopilot OFF')}else{const nr=nearRoad(S.x,S.z);if(nr[0]>45||!nr[2]){AUTO=false;$('AU').classList.remove('on');say('No road nearby - autopilot off')}else{let q=nr[2];const fwd=(q.nx.x-q.x)*Math.sin(S.h)+(q.nx.z-q.z)*Math.cos(S.h)>=0?'nx':'pv';for(let i=0;i<9;i++)q=q[fwd];
 let dx=q.x-nr[2].x,dz=q.z-nr[2].z;const dl=Math.hypot(dx,dz)||1,tx2=q.x+(-dz/dl)*3,tz2=q.z+(dx/dl)*3;let er=Math.atan2(tx2-S.x,tz2-S.z)-S.h;while(er>PI)er-=2*PI;while(er<-PI)er+=2*PI;
 const v0=S.vx*fx+S.vz*fz,vt=Math.max(8,24-Math.abs(er)*55);cin=Object.assign({},cin,{l:Math.max(0,Math.min(1,er*2)),r:Math.max(0,Math.min(1,-er*2)),g:v0<vt?1:0,b:v0>vt+5?1:0,n:0})}}}
 let vf=S.vx*fx+S.vz*fz,vr=S.vx*rx+S.vz*rz;
 const sF=surfW(S.x+fx*1.7,S.z+fz*1.7),sR=surfW(S.x-fx*1.7,S.z-fz*1.7),sL=surfW(S.x-rx*.85,S.z-rz*.85),sRt=surfW(S.x+rx*.85,S.z+rz*.85),slope=(sF-sR)/3.4;
 const nos=cin.n&&nit>0;nit=nos?Math.max(0,nit-24*dt/(1+.25*UP.nitro)):Math.min(100,nit+4*dt);
 const h0=S.h;
 if(!air){const acc=P.acc*1.35*(1+.1*UP.engine)*(nos?1.5+.08*UP.nitro:1),top=P.top*(1+.04*UP.engine)*(nos?1.2:1),turn=cin.r-cin.l;
  if(cin.g||nos){if(vf<-1)vf+=14*dt;else vf+=acc*Math.max(0,1-Math.pow(Math.max(0,vf)/top,2))*dt}
  if(cin.b){if(vf>.5)vf-=Math.min(vf,(16+2*UP.brakes)*dt);else vf=Math.max(-14,vf-7*dt)}
  vf-=slope*9.81*P.gs*dt;vf-=Math.sign(vf)*Math.min(Math.abs(vf),(cin.g?.3:2.2)*dt);
  if(cin.hb)vf-=Math.sign(vf)*Math.min(Math.abs(vf),9*dt);
  if(turn&&vf>14&&(cin.b||cin.hb)&&!AUTO)dr=.6;else dr=Math.max(0,dr-dt*(turn&&cin.g?.5:2.5));
  vr*=Math.exp(-(dr>0?1.4:P.grip)*dt);
  S.st+=(turn*P.st*[.75,1,1.25][OPT.steer]-S.st)*Math.min(1,dt*(turn?7:10));
  S.h-=S.st/P.st*Math.max(-1,Math.min(1,vf/9))*(dr>0?2.1:1.55)/(1+Math.max(0,Math.abs(vf)-25)/35)*dt}
 else{S.st+=((cin.r-cin.l)*.3-S.st)*Math.min(1,dt*5);S.h-=(cin.r-cin.l)*.25*dt;vf*=1-.02*dt;vr*=1-.02*dt}
 const nfx=Math.sin(S.h),nfz=Math.cos(S.h),nrx=-Math.cos(S.h),nrz=Math.sin(S.h),hv=h0+(S.h-h0)*(dr>0?.3:.92);vr=Math.max(-.7*Math.abs(vf),Math.min(.7*Math.abs(vf),vr));
 S.vx=Math.sin(hv)*vf-Math.cos(hv)*vr;S.vz=Math.cos(hv)*vf+Math.sin(hv)*vr;const ox=S.x,oz=S.z;S.x+=S.vx*dt;S.z+=S.vz*dt;
 const hit=(dx,dz,r)=>{const d=Math.hypot(dx,dz);if(d<r&&d>.001){const nx=dx/d,nz=dz/d;S.x+=nx*(r-d);S.z+=nz*(r-d);const vn=S.vx*nx+S.vz*nz;if(vn<0){S.vx-=vn*nx*1.25;S.vz-=vn*nz*1.25;S.vx*=.9;S.vz*=.9;shake=Math.min(1,-vn/25);if(vn<-6)sparks(S.x-nx*1.8,S.y+.6,S.z-nz*1.8,-vn);if(vn<-18)S.vro+=(nx*Math.cos(S.h)-nz*Math.sin(S.h))*-vn*.2}return true}return false};
 for(const b of BOX){if(Math.abs(b.x-S.x)>70||Math.abs(b.z-S.z)>70)continue;const dx=S.x-b.x,dz=S.z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,cx=Math.max(-b.hw,Math.min(lx,b.hw)),cz=Math.max(-b.hd,Math.min(lz,b.hd)),ex=lx-cx,ez=lz-cz;hit(ex*b.c+ez*b.s,-ex*b.s+ez*b.c,2.3)}
 for(const t of TRE){if(Math.abs(t[0]-S.x)<12&&Math.abs(t[1]-S.z)<12&&S.y-surf(t[0],t[1])<3)hit(S.x-t[0],S.z-t[1],t[2]+1.1)}
 for(const c of traffic)if(c.m.visible&&Math.abs(c.y-S.y)<3&&hit(S.x-c.x,S.z-c.z,2.9))c.pause=2;
 for(const r of NET.P.values())if(r.car&&Math.abs(r.car.position.y-S.y)<3)hit(S.x-r.car.position.x,S.z-r.car.position.z,2.9);
 if(Math.abs(S.x)>7000){S.x=Math.sign(S.x)*7000;S.vx*=-.3}if(Math.abs(S.z)>7000){S.z=Math.sign(S.z)*7000;S.vz*=-.3}
 const gS=surf(S.x,S.z),wv=SEA+waveH(S.x,S.z,T0),dep=SEA-gS,s=Math.max(gS,wv);let sink=false;
 if(!air&&dep>.25){const k=Math.exp(-.9*dt);S.vx*=k;S.vz*=k;const sp0=Math.hypot(S.vx,S.vz);if(sp0>15){S.vx*=15/sp0;S.vz*=15/sp0}
  if(dep>6){sink=true;sinkT+=dt;S.vx*=.96;S.vz*=.96;if(sinkT>3.4){sinkT=0;unstick();say('Car recovered from the water')}}else{sinkT=0;if(msgT<=0&&dep>.8)say('Driving in water - head back to shore')}}else sinkT=0;
 if(sink){S.y=Math.max(gS+.5,S.y-2.2*dt)}else if(s-S.y>2.6){S.x=ox;S.z=oz;S.vx*=.3;S.vz*=.3;shake=.5}else suspension(dt,(vf-lvf)/Math.max(dt,.001),(S.h-h0)/Math.max(dt,.001)*vf);

 const sp=Math.hypot(S.vx,S.vz),vfN=S.vx*nfx+S.vz*nfz;if(!onFoot&&!air&&fuel>0&&!FIL.on&&(inp.g||inp.b)&&sp<1.2){stuckT+=dt;if(stuckT>1.8){stuckT=0;unstick()}}else stuckT=Math.max(0,stuckT-dt*2);

 
 car.position.set(S.x,S.y+.02+.7*(1-Math.cos(S.ro))+.3*Math.abs(Math.sin(S.ro)),S.z);car.rotation.set(S.pi,S.h,S.ro,'YXZ');lvf=vf;
 fp.forEach(p=>p.rotation.y=-S.st);wheels.forEach(w=>w.rotation.x+=vfN*dt/P.wr);swh.rotation.z=-S.st*2;tl.forEach(m=>{if(m.material)m.material.emissiveIntensity=cin.b?5:.9});
 flames.forEach(f=>{f.visible=nos;if(nos){const k=.8+Math.random()*.45;f.scale.set(.75+Math.random()*.2,.75+Math.random()*.2,k);f.rotation.z+=dt*9}});smokeUpd(dt,cin,sp,nos);
 for(const c of traffic){if(c.pause>0)c.pause-=dt;else{const e=edges[c.e];c.s+=c.dir*c.sp*dt;if(c.s<0||c.s>e.len){const nd=c.dir>0?e.b:e.a,op=adj[nd].filter(q=>q[0]!==c.e),pk2=op.length?op[0|rand()*op.length]:adj[nd][0];c.e=pk2[0];c.dir=pk2[1];c.s=c.dir>0?0:edges[c.e].len}}placeT(c,dt)}
 if(onFoot)updPlayer(dt);
 if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').textContent=''}
 shake*=Math.pow(.9,dt*60);const sk=shakeOn?shake*.5+(nos?.12:0):0;
 if(!drg){LK.t+=dt;if(LK.t>1.2&&!onFoot){LK.yaw*=Math.exp(-2.2*dt);LK.pitch*=Math.exp(-2.2*dt)}}
 const LY=LK.yaw,LP=LK.pitch,kc=Math.min(1,dt*6),floor=()=>{cam.position.y=Math.max(cam.position.y,surf(cam.position.x,cam.position.z)+1.2)};
 if(onFoot){const H=PL.h+LY,tx=PL.x-Math.sin(H)*5.6,tz=PL.z-Math.cos(H)*5.6,ty=PL.y+2.3+LP*4;cam.position.x+=(tx-cam.position.x)*kc;cam.position.z+=(tz-cam.position.z)*kc;cam.position.y+=(ty-cam.position.y)*Math.min(1,dt*5);floor();cam.lookAt(PL.x,PL.y+1.4,PL.z);cam.fov=62}
 else if(camMode===0){const H=S.h+LY,tx=S.x-Math.sin(H)*P.cb,tz=S.z-Math.cos(H)*P.cb,ty=S.y+P.cu+sp*.01+LP*P.cb*.8;cam.position.x+=(tx-cam.position.x)*kc;cam.position.z+=(tz-cam.position.z)*kc;cam.position.y+=(ty-cam.position.y)*Math.min(1,dt*4);floor();cam.lookAt(S.x+Math.sin(H)*6,S.y+1.2,S.z+Math.cos(H)*6);cam.fov=62+sp*.18+(nos?14:0)}
 else if(camMode===1){const H=S.h+LY;cam.position.set(S.x-nrx*.4+nfx*P.hz*1.12,S.y+P.hy*1.12,S.z-nrz*.4+nfz*P.hz*1.12);cam.lookAt(cam.position.x+Math.sin(H)*20,S.y+P.hy*1.12+.05-S.pi*20-LP*16,cam.position.z+Math.cos(H)*20);cam.fov=72+sp*.12+(nos?10:0)}
 else if(camMode===4){const H=S.h+LY,tx=S.x-Math.sin(H)*DR.d+Math.sin(T0*.5)*3,tz=S.z-Math.cos(H)*DR.d+Math.cos(T0*.4)*2,ty=S.y+DR.h+Math.sin(T0*.8)*1.2,kd=Math.min(1,dt*2.4);cam.position.x+=(tx-cam.position.x)*kd;cam.position.z+=(tz-cam.position.z)*kd;cam.position.y+=(ty-cam.position.y)*kd;floor();cam.lookAt(S.x,S.y+1.2,S.z);cam.fov=60}
 else if(camMode===2){const H=S.h+LY,tx=S.x-Math.sin(H)*17,tz=S.z-Math.cos(H)*17;cam.position.x+=(tx-cam.position.x)*Math.min(1,dt*4);cam.position.z+=(tz-cam.position.z)*Math.min(1,dt*4);cam.position.y+=(S.y+8+LP*10-cam.position.y)*Math.min(1,dt*3);floor();cam.lookAt(S.x,S.y+1,S.z);cam.fov=60}
 else{const H=S.h+LY;cam.position.set(S.x+nfx*(P.f+.15),S.y+.62,S.z+nfz*(P.f+.15));cam.lookAt(cam.position.x+Math.sin(H)*20,S.y+.55-LP*10,cam.position.z+Math.cos(H)*20);cam.fov=75+sp*.1}
 if(onFoot||camMode===0||camMode===2)camClip(onFoot?PL:S);cam.position.x+=(Math.random()-.5)*sk;cam.position.y+=(Math.random()-.5)*sk;{cam.fov+=((OPT.fov+(nos?11:0)+Math.min(9,sp*.1))-cam.fov)*Math.min(1,dt*4);const iv=camMode===1&&!onFoot;if(iv!==INTv){INTv=iv;INT.forEach(o=>o.visible=iv)}const nn=iv?.12:.5;if(cam.near!==nn)cam.near=nn;if(camMode===1&&!onFoot&&(fr&3)===0)void(fr&3||drawClu())}cam.updateProjectionMatrix();
 skyMesh.position.copy(cam.position);sun.position.set(S.x+sd.x*200,S.y+sd.y*200,S.z+sd.z*200);sun.target.position.set(S.x,S.y,S.z);
 const sp3=tmp.copy(cam.position).addScaledVector(sd,1000).project(cam);cam.getWorldDirection(cd);
 glow.style.opacity=sp3.z<1?Math.min(1,Math.max(0,cd.dot(sd)*1.5-.15)):0;glow.style.left=((sp3.x+1)/2*innerWidth)+'px';glow.style.top=((1-sp3.y)/2*innerHeight)+'px';
 $('spd').firstChild.nodeValue=Math.round(sp*(OPT.unit?2.237:3.6));if(!(fr&7))$('sc').textContent='COINS '+UP.coins+'  |  '+P.n;$('nf').style.width=nit+'%';$('nf').style.background=nos?'#ff9a2a':'#35a7ff';
 audioUpd(dt,cin,sp,vfN,vr,nos,dep);audioExtra(dt,cin,sp,nos);ptsUpd(dt,cin,sp,vfN,vr,nos,dep);
 WU.uTime.value=T0;seaUp();{const uw=cam.position.y<SEA+waveH(cam.position.x,cam.position.z,T0)-.05;if(uw!==UWon){UWon=uw;$('uw').style.display=uw?'block':'none';scene.fog.color.setHex(uw?0x0a5a70:0xb3c2dc);scene.fog.density=uw?.028:.00055;skyMesh.visible=!uw}}grassTick();if((fr++&3)===0)mini();draw&&R.render(scene,cam)}
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const OPT=Object.assign({g2:(navigator.hardwareConcurrency||4)<5?1:2,fov:65,vm:1,ve:1,vx:1,vu:.6,wx:0,film:1,dbg:0,snap:1,steer:1,unit:0},LS('ccOpt',{})),UP=Object.assign({coins:0,engine:0,nitro:0,brakes:0},LS('ccUp',{}));
let dr=0,sus=0,susV=0,lvf=0,edit=false,sel='G',CTL=LS('ccCtl'+ORI(),{});
const DEF={L:[8,83,19],Rt:[21,83,19],G:[92,80,22],B:[80,85,18],NO:[92,56,16],EX:[80,63,12],JP:[91,80,20],MN:[18,7,10],C:[26,7,10],X:[34,7,10],HN:[42,7,10],AU:[50,7,10]};
const cfg=id=>Object.assign({x:DEF[id][0],y:DEF[id][1],k:1,o:.85,sh:DEF[id][2]>11?0:1},CTL[id]);
function layout(){const v=Math.min(innerWidth,innerHeight)/100;for(const id in DEF){const c=cfg(id),px=Math.max(40,Math.min(130,DEF[id][2]*v))*c.k,t=$(id).style;t.left=`clamp(calc(env(safe-area-inset-left,0px) + ${px/2}px),${c.x}%,calc(100% - env(safe-area-inset-right,0px) - ${px/2}px))`;t.top=`clamp(calc(env(safe-area-inset-top,0px) + ${px/2}px),${c.y}%,calc(100% - env(safe-area-inset-bottom,0px) - ${px/2}px))`;t.right=t.bottom='auto';t.width=t.height=px+'px';t.transform='translate(-50%,-50%)';t.borderRadius=['50%','24%','5px'][c.sh];t.opacity=c.o;t.fontSize=Math.max(9,px*.16)+'px'}}
addEventListener('resize',()=>{CTL=LS('ccCtl'+ORI(),{});layout()});layout();
addEventListener('pointerdown',e=>{if(!edit)return;const b=e.target.closest('.b');if(!b||!DEF[b.id])return;e.stopPropagation();e.preventDefault();sel=b.id;b.setPointerCapture(e.pointerId);const mo=m=>{CTL[sel]=Object.assign(cfg(sel),{x:Math.max(3,Math.min(97,snp(m.clientX/innerWidth*100))),y:Math.max(4,Math.min(96,snp(m.clientY/innerHeight*100)))});layout()},up=()=>{b.removeEventListener('pointermove',mo);b.removeEventListener('pointerup',up);SV('ccCtl'+ORI(),CTL)};b.addEventListener('pointermove',mo);b.addEventListener('pointerup',up)},true);
$('ed').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const c=CTL[sel]=cfg(sel);if(a==='s+'||a==='s-')c.k=Math.max(.6,Math.min(1.6,c.k+(a==='s+'?.1:-.1)));if(a==='o+'||a==='o-')c.o=Math.max(.2,Math.min(1,c.o+(a==='o+'?.15:-.15)));if(a==='sh')c.sh=(c.sh+1)%3;if(a==='rs')CTL={};if(a==='r1')delete CTL[sel];if(a==='ok'){edit=false;$('ed').style.display='none'}SV('ccCtl'+ORI(),CTL);layout()};
const addOpt=(t,f)=>{const b=document.createElement('button');b.className=t?'mb':'mb tg';b.textContent=t;b.onclick=()=>f(b);$('mset').insertBefore(b,$('mSetX'))},unit=()=>$('spd').lastChild.textContent=OPT.unit?' mph':' km/h';

addOpt('CUSTOM CONTROLS',()=>{$('mset').style.display='none';menuShow(false);edit=true;$('ed').style.display='flex'});
unit();gfx=OPT.g2;setGfx();menuUpd();ring.visible=false;roadMat.map.anisotropy=hwyMat.map.anisotropy=8;
const COST=[500,1500,3000,6000,10000];
const shopDraw=()=>$('shop').innerHTML='<b>SHOP &middot; '+UP.coins+' coins</b>'+['engine','nitro','brakes'].map(k=>{const l=UP[k],km=n=>Math.round(P.top*(1+.04*n)*3.6),info=k==='engine'?(l<5?'Top '+km(l)+' > '+km(l+1)+' km/h, +10% pickup':'Top '+km(5)+' km/h'):k==='nitro'?'Stronger, lasts longer':'Shorter stopping distance';return`<button class="mb" data-k="${k}">${k.toUpperCase()} ${l}/5 &middot; ${l<5?COST[l]+' coins':'MAX'}<br><small>${info}</small></button>`}).join('')+'<button class="mb" data-k="x">CLOSE</button>';
$('shop').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;if(k==='x')return $('shop').style.display='none';const l=UP[k];if(l<5){if(UP.coins>=COST[l]){UP.coins-=COST[l];UP[k]++;SV('ccUp',UP);say(k.toUpperCase()+' upgraded')}else say('Need '+(COST[l]-UP.coins)+' more coins')}shopDraw()};
tap('shopB',()=>{shopDraw();$('shop').style.display='block'});
const VM=STN.map(q=>{const x=q.x+11*q.c+9*q.s,z=q.z-11*q.s+9*q.c,g=new T.Group();[[1.3,2.2,.9,0xc8102e,1.1,0],[1,1.1,.05,0x7fd0ff,1.35,.46],[1.15,.28,.06,0xffd84a,2.02,.46],[.5,.14,.06,0x111111,.45,.46]].forEach(([w,h,d,col,y,dz],i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col,roughness:.35,metalness:.4,emissive:i===1||i===2?col:0,emissiveIntensity:.5}));m.position.set(0,y,dz);m.castShadow=true;g.add(m)});g.position.set(x,q.y,z);g.rotation.y=q.th-PI/2;scene.add(g);BOX.push({x,z,c:q.c,s:q.s,hw:.6,hd:.75});return[x,z]});
const NET={peer:null,code:'',name:'Player',room:'',max:8,host:false,P:new Map(),ping:0},PRE='crimsoncity15-',clean=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
const drop=r=>{[r.car,r.man,r.blob].forEach(o=>o&&free(o));r.tag&&r.tag.remove()};
function leave(){NET.P.forEach(drop);NET.P.clear();const p=NET.peer;NET.peer=null;p&&p.destroy();NET.code=''}
function netJoin(code,mode){if(!window.Peer)return say('Internet needed for multiplayer');leave();NET.code=code;say('Connecting...');
 const asHost=()=>{const p=NET.peer=new Peer(PRE+code);NET.host=true;p.on('open',()=>say(NET.room+' - code '+code));p.on('connection',c=>hook(c));p.on('error',e=>{if(e.type==='unavailable-id'&&NET.peer===p){if(mode==='pub'){p.destroy();asGuest()}else{leave();say('Code already in use')}}})};
 const asGuest=()=>{const p=NET.peer=new Peer();NET.host=false;p.on('connection',c=>hook(c));p.on('open',()=>hook(p.connect(PRE+code,{reliable:false,serialization:'json'}),true));p.on('error',e=>{if(e.type==='peer-unavailable'&&NET.peer===p&&!NET.P.size){if(mode==='pub'){p.destroy();asHost()}else{leave();say('Room not found')}}})};
 mode==='host'?asHost():asGuest()}
function hook(c,toHost){const mine=NET.peer;
 c.on('open',()=>{if(NET.host&&NET.P.size>=NET.max-1){c.send({t:'full'});setTimeout(()=>c.close(),500);return}NET.P.set(c.peer,{c,q:0});if(NET.host)c.send({t:'hi',room:NET.room,max:NET.max,peers:[...NET.P.keys()].filter(k=>k!==c.peer)})});
 c.on('data',d=>{if(d.t==='full'){leave();return say('Room is full')}if(d.t==='hi'){NET.room=String(d.room).slice(0,24);NET.max=d.max;say('Joined '+NET.room);d.peers.forEach(id=>hook(mine.connect(id,{reliable:false,serialization:'json'})));return}
  const r=NET.P.get(c.peer);if(!r)return;if(d.t==='p')c.send({t:'o',k:d.k});else if(d.t==='o')NET.ping=Math.round(performance.now()-d.k);else if(d.t==='s'&&d.q>r.q)upd(r,d)});
 c.on('close',()=>{const r=NET.P.get(c.peer);if(r){drop(r);NET.P.delete(c.peer)}if(toHost&&NET.peer===mine){const code=NET.code;setTimeout(()=>NET.peer===mine&&netJoin(code,'pub'),300+Math.random()*1500)}})}
function mkRemote(ct,cc){const k=[car,CT,CC,P,wheels,fp,tl,flames,swh,clu,INT];car=new T.Group();CT=ct;CC=cc;buildCar();const o={car,wheels,fp,flames,wr:P.wr};[car,CT,CC,P,wheels,fp,tl,flames,swh,clu,INT]=k;o.car.rotation.order='YXZ';o.car.traverse(m=>{if(m.material)[].concat(m.material).forEach(x=>x.fog=false)});scene.add(o.car);return o}
function mkMan(){if(!window.PM)return{g:new T.Group(),j:{}};const a=pj,b=plg;pj={};buildPlayer();const m={g:plg,j:pj};pj=a;plg=b;return m}
function upd(r,d){if(!TYPES[d.ct]||PAINT[d.cc]===undefined||![d.x,d.y,d.z,d.h,d.vx,d.vz,d.pi,d.ro,d.st].every(Number.isFinite))return;
 if(!r.car||r.ct!==d.ct||r.cc!==d.cc){r.car&&free(r.car);Object.assign(r,mkRemote(d.ct,d.cc),{ct:d.ct,cc:d.cc});r.car.position.set(d.x,d.y,d.z);r.car.rotation.y=d.h}
 if(!r.man){const m=mkMan();r.man=m.g;r.j=m.j}r.q=d.q;r.d=d;r.at=performance.now()}
let frames=0,prev=performance.now(),mv=0,sq=0,sent=0;
const turnTo=(o,k,t,a)=>{const e=t-o[k];o[k]+=Math.atan2(Math.sin(e),Math.cos(e))*a},f3=v=>+v.toFixed(3);
(function netFrame(){requestAnimationFrame(netFrame);frames++;const now=performance.now(),dt=Math.min(.05,(now-prev)/1000);prev=now;if(FXON)fx(dt);
 NET.P.forEach(r=>{const d=r.d,c=r.car;if(!d||!c)return;const a=Math.min(.3,(now-r.at+NET.ping/2)/1000),k=Math.min(1,dt*20),tx=d.x+d.vx*a,tz=d.z+d.vz*a,p=c.position;
  if(Math.hypot(tx-p.x,tz-p.z)>25){p.x=tx;p.z=tz}p.x+=(tx-p.x)*k;p.y+=(d.y-p.y)*k;p.y=Math.max(p.y,surf(p.x,p.z));p.z+=(tz-p.z)*k;turnTo(c.rotation,'y',d.h,k);turnTo(c.rotation,'x',d.pi,k);turnTo(c.rotation,'z',d.ro,k);
  const fx=Math.sin(d.h),fz=Math.cos(d.h),v=d.vx*fx+d.vz*fz;r.wheels.forEach(w=>w.rotation.x+=v*dt/r.wr);r.fp.forEach(w=>w.rotation.y=-d.st);r.flames.forEach(f=>{f.visible=!!d.nos;if(d.nos)f.scale.z=.8+Math.random()*.45});
  if(Math.abs(d.vx*fz-d.vz*fx)>5&&Math.random()<.5)emit(TYS,p.x-fx*1.7,p.y+.2,p.z-fz*1.7,0,.8,0,1.2,.5,3,.45);
  r.man.visible=!!d.f;if(d.f){r.man.position.set(d.px,d.py,d.pz);r.man.rotation.y=d.ph;const s=Math.sin(d.pp)*Math.min(1,d.pv/3.5)*.8,j=r.j;if(j.legL){j.legL.rotation.x=-s;j.legR.rotation.x=s;j.armL.rotation.x=s;j.armR.rotation.x=-s}}});
 if(NET.P.size&&now-sent>28){sent=now;const m={t:'s',q:++sq,x:f3(S.x),y:f3(car.position.y),z:f3(S.z),h:f3(S.h),vx:f3(S.vx),vz:f3(S.vz),pi:f3(S.pi),ro:f3(S.ro),st:f3(S.st),nos:inp.n&&nit>0&&!onFoot?1:0,ct:CT,cc:CC,f:onFoot?1:0,px:f3(PL.x),py:f3(PL.y),pz:f3(PL.z),ph:f3(PL.h),pp:f3(PL.ph),pv:f3(Math.hypot(PL.vx,PL.vz))};NET.P.forEach(r=>r.c.open&&r.c.send(m))}})();
setInterval(()=>{if(!menuOn&&!document.hidden){mv+=1/3.6;const n=mv|0;if(n){mv-=n;UP.coins+=n;SV('ccUp',UP)}}
 $('shopB').style.display=!menuOn&&!onFoot&&!fmOn&&!v3On&&VM.some(q=>Math.hypot(q[0]-S.x,q[1]-S.z)<22)?'flex':'none';
 const h=[...NET.P.values()][0];h&&h.c.open&&h.c.send({t:'p',k:performance.now()});
 $('stat').textContent='FPS '+frames+(NET.code?'  PING '+(h?NET.ping+' ms':'-')+'\n'+NET.room+' ['+NET.code+'] '+(NET.P.size+1)+'/'+NET.max:'');frames=0},1000);
const go=(code,mode)=>{if(!code)return say('Enter an invite code');NET.name=$('pn').value.trim().slice(0,12)||'Player';SV('ccName',NET.name);$('mp').style.display='none';menuShow(false);netJoin(code,mode)};
$('pn').value=LS('ccName','');$('mNet').onclick=()=>$('mp').style.display='block';$('mpX').onclick=()=>$('mp').style.display='none';
['keydown','keyup'].forEach(t=>$('mp').addEventListener(t,e=>e.stopPropagation()));
$('mPub').onclick=()=>{NET.room='Public World';NET.max=16;go('PUBLIC','pub')};
$('mCre').onclick=()=>{const code=clean($('rc').value)||Math.random().toString(36).slice(2,7).toUpperCase();NET.room=$('rn').value.trim()||'Room '+code;NET.max=+$('rm').value;go(code,'host')};
$('mJoin').onclick=()=>go(clean($('rc').value),'join');
var ENV,FXON;
function ORI(){return innerWidth>innerHeight?'L':'P'}
function snp(v){return OPT.snap?Math.round(v/4)*4:v}
function pbr(g){if(!ENV)return;g.traverse(o=>{o.layers.enable(1);[].concat(o.material||[]).forEach(m=>{if(!m.isMeshStandardMaterial)return;m.envMap=ENV;m.envMapIntensity=1.15;if(m.clearcoat>0){m.clearcoat=1;m.clearcoatRoughness=.05;m.metalness=Math.max(m.metalness,.7);m.roughness=Math.min(m.roughness,.28)}m.needsUpdate=true})})}
function free(o){scene.remove(o);o.traverse(m=>{m.geometry&&m.geometry.dispose();[].concat(m.material||[]).forEach(x=>x.dispose())})}
function wheelGround(){const s=Math.sin(S.h),c=Math.cos(S.h);return[[.95,1.7],[-.95,1.7],[.95,-1.7],[-.95,-1.7]].map(([x,z])=>surf(S.x+c*x+s*z,S.z-s*x+c*z))}
function camClip(t){const dx=cam.position.x-t.x,dz=cam.position.z-t.z;for(let i=1;i<=14;i++){const x=t.x+dx*i/14,z=t.z+dz*i/14;for(const b of BOX){const px=x-b.x,pz=z-b.z;if(Math.abs(px)<60&&Math.abs(pz)<60&&Math.abs(px*b.c-pz*b.s)<b.hw+.6&&Math.abs(px*b.s+pz*b.c)<b.hd+.6){const g=Math.max(.15,(i-1)/14);cam.position.x=t.x+dx*g;cam.position.z=t.z+dz*g;return}}}}
const su=sd.clone().normalize(),F3=v=>v.toFixed(3);
Object.assign(T.ShaderChunk,{fog_pars_vertex:'#ifdef USE_FOG\nvarying vec3 vFW;\n#endif',fog_vertex:'#ifdef USE_FOG\nvFW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif',fog_pars_fragment:'#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFW;\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear;uniform float fogFar;\n#endif\n#endif',fog_fragment:`#ifdef USE_FOG
float fd=length(vFW),hf=exp(-max(vFW.y+cameraPosition.y-8.,0.)*.015);
#ifdef FOG_EXP2
float ff=1.-exp(-fogDensity*fogDensity*fd*fd*(.35+1.5*hf));
#else
float ff=smoothstep(fogNear,fogFar,fd);
#endif
float sa=pow(max(dot(vFW/max(fd,.001),vec3(${F3(su.x)},${F3(su.y)},${F3(su.z)})),0.),10.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,vec3(1.,.83,.62),sa*.75),ff);
#endif`});
{const W=256,H=128,d=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const el=((y+.5)/H-.5)*PI,az=((x+.5)/W-.5)*2*PI,dy=Math.sin(el),k=Math.pow(Math.max(0,dy),.45),s=Math.max(0,Math.cos(el)*Math.cos(az)*su.x+dy*su.y+Math.cos(el)*Math.sin(az)*su.z),hot=Math.pow(s,900)*40+Math.pow(s,30)*.6,c=dy>0?[.8-.55*k,.85-.38*k,.95-.05*k]:[.22,.2,.17],v=[c[0]+hot,c[1]+hot*.9,c[2]+hot*.7],e=Math.floor(Math.log2(Math.max(...v)))+1,m=255/2**e,i=(y*W+x)*4;d[i]=v[0]*m;d[i+1]=v[1]*m;d[i+2]=v[2]*m;d[i+3]=e+128}
const t=new T.DataTexture(d,W,H,T.RGBAFormat);t.encoding=T.RGBEEncoding;t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;ENV=new T.PMREMGenerator(R).fromEquirectangular(t).texture;scene.environment=ENV;hemi.intensity=.5}
pbr(car);
const RFL=new T.WebGLRenderTarget(512,256),camM=new T.PerspectiveCamera(),UW={tR:{value:RFL.texture},mR:{value:new T.Matrix4()},wet:{value:0}},WMS=new Set([roadMat,hwyMat,jM]),tvR=new T.Vector3();camM.layers.set(1);sun.layers.enable(1);hemi.layers.enable(1);
scene.traverse(o=>{const m=o.material;if(m&&m.map&&[roadMat.map,hwyMat.map,jM.map].includes(m.map))WMS.add(m)});
WMS.forEach(m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,UW);s.vertexShader='uniform mat4 mR;varying vec4 vR;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvR=mR*modelMatrix*vec4(transformed,1.);');s.fragmentShader='uniform sampler2D tR;uniform float wet;varying vec4 vR;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','{vec4 rf=texture2DProj(tR,vR);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf.rgb,rf.a*wet);}\n#include <tonemapping_fragment>')};m.needsUpdate=true});
function reflect(h){camM.fov=cam.fov;camM.aspect=cam.aspect;camM.near=cam.near;camM.far=200;camM.updateProjectionMatrix();cam.getWorldDirection(tvR);camM.position.set(cam.position.x,2*h-cam.position.y,cam.position.z);camM.up.set(0,-1,0);camM.lookAt(camM.position.x+tvR.x,camM.position.y-tvR.y,camM.position.z+tvR.z);camM.updateMatrixWorld();UW.mR.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(camM.projectionMatrix).multiply(camM.matrixWorldInverse);
 const bg=scene.background,a=R.getClearAlpha(),au=R.shadowMap.autoUpdate;scene.background=null;R.setClearAlpha(0);R.shadowMap.autoUpdate=false;R.setRenderTarget(RFL);R.clear();R.render(scene,camM);R.setRenderTarget(null);R.setClearAlpha(a);R.shadowMap.autoUpdate=au;scene.background=bg}
const blobT=tex(cv(64,64,g=>{const r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}));
function shBlob(w,l){const m=new T.Mesh(new T.PlaneGeometry(w,l).rotateX(-PI/2),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-20}));scene.add(m);return m}
const LB=shBlob(3.2,6),PB=shBlob(1.2,1.2);traffic.forEach(c=>{const b=shBlob(3,5.6);c.m.add(b);b.position.y=.06});
STN.forEach(q=>[15,27].forEach(x=>shBlob(3,5).position.set(q.x+x*q.c,q.y+.03,q.z-x*q.s)));
const RN=3000,rp=new Float32Array(RN*6),rainG=new T.BufferGeometry(),dr3=Array.from({length:RN},()=>[Math.random()*60-30,Math.random()*25,Math.random()*60-30]);rainG.setAttribute('position',new T.BufferAttribute(rp,3));
const rain=new T.LineSegments(rainG,new T.LineBasicMaterial({color:0xaac4e8,transparent:true,opacity:.45})),spa=new Float32Array(600),spg=new T.BufferGeometry();spg.setAttribute('position',new T.BufferAttribute(spa,3));
const splash=new T.Points(spg,new T.PointsMaterial({color:0xcfe0ff,size:.13,transparent:true,opacity:.85}));rain.frustumCulled=splash.frustumCulled=false;scene.add(rain,splash);
function weather(){const w=!!OPT.wx;UW.wet.value=w&&gfx>1?.55:0;rain.visible=splash.visible=w;sun.intensity=w?1:2.2;WMS.forEach(m=>{m.roughness=w?.18:.92;m.metalness=w?.35:0})}
function fx(dt){const st=fmOn||v3On?'MAP':menuOn?($('mGo').textContent==='RESUME'?'PAUSED':'MENU'):onFoot?'ON_FOOT':'DRIVING';if(document.body.dataset.state!==st)document.body.dataset.state=st;
 LB.position.set(S.x,surf(S.x,S.z)+.04,S.z);LB.rotation.y=S.h;PB.visible=onFoot;PB.position.set(PL.x,surf(PL.x,PL.z)+.04,PL.z);
 NET.P.forEach(r=>{if(!r.car)return;r.blob||(r.blob=shBlob(3.2,6));r.blob.position.set(r.car.position.x,r.car.position.y+.04,r.car.position.z);r.blob.rotation.y=r.car.rotation.y});
 if(OPT.wx){const n=[500,1100,2000,3000][gfx];for(let i=0;i<n;i++){const p=dr3[i];p[1]-=28*dt;if(p[1]<-3)p[1]+=25;const x=cam.position.x+p[0],y=cam.position.y-6+p[1],z=cam.position.z+p[2],k=i*6;rp[k]=x;rp[k+1]=y;rp[k+2]=z;rp[k+3]=x+.04;rp[k+4]=y+.7;rp[k+5]=z}rainG.setDrawRange(0,n*2);rainG.attributes.position.needsUpdate=true;
  for(let j=0;j<30;j++){const i=(Math.random()*200|0)*3,x=S.x+Math.random()*30-15,z=S.z+Math.random()*30-15;spa[i]=x;spa[i+1]=surf(x,z)+.06;spa[i+2]=z}spg.attributes.position.needsUpdate=true;
  if(!menuOn&&Math.hypot(S.vx,S.vz)>8&&Math.random()<.6)emit(TYS,S.x-Math.sin(S.h)*1.9,S.y+.25,S.z-Math.cos(S.h)*1.9,-S.vx*.1,1.2,-S.vz*.1,.6,.4,2,.3)}
 if(UW.wet.value>0&&st==='DRIVING')reflect(surf(S.x,S.z))}
const DF={g2:(navigator.hardwareConcurrency||4)<5?1:2,fov:65,vm:1,ve:1,vx:1,vu:.6,wx:0,film:1,dbg:0,snap:1,steer:1,unit:0},TG=[['steer','STEERING',['SOFT','NORMAL','SHARP']],['unit','SPEED',['KM/H','MPH']],['wx','WEATHER',['CLEAR','RAIN']],['film','FILM LOOK',['OFF','ON']],['dbg','QA DEBUG',['OFF','ON']],['snap','SNAP GRID',['OFF','ON']]],RF=[];
function apply(){if(A&&A.V){A.V.gain.value=OPT.vm;A.E.gain.value=OPT.ve;A.X.gain.value=OPT.vx}$('vg').style.display=OPT.film?'block':'none';unit();weather()}
TG.forEach(([k,n,v])=>addOpt('',b=>{OPT[k]=(OPT[k]+1)%v.length;SV('ccOpt',OPT);RF.forEach(f=>f());apply()}));
TG.forEach(([k,n,v],i)=>RF.push(()=>{const b=$('mset').querySelectorAll('button.tg')[i];if(b)b.textContent=n+':  '+v[OPT[k]]}));
[['CAMERA FOV','fov',55,90,1],['MASTER VOLUME','vm',0,1,.05],['ENGINE VOLUME','ve',0,1,.05],['SFX VOLUME','vx',0,1,.05],['UI VOLUME','vu',0,1,.05]].forEach(([n,k,a,b,s])=>{const l=document.createElement('label');l.innerHTML=n+'<input type="range" min="'+a+'" max="'+b+'" step="'+s+'">';const inp_=l.querySelector('input');inp_.value=OPT[k];l.oninput=()=>{OPT[k]=+inp_.value;SV('ccOpt',OPT);apply()};RF.push(()=>inp_.value=OPT[k]);$('mset').insertBefore(l,$('mSetX'))});
addOpt('RESET TO DEFAULTS',()=>{Object.assign(OPT,DF);SV('ccOpt',OPT);gfx=OPT.g2;setGfx();menuUpd();apply();RF.forEach(f=>f())});
RF.forEach(f=>f());apply();
addEventListener('click',e=>{if(!A||!e.target.closest||!e.target.closest('.mb'))return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=660;g.gain.value=.12*OPT.vu;o.connect(g);g.connect(A.V);o.start();o.stop(ac.currentTime+.05)});
function over(){const a=Object.keys(DEF).map(i=>[i,$(i).getBoundingClientRect()]).filter(([,r])=>r.width>0);let m='';a.forEach(([i,r],n)=>a.slice(n+1).forEach(([j,s])=>{if(r.left<s.right-8&&s.left<r.right-8&&r.top<s.bottom-8&&s.top<r.bottom-8)m+=i+'+'+j+' '}));$('edw').textContent=m?'Overlap: '+m:''}
const ed0=$('ed').onclick;$('ed').onclick=e=>{ed0(e);over()};addEventListener('pointerup',()=>edit&&over());
function nearP(){return STN.reduce((a,q)=>{const d=Math.hypot(q.cx-S.x,q.cz-S.z);return d<a[0]?[d,q]:a},[1e9])}
$('tow').onclick=()=>{const q=nearP()[1];if(!q)return;S.x=q.x+12*q.c;S.z=q.z-12*q.s;S.y=q.y;S.vx=S.vz=0;fuel=Math.max(fuel,15);say('Towed to the nearest pump')};
$('stat').onclick=()=>{if(NET.code){navigator.clipboard&&navigator.clipboard.writeText(NET.code);say('Code copied: '+NET.code)}};
let warn=0;setInterval(()=>{if(menuOn)return;$('tow').style.display=!onFoot&&fuel<.5&&Math.hypot(S.vx,S.vz)<1?'block':'none';if(fuel<10&&!onFoot&&++warn%8===1)say('LOW FUEL: pump '+Math.round(nearP()[0])+' m');
 if(OPT.dbg){const g=surf(S.x,S.z);$('stat').textContent+='\nDRAW '+R.info.render.calls+'  TRI '+(R.info.render.triangles/1e3|0)+'k  carY '+S.y.toFixed(2)+'  gndY '+g.toFixed(2)+'  pen '+Math.max(0,g-S.y).toFixed(3)}},1000);
const rghT=tex(cv(256,256,g=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,256,256);for(let i=0;i<26;i++){const x=Math.random()*256,y=Math.random()*256,s=10+Math.random()*34,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(40,40,40,.85)');q.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=q;g.fillRect(x-s,y-s,2*s,2*s)}}));WMS.forEach(m=>{m.roughnessMap=rghT;m.needsUpdate=true});
$('mGo').addEventListener('click',()=>{if(!LS('ccSeen',0)){SV('ccSeen',1);setTimeout(()=>say('GAS + arrows: drive. EXIT: walk. Rain in Settings'),400)}});
FXON=1;
const WHL=[[.95,1.7],[-.95,1.7],[.95,-1.7],[-.95,-1.7]];Object.assign(S,{vpi:0,vro:0,vy:0,gp:null,flip:0});
function suspension(dt,ax,al){ax=Math.max(-25,Math.min(25,ax));al=Math.max(-50,Math.min(50,al));const gc=surf(S.x,S.z);
 if(Math.abs(S.ro)>1.25){S.flip+=dt;S.vy-=9.81*dt;S.y+=S.vy*dt;if(S.y<gc){S.y=gc;S.vy=0;S.vro*=.9;S.vx*=1-2*dt;S.vz*=1-2*dt}S.ro+=S.vro*dt;air=false;if(S.flip>2.5){S.ro=S.pi=S.vro=S.vpi=0;S.y=gc+.4;S.flip=0;S.gp=null}return}
 S.flip=0;const s=Math.sin(S.h),c=Math.cos(S.h),g=WHL.map(([x,z])=>surf(S.x+c*x+s*z,S.z-s*x+c*z)),gv=g.map((v,i)=>S.gp?Math.max(-8,Math.min(8,(v-S.gp[i])/dt)):0),n=Math.max(1,Math.ceil(dt*150)),h=dt/n;S.gp=g;let touch=0;
 for(let k=0;k<n;k++){let F=0,Tp=-ax*.35,Tr=al*.25;touch=0;WHL.forEach(([x,z],i)=>{const comp=g[i]-(S.y-z*Math.sin(S.pi)+x*Math.sin(S.ro))+.1;if(comp>0){const f=Math.max(0,24.5*comp-3.2*(S.vy-z*S.vpi+x*S.vro-gv[i]));F+=f;Tp-=f*z;Tr+=f*x;touch++}});
  S.vy+=(F-9.81)*h;S.y+=S.vy*h;const d=1-(touch?1.5:.2)*h;S.vpi=(S.vpi+Tp/1.44*h)*d;S.vro=(S.vro+Tr/.6*h)*d;S.pi=Math.max(-1,Math.min(1,S.pi+S.vpi*h));S.ro+=S.vro*h}
 let low=gc-.1;WHL.forEach(([x,z],i)=>low=Math.max(low,g[i]-.2+z*Math.sin(S.pi)-x*Math.sin(S.ro)));if(S.y<low){S.y=low;if(S.vy<-6)shake=Math.min(1,-S.vy/20);S.vy=Math.max(0,S.vy)}air=!touch}
const SK=160,sp3=new Float32Array(SK*3).fill(-999),sv=new Float32Array(SK*3),sl=new Float32Array(SK),skg=new T.BufferGeometry();skg.setAttribute('position',new T.BufferAttribute(sp3,3));const spk=new T.Points(skg,new T.PointsMaterial({color:0xffb030,size:.14,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));spk.frustumCulled=false;scene.add(spk);let ski=0;
function sparks(x,y,z,v){for(let i=0;i<30;i++){const k=ski++%SK,j=k*3;sp3[j]=x;sp3[j+1]=y;sp3[j+2]=z;sv[j]=(Math.random()-.5)*v*.6;sv[j+1]=Math.random()*v*.35;sv[j+2]=(Math.random()-.5)*v*.6;sl[k]=.9}}
const GRN=3200,bl=new T.BufferGeometry(),bp=[],bc=[];for(let i=0;i<5;i++){const a=i*1.3,x=Math.cos(a)*.2,z=Math.sin(a)*.2;bp.push(x-.04,0,z,x+.04,0,z,x*1.8,.3+.12*(i%3),z*1.8);bc.push(.12,.22,.06,.12,.22,.06,.45,.66,.2)}
bl.setAttribute('position',new T.Float32BufferAttribute(bp,3));bl.setAttribute('color',new T.Float32BufferAttribute(bc,3));bl.computeVertexNormals();
const wind={value:0},grm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
grm.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*2.2+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.3*position.y;');s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`gl_FragColor.rgb+=diffuseColor.rgb*pow(max(dot(normalize(vFW),vec3(${F3(su.x)},${F3(su.y)},${F3(su.z)})),0.),3.)*.7;\n#include <tonemapping_fragment>`)};
const grass=new T.InstancedMesh(bl,grm,GRN),gxz=new Float32Array(GRN*2).fill(1e9),dm=new T.Object3D();grass.frustumCulled=false;grass.userData.cull=1;scene.add(grass);dm.scale.setScalar(0);dm.updateMatrix();for(let i=0;i<GRN;i++)grass.setMatrixAt(i,dm.matrix);let gi=0;
function grassStep(p){const N=[0,1200,2200,3200][gfx];grass.count=N;if(!N)return;for(let k=0;k<70;k++){gi=(gi+1)%N;if(Math.abs(gxz[gi*2]-p.x)<45&&Math.abs(gxz[gi*2+1]-p.z)<45)continue;const x=p.x+Math.random()*88-44,z=p.z+Math.random()*88-44,r=nearRoad(x,z),y=surf(x,z),bad=(r&&r[0]<((r[2]&&r[2].hw)||10.2)+1.5)||y<1.2||BOX.some(b=>Math.abs(b.x-x)<b.hw+b.hd&&Math.abs(b.z-z)<b.hw+b.hd);gxz[gi*2]=x;gxz[gi*2+1]=z;dm.position.set(x,y-.04,z);dm.rotation.y=x*7;dm.scale.setScalar(bad?0:.7+Math.random()*.8);dm.updateMatrix();grass.setMatrixAt(gi,dm.matrix)}grass.instanceMatrix.needsUpdate=true}
const aoM=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}),BOX.length||1);BOX.forEach((b,i)=>{dm.position.set(b.x,surf(b.x,b.z)+.07,b.z);dm.rotation.y=Math.atan2(b.s,b.c);dm.scale.set(b.hw*3.4,1,b.hd*3.4);dm.updateMatrix();aoM.setMatrixAt(i,dm.matrix)});aoM.frustumCulled=false;scene.add(aoM);
const glare=new T.Sprite(new T.SpriteMaterial({map:tex(cv(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,245,210,1)');q.addColorStop(.15,'rgba(255,220,150,.45)');q.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=q;g.fillRect(0,0,128,128)})),blending:T.AdditiveBlending,depthWrite:false,fog:false}));glare.scale.setScalar(900);scene.add(glare);
{const c=skyT.image,g=c&&c.getContext&&c.getContext('2d');if(g){for(let i=0;i<60;i++){const x=Math.random()*c.width,y=c.height*(.14+Math.random()*.28);for(let j=0;j<9;j++){const r=c.height*(.012+Math.random()*.03),px=x+(Math.random()-.5)*r*7,py=y+(Math.random()-.5)*r,q=g.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(px-r,py-r,2*r,2*r)}}skyT.needsUpdate=true}}
T.ShaderChunk.dithering_fragment+='\n{vec3 gc=gl_FragColor.rgb;gc=mix(vec3(dot(gc,vec3(.299,.587,.114))),gc,1.14);gl_FragColor.rgb=(gc-.5)*1.07+.5;gl_FragColor.rgb*=vec3(1.03,1.,.97);}';
function mergeStatic(){const dyn=new Set([car,plg,...traffic.map(c=>c.m)]),G=new Map();scene.updateMatrixWorld(true);
 const walk=o=>{if(dyn.has(o)||!o.visible)return;if(o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!Array.isArray(o.material)&&!o.material.transparent&&o.geometry.attributes.position){const g=o.geometry;g.boundingSphere||g.computeBoundingSphere();if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<60){const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld),k=[o.material.uuid,Math.round(p.x/500),Math.round(p.z/500),o.castShadow,o.receiveShadow,Object.keys(g.attributes).sort()].join();G.has(k)||G.set(k,[]);G.get(k).push(o)}}o.children.forEach(walk)};
 scene.children.slice(0,WORLD_N).forEach(walk);
 G.forEach(L=>{if(L.length<3)return;const parts=L.map(m=>(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrixWorld)),out=new T.BufferGeometry();for(const n in parts[0].attributes){const A0=parts[0].attributes[n],arr=new A0.array.constructor(parts.reduce((a,g)=>a+g.attributes[n].array.length,0));let off=0;parts.forEach(g=>{arr.set(g.attributes[n].array,off);off+=g.attributes[n].array.length});out.setAttribute(n,new T.BufferAttribute(arr,A0.itemSize,A0.normalized))}const m=new T.Mesh(out,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;m.matrixAutoUpdate=false;scene.add(m);L.forEach(o=>o.parent.remove(o))})}
try{mergeStatic()}catch(e){console.warn('merge skipped',e)}
if(ENV)scene.environment=gfx>1?ENV:null;
const fx0=fx;fx=function(dt){fx0(dt);for(let k=0;k<SK;k++)if(sl[k]>0){const j=k*3,d=1-1.6*dt;sl[k]-=dt;sv[j]*=d;sv[j+2]*=d;sv[j+1]=sv[j+1]*d-9.81*dt;sp3[j]+=sv[j]*dt;sp3[j+1]+=sv[j+1]*dt;sp3[j+2]+=sv[j+2]*dt;if(sl[k]<=0)sp3[j+1]=-999}skg.attributes.position.needsUpdate=true;
 wind.value+=dt;grassStep(onFoot?PL:S);glare.position.copy(cam.position).addScaledVector(su,3000);$('sl').style.opacity=menuOn?0:Math.max(0,Math.min(.45,(Math.hypot(S.vx,S.vz)-30)/60));
 if(!v3On){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!(frames&1)}};
requestAnimationFrame(frame);
})();
