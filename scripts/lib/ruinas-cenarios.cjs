/* Um cenário para cada puzzle da segunda leva. Todos partem do mesmo muro e do mesmo piso das Ruínas,
   mas trocam de pedra, de janela e de história. Medidas em meia escala: o puzzle mora em 480×270,
   e o cenário sobra para os lados e para cima (X0..X1, Y0..Y1) para encher qualquer tela. */
module.exports=K=>{
const {Tela,uma,cena,X0,X1,Y0,Y1,longe,area,muro,piso,escombro,ramos,tom,trama,ruido,acaso,ogiva,olho,pocas,material,ROCHEDO,LAJEDO,VELUDO,VIDRACA,DOURADO,VITRAL,FOLHA,AZUL,VEU,OURO,W,H,MURO_Y,VAOS,TINTA,R,F,abs,min,max,hypot,sin,cos,PI}=K;
const FOGO=['#0f0816','#231226','#422037','#6a3440','#985446','#c78354','#eab974','#ffe6b4'];
const LIMOSO=material(['#050f1a','#09202d','#0f3443','#17505c','#267076','#439692','#7cbfae','#c6ead0'],FOGO);
const UMIDO=material(['#060b18','#0c1b2b','#132e42','#1e4659','#306374','#4d8791','#82b2b1','#cbe9dc'],FOGO);
const TERRA=material(['#100b1c','#1d162c','#30253f','#483a56','#66546f','#8b7689','#b6a2a8','#e6d6cd'],FOGO);
const RELVA=material(['#07121a','#0c2126','#143633','#1f4f41','#326d50','#559266','#8fbc84','#d3e8b2'],['#130c16','#2a1c22','#46362c','#6b5534','#947a40','#c0a452','#e4cd76','#fbf0b4']);
const ROXO=material(['#0b0720','#180f39','#291b58','#3e2c7b','#5842a3','#7b63c3','#a996e0','#e0d8f8'],FOGO);
const ROXA=material(['#0a071c','#160f33','#271c50','#3b2d6e','#544491','#7561b0','#a18fd3','#dad0f5'],['#0d0714','#241124','#472033','#74373a','#a85c42','#d58d54','#f3c37c','#ffedbd']);
const TABUA=material(['#0f0819','#1f0f20','#371a29','#54292f','#764036','#9c5f41','#c78e57','#f0cb8d'],['#170a14','#31151c','#562623','#81402b','#b06634','#d99445','#f5c46c','#ffecb0']);
const CORTINA=material(['#12041a','#260a2c','#45113f','#6b1a4d','#962a58','#bf4763','#e07a78','#f8bda0'],['#1a0714','#390f20','#66182c','#962a34','#c44a3c','#e87a4c','#ffb06a','#ffe0a4']);
/* Troca a pedra já pintada: cada tom vira o mesmo tom de outro material, e a luz continua no lugar. */
const hex=(d,i)=>'#'+[0,1,2].map(k=>d[i+k].toString(16).padStart(2,'0')).join('');
function troca(t,pares,onde=()=>true){
 const m=new Map();for(const [de,para] of pares)de.forEach((l,q)=>l.forEach((c,v)=>m.set(c,para[q][v])));
 for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const c=m.get(hex(t.d,(y*t.w+x)*4));if(c&&onde(x+X0,y+Y0))t.ponto(x+X0,y+Y0,c)}
}
const tufo=(t,x,y,n,k0=0)=>{for(let k=0;k<n;k++){const a=(acaso(k,x)-.5)*1.7,l=4+acaso(k,y+k0)*6;for(let j=0;j<l;j++)t.ponto(x+(k-n/2)*1.3+a*j*.45,y-j,FOLHA[min(5,1+F(j/l*3.6)+(k%2))])}};
const flor=(t,x,y,cs)=>{for(let j=0;j<4;j++)t.ponto(x,y-j,FOLHA[2]);t.ponto(x-1,y-5,cs[3]);t.ponto(x+1,y-5,cs[3]);t.ponto(x,y-6,cs[4]);t.ponto(x,y-4,cs[2]);t.ponto(x,y-5,'#ffffff')};

/* ── Pedras que cantam ── O mato tomou a sala; sulcos ligam cada pedra a uma roseta no centro. */
const PEDRAS=[[98,210],[163,168],[240,153],[317,168],[382,210]],ROSETA=[240,206];
const CORES=[AZUL,VEU,['#2a0718','#5e0f2b','#9c1c3c','#d8394f','#ff7a72','#ffd0c0'],OURO,FOLHA];
/* Pétala i da roseta: apagada no fundo; acesa, é uma peça que o jogo põe por cima. */
const naPetala=(x,y)=>{const [cx,cy]=ROSETA,r=hypot((x-cx)/54,(y-cy)/34),an=Math.atan2((y-cy)*1.59,x-cx);let i=0,m=9;PEDRAS.forEach(([a,b],k)=>{const q=Math.atan2((b-cy)*1.59,a-cx),d=abs(Math.atan2(sin(an-q),cos(an-q)));if(d<m){m=d;i=k}});return {r,i,m,larg:r>.3&&r<.83?.36*sin(min(1,(r-.3)/.5)*PI)**.7:-1}};
const petala=()=>({q:PEDRAS.map((_,n)=>{const t=new Tela(110,72);area(t,0,0,109,71,(a,b)=>{const {r,i,m,larg}=naPetala(ROSETA[0]+a-55,ROSETA[1]+b-36);return i!==n||larg<0||m>larg+.03?null:m>larg-.05?'#ffffff':CORES[n][max(3,min(5,F(5.4-abs(r-.58)*4-m*3+trama(a,b))))]});return t}),ax:55,ay:36});
const clareira=()=>cena(t=>{
 muro(t);piso(t,{tapete:false});
 const mato=(x,y)=>ruido(x*.035+3,y*.05)+ruido(x*.12,y*.15+7)*.35+max(0,min(1.3,abs(x-240)/240)-.35)*.75+trama(x,y)*.12;
 troca(t,[[LAJEDO,RELVA]],(x,y)=>y>=MURO_Y&&mato(x,y)>1.02);
 // sulcos de pedra até a roseta
 for(const [x,y] of PEDRAS){const dx=ROSETA[0]-x,dy=ROSETA[1]-y,n=max(abs(dx),abs(dy));for(let k=0;k<=n;k++){const u=x+dx*k/n,v=y+dy*k/n;if(hypot((u-ROSETA[0])/54,(v-ROSETA[1])/34)<1)break;t.caixa(R(u)-2,R(v)-1,5,4,'#0a0d22');t.caixa(R(u)-1,R(v),3,2,'#1a2450');t.ponto(R(u)-2,R(v)+3,'#516595')}}
 const [cx,cy]=ROSETA;
 area(t,cx-56,cy-36,cx+56,cy+36,(x,y)=>{
  const r=hypot((x-cx)/54,(y-cy)/34);if(r>1.03)return null;const an=Math.atan2((y-cy)*1.59,x-cx),v0=3.1-(y-cy)/60-(x-cx)/90;
  if(r>.95)return tom(ROCHEDO,r>1?1:v0+1.9,0,x,y);if(r>.91)return '#080a1c';if(r>.86)return tom(DOURADO,v0+1.1,0,x,y);if(r>.83)return '#080a1c';
  // cinco pétalas, uma por pedra, na direção dela
  if(r>.3){const {i,m,larg}=naPetala(x,y);if(m<larg-.05)return CORES[i][max(0,min(3,F(1.35+(r-.3)*1.3-m*1.5+trama(x,y)*.8)))];if(m<larg+.04)return tom(DOURADO,v0+.7,0,x,y);
   // metade de baixo: raios de latão, sem cor
   if(y>cy+7&&(abs(((an/PI*18+36)%1)-.5)<.09&&r>.42&&r<.76||abs(r-.42)<.012||abs(r-.76)<.012))return tom(DOURADO,v0,0,x,y);return tom(LAJEDO,v0-1+(r<.36?-1:0),0,x,y)}
  if(r>.26)return tom(DOURADO,v0+1,0,x,y);return tom(VELUDO,v0-1.6,0,x,y)});
 olho(t,cx,cy,OURO[4]);
 for(const [x,y,n] of [[40,128,7],[58,176,6],[28,214,8],[70,244,7],[132,252,5],[438,132,7],[424,182,6],[452,216,8],[404,246,7],[346,254,5],[128,124,4],[352,122,4]])tufo(t,x,y,n);
 for(const [x,y,c] of [[50,176,1],[36,212,0],[78,243,3],[430,181,3],[446,214,1],[398,246,0],[136,252,2],[351,254,2],[45,127,0],[434,131,1]])flor(t,x,y,CORES[c]);
 escombro(t,26,262,1);escombro(t,456,264,-1);ramos(t,0,-4,34,96,4,7);ramos(t,446,-4,34,88,11,7);ramos(t,106,-4,16,40,9,4);ramos(t,358,-4,16,34,14,4);
 for(const [x,y,n] of [[-40,150,7],[-86,196,8],[-28,238,7],[-100,262,8],[512,144,7],[560,184,8],[520,232,8],[584,258,7]])tufo(t,x,y,n);
 for(const [x,y,c] of [[-34,148,2],[-78,194,1],[-94,260,0],[519,142,0],[566,182,4],[527,230,1]])flor(t,x,y,CORES[c]);
 ramos(t,-96,-8,40,100,31,8);ramos(t,536,-8,40,100,33,8)});

/* ── Pedras teimosas ── Depósito das carrancas: nichos com cabeças de pedra e um tabuleiro gasto de tanto arrastar. */
function cabeca(t,cx,b,n){
 const m=[10,9,11,9][n],h=[19,22,18,21][n];
 t.peca('#04050f',q=>area(q,cx-m,b-h,cx+m,b,(x,y)=>{const e=(x-cx)/m,j=(y-b+h)/h;if(j<.16&&abs(e)>.72+j)return null;return tom(TERRA,4.6-e*1.5-j*1.1+(ruido(x*.3+n*9,y*.3)-.5)*1.2+(j<.08?1.2:0),.12,x,y)}));
 const y=b-R(h*.6);t.linha(cx-7,y-3+(n%2),cx-2,y-1,'#0a0816',2);t.linha(cx+7,y-3+(n%2),cx+2,y-1,'#0a0816',2);t.linha(cx-7,y-4+(n%2),cx-2,y-2,TERRA[0][6]);t.linha(cx+7,y-4+(n%2),cx+2,y-2,TERRA[0][5]);
 for(const s of [-1,1]){t.caixa(cx+s*5-1,y+1,3,2,'#0a0816');t.ponto(cx+s*5,y+1,n===2?AZUL[4]:TERRA[0][4])}
 t.poli([cx-1,y+1,cx+2,y+1,cx+3,y+6,cx-2,y+6],TERRA[0][5]);t.caixa(cx+2,y+3,1,4,TERRA[0][2]);
 if(n===1){t.caixa(cx-5,y+9,11,3,'#0a0816');for(let k=-4;k<6;k+=3)t.caixa(cx+k,y+9,2,2,TERRA[0][6])}else if(n===3)t.poli([cx-3,y+8,cx+4,y+8,cx+3,y+12,cx-2,y+12],'#0a0816');else t.traco([cx-6,y+11,cx-3,y+9,cx+3,y+9,cx+6,y+11],'#0a0816',2);
}
const deposito=()=>cena(t=>{
 muro(t,{vidro:false});piso(t,{janelas:false,tapete:false});
 VAOS.forEach((cx,i)=>{area(t,cx-16,34,cx+16,70,(x,y)=>ogiva(x,y,cx,48,15,22)<0?tom(ROCHEDO,.9-(48-y)*.02,.1,x,y):null);t.peca(TINTA,q=>area(q,cx-19,70,cx+19,75,(x,y)=>tom(ROCHEDO,y===70?6:y===75?1.6:3.8-(x-cx)*.04,.2,x,y)));cabeca(t,cx,69,i%4)});
 troca(t,[[LAJEDO,TERRA]],(x,y)=>y>=MURO_Y);
 // moldura do tabuleiro, com cantos de latão
 const E=96,D=384,C=106,B=236,b=(x,y)=>max(E-x,x-D,C-y,y-B);
 area(t,E-7,C-7,D+7,B+7,(x,y)=>{const d=b(x,y);if(d<1||d>7)return null;const canto=(x<E||x>D)&&(y<C||y>B);if(d===7||d===1)return tom(TERRA,d===7?(y<C||x<E?5.6:1):(y<C||x<E?1:5.4),.1,x,y);return tom(canto?DOURADO:ROCHEDO,canto?4.4-d*.2:3.4+(((x+y*2)%24)<1?-2:0)+(ruido(x*.15,y*.15)-.5),.1,x,y)});
 // riscos de arrasto
 for(let k=0;k<15;k++){const deitado=k%2,c=F(acaso(k,1)*9),l=F(acaso(k,2)*5),x=E+c*32+6+acaso(k,3)*6,y=C+l*26+6+acaso(k,4)*5,n=22+acaso(k,5)*46;for(let s=0;s<2;s++)for(let j=0;j<n;j++){if(acaso(j>>3,k+s*9)>.8)continue;const u=deitado?x+j:x+s*7,v=deitado?y+s*5:y+j;if(b(u,v)<-1)t.ponto(u,v,s?'#6b5873':'#352a45')}}
 for(const [x,y,n] of [[44,150,4],[430,168,4],[34,236,5],[446,238,5]])tufo(t,x,y,n);
 escombro(t,30,262,1);escombro(t,452,262,-1);escombro(t,44,118,1);escombro(t,440,120,-1);escombro(t,-84,176,1);escombro(t,-40,240,1);escombro(t,548,170,-1);escombro(t,578,246,-1);ramos(t,452,-4,26,50,8,5);ramos(t,-92,-8,28,72,35,5)});

/* ── Teatro de sombras ── Palco de tábuas, cortina pesada dos dois lados e o facho da lanterna no chão. */
const teatro=()=>cena(t=>{
 const fogos=[30,175,305,450,-64,544];muro(t,{fogos,vidro:false});
 const luz=pocas([...fogos.map(x=>[x,102,86,54,2.4]),[240,214,170,72,2.5]]);
 area(t,X0,MURO_Y,X1,Y1,(x,y)=>{
  const f=F((y-MURO_Y)/11),j=y-MURO_Y-f*11,o=F(acaso(f,2)*90),n=F((x+o)/92),i=x+o-n*92,a=acaso(n+3,f),q=luz(x,y),fora=longe(x,y-12);
  if(j===0||i===0)return tom(TABUA,.6+q*.35,q*.3,x,y);const veia=sin((x+n*31)*.09+sin(y*.9+n)*1.7+j*1.3),nojo=hypot((i-60)/7,(j-5.5)/3);
  let v=1.75+a*.9+q*.95-max(0,fora-.7)*3+(j===1?.8:j===10?-.7:0)+(veia>.72?-.7:veia<-.85?.35:0);if(a>.62&&nojo<1)v+=nojo<.45?-1.4:-.6;if((i===3||i===89)&&(j===3||j===8))v-=2;if(y<MURO_Y+7)v-=(MURO_Y+7-y)*.3;
  return tom(TABUA,v,q*.24,x,y)});
 // cortinas em pregas, presas com cordão de ouro
 for(const s of [-1,1]){const x0=s<0?X0:288,x1=s<0?191:X1,preso=s<0?142:338;
  t.peca('#07030f',q=>area(q,x0,Y0,x1,MURO_Y+2,(x,y)=>{
   const den=s<0?x1-x:x-x0,k=y<58?(y-14)/44:1-(y-58)/38*.55,fim=26*sin(min(1,max(0,k))*PI*.5);if(y<14&&den>=0||den<fim)return null;const cai=MURO_Y-1+R(sin(x*.24)*1.6);if(y>cai)return null;
   const u=(x+(den<70?(58-y)*(1-den/70)*.55*s:0))*.29,p=sin(u+sin(u*.37)*1.2),q=luz(x,96)*.16;let v=2.9+p*1.75-(y<30?(30-y)*.09:0)+q*.8+(ruido(x*.2,y*.06)-.5)*.6;
   if(y>cai-6)return y===cai-6||y===cai-5?tom(DOURADO,3.6+p*1.5,q,x,y):tom(DOURADO,((x+(y&1))%3?3.6:1.4)+p,q,x,y);return tom(CORTINA,v,q,x,y)}));
  t.peca('#07030f',q=>q.tubo([[preso-s*0,56,2.4],[preso+s*-9,59,2.6],[preso+s*-22,57,2.2]],(x,y,nx,ny)=>tom(DOURADO,4.6-nx-ny*1.6+((x+y)%3===0?-1.4:0),.3,x,y)));
  t.peca('#07030f',q=>q.poli([preso-s*2-3,60,preso-s*2+3,60,preso-s*2+4,70,preso-s*2-4,70],(x,y)=>tom(DOURADO,y<62?5.4:x%2?4:1.8,.3,x,y)));
 }
 // sanefa em ondas no alto, atrás do título
 t.peca('#07030f',q=>area(q,X0,Y0,X1,36,(x,y)=>{const n=F(x/60),i=x-n*60,fundo=17+sin(i/60*PI)*15;if(y>fundo)return null;const p=sin(hypot(i-30,(max(y,-15)+16)*1.7)*.42);if(y>fundo-3)return tom(DOURADO,3.6+p-(i-30)/40,.2,x,y);return tom(CORTINA,1.7+p*1.1-(i-30)/36+(y/36)*1.1,.06,x,y)}));
 for(let n=-2;n<=10;n++)t.peca('#07030f',q=>{q.caixa(n*60-2,12,5,6,DOURADO[2][5]);q.poli([n*60-3,18,n*60+4,18,n*60+5,30,n*60-4,30],(x,y)=>tom(DOURADO,x%2?4.6:2,.3,x,y))});
 // ribalta
 area(t,X0,H-7,X1,Y1,(x,y)=>tom(TABUA,y===H-7?5.6:y===H-6?3.4:1.6+((x+138)%46===0?-1.2:0)-max(0,y-H)*.05,.15,x,y))});

/* ── Encanamento antigo ── Cisterna: grades nos arcos, limo nas paredes, canaleta e poças com água de verdade. */
const POCAS=[[26,176,34,17],[452,200,36,19],[78,254,46,11],[392,256,54,10],[-70,214,38,18],[560,164,30,14]];
const cisterna=()=>cena(t=>{
 muro(t,{vidro:false});piso(t,{janelas:false,tapete:false});
 VAOS.forEach((cx,i)=>{
  area(t,cx-20,24,cx+20,75,(x,y)=>{const d=ogiva(x,y,cx,46,18,24);return d>0?null:d>-1.5?'#04060f':tom(LIMOSO,.4+max(0,(y-52)/24)*1.7+ruido(x*.2,y*.2)*.8,0,x,y)});
  for(let k=-12;k<=12;k+=6)t.peca('#04050f',q=>area(q,cx+k-1,24,cx+k+1,74,(x,y)=>ogiva(x,y,cx,46,17,23)<0?tom(DOURADO,x===cx+k-1?3.4:x===cx+k?2.4:1,0,x,y):null));
  for(const y of [44,60])t.peca('#04050f',q=>area(q,cx-16,y,cx+16,y+2,(x,v)=>tom(DOURADO,v===y?3.6:1.7,0,x,v)));
  // limo escorrido
  for(let k=0;k<9;k++){const x=cx-14+k*3.4+acaso(k,i)*2,l=9+acaso(k,i+3)*17;for(let j=0;j<l;j++)if(trama(x,j)<.42-j/l*.6)t.caixa(x,75+j,j<l*.5?2:1,1,LIMOSO[0][F(3+(1-j/l)*2)])}
 });
 troca(t,[[LAJEDO,LIMOSO]],(x,y)=>y>=MURO_Y);troca(t,[[ROCHEDO,UMIDO]],(x,y)=>y<MURO_Y+4&&y+ruido(x*.06,2)*46>58);
 // canaleta ao pé do muro
 area(t,X0,MURO_Y+3,X1,MURO_Y+11,(x,y)=>{if(abs(x-240)<48)return null;const j=y-MURO_Y-3;if(j===0||j===8)return tom(ROCHEDO,j?5.6:1.2,0,x,y);if(j===1||j===7)return '#050a18';return AZUL[max(0,min(3,F(1.1+sin(x*.16+j*1.7)*.7+ruido(x*.09,j*.5)+trama(x,y))))]});
 for(const s of [-1,1])area(t,240+s*48-2,MURO_Y+2,240+s*48+2,MURO_Y+12,(x,y)=>tom(ROCHEDO,5.2-(y-MURO_Y-2)*.3,0,x,y));
 for(const [cx,cy,rx,ry] of POCAS)area(t,cx-rx-4,cy-ry-4,cx+rx+4,cy+ry+4,(x,y)=>{const d=hypot((x-cx)/rx,(y-cy)/ry)+(ruido(x*.11,y*.16)-.5)*.5;if(d>1.08)return null;if(d>1)return y<cy?'#061422':tom(LIMOSO,5,0,x,y);if(d>.93)return y<cy?'#050c1c':AZUL[2];return AZUL[max(0,min(4,F(1.7-d*.9+(sin(y*.9+x*.05)>.82?1.1:0)+ruido(x*.05,y*.14)*.9+trama(x,y)*.8)))]});
 for(const [x,y,n] of [[60,172,5],[418,190,5],[116,248,4],[340,250,4],[-36,206,5],[-104,232,5],[532,160,5],[586,220,5]])tufo(t,x,y,n);
 ramos(t,0,-4,30,92,5,6);ramos(t,450,-4,30,80,12,6);ramos(t,92,-4,14,34,3,3);ramos(t,-94,-8,32,90,37,6);ramos(t,540,-8,32,84,39,6)});

/* ── O eco ── Uma sala dobrada ao meio: azul de um lado, violeta do outro, e a direita é o espelho da esquerda. */
const espelhado=()=>cena(t=>{
 muro(t);piso(t,{tapete:false});
 const meio=x=>x>=240,claro=VITRAL[0],roxo=VITRAL[1],um=c=>[c];
 for(let y=0;y<t.h;y++)for(let x=0;x<t.w/2;x++){const a=(y*t.w+x)*4,b=(y*t.w+t.w-1-x)*4;for(let k=0;k<4;k++)t.d[b+k]=t.d[a+k]}
 troca(t,[[VELUDO,VIDRACA],[um(roxo),um(claro)]],x=>!meio(x));troca(t,[[VIDRACA,VELUDO],[LAJEDO,ROXO],[um(claro),um(roxo)]],meio);troca(t,[[ROCHEDO,ROXA]],x=>x>=288);
 // rachadura do espelho no chão
 area(t,218,MURO_Y,262,Y1,(x,y)=>{const e=abs(x-239.5);if(e<16)return tom(e<1?VELUDO:LAJEDO,e<1?6:1.2+(e>15?3.4:e>14?-1:0)+(y%26===2?-1:0),0,x,y);if(e<18)return tom(DOURADO,e<17?4.8:2.8,0,x,y);return null});
 escombro(t,26,260,1);escombro(t,453,260,-1);ramos(t,0,-4,30,84,4,6);ramos(t,450,-4,30,84,4,6);escombro(t,-86,204,1);escombro(t,565,204,-1);ramos(t,-92,-8,32,92,29,6);ramos(t,540,-8,32,92,29,6);troca(t,[[um(FOLHA),[['#12071b','#23103a','#3a1c5c','#56308a','#7d51bd','#b48ee6']]]],meio)});
return {petala,clareira,deposito,teatro,cisterna,espelhado};
};
