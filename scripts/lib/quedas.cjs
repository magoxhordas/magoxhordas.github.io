/* Ferramentas das quedas dos chefes. Cada queda é montada com o próprio desenho do chefe: ele é cortado
   em peças, e cada peça voa, gira, quica e assenta sozinha. Nada aqui borra: girar escolhe a cor que mais
   aparece debaixo de cada pixel e refaz o contorno. O tempo é sempre em segundos. */
const path=require('node:path'),{Tela}=require('./escultor.cjs'),lePng=require('./png-le.cjs');
const {sin,cos,PI,round:R,floor:F,min,max,abs:A,hypot,sqrt}=Math,raiz=path.join(__dirname,'../..');
// Lado do quadro e onde ficam o meio do corpo e o chão.
const L=176,H=136,CX=88,CHAO=118,NANQUIM='#000000';
const sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)};
const faixa=(t,a,b)=>max(0,min(1,(t-a)/(b-a))),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k;
const nova=(w=L,h=H)=>new Tela(w,h),abre=arq=>lePng(path.join(raiz,arq));
const cor=(q,x,y)=>{const i=(y*q.w+x)*4;return x<0||y<0||x>=q.w||y>=q.h||q.d[i+3]<128?null:[q.d[i],q.d[i+1],q.d[i+2],255]};
function cada(q,f){for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const c=cor(q,x,y);if(c)f(x,y,c)}}
/* Troca as cores: f(c,x,y) devolve a cor nova, a mesma ou null para apagar. */
function tinge(q,f){const t=new Tela(q.w,q.h);cada(q,(x,y,c)=>{const n=f(c,x,y);if(n)t.ponto(x,y,n)});return t}
/* Um pedaço solto: guarda o próprio desenho e onde estava o meio dele. */
function pedaco(q){
 const m=q.limites();if(m.r<0)return null;const w=m.r-m.l+1,h=m.b-m.t+1;
 return {q:q.recorte(m.l,m.t,w,h),x:m.l+(w-1)/2,y:m.t+(h-1)/2,w,h};
}
/* Corta o desenho em partes. Cada parte é uma lista de retângulos [x0,y0,x1,y1] ou de testes (x,y,cor);
   a primeira que pega o pixel fica com ele e o que sobra vira `resto`. */
function corta(q,partes){
 const nomes=Object.keys(partes),t=Object.fromEntries([...nomes,'resto'].map(n=>[n,new Tela(q.w,q.h)]));
 cada(q,(x,y,c)=>{
  const n=nomes.find(n=>partes[n].some(p=>typeof p==='function'?p(x,y,c):x>=p[0]&&x<=p[2]&&y>=p[1]&&y<=p[3]))||'resto';t[n].ponto(x,y,c);
 });
 return Object.fromEntries(Object.entries(t).map(([n,v])=>[n,pedaco(v)]).filter(([,v])=>v));
}
/* Parte o desenho em n cacos de tamanhos parecidos. */
function estilhaca(q,n,s=1){
 const px=[];cada(q,(x,y)=>px.push([x,y]));const c=[];
 for(let i=0;i<n;i++){let m=null;for(let j=0;j<14;j++){const p=px[F(sorte(i*31+j,s)*px.length)],d=min(99,...c.map(o=>hypot(o[0]-p[0],o[1]-p[1])));if(!m||d>m.d)m={p,d}}c.push(m.p)}
 const t=c.map(()=>new Tela(q.w,q.h));
 cada(q,(x,y,k)=>{let b=0,e=1e9;c.forEach((o,i)=>{const d=hypot(o[0]-x,(o[1]-y)*1.1)+sorte(x>>1,(y>>1)+i)*1.2;if(d<e){e=d;b=i}});t[b].ponto(x,y,k)});
 return t.map(pedaco).filter(Boolean);
}
/* Põe um pedaço girado com o meio em (x,y). Positivo gira no sentido do relógio. */
function poe(t,p,x,y,ang=0,{contorno=NANQUIM,vira=false,fx=1,fy=1,mexe}={}){
 const {q}=p,r=Math.ceil(hypot(p.w*fx,p.h*fy)/2)+2,l=new Tela(r*2+1,r*2+1),c=cos(ang),s=sin(ang),X=R(x-(p.w%2?0:.5)),Y=R(y-(p.h%2?0:.5)),mx=(p.w-1)/2,my=(p.h-1)/2,dx=p.w%2?0:.5,dy=p.h%2?0:.5,SUB=ang||fx!==1||fy!==1?[-.33,0,.33]:[0];
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  const v=new Map();let nada=0,melhor=null,mais=0;
  for(const a of SUB)for(const b of SUB){
   const u=i+a-dx,w=j+b-dy,ux=(u*c+w*s)/fx,uy=(-u*s+w*c)/fy,k=cor(q,R(mx+(vira?-ux:ux)),R(my+uy));
   if(!k){nada++;continue}const n=k[0]<<16|k[1]<<8|k[2],z=(v.get(n)||0)+1;v.set(n,z);if(z>mais){mais=z;melhor=k}
  }
  if(melhor&&nada<=(SUB.length>1?4:0))l.ponto(i+r,j+r,mexe?mexe(melhor,i,j):melhor);
 }
 if(contorno)l.contorno(contorno);
 t.colar(l,X-r,Y-r);return t;
}
/* Voo com peso: sai de (x0,y0), sobe `alto`, cai em (x1,y1) em `dur` e quica com altura `quica`. */
function voo(t,{t0=0,dur=.5,x0,y0,x1=x0,y1,alto=0,quica=0,rola=0,a0=0,a1=0}){
 const s=t-t0;if(s<=0)return {x:x0,y:y0,ang:a0,k:0,parado:true};
 const ra=sqrt(alto),rb=sqrt(max(0,alto+y1-y0)),g=(ra+rb)**2,v=-2*ra*(ra+rb),saltos=[];
 for(let h=quica;h>=1;h*=.34)saltos.push([h,.075*sqrt(h)*2]);const total=dur+saltos.reduce((n,o)=>n+o[1],0),ang=mist(a0,a1,min(1,s/total)**.85);
 if(s<dur){const k=s/dur;return {x:mist(x0,x1,k),y:y0+v*k+g*k*k,ang,k}}
 let u=s-dur;const resto=max(.001,total-dur),x=x1+rola*(1-(1-min(1,u/resto))**2);
 for(const [h,d] of saltos){if(u<d)return {x,y:y1-4*h*(u/d)*(1-u/d),ang,k:1,bateu:true};u-=d}
 return {x,y:y1,ang:a1,k:1,bateu:true,assentou:true};
}
/* Poeira rente ao chão, que corre para os dois lados. Pinta antes do corpo. */
function poeira(t,x,k,larg=24,cores=['#c9b392','#8f7a64','#5d4f4a'],{y=CHAO,forca=1,s=0}={}){
 if(k<=0||k>=1)return;const e=1-(1-k)**2;
 for(let i=0;i<12;i++){
  const l=i%2?1:-1,cx=x+l*(larg*(.5+.5*sorte(i,s))*(.5+.65*e)),cy=y-1-sorte(i,s+3)*9*e*forca,r=(2+sorte(i,s+5)*2.6)*(1-k*.78)*forca;
  for(let b=-5;b<=5;b++)for(let a=-6;a<=6;a++){const q=hypot(a*.72,b)/r;if(q>1||(k>.4&&(R(cx)+a+R(cy)+b&1)))continue;t.ponto(cx+a,min(y,cy+b),cores[q<.5&&b<=0?0:q<.8?1:2])}
 }
}
/* Fumaça que sobe torcendo, em pufes que murcham. */
function fumaca(t,x,y,k,{n=6,alto=34,larg=6,cores=['#8d8a96','#5c5868','#38343f'],s=0,raio=3}={}){
 for(let i=0;i<n;i++){const j=(k*1.25-sorte(i,s)*.25-i/n*.35)/.65;if(j<=0||j>=1)continue;
  const cx=x+sin(j*5+i*2.1+s)*larg*j+(sorte(i,s+1)-.5)*larg,cy=y-j*alto*(.6+.4*sorte(i,s+2)),r=raio*(.45+.9*sin(min(1,j*1.35)*PI*.62))*(1-j*.45);
  for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const q=hypot(a,b*1.1)/r;if(q>1||(j>.55&&(R(cx)+a+R(cy)+b&1)))continue;t.ponto(cx+a,cy+b,cores[a+b<-r*.35?0:q<.72?1:2])}}
}
/* Faíscas em leque, cada uma na sua hora. */
function faiscas(t,x,y,k,{n=12,raio=26,cores,s=0,de=0,ate=PI*2,cai=0}){
 for(let i=0;i<n;i++){const j=(k-sorte(i,s+2)*.35)/.65;if(j<=0||j>=1)continue;
  const a=mist(de,ate,sorte(i,s)),d=raio*(.35+.85*sorte(i,s+1))*(1-(1-j)**2),l=(1-j)*4+.6,c=min(cores.length-1,F(j*cores.length)),X=x+cos(a)*d,Y=y+sin(a)*d*.85+cai*j*j;
  t.linha(X,Y,X-cos(a)*l,Y-sin(a)*l*.85,cores[min(cores.length-1,c+1)]);t.ponto(X,Y,cores[c])}
}
/* Brilho de quatro pontas, no metal. */
function brilho(t,x,y,k,cores=['#ffffff','#ffe9a8']){
 if(k<=0||k>=1)return;const r=R(4*sin(k*PI));for(let i=-r;i<=r;i++){t.ponto(x+i,y,cores[A(i)<r*.5?0:1]);t.ponto(x,y+i,cores[A(i)<r*.5?0:1])}t.ponto(x,y,cores[0]);
}
/* Sombra no chão, em linhas. */
function sombra(t,x,rx,ry=3,y=CHAO+1,c='#0a0d1a'){if(rx<1)return;for(let j=-ry;j<=ry;j++){const l=R(rx*sqrt(max(0,1-(j/(ry+.6))**2)));for(let i=-l;i<=l;i++)t.ponto(x+i,y+j,[...hexa(c),90])}}
const hexa=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
module.exports={Tela,L,H,CX,CHAO,NANQUIM,sorte,faixa,suave,mist,nova,abre,cor,cada,tinge,pedaco,corta,estilhaca,poe,voo,poeira,fumaca,faiscas,brilho,sombra,hexa};
