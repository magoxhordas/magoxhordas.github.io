/* Talhe: esculpe o boneco como um volume só, em vez de empilhar bolas. Cada peça vira um relevo
   (altura de cada pixel na direção de quem olha); peças do mesmo grupo se fundem como músculo e os
   grupos se cobrem de verdade. A luz, a sombra que uma parte faz na outra e as dobras escuras saem
   do relevo pronto, em poucos tons chapados e sem pontilhado, que é o que dá cara de pixel art.
   Os pontos chegam no corpo [frente, esquerda, alto]; a vista é a de boneco.cjs. */
const {Tela,rgb}=require('./escultor.cjs'),{TINTA,soma,tira,norma,dot,mist,grampo}=require('./boneco.cjs');
const {sqrt,hypot,min,max,abs,floor:F,ceil,round:R}=Math,NADA=-1e6;
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const LUZ=norma([-.52,-.7,.5]),PLANO=hypot(LUZ[0],LUZ[1]),RAMPA=LUZ[2]/PLANO;
class Talhe{
 constructor(w,h,v){
  this.w=w;this.h=h;this.v=v;this.g=new Map();this.mats=[];this.fins=[];
  const o=v.p([0,0,0]),oz=v.z([0,0,0]),e=[[1,0,0],[0,1,0],[0,0,1]].map(q=>{const p=v.p(q);return [p[0]-o[0],p[1]-o[1],v.z(q)-oz]});
  this.o=[o[0],o[1],oz];this.lin=q=>[0,1,2].map(n=>e[0][n]*q[0]+e[1][n]*q[1]+e[2][n]*q[2]);
  this.tz=new Float32Array(w*h);this.ta=new Float32Array(w*h);this.tb=new Float32Array(w*h);
 }
 leva(p){const q=this.lin(p);return [q[0]+this.o[0],q[1]+this.o[1],q[2]+this.o[2]]}
 mat(m){let i=this.mats.indexOf(m);if(i<0){i=this.mats.length;this.mats.push(m)}return i}
 grupo(n){
  if(!this.g.has(n)){const N=this.w*this.h;this.g.set(n,{n,z:new Float32Array(N).fill(NADA),m:new Uint8Array(N),p:new Uint8Array(N),a:new Float32Array(N),b:new Float32Array(N),f:new Float32Array(N).fill(-1),dz:0})}
  return this.g.get(n);
 }
 /* Junta a peça pronta ao grupo; `k` é a maciez da emenda. */
 funde(g,cx,mat,parte,k,f=-1){
  const [x0,y0,x1,y1]=cx,m=this.mat(mat),{w,tz,ta,tb}=this;
  for(let y=max(0,y0);y<=min(this.h-1,y1);y++)for(let x=max(0,x0);x<=min(w-1,x1);x++){
   const i=y*w+x,z=tz[i];if(z<=NADA)continue;tz[i]=NADA;const zo=g.z[i],d=z-zo;
   if(zo<=NADA||d>0){g.m[i]=m;g.p[i]=parte;g.a[i]=ta[i];g.b[i]=tb[i];g.f[i]=f}
   g.z[i]=zo<=NADA?z:max(z,zo)+(k>abs(d)?(k-abs(d))**2/(4*k):0);
  }
 }
 limpa(cx){for(let y=max(0,cx[1]);y<=min(this.h-1,cx[3]);y++)this.tz.fill(NADA,y*this.w+max(0,cx[0]),y*this.w+min(this.w-1,cx[2])+1)}
 /* Membro: esferas ao longo de [[ponto, raio]…]. a = distância já andada, b = de um lado ao outro. */
 membro(grupo,pts,mat,{parte=1,k=4,dz=0}={}){
  const q=pts.map(([p,r])=>[...this.leva(p),r]),cx=[F(min(...q.map(e=>e[0]-e[3])))-1,F(min(...q.map(e=>e[1]-e[3])))-1,ceil(max(...q.map(e=>e[0]+e[3])))+1,ceil(max(...q.map(e=>e[1]+e[3])))+1];this.limpa(cx);
  let s=0;const {w,h,tz,ta,tb}=this;
  for(let n=0;n<q.length;n++){
   const A=q[n],Q=q[min(n+1,q.length-1)],L=hypot(Q[0]-A[0],Q[1]-A[1],Q[2]-A[2]),N=n===q.length-1?1:max(1,ceil(L/.7)),dx=Q[0]-A[0]||(n?A[0]-q[n-1][0]:0),dy=Q[1]-A[1]||(n?A[1]-q[n-1][1]:0),l=hypot(dx,dy)||1;
   for(let j=0;j<N;j++){
    const t=j/N,x=A[0]+(Q[0]-A[0])*t,y=A[1]+(Q[1]-A[1])*t,z=A[2]+(Q[2]-A[2])*t+dz,r=A[3]+(Q[3]-A[3])*t+.3,r2=r*r;
    for(let Y=max(0,ceil(y-r));Y<=min(h-1,F(y+r));Y++)for(let X=max(0,ceil(x-r));X<=min(w-1,F(x+r));X++){
     const u=X-x,v=Y-y,d=u*u+v*v;if(d>r2)continue;const e=z+sqrt(r2-d),i=Y*w+X;if(e>tz[i]){tz[i]=e;ta[i]=s+L*t+(u*dx+v*dy)/l;tb[i]=(u*dy-v*dx)/(l*r)}
    }
   }
   s+=L;
  }
  this.funde(this.grupo(grupo),cx,mat,parte,k);return this;
 }
 /* Massa: elipsoide pelo centro e três meios-eixos no corpo. a e b = posição sobre a pele (`ab` escolhe os eixos). */
 massa(grupo,c,eixos,mat,{parte=1,k=5,dz=0,ab=[1,2]}={}){
  const o=this.leva(c),M=eixos.map(e=>this.lin(e)),b1=M.map(e=>e[0]),b2=M.map(e=>e[1]),b3=M.map(e=>e[2]),rx=hypot(...b1),ry=hypot(...b2),cx=[F(o[0]-rx)-1,F(o[1]-ry)-1,ceil(o[0]+rx)+1,ceil(o[1]+ry)+1];this.limpa(cx);
  const c11=dot(b1,b1),c12=dot(b1,b2),c22=dot(b2,b2),det=c11*c22-c12*c12||1e-6,n=norma(cruz(b1,b2)),bn=dot(b3,n),sn=bn<0?-1:1,{w,h,tz,ta,tb}=this;
  for(let y=max(0,cx[1]);y<=min(h-1,cx[3]);y++)for(let x=max(0,cx[0]);x<=min(w-1,cx[2]);x++){
   const dx=x-o[0],dy=y-o[1],p=(c22*dx-c12*dy)/det,q=(c11*dy-c12*dx)/det,s=[0,1,2].map(e=>p*b1[e]+q*b2[e]),r=1-dot(s,s);if(r<0)continue;
   const m=sqrt(r)*sn,i=y*w+x;for(let e=0;e<3;e++)s[e]+=n[e]*m;tz[i]=o[2]+dot(b3,s)+dz;if(typeof ab==='function')[ta[i],tb[i]]=ab(s);else{ta[i]=s[ab[0]];tb[i]=s[ab[1]]}
  }
  this.funde(this.grupo(grupo),cx,mat,parte,k);return this;
 }
 /* Face chata: centro e dois meios-lados. `f` é a claridade fixa; `corta(a,b)` lasca os cantos. */
 face(grupo,c,A,Q,mat,f,{parte=1,dz=0,corta=null}={}){
  const o=this.leva(c),a=this.lin(A),b=this.lin(Q),det=a[0]*b[1]-a[1]*b[0];if(abs(det)<.5)return this;
  const ex=abs(a[0])+abs(b[0]),ey=abs(a[1])+abs(b[1]),cx=[F(o[0]-ex)-1,F(o[1]-ey)-1,ceil(o[0]+ex)+1,ceil(o[1]+ey)+1];this.limpa(cx);
  for(let y=max(0,cx[1]);y<=min(this.h-1,cx[3]);y++)for(let x=max(0,cx[0]);x<=min(this.w-1,cx[2]);x++){
   const dx=x-o[0],dy=y-o[1],p=(dx*b[1]-dy*b[0])/det,q=(dy*a[0]-dx*a[1])/det;if(abs(p)>1.02||abs(q)>1.02||corta?.(p,q))continue;
   const i=y*this.w+x;this.tz[i]=o[2]+a[2]*p+b[2]*q+dz;this.ta[i]=p;this.tb[i]=q;
  }
  this.funde(this.grupo(grupo),cx,mat,parte,0,f);return this;
 }
 /* Superfície solta, ponto a ponto: `fn(a,b)` devolve [ponto no corpo, claridade]. */
 pano(grupo,na,nb,fn,mat,{parte=1,dz=0}={}){
  const g=this.grupo(grupo),m=this.mat(mat);
  for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){const q=fn(i/na*2-1,j/nb);if(!q)continue;const [x,y,z]=this.leva(q[0]),X=R(x),Y=R(y);if(X<0||Y<0||X>=this.w||Y>=this.h)continue;const n=Y*this.w+X;if(z+dz>=g.z[n]){g.z[n]=z+dz;g.m[n]=m;g.p[n]=parte;g.a[n]=i/na*2-1;g.b[n]=j/nb;g.f[n]=q[1]}}
  return this;
 }
 /* Detalhe pintado por cima, no pixel onde o ponto do corpo cai, se nada estiver na frente dele. */
 fim(p,fn,folga=5){this.fins.push([p,fn,folga]);return this}
 visivel(p,folga=5){const [x,y,z]=this.leva(p),X=R(x),Y=R(y);return X>=0&&Y>=0&&X<this.w&&Y<this.h&&this.Z[Y*this.w+X]<=z+folga?[X,Y]:null}
 talha({contorno=TINTA}={}){
  const {w,h}=this,N=w*h,Z=this.Z=new Float32Array(N).fill(NADA),G=new Int8Array(N).fill(-1),gs=[...this.g.values()],tom=new Int8Array(N).fill(-1),t=new Tela(w,h);
  gs.forEach((g,n)=>{for(let i=0;i<N;i++)if(g.z[i]>NADA&&g.z[i]>Z[i]){Z[i]=g.z[i];G[i]=n}});
  let topo=h,base=0;for(let i=0;i<N;i++)if(G[i]>=0){const y=F(i/w);topo=min(topo,y);base=max(base,y)}
  const val=new Float32Array(N);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x;if(G[i]<0)continue;const g=gs[G[i]],m=this.mats[g.m[i]],z=Z[i];let v;
   if(g.f[i]>=0)v=g.f[i];
   else{
    const e=g.z[i-1],d=g.z[i+1],c=g.z[i-w],b=g.z[i+w],gx=e>NADA&&d>NADA?(d-e)/2:e>NADA?z-e-2:d>NADA?d-z+2:0,gy=c>NADA&&b>NADA?(b-c)/2:c>NADA?z-c-2:b>NADA?b-z+2:0;
    const n=norma([-gx,-gy,1.15]);v=.4+dot(n,LUZ)*.57;if(n[0]>.62&&n[1]>-.1)v+=.1; // contraluz na beirada
   }
   // Sombra que as partes altas jogam nas de trás, e escuro nos cantos fundos.
   let s=0;for(let q=2;q<=20;q+=2){const X=R(x+LUZ[0]/PLANO*q),Y=R(y+LUZ[1]/PLANO*q);if(X<0||Y<0||X>=w||Y>=h)break;const e=Z[Y*w+X];if(e>z+q*RAMPA+2.4&&e<z+q*RAMPA+34){s=1;break}}
   let o=0;for(const [X,Y] of [[5,0],[-5,0],[0,5],[0,-5],[3,3],[-3,3],[3,-3],[-3,-3]]){const u=x+X,r=y+Y;if(u<0||r<0||u>=w||r>=h)continue;const e=Z[r*w+u];if(e>NADA)o+=max(0,min(9,e-z-1.5))}
   v-=s*(m.sombra??.2)+min(.2,o*.006)+(y-topo)/(base-topo||1)*(m.chao??.1)-.03;
   if(m.det)v=m.det({v,a:g.a[i],b:g.b[i],x,y,z,sombra:s})??v;
   val[i]=v;tom[i]=grampo(v*m.cs.length,m.cs.length-1);
  }
  // Tira pixels soltos: cada mancha de cor precisa de vizinho.
  for(let passe=0;passe<3;passe++){const a=tom.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x;if(G[i]<0||gs[G[i]].f[i]>=0)continue;const g=gs[G[i]],c={};let igual=0,mais=-1;
   for(const d of [-1,1,-w,w,-w-1,-w+1,w-1,w+1]){const j=i+d;if(G[j]!==G[i]||g.m[j]!==g.m[i])continue;if(a[j]===a[i])igual++;c[a[j]]=(c[a[j]]||0)+1;if(mais<0||c[a[j]]>c[mais])mais=a[j]}
   if(mais>=0&&(igual<2||igual<3&&c[mais]>=5))tom[i]=mais;
  }}
  for(let i=0;i<N;i++)if(G[i]>=0){const g=gs[G[i]],m=this.mats[g.m[i]],x=i%w,y=F(i/w);if(tom[i]<0)tom[i]=2;t.ponto(x,y,m.pinta?.({a:g.a[i],b:g.b[i],tom:tom[i],v:val[i],x,y,parte:g.p[i]})||m.cs[tom[i]])}
  // Dobras: linha escura do lado de trás onde uma parte cobre a outra, e na divisa das placas.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x;if(G[i]<0)continue;const g=gs[G[i]],m=this.mats[g.m[i]];let q=0;
   for(const d of [-1,1,-w,w]){const j=i+d;if(G[j]<0)continue;const s=Z[j]-Z[i];if(G[j]!==G[i])q=max(q,s>7?3:s>1.2?2:0);else if(g.p[j]!==g.p[i]&&g.f[i]<0)q=max(q,s>=0&&(s>.3||d===1||d===w)?1.5:0);else if(s>5.5&&g.f[i]<0)q=max(q,2)}
   if(q)t.ponto(x,y,q>=3?TINTA:q>=2?m.linha||m.cs[0]:m.dobra||m.cs[1]);
  }
  for(const [p,fn,folga] of this.fins){const q=this.visivel(p,folga);if(q)fn(t,q[0],q[1])}
  if(contorno)t.contorno(contorno);return t;
 }
}
module.exports={Talhe,cruz,LUZ};
