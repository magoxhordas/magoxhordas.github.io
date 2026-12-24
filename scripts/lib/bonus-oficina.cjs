/* As animações dos bônus do Ferreiro, quadro a quadro: a sarça dos Espinhos, a descarga do Trovão,
   o rastro do Solado de Ferro, a bigorna da Arma de Partida e o saco do Crédito.
   Cada peça devolve {q: quadros, ax, ay}; ax e ay são o ponto que fica no pé (ou no meio) do dono. */
const {Tela,TRAMA}=require('./escultor.cjs');
const {sin,cos,PI,round:R,floor:F,min,max,abs,hypot,sqrt,atan2}=Math;
const TINTA='#070b16',sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)},mist=(a,b,k)=>a+(b-a)*k,um=v=>max(0,min(1,v));
const serie=(n,w,h,fn)=>Array.from({length:n},(_,i)=>{const t=new Tela(w,h);fn(t,i,n>1?i/(n-1):0);return t});
/* Some aos pedaços: apaga pontos soltos conforme k vai de 0 a 1. */
function desfaz(t,k,s=1){if(k<=0)return t;for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++)if(sorte(F(x/2)*3.1+F(y/2)*17.7,s)<k)t.d[(y*t.w+x)*4+3]=0;return t}
/* Curva suave pelos pontos de controle. */
function curva(p,u){
 u=um(u)*(p.length-1);const j=min(p.length-2,F(u)),f=u-j,q=[p[max(0,j-1)],p[j],p[j+1],p[min(p.length-1,j+2)]];
 return [0,1].map(e=>.5*(2*q[1][e]+(q[2][e]-q[0][e])*f+(2*q[0][e]-5*q[1][e]+4*q[2][e]-q[3][e])*f*f+(3*q[1][e]-q[0][e]-3*q[2][e]+q[3][e])*f**3));
}
/* Lasca de duas pontas. */
function lasca(t,x,y,a,comp,larg,cor){
 const c=cos(a),s=sin(a);if(larg<1){t.linha(x-c*comp/2,y-s*comp/2,x+c*comp/2,y+s*comp/2,cor);return}
 t.poli([x-c*comp/2,y-s*comp/2,x-s*larg,y+c*larg,x+c*comp/2,y+s*comp/2,x+s*larg,y-c*larg],cor);
}

/* ═══ Talismã de Espinhos ═══ */
const GALHO=['#0c1a14','#16321f','#28572b','#4b8538','#8dba52','#d8eea0'],SECO=['#17120f','#33241a','#573c26','#7d5c38','#a98a56','#d6bf8a'],ROSA=['#3a0a18','#7a1428','#c42a3c','#f0605a','#ffc4a4'];
function galho(t,c,r,ponta,n,rampa,longo=1){
 if(c.length<3)return;const raio=i=>mist(r,ponta,i/(c.length-1));
 t.peca(TINTA,q=>{
  for(let j=1;j<=n;j++){const i=min(c.length-2,R(j/(n+.6)*(c.length-1)));if(i<1)continue;
   const [x,y]=c[i],[a,b]=c[i-1],d=hypot(x-a,y-b)||1,dx=(x-a)/d,dy=(y-b)/d,s=j%2?1:-1,nx=-dy*s,ny=dx*s,w=raio(i),h=(w*.9+4.4)*longo,X=x+nx*(w+h)+dx*2.6,Y=y+ny*(w+h)+dy*2.6;
   q.poli([x-dx*2.6,y-dy*2.6,X,Y,x+dx*2.6,y+dy*2.6],(u,v)=>hypot(u-x,v-y)>w+h*.45?'#fff1b8':'#b9954a');q.linha(x+nx*w,y+ny*w,X,Y,'#e6c878');q.ponto(X,Y,'#fffbe0')}
  q.tubo(c.map(([x,y],i)=>[x,y,raio(i)]),rampa,{grao:.12,claro:.04});
 });
}
function rosa(t,x,y,r){
 t.peca(TINTA,q=>{for(let j=0;j<5;j++){const a=j*1.257-1.2;q.bola(x+cos(a)*r*.62,y+sin(a)*r*.55,r*.62,r*.55,ROSA)}q.bola(x,y,r*.55,r*.5,ROSA,{claro:.18})});
 t.linha(x-r*.3,y,x+r*.2,y-r*.3,ROSA[1]);t.ponto(x-1,y-1,ROSA[4]);
}
const folhaVerde=(t,x,y,a,cor=GALHO)=>t.peca(TINTA,q=>q.bola(x,y,2.7,1.4,cor,{giro:a}));
/* Raízes rasgam o chão e atravessam quem bateu. Duas camadas: atrás e na frente do inimigo. */
const RAIZES=[
 {f:0,p:[[-9,-4],[-19,-16],[-15,-33],[-3,-46]],r:3.2,e:4},{f:0,p:[[9,-4],[19,-15],[17,-30],[5,-41]],r:3.1,e:4},
 {f:1,p:[[-15,2],[-21,-7],[-14,-17],[1,-20]],r:3.1,e:3},{f:1,p:[[14,3],[21,-5],[17,-14],[7,-19]],r:3,e:3}
];
function raizes(frente){
 const CX=48,CY=78,cresce=[.24,.66,1.06,1,1,1,1,.92,.78],desce=[0,0,0,0,0,0,7,22,42];
 return {ax:CX,ay:CY,q:serie(9,96,96,(t,i)=>{
  RAIZES.forEach((o,j)=>{if(o.f!==frente)return;
   const g=min(1,cresce[i]*(1-(j%3)*.07*(i<2))),n=22,c=[],z=i===2?1.07:1;
   for(let k=0;k<=n*g;k++){const [x,y]=curva(o.p,k/n);c.push([CX+x,CY+y*z+desce[i]])}
   galho(t,c,o.r,.7,o.e,i>6?SECO:GALHO);
   if(i>2&&i<7){const [x,y]=c[R(c.length*(.45+j*.06))];if(j%2)rosa(t,x,y,[0,0,0,2,2.8,3.3,3.3][i]);else for(const s of [-1,1])folhaVerde(t,x+s*4,y+s*2,s*.6)}
  });
  if(desce[i])for(let y=CY+(frente?9:0);y<96;y++)for(let x=0;x<96;x++)t.d[(y*96+x)*4+3]=0;
  if(frente){
   // Terra jogada para cima e o buraco que fica.
   for(let j=0;j<9;j++){const a=-PI*(.12+.76*sorte(j,3)),v=16+20*sorte(j,5),k=(i+.6)/4;if(k>1)continue;const x=CX+cos(a)*v*k*1.5,y=CY+2+sin(a)*v*2.4*k+k*k*42;t.peca(TINTA,q=>q.bola(x,y,1.6+sorte(j,8)*1.6,1.4+sorte(j,9),['#2a1b16','#4f3524','#7d5939','#b58a58']))}
   if(i>4)for(let j=0;j<6;j++){const k=(i-4)/4,x=CX-18+j*7+sin(k*5+j)*4,y=CY-28+j%3*8+k*26;if(k<.95)j%2?folhaVerde(t,x,y,k*4+j):t.bola(x,y,1.7,1,ROSA,{giro:k*4+j})}
  }else for(let j=0;j<4;j++){const [a,b]=[[-9,-4],[9,-4],[-15,2],[14,3]][j];if(i<8)t.peca(null,q=>q.bola(CX+a,CY+b+1,5,2.1,['#0a0d18','#141626','#2a1f22'],{claro:-.2}))}
 })};
}
/* Sarça que se enrola no corpo de quem levou o golpe e dispara para o lado do agressor (+x). */
function sarca(frente){
 const CX=40,CY=48;
 return {ax:CX,ay:CY,q:serie(8,86,92,(t,i)=>{
  const g=[.38,.78,1,1,1,1,1,1][i],longo=[.2,.4,.7,1.35,1.15,1,.8,.6][i],cai=[0,0,0,0,0,2,9,20][i],n=70,volta=1.62*2*PI,lista=[];
  for(let k=0;k<=n*g;k++){const u=k/n,a=u*volta+.5,rx=mist(16,13,u),s=sin(a);lista.push({x:CX+cos(a)*rx,y:CY+22-u*36+s*5+cai,s,u,a})}
  let trecho=[];const solta=()=>{if(trecho.length>2)galho(t,trecho.map(o=>[o.x,o.y]),1.9,1.5,max(1,F(trecho.length/8)),i>5?SECO:GALHO,.75);trecho=[]};
  for(const o of lista){if((o.s>0)===Boolean(frente)&&!(i>5&&sorte(F(o.u*9),i)<(i-5)*.34))trecho.push(o);else solta()}solta();
  if(frente&&i>1&&i<7)for(let j=0;j<5;j++){
   // Ferrões compridos, em leque, só do lado do agressor.
   const a=-.9+j*.45,x=CX+cos(a)*12,y=CY+4+sin(a)*19,l=(j%2?18:13)*longo,X=x+cos(a)*l,Y=y+sin(a)*l*.8;if(l<6)continue;
   t.peca(TINTA,q=>q.poli([x-sin(a)*2.5,y+cos(a)*2.5,X,Y,x+sin(a)*2.5,y-cos(a)*2.5],(u,v)=>{const k=hypot(u-x,v-y)/l,claro=(u-x)*sin(a)-(v-y)*cos(a)>0;return k>.6?(claro?'#fffbe0':'#e6c878'):k>.3?(claro?'#d9b368':'#9a7436'):claro?GALHO[4]:GALHO[2]}));
   if(i===3)for(const s of [-.3,.3])t.linha(X+cos(a+s)*3,Y+sin(a+s)*3,X+cos(a+s)*7,Y+sin(a+s)*7,'#fff4c0');
  }
  if(frente&&i>4)for(let j=0;j<5;j++){const k=(i-4)/4;folhaVerde(t,CX-20+j*10+sin(j+k*6)*4,CY+j%3*8-16+k*30,j+k*5,j%2?GALHO:SECO)}
 })};
}

/* ═══ Talismã do Trovão ═══ */
const FIO=['#ffffff','#cfeeff','#6fbcff','#3a66d8','#1c2a78'];
function arco(t,x,y,u,v,s,w=1,desvio=.24,forte=1){
 const d=hypot(u-x,v-y)||1,n=max(3,R(d/6)),nx=-(v-y)/d,ny=(u-x)/d,p=[x,y];
 for(let i=1;i<n;i++){const z=(sorte(i,s)*2-1)*min(9,d*desvio)*sin(PI*i/n)**.5;p.push(x+(u-x)*i/n+nx*z,y+(v-y)*i/n+ny*z)}p.push(u,v);
 if(forte){for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])t.traco(p.map((q,i)=>q+(i&1?b:a)),FIO[w>1?3:4],w)}
 t.traco(p,FIO[w>1?1:2],w);if(w>1)t.traco(p,FIO[0],1);return p;
}
/* Carga: faíscas saltam do corpo para fora e voltam, quando o raio está perto. */
function carga(nivel){
 const CX=36,CY=46;
 return {ax:CX,ay:CY,q:serie(6,72,92,(t,i)=>{
  const n=nivel?5:2;
  for(let j=0;j<n;j++){
   const l=(i+j)%2?1:-1,x=CX+l*(5+8*sorte(i*5+j,1)),y=CY-30+48*sorte(i*5+j,2),u=x+l*(8+(nivel?11:6)*sorte(i*5+j,3)),v=y-9+10*sorte(i*5+j,4),w=x+l*(2+5*sorte(i,j)),z=y+11+7*sorte(i*5+j,5);
   arco(t,x,y,u,v,i*7+j,nivel&&j<2?2:1,.3);arco(t,u,v,w,z,i*9+j,1,.3);
   lasca(t,u+l*4,v-3,atan2(-3,l*4),6,.4,FIO[0]);t.caixa(R(u),R(v),2,2,FIO[0]);
  }
 })};
}
/* Descarga no pé do alvo: clarão, garras de luz pelo chão e a rachadura que esfria. */
function descarga(){
 const CX=60,CY=74,E=.46;
 return {ax:CX,ay:CY,q:serie(8,120,100,(t,i)=>{
  const abre=[.25,.72,1,1.08,1.1,0,0,0][i],racha=i>1;
  if(racha)for(let j=0;j<7;j++){let a=j*.9+.35,x=CX,y=CY;const frio=um((i-2)/5),L=[FIO[0],FIO[1],FIO[2],FIO[3],FIO[4],'#1a1c3a'],c=L[min(5,F(frio*6))];
   for(let q=0;q<3;q++){const l=(11-q*2)*(.7+.5*sorte(j,q)),u=x+cos(a)*l,v=y+sin(a)*l*E;if(sorte(j*3+q,9)>frio*.9){t.linha(x,y+1,u,v+1,'#0a0d1e',2);t.linha(x,y,u,v,c,i<5?2:1)}x=u;y=v;a+=(sorte(j,q+5)-.5)*1.5}}
  if(abre)for(let j=0;j<9;j++){const a=j*.698+.2+sorte(i,j)*.2,l=(j%2?30:48)*abre;if(i>2&&sorte(j,i)<(i-2)*.3)continue;arco(t,CX+cos(a)*8,CY+sin(a)*4,CX+cos(a)*l,CY+sin(a)*l*E,i*13+j,i<3?2:1,.22)}
  if(i<4)for(let j=0;j<5;j++){const a=-PI/2+(j-2)*.42,l=[18,40,52,44][i]*(j%2?.7:1);arco(t,CX+(j-2)*5,CY,CX+cos(a)*l*.8,CY+sin(a)*l,i*17+j,i<2&&j===2?3:1,.2)}
  // Clarão em estilhaço: pontas desiguais, achatado no chão e alto no meio.
  if(i<3){const m=[.62,1,.5][i];for(const [z,c] of [[1,FIO[3]],[.82,FIO[2]],[.6,FIO[1]],[.4,FIO[0]]]){const p=[];for(let j=0;j<22;j++){const a=j*2*PI/22+i*.14,r=(j%2?9:j%4?30:46)*(.75+.5*sorte(j,i+30))*m*z,alto=sin(a)<0?.95:.42;p.push(CX+cos(a)*r,CY-3+sin(a)*r*alto)}t.poli(p,c)}}
  for(let j=0;j<8;j++){const k=(i+.5-j%3)/7;if(k<0||k>1)continue;const a=-PI*(.1+.8*sorte(j,4)),d=20+34*sorte(j,6);t.caixa(R(CX+cos(a)*d*k*1.3),R(CY+sin(a)*d*k*1.6+k*k*30),k<.6?2:1,k<.6?2:1,FIO[min(3,F(k*4))])}
 })};
}

/* ═══ Solado de Ferro ═══ três ângulos: deitado, diagonal e em pé; os outros são espelho. */
const BRASA=['#fffbe0','#ffe08a','#ffab3c','#ee5a1c','#a3261a','#54161e','#241624'];
/* Dois sulcos em brasa no chão, com limalha voando para trás. */
function trilho(ang){
 const CX=40,CY=36,c=cos(ang),s=sin(ang);
 return {ax:CX,ay:CY,q:serie(8,80,72,(t,i)=>{
  const f=i/7;
  // Sulco reto, da largura da sola, com a borda lascada e a ponta gasta.
  for(const lado of [-1,1]){const ox=-s*7*lado,oy=c*5*lado;
   for(let k=-16;k<=16;k++){
    const x=CX+ox+c*k,y=CY+oy*.8+s*k*.8,gasto=abs(k)/16;if(sorte(k+40*lado,2)<f*f*1.1+(gasto>.75?.35:0))continue;
    const n=i+F(gasto*1.6);t.caixa(R(x)-1,R(y)-1,3,3,BRASA[min(6,n+2)]);
    if(sorte(k,lado+5)>.12)t.caixa(R(x),R(y)-(s>.9?0:1),s>.9?1:2,s>.9?2:1,BRASA[min(6,n)]);
   }
  }
  if(i<5)for(let j=0;j<9;j++){const k=(i+.5)/5,a=atan2(-s,-c)+(sorte(j,2)-.5)*1.5,d=(12+22*sorte(j,4))*k,x=CX+cos(a)*d,y=CY+sin(a)*d*.8-sin(k*PI)*(7+9*sorte(j,6));lasca(t,x,y,a-k*.8,7*(1-k)+2,.4,BRASA[min(4,i+j%2)])}
 })};
}
/* Proa: o ar empurrado na frente de quem corre com bota de ferro. */
function proa(ang){
 const CX=56,CY=56,c=cos(ang),s=sin(ang),P=(u,v)=>[CX+u*c-v*s,CY+u*s+v*c];
 return {ax:CX,ay:CY,q:serie(4,112,112,(t,i)=>{
  // Cunha de aço: duas chapas lascadas que se encontram na ponta em brasa.
  const v=[0,3,5,2][i];
  for(const lado of [-1,1]){
   const chapa=(du,e,cor)=>t.poli([[40+v+du,0],[27+v+du,lado*13],[10+du,lado*(27+v*.5)],[-7+du-v,lado*(33+v*.5)],[4+du,lado*(25+v*.5)-lado*e],[17+v+du-e,lado*11],[29+v+du-e,0]].flatMap(([a,b])=>P(a,b)),cor);
   chapa(-2,3,'#1b2338');chapa(-1,1,'#4c5b7c');chapa(0,-2.4,'#93a6c8');chapa(1,-5.6,'#e9f1fb');
   for(let j=0;j<3;j++){const [x,y]=P(2-j*15-(i*7)%15,lado*(31+j*2.4));lasca(t,x,y,ang,15-j*3,j?.4:1.2,j?'#7f93b8':'#e9f1fb')}
  }
  for(const [d,r,c0] of [[40,7,BRASA[3]],[41,5,BRASA[2]],[42,3,BRASA[0]]]){const p=[];for(const [a,b] of [[r+3,0],[0,r],[-r,0],[0,-r]])p.push(...P(d+v+a,b));t.poli(p,c0)}
  for(let j=0;j<6;j++){const l=j%2?1:-1,d=(i*5+j*7)%22,[x,y]=P(44+v-d,l*(4+d*.9+j));lasca(t,x,y,ang+l*(.9+.3*sorte(j,i)),7,.4,BRASA[(i+j)%3])}
 })};
}
const NUVEM=['#262d42','#3f4962','#66728c','#9aa6b9','#d6dee8'];
/* Poeira de quem é arremessado ou freia: sai do chão, engorda e se rasga. */
function poeira(){
 return {ax:28,ay:34,q:serie(8,56,46,(t,i,f)=>{
  t.peca(i<5?'#151a2a':null,q=>{for(let j=0;j<7;j++){
   const l=[0,-1,1,-1,1,-1,1][j],n=F((j+1)/2),r=[7.4,5.4,6.2,4.8,3.8,2.6,3][j]*[.5,.85,1.08,1.1,1,.92,.8,.6][i],x=28+l*n*(2.6+4.6*sqrt(f))+l*sorte(j,3)*3,y=31-r*.7-[9,12,4,5,1,0,3][j]*f*1.2;
   if(r>.9)q.bola(x,y,r*1.08,r,NUVEM,{grao:.16,claro:.04-n*.05})}});
  desfaz(t,max(0,(f-.45)*1.5),4);
  if(i<4)for(let j=0;j<5;j++){const a=-PI*(.15+.7*sorte(j,7)),d=8+20*f*(1+sorte(j,3));t.caixa(R(28+cos(a)*d),R(32+sin(a)*d*.7),2,2,NUVEM[3])}
 })};
}
module.exports={sorte,mist,um,serie,desfaz,curva,lasca,TINTA,BRASA,NUVEM,pecas:{
 raizes_tras:()=>raizes(0),raizes_frente:()=>raizes(1),sarca_tras:()=>sarca(0),sarca_frente:()=>sarca(1),
 carga0:()=>carga(0),carga1:()=>carga(1),descarga,
 trilho0:()=>trilho(0),trilho1:()=>trilho(PI/4),trilho2:()=>trilho(PI/2),proa0:()=>proa(0),proa1:()=>proa(PI/4),proa2:()=>proa(PI/2),poeira
}};
