/* Verme Devorador, chefe do deserto: anéis blindados que se encaixam um no outro e uma
   boca redonda em pétalas, forrada de dentes finos como agulhas. É a mãe dos vermes de
   scripts/lib/deserto.cjs e usa as mesmas cores.
   As peças são malhas 3D pequenas, pintadas com profundidade e poucas cores, uma por
   direção: o jogo monta o corpo inteiro com elas (src/bosses/sandworm-sprites.js).
   Direção de uma peça: `th` é o ângulo na tela (y para baixo) e `f` o quanto ela aponta
   para quem olha, de -1 (de costas) a 1 (de frente). */
const {Tela,TRAMA}=require('./escultor.cjs'),{C}=require('./deserto.cjs');
const {sin,cos,PI,min,max,abs,floor:F,round:R,sqrt,hypot,atan2,ceil}=Math;
const TINTA='#0b0508',lim=(v,n)=>max(0,min(n,F(v))),mist=(a,b,k)=>a+(b-a)*k,tr=(x,y)=>TRAMA[(y&3)*4+(x&3)];
const cor=(rampa,v,x,y,g=.9)=>rampa[lim(v*rampa.length+tr(x,y)*g,rampa.length-1)];
const unit=v=>{const n=hypot(...v)||1;return v.map(k=>k/n)},LUZ=unit([-.14,-.8,.6]);
const acaso=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-F(v)};

class Cena{
 constructor(n,th,f){
  this.n=n;this.t=new Tela(n,n);this.z=new Float32Array(n*n).fill(-1e9);this.c=n/2;
  const k=sqrt(max(0,1-f*f)),c=cos(th),s=sin(th);
  this.A=[c*k,s*k,f];this.U=[-s,c,0];this.V=[this.A[1]*0-this.A[2]*c,this.A[2]*-s-0,this.A[0]*c+this.A[1]*s];
 }
 /* ax: ao longo do corpo · r: raio · a: volta em torno do eixo · w: desvio de lado. */
 lugar(ax,r,a,w=0){const {A,U,V}=this,c=cos(a),s=sin(a);return [0,1,2].map(i=>A[i]*ax+(U[i]*c+V[i]*s)*r+(V[i]*c-U[i]*s)*w)}
 tri(a,b,c,pinta){
  const n=this.n,q=[a,b,c].map(v=>[v.p[0]+this.c,v.p[1]+this.c,v.p[2]]),d=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(q[1][1]-q[0][1]);if(abs(d)<1e-6)return;
  for(let y=max(0,F(min(...q.map(v=>v[1]))));y<=min(n-1,ceil(max(...q.map(v=>v[1]))));y++)for(let x=max(0,F(min(...q.map(v=>v[0]))));x<=min(n-1,ceil(max(...q.map(v=>v[0]))));x++){
   const u=((x-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(y-q[0][1]))/d,v=((q[1][0]-q[0][0])*(y-q[0][1])-(x-q[0][0])*(q[1][1]-q[0][1]))/d,e=-.02;
   if(u<e||v<e||u+v>1-e)continue;const z=q[0][2]+(q[1][2]-q[0][2])*u+(q[2][2]-q[0][2])*v,k=y*n+x;if(z<=this.z[k])continue;
   const m=i=>a.k[i]+(b.k[i]-a.k[i])*u+(c.k[i]-a.k[i])*v,nn=unit([0,1,2].map(i=>a.n[i]+(b.n[i]-a.n[i])*u+(c.n[i]-a.n[i])*v)),frente=nn[2]>=0,h=pinta(m(0),m(1),frente?nn:nn.map(i=>-i),x,y,frente);
   if(h){this.z[k]=z;this.t.ponto(x,y,h)}
  }
 }
 /* Superfície fn(u,v) de 0 a 1; `pinta` recebe u, v, a normal virada para a tela e o lado. */
 malha(fn,nu,nv,pinta){
  const e=.004,g=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=fn(u,v),a=fn(min(1,u+e),v).map((k,q)=>k-fn(max(0,u-e),v)[q]),b=fn(u,min(1,v+e)).map((k,q)=>k-fn(u,max(0,v-e))[q]);g.push({p,k:[u,v],n:unit([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]])})}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=g[i*(nv+1)+j],b=g[(i+1)*(nv+1)+j],c=g[(i+1)*(nv+1)+j+1],d=g[i*(nv+1)+j+1];this.tri(a,b,c,pinta);this.tri(a,c,d,pinta)}
 }
 agulha(a,b,cs,grosso=1){const m=max(2,ceil(hypot(a[0]-b[0],a[1]-b[1])*1.4));for(let i=0;i<=m;i++){const k=i/m,p=a.map((v,q)=>v+(b[q]-v)*k),l=k<.5?grosso:1;for(let j=0;j<l;j++){const x=R(p[0]+this.c)+j,y=R(p[1]+this.c),q=y*this.n+x;if(x<0||y<0||x>=this.n||y>=this.n||p[2]+1.2<this.z[q])continue;this.z[q]=p[2]+1.2;this.t.ponto(x,y,cs[lim(k*cs.length,cs.length-1)])}}}
 /* Risco escuro onde uma peça passa na frente da outra, e contorno em volta de tudo. */
 fim(salto=4.2){
  const {n,z,t}=this,m=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;if(z[k]<-1e8)continue;for(const q of [k+1,k-1,k+n,k-n])if(z[q]>-1e8&&z[q]-z[k]>salto){m.push([x,y]);break}}
  for(const [x,y] of m)t.ponto(x,y,TINTA);return t.contorno(TINTA);
 }
}
const luz=n=>max(0,n[0]*LUZ[0]+n[1]*LUZ[1]+n[2]*LUZ[2]);
/* Couraça de um anel: duas fileiras de escamas largas, cada uma por cima da de trás,
   com a beirada gasta de areia e sombra embaixo. */
function placa(u,v,n,x,y,s,q=8){
 const l=luz(n);if(u>.965)return C.couro[0];
 let j=0,ante=-1,borda;for(;j<2;j++){borda=(j?.97:.52)-.13*(1-cos(PI*2*(v*q+(j+s&1)*.5)))*.5;if(u<borda)break;ante=borda}
 if(j===2)return cor(C.couro,l*.3,x,y);
 const i=F(v*q+(j+s&1)*.5+q)%q,h=acaso(i*7+s*13+j*31),d=borda-u,lado=((v*q+(j+s&1)*.5)%1+1)%1;
 if(ante>=0&&u-ante<.1)return C.placa[0];
 if(d<.085)return cor(C.areia,l*.8+.08,x,y,.7);
 if(d>.4&&min(lado,1-lado)<.06)return C.placa[0];
 const v0=l*.74+.05+(h-.5)*.16-d*.12;
 if(l>.88&&acaso(i*3+F(u*9)+s)>.62)return cor(C.areia,l*.56,x,y);
 return h>.58?cor(C.placa,v0+.14,x,y):cor(C.couro,v0,x,y);
}
/* Um anel do corpo. A beirada de trás abre por cima do anel seguinte. */
function anel(n,th,f,r,s=0){
 const q=new Cena(n,th,f),l=max(3,r*.44),raio=u=>r*(.9+.12*u-(u>.92?.09*(u-.92)/.08:0));
 q.malha((u,v)=>q.lugar(l*(1-u*2),raio(u),v*PI*2),8,max(14,R(r*1.3)),(u,v,m,x,y)=>placa(u,v,m,x,y,s,r>15?8:r>10?7:5));
 for(const [ax,k] of [[l,.9],[-l,.93]])q.malha((u,v)=>q.lugar(ax-(ax>0?-1:1)*(1-u)*r*.06,r*k*u,v*PI*2),2,14,(u,v,m,x,y)=>C.couro[u>.8?1:0]);
 if(s&1)for(let i=0;i<4;i++){const a=i*PI/2+.5+s;espinho(q,-l*.2,r*.95,a,r*.46,r*.13)}
 return q.fim(r*.24);
}
function espinho(q,ax,r,a,h,g){q.malha((u,v)=>{const k=g*(1-u);return q.lugar(ax-u*h*1.05+cos(v*PI*2)*k,r+u*h*.8,a,sin(v*PI*2)*k)},4,7,(u,v,m,x,y)=>u>.62?cor(C.dente,luz(m)*.8+.1,x,y):cor(C.placa,luz(m)*.9+.1,x,y))}
/* Ponta da cauda: três anéis miúdos e um ferrão curvo de osso. */
function cauda(n,th,f,r){
 const q=new Cena(n,th,f);
 q.malha((u,v)=>q.lugar(r*1.1-u*r*3.4,r*(1-u*.72)*(1+.12*(((u*4)%1)-.5)),v*PI*2),16,14,(u,v,m,x,y)=>placa((u*4)%1,v,m,x,y,F(u*4),5));
 q.malha((u,v)=>q.lugar(-r*2.2-u*r*2.2,r*.3*(1-u)*cos(v*PI*2)+sin(u*2)*r*.7,1.57,r*.3*(1-u)*sin(v*PI*2)),8,8,(u,v,m,x,y)=>cor(C.dente,luz(m)*.9+.1-u*.1,x,y));
 return q.fim(2.6);
}
const PETALAS=6;
/* Cabeça. ab: 0 fechada como broca · 1 aberta em flor · 1.3 escancarada. */
function cabeca(n,th,f,r,ab,gole=0){
 const q=new Cena(n,th,f),L=r*1.5,g=min(1,ab),raio=u=>r*(.92+.1*u-(u>.92?.08*(u-.92)/.08:0));
 q.malha((u,v)=>q.lugar(-r*.06-u*r*.8,raio(u),v*PI*2),9,28,(u,v,m,x,y)=>placa(u*2%1,v,m,x,y,F(u*2),8));
 for(let i=0;i<8;i++)espinho(q,-r*.2,r*.95,i*PI/4+.2,r*.52,r*.15);
 // Garganta: funil em degraus, que acende no fundo.
 const fundo=f>.55?1.3:.82,rg=k=>r*mist(.95,.2,k**.8);
 q.malha((u,v)=>q.lugar(-r*fundo*u,rg(u),v*PI*2),14,26,(u,v,m,x,y,fr)=>{const o=(u*7)%1,k=u*1.18-.06+(o>.78?-.16:0)+gole*max(0,.3-abs(u-gole))*1.6+sin(v*PI*2*9)*.03;return cor(C.boca,k*(.62+.4*g),x,y,1.1)});
 q.malha((u,v)=>q.lugar(-r*fundo,rg(1)*u,v*PI*2),2,12,(u,v,m,x,y)=>C.boca[u<.7?5:4]);
 for(const [k,m,h] of [[.03,24,.44],[.22,20,.38],[.42,16,.31],[.62,12,.22]])for(let i=0;i<m;i++){
  const a=(i+(m%3)*.5)/m*PI*2,l=h*r*(.82+.3*acaso(i+m)),w=rg(k)*.97;q.agulha(q.lugar(-r*fundo*k,w,a),q.lugar(-r*fundo*k+l*.42,w-l*.9,a),C.dente,k<.3&&i%2?2:1);
 }
 // Pétalas: placa dura por fora, carne e agulhas por dentro.
 const passo=24;
 for(let i=0;i<PETALAS;i++){
  const a=i/PETALAS*PI*2+PI/2,tab=[[0,r*.97]];let ax=0,rr=r*(.97+(i&1?.045:0));
  for(let j=1;j<=passo;j++){const u=(j-.5)/passo,b=ab<=1?mist(-.1-1.08*u,1.22-1.02*u,ab):mist(1.22-1.02*u,.85+.75*u,min(1,(ab-1)/.3));ax+=cos(b)*L/passo;rr+=sin(b)*L/passo;tab.push([ax,max(.02*r,rr)])}
  const em=u=>{const k=min(passo-1e-6,u*passo),j=F(k),m=k-j;return [mist(tab[j][0],tab[j+1][0],m),mist(tab[j][1],tab[j+1][1],m)]};
  const larg=(u,rx)=>min(r*.6*(1-u**2.6)**.7+.02*r,rx*.6+r*.03);
  const ponto=(u,v)=>{const [x,rx]=em(u),w=(v*2-1),l=larg(u,rx);return q.lugar(x,rx-w*w*r*.1*(1-u*.5),a,w*l)};
  q.malha(ponto,passo,8,(u,v,m,x,y,fr)=>{
   const w=abs(v*2-1),l=luz(m),fora=dentroFora(q,ponto,u,v,a,m);
   if(u>.9)return cor(C.dente,l*.7+.25,x,y);
   if(fora){if(w>.84)return cor(C.areia,l*.7+.06,x,y);const o=(u*5.2)%1;if(o<.13)return C.placa[0];if(w<.11)return cor(C.couro,l*.8+.28,x,y);return o>.8?cor(C.couro,l*.8+.02,x,y):cor(C.placa,l*.86+.12-(w>.6?.1:0),x,y)}
   const o=(u*6)%1;return cor(C.boca,.12+.34*l+.3*(1-u)*g-(o<.2?.1:0)+(w<.12?-.08:0),x,y);
  });
  if(ab>.2)for(let j=0;j<9;j++)for(const s of [-1,1]){
   const u=.1+j*.088,[x,rx]=em(u),[x2,r2]=em(min(1,u+.03)),l=larg(u,rx)*.7*s,t=unit([x2-x,r2-rx]),h=r*(.3-.012*j)*min(1,ab+.15); // para dentro da boca
   q.agulha(q.lugar(x+t[1]*r*.05,rx-t[0]*r*.05,a,l),q.lugar(x+t[1]*h+t[0]*h*.1,rx-t[0]*h+t[1]*h*.1,a,l*.82),C.dente);
  }
 }
 return q.fim(r*.24);
}
/* O lado de fora da pétala é o que aponta para longe do eixo quando ela está fechada. */
function dentroFora(q,ponto,u,v,a,m){
 const p=ponto(max(0,u-.03),v),b=ponto(min(1,u+.03),v),t=b.map((k,i)=>k-p[i]),lado=q.lugar(0,0,a,1),fora=[lado[1]*t[2]-lado[2]*t[1],lado[2]*t[0]-lado[0]*t[2],lado[0]*t[1]-lado[1]*t[0]],s=q.lugar(0,1,a),ref=fora[0]*s[0]+fora[1]*s[1]+fora[2]*s[2],e=q.A[0]*fora[0]+q.A[1]*fora[1]+q.A[2]*fora[2];
 // Com a pétala deitada para trás o produto com o raio some; o eixo decide.
 const tr=t[0]*s[0]+t[1]*s[1]+t[2]*s[2],ta=t[0]*q.A[0]+t[1]*q.A[1]+t[2]*q.A[2],sinal=(ta*ref-tr*e)>=0?1:-1;
 return (fora[0]*m[0]+fora[1]*m[1]+fora[2]*m[2])*sinal>0;
}
/* ═══ A areia em volta dele ═══ peças de 96x96 com o chão em y=72. */
const AN=96,AX=48,AY=72,BORDA='#2a140a';
const torrao=(q,x,y,a,b)=>q.bola(x,y,a,b,(X,Y,nx,ny)=>C.areia[lim((.36-ny*.36-nx*.1)*5+tr(R(X),R(Y))*1.1,4)]);
/* Relevo de areia: `alt(x,y)` diz a altura em cada ponto do chão. Pinta de trás para a frente,
   com a luz vindo de cima e da esquerda, então o morro de areia fica liso como duna. */
function relevo(t,alt,y0,y1,meia=44){
 t.peca('#4a2712',q=>{for(let gy=y0;gy<=y1;gy+=.5)for(let gx=-meia;gx<=meia;gx++){
  const h=alt(gx,gy);if(h<.9)continue;const dx=alt(gx+1,gy)-alt(gx-1,gy),dy=alt(gx,gy+1)-alt(gx,gy-1),x=AX+gx,y=R(AY+gy-h),v=.5-dx*.15+(dy<0?-dy*.02:-dy*.24)+min(.16,h*.014)+(tr(x,y)-.5)*.16;
  const c=C.areia[lim(v*5,4)];for(let j=y;j<=min(R(AY+gy),y+3);j++)q.ponto(x,j,c)}});
}
/* Beirada de areia que o corpo levanta em volta de si: k 0 atrás, 1 na frente. */
function gola(k,i,n){
 const t=new Tela(AN,AN),a=i/n*PI*2;
 const alt=(x,y)=>{const w=atan2(y/14,x/34),r=hypot(x/34,y/14),g=sin(w*4+a)*.5+sin(w*7-a+1)*.34+sin(w*13+a*2)*.2,m=(r-1-.06*g)/(r<1?.3:.34);return max(0,(9.4+3.2*g)*Math.exp(-m*m*1.6)+(r>1?.8*sin(r*26-a*1+w*3)*Math.exp(-m*m):0))};
 relevo(t,alt,k?0:-22,k?22:0);
 for(let j=0;j<13;j++){const u=(i/n+j*.31)%1,w=(j/13)*PI*(k?1:-1),x=AX+cos(w)*(33+u*11),y=AY+sin(w)*(14+u*4)-5-sin(u*PI)*(8+j%4*2.6);t.caixa(R(x),R(y),u<.5?2:1,1,C.areia[2+j%3])}
 return t;
}
/* Morro que corre por cima de quem passa por baixo da areia. */
function onda(i,n){
 const t=new Tela(AN,AN),a=i/n*PI*2;
 relevo(t,(x,y)=>{const w=atan2(y/16,x/38),r=hypot(x/38,y/16)*(1+.05*sin(w*5+a)+.04*sin(w*8-a));if(r>=1)return 0;return (1-r*r)**.8*(17+1.4*sin(x*.3+a))+.9*sin(r*17-a)*(1-r)},-19,19);
 for(let j=0;j<10;j++){const u=(i/n+j*.37)%1,w=j*2.4;t.caixa(R(AX+cos(w)*(10+u*28)),R(AY+sin(w)*(5+u*10)-14*(1-u)-sin(u*PI)*9),u<.5?2:1,1,C.areia[2+j%3])}
 return t;
}
/* Areia que explode para cima quando ele rompe o chão. */
function jorro(i,n){
 const t=new Tela(AN,AN),u=(i+.6)/n;
 t.peca('#4a2712',q=>{const l=[];for(let j=0;j<230;j++){const a=j*2.399,v=.45+.55*acaso(j),r=(4+28*acaso(j+9))*sqrt(u)*1.3,h=max(-2,(76*v*u*1.75-96*u*u)*(.72+.5*acaso(j+31))),s=(3.5-2.5*u)*(.4+.8*acaso(j+3));if(h<0&&u>.6)continue;l.push([AX+cos(a)*r,AY+sin(a)*r*.4-h,s,s*.86])}l.sort((p,o)=>p[1]-o[1]);for(const p of l)if(p[2]>.7)torrao(q,...p)});
 for(let j=0;j<44;j++){const a=j*1.7,r=(20+26*acaso(j+70))*sqrt(u),h=max(0,(60*u-58*u*u)*(.5+acaso(j+80)));t.caixa(R(AX+cos(a)*r),R(AY+sin(a)*r*.4-h),u<.5?2:1,2,C.areia[2+j%3])}
 return t;
}
/* Cratera: abre em rachaduras e fica como buraco por um tempo. */
function cova(i,n){
 const t=new Tela(AN,AN),u=(i+1)/n;
 for(let j=0;j<11;j++){let x=AX,y=AY,a=j/11*PI*2+acaso(j)*.4;const m=R(5+u*4);for(let k=0;k<m;k++){const d=4.2*(.7+.5*acaso(j*7+k));a+=(acaso(j*13+k)-.5)*.9;const X=x+cos(a)*d,Y=y+sin(a)*d*.62;if(k>1||u<.6){t.linha(x,y+1,X,Y+1,C.areia[2]);t.linha(x,y,X,Y,k<m/2?'#160906':'#3a1c0e',k<m/3&&u>.4?2:1)}x=X;y=Y}}
 if(u>.34)t.bola(AX,AY,30*u*.9,17*u*.9,(x,y,nx,ny)=>{const r=hypot(nx,ny);return r>.86?C.areia[ny<0?1:3]:r>.68?(ny<0?'#5a2f16':'#8a5a2b'):r>.4?'#2c140b':'#120705'});
 return t;
}
function poca(i,n){
 const t=new Tela(AN,AN),a=i/n*PI*2,V=['#12240a',...C.veneno,'#efffb0'];
 t.peca('#0c1606',q=>q.bola(AX,AY,27,15.5,(x,y,nx,ny)=>{const w=atan2(ny,nx),r=hypot(nx,ny)*(1+.1*sin(w*3+1)+.07*sin(w*5+a));if(r>.98)return null;return r>.84?V[1]:cor(V.slice(1,4),.5-ny*.3+.16*sin(nx*7+a)*sin(ny*6-a),x,y,.8)}));
 for(let j=0;j<6;j++){const u=(i/n+j*.37)%1,w=j*2.4,x=R(AX+cos(w)*15),y=R(AY+sin(w)*7.4),s=u<.75?1+R(u*2.4):0;if(s){t.bola(x,y-s*.4,s,s*.9,(X,Y,nx,ny)=>nx+ny<-.5?V[4]:V[2]);}else{t.ponto(x-3,y-2,V[3]);t.ponto(x+3,y-2,V[3]);t.ponto(x,y-4,V[4])}}
 return t;
}
function gota(i,n){
 const t=new Tela(AN,AN),a=i/n*PI*2,V=[...C.veneno,'#efffb0'];
 t.peca('#0c1606',q=>{q.bola(AX,AY,8+sin(a)*.9,8-sin(a)*.9,(x,y,nx,ny)=>cor(V,.42-ny*.34-nx*.2,x,y,.8));for(let j=0;j<3;j++)q.bola(AX+cos(a+j*2.1)*9,AY+sin(a+j*2.1)*7,2.4,2.2,(x,y,nx,ny)=>V[ny<0?2:0])});
 return t;
}
/* Redemoinho visto de cima: degraus de areia que giram para o fundo. */
const RW=232,RH=168;
function redemoinho(i,n){
 const t=new Tela(RW,RH),cx=RW/2,cy=RH/2;
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){
  const dx=(x-cx)/(RW/2-3),dy=(y-cy)/(RH/2-3),a=atan2(dy,dx),r=hypot(dx,dy)*(1+.05*sin(a*5+1)+.03*sin(a*9));if(r>1||r>.86&&(r-.86)/.14>tr(x,y)+.5)continue;
  const e=((a/(PI*2)*4+Math.log(r+.04)*2.3+i/n)%1+1)%1,p=1-r,parede=-dy/(hypot(dx,dy)||1);
  if(r<.13){t.ponto(x,y,r<.09?'#0c0504':'#1c0c08');continue}
  const v=.62-p*.52+parede*.12+(e<.1?-.26:e<.2?.24:(e-.5)*-.16);
  t.ponto(x,y,cor(['#1c0c08','#3a1c0e',...C.areia.slice(0,4)],v,x,y,.8));
 }
 for(let j=0;j<26;j++){const u=((j*.137+i/n*.12)%1),r=1-u*.86,a=j*2.4-u*5+i/n*PI/2*(1+u),x=cx+cos(a)*r*(RW/2-8),y=cy+sin(a)*r*(RH/2-8);t.caixa(R(x),R(y),j%3?2:3,2,C.areia[j%2?4:3]);t.caixa(R(x),R(y)+2,2,1,'#2a140a')}
 return t;
}
module.exports={anel,cauda,cabeca,gola,onda,jorro,cova,poca,gota,redemoinho,RW,RH,AN};
