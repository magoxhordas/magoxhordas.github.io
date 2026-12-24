/* Objetos do Vale da Fogueira, com o mesmo material e a mesma luz das casas (vila.cjs).
   Cada função devolve {q:[quadros], ax, ay}: (ax, ay) é o ponto em que a peça toca o chão.
   Um pixel daqui vale dois no mundo. */
const V=require('./vila.cjs');
const {Tela,TRAMA,P,T,TINTA,acaso,area,pedra,viga,hera,gema,flamula,sin,cos,PI,R,F,abs,min,max,hypot,sqrt}=V;
const AZUL=['#0a1238','#152a72','#2551b8','#3d92e8','#7fd6ff','#e9fdff'];
const CHAMA=['#7d1f2c','#c93a26','#f2742a','#ffb03c','#ffdf78','#fff7cf'];
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const uma=(w,h,ax,ay,fn)=>{const t=new Tela(w,h);fn(t);return {q:[t],ax,ay}};
const varias=(n,w,h,ax,ay,fn)=>({q:[...Array(n)].map((_,i)=>{const t=new Tela(w,h);fn(t,i/n,i);return t}),ax,ay});

/* ═══ Portal ═══ Arco de pedra com runas acesas entre dois pilares, sobre uma escadaria. */
const VAO={r:24,alto:66};                                   // meia largura e altura do vão
const noVao=(x,y,folga=0)=>{const r=VAO.r+folga,topo=-VAO.alto+VAO.r;return y<=0&&(y>=topo?abs(x)<=r:hypot(x,y-topo)<=r)};
const RUNAS=[['010','101','010'],['110','010','011'],['010','011','110'],['101','010','010'],['100','110','011'],['011','010','110']];
function runa(q,x,y,n){RUNAS[n%6].forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='1')q.ponto(x-1+i,y-1+j,AZUL[4])}))}
function portal(){
 const W=152,H=142,CX=76,B=124;
 return uma(W,H,CX,B,t=>{
  // escadaria larga, com a borda gasta
  t.peca(TINTA,q=>{for(let i=2;i>=0;i--){const m=50+i*5,y=B-6+i*5;area(q,CX-m,y,CX+m,y+5,(u,v)=>{const j=v-y,a=acaso(F((u+i*7)/12),i+3);if(j<3)return P.pedra[T(4.2-(u-CX)/m*.7+(a>.7?.6:a<.2?-.8:0)-(j===2?.5:0))];return (u+i*7)%12===0?P.pedra[0]:P.pedra[T(2.1-(u-CX)/m*.7+(a>.6?.5:0)-(j===5?1:0))]})}});
  // pilares com base, capitel e garras que seguram o cristal
  for(const s of [-1,1]){
   const x=CX+s*42;
   t.peca(TINTA,q=>{
    area(q,x-9,B-70,x+9,B-10,(u,v)=>pedra(P.pedra,u,v,{luz:.7-(u-x+9)/18*1.8-(v>B-14?.8:0)-(v<B-66?1:0),semente:s+4,h:7,w:9}));
    for(const [m,y,h] of [[12,B-12,7],[11,B-18,4],[12,B-74,4],[14,B-79,5]])area(q,x-m,y,x+m,y+h-1,(u,v)=>P.arenito[T((v===y?4.6:v===y+h-1?1.4:3)-(u-x)/m*.8)]);
   });
   t.peca(TINTA,q=>{for(const k of [-1,1])q.tubo([[x+k*11,B-79,2],[x+k*12,B-86,1.6],[x+k*8,B-93,.8]],P.arenito)});
   t.peca(TINTA,q=>{cristal(q,x,B-79,7,23,AZUL);cristal(q,x-5,B-79,3,11,AZUL,-.3);cristal(q,x+5,B-79,3,10,AZUL,.3)});
   t.peca(TINTA,q=>flamula(q,x-5,B-62,11,34,P.ardosia,(u,v)=>{gema(q,u,v,4,P.ouro)}));
  }
  // arco: aduelas separadas, uma runa acesa a cada duas
  t.peca(TINTA,q=>{
   const topo=-VAO.alto+VAO.r;let n;
   for(let y=-VAO.alto-14;y<=0;y++)for(let x=-VAO.r-13;x<=VAO.r+13;x++){
    if(noVao(x,y)||!noVao(x,y,12))continue;
    let nx,ny,k,junta;
    if(y>=topo){k=F((y-topo)/9);junta=(y-topo)%9===0&&k>0;nx=x<0?-1:1;ny=0;n=20+k*2+(x>0?1:0)}
    else{const a=(Math.atan2(y-topo,x)+PI)/PI*11;k=F(a);junta=a-k<.13&&k>0;const d=hypot(x,y-topo);nx=x/d;ny=(y-topo)/d;n=k}
    const f=y>=topo?abs(x)-VAO.r:hypot(x,y-topo)-VAO.r;              // 0 na boca, 12 por fora
    const quina=f>10.4?1.1:f<1.4?-1.5:0,a=acaso(n,7);
    q.ponto(CX+x,B-8+y,junta?P.pedra[0]:(n%2?P.pedra:P.arenito)[T(2.7+quina*(nx*-.5+ny*-.7+.4)-nx*.9-ny*.5+(a>.7?.4:a<.3?-.4:0)+trama(x,y)*.5)]);
   }
   for(let i=1;i<11;i+=2){const a=PI+(i+.5)/11*PI;runa(q,R(CX+cos(a)*(VAO.r+6)),R(B-8+topo+sin(a)*(VAO.r+6)),i)}
   for(const s of [-1,1])for(const j of [1,3])runa(q,CX+s*(VAO.r+6),B-8+topo+j*9+5,j+(s>0?3:0));
  });
  // fecho do arco: lua dourada com a pedra-mãe
  t.peca(TINTA,q=>{const y=B-8-VAO.alto-6;area(q,CX-8,y-9,CX+8,y+7,(u,v)=>abs(u-CX)<=8-(v-y+9)*.22?P.arenito[T(3.6-(u-CX)/8-(v>y+4?1.4:0)+(v===y-9?1:0))]:null);gema(q,CX,y-1,5,AZUL)});
  t.peca(TINTA,q=>{const y=B-8-VAO.alto-22;for(let v=-8;v<=8;v++)for(let u=-9;u<=9;u++)if(hypot(u,v)<=8.3&&hypot(u*1.02,v+4.2)>6.6)q.ponto(CX+u,y+v,P.ouro[T(2.9-u*.18+v*.05)])});
  // vão escuro: o redemoinho entra por cima dele
  for(let y=-VAO.alto;y<=0;y++)for(let x=-VAO.r;x<=VAO.r;x++)if(noVao(x,y))t.ponto(CX+x,B-8+y,noVao(x,y,-1)?'#0a1030':TINTA);
  // hera só no pé do pilar esquerdo e uma pedra caída do outro lado
  hera(t,CX-54,B-44,10,40,5);
 });
}
function cristal(q,x,base,m,h,cs,giro=0){
 for(let v=0;v<h;v++){const k=v/h,w=k>.72?m*(1-k)/.28:m*(.72+.28*k/.72);for(let u=-R(w);u<=R(w);u++){const n=u/(w||1);q.ponto(x+u+giro*v,base-v,cs[T(n<-.25?4+(k>.72?1:0):n<.3?3+(k<.2?-1:0):1.6+(k>.72?.6:0))])}}
 for(let v=2;v<h*.7;v++)q.ponto(x-m*.25+giro*v,base-v,cs[5]);
}
/* O redemoinho, em oito tempos que emendam: três braços giram e somem no centro claro. */
function vortice(){
 const W=VAO.r*2+3,H=VAO.alto+3,CX=VAO.r+1,B=H-2;
 return varias(8,W,H,CX,B,(t,f)=>{
  const cy=-VAO.alto*.5;
  for(let y=-VAO.alto;y<=0;y++)for(let x=-VAO.r;x<=VAO.r;x++){
   if(!noVao(x,y,-1))continue;
   const dx=x/VAO.r,dy=(y-cy)/(VAO.alto/2),r=hypot(dx,dy),a=Math.atan2(dy,dx);
   const onda=sin(a*3+Math.log(r+.12)*5.2-f*2*PI),borda=noVao(x,y,-3)?0:1;
   const v=1.75+onda*1.25+(r<.34?(.34-r)*8:0)-(r>.8?(r-.8)*3:0)+borda*1.7+trama(x,y)*.9;
   t.ponto(CX+x,B+y,AZUL[T(v)]);
  }
  for(let i=0;i<7;i++){const k=(f+i/7)%1,a=i*2.4+k*2.6,r=1-k;t.ponto(CX+cos(a)*r*(VAO.r-4),B+cy+sin(a)*r*(VAO.alto/2-5),AZUL[5])}
 });
}
/* ═══ Fogueira ═══ Roda de pedras com lenha cruzada; a frente entra por cima do fogo. */
const LENHA=['#1a0f1b','#3a1f27','#62362d','#8c553a','#b67c4a','#dcab6c'];
function pedras(q,ini,fim,cx,cy){
 for(let i=ini;i<fim;i++){
  const a=-PI+i*PI*2/16+.1,x=cx+cos(a)*27,y=cy+sin(a)*14,r=5.4+acaso(i,2)*1.5;
  q.peca(TINTA,z=>{z.bola(x,y,r,r*.82,i%3?P.pedra:P.arenito);
   // o lado virado para o fogo pega a cor da brasa
   for(let v=-6;v<=5;v++)for(let u=-7;u<=7;u++)if((u*cos(a)+v*sin(a))<-r*.45&&hypot(u/r,v/(r*.82))<.98)z.ponto(x+u,y+v,(u*cos(a)+v*sin(a))<-r*.72?'#f08a3c':'#a8543c')});
 }
}
function fogueira(){
 return uma(76,50,38,30,t=>{
  for(let y=-16;y<=16;y++)for(let x=-29;x<=29;x++){const d=hypot(x/29,y/16);if(d<=1)t.ponto(38+x,30+y,d>.86?'#1a1420':['#2a1a22','#38212a','#241820'][F(acaso(x,y)*3)])}
  for(let i=0;i<120;i++){const a=acaso(i,1)*2*PI,d=sqrt(acaso(i,2))*.62,x=38+cos(a)*d*27,y=30+sin(a)*d*14;t.caixa(x,y,1+(i%2),1,CHAMA[i%5>2?3:i%3])}
  pedras(t,0,8,38,30);
  t.peca(TINTA,q=>{for(const [a,b,u,v] of [[-20,4,5,-13],[20,3,-5,-13],[-10,9,3,-15],[11,9,-3,-15],[0,-4,1,-17]]){
   q.peca(TINTA,z=>z.tubo([[38+a,30+b,2.8],[38+u,30+v,2.1]],(x,y,nx,ny,s)=>s>16?CHAMA[T(1.6-ny*1.6)]:LENHA[T(2.7-nx*.9-ny*1.7+(F(s)%5===0?-.8:0))]));q.bola(38+a,30+b,1.8,1.8,()=>LENHA[4])}});
 });
}
const fogueiraFrente=()=>uma(76,50,38,30,t=>pedras(t,8,16,38,30));
/* Labareda em oito tempos: línguas que se afinam, com o miolo claro preso à lenha. */
function labareda(w,h,lingua,n=8){
 const W=w+8,H=h+8,CX=W>>1,B=H-3;
 return varias(n,W,H,CX,B,(t,f)=>{
  const o=2*PI*f;
  for(let y=0;y<=h+3;y++)for(let x=-W/2;x<W/2;x++){
   let c=0;
   for(const [px,larg,alt,fase] of lingua){
    const a=alt*(1+.13*sin(o+fase)+.06*sin(2*o+fase*2)),k=y/a;if(k>1)continue;
    const dx=px*(1-k*.35)+k*k*w*.17*sin(o+fase-k*4.2)+k*1.6*sin(2*o+fase-k*7),m=larg*(1-k)**.72*(k<.16?.72+k*1.75:1);
    const d=1-abs(x-dx)/(m+.4);if(d>0)c=max(c,d*1.5+(1-k)*.62);
   }
   if(c>0)t.ponto(CX+x,B-y,CHAMA[max(0,min(5,F(c*2.75+trama(x,y)*.45)))]);
  }
  for(let i=0;i<4;i++){const k=(f+i*.25)%1,x=sin(i*2.3+k*4)*w*.3;t.ponto(CX+x,B-h*.55-k*h*.5,CHAMA[k<.5?4:2])}
 });
}
const chama=()=>labareda(40,44,[[0,11,42,0],[-9,7,27,2.1],[9,7,29,4.2],[-3,6,34,1.1]]);
const chaminha=()=>labareda(18,14,[[0,6,13,0],[-5,4,9,2.1],[5,4,9,4.2]]);

/* ═══ Lâmpadas ═══ Poste de madeira com ferro torcido e um lampião de vidro pendurado. */
function lampiao(q,x,y){                                    // (x, y) é a argola
 q.peca(TINTA,z=>{
  z.ponto(x,y,P.ferro[4]);z.caixa(x-1,y+1,3,1,P.ferro[3]);
  for(let j=0;j<4;j++)area(z,x-1-j,y+2+j,x+1+j,y+2+j,(u)=>P.ferro[T(3.6-(u-x+j)*.45)]);
  area(z,x-5,y+6,x+5,y+6,(u)=>P.ouro[u<x?4:2]);
  area(z,x-4,y+7,x+4,y+16,(u,v)=>{const d=hypot((u-x+.6)/4.4,(v-y-12)/5.2);return u===x-4||u===x+4?P.ferro[u<x?3:1]:P.luz[d<.42?3:d<.78?2:d<1.02?1:0]});
  area(z,x-5,y+17,x+5,y+17,(u)=>P.ouro[u<x?4:2]);area(z,x-3,y+18,x+3,y+18,()=>P.ferro[2]);z.ponto(x,y+19,P.ouro[3]);
 });
 for(let v=y+8;v<y+17;v++)if(v!==y+12)q.ponto(x,v,'#ffe9a8');
 q.linha(x-4,y+12,x+4,y+12,P.ferro[2]);
}
function mastro(q,x,b,h){
 q.peca(TINTA,z=>{
  area(z,x-5,b-5,x+5,b,(u,v)=>P.pedra[T((v===b-5?4.5:v===b?1.3:2.9)-(u-x)*.16-((u-x+5)%5===0&&v>b-5?1:0))]);
  area(z,x-3,b-9,x+3,b-6,(u,v)=>P.pedra[T((v===b-9?4.6:3)-(u-x)*.3)]);
  area(z,x-2,b-h,x+2,b-10,(u,v)=>P.madeira[T(3.7-(u-x+2)*.75+(acaso(u,F(v/7))>.85?-1:0))]);
  for(const y of [b-13,b-h+10])area(z,x-3,y,x+3,y+1,(u,v)=>P.ferro[T((v===y?4.3:2.4)-(u-x)*.3)]);
  area(z,x-3,b-h-2,x+3,b-h-1,(u,v)=>P.ferro[T((v===b-h-2?4.4:2.6)-(u-x)*.3)]);z.caixa(x-1,b-h-5,3,3,P.ouro[3]);z.ponto(x-1,b-h-5,P.ouro[5]);z.ponto(x,b-h-6,P.ouro[4]);
 });
}
function braco(q,x,y,s){                                    // voluta de ferro
 q.peca(TINTA,z=>{const pt=[];for(let i=0;i<=9;i++){const k=i/9;pt.push(x+s*(2+k*12),y-sin(k*PI*.62)*5+1)}z.traco(pt,P.ferro[3],2);for(let i=2;i<pt.length;i+=2)z.ponto(pt[i],pt[i+1],P.ferro[5]);
  z.traco([x+s*2,y+9,x+s*5,y+6,x+s*7,y+2,x+s*8,y-2],P.ferro[2]);z.ponto(x+s*5,y+3,P.ferro[4])});
}
// Mastro liso para o varal de bandeirinhas da praça.
const varal=()=>uma(16,66,8,62,t=>mastro(t,8,62,52));
const poste=()=>uma(40,72,12,68,t=>{mastro(t,12,68,52);braco(t,12,24,1);lampiao(t,26,21)});
const posteE=()=>uma(40,72,28,68,t=>{mastro(t,28,68,52);braco(t,28,24,-1);lampiao(t,14,21)});
const posteDuplo=()=>uma(48,72,24,68,t=>{mastro(t,24,68,54);braco(t,24,22,-1);braco(t,24,22,1);lampiao(t,10,19);lampiao(t,38,19)});
/* ═══ Praça e serviços ═══ */
// Tronco baixo: quem senta nele (herois-sentados.cjs) alcança o chão com os pés.
const banco=()=>uma(40,24,20,17,t=>{
 for(const s of [-1,1])t.peca(TINTA,q=>{area(q,20+s*11-3,13,20+s*11+3,18,(u,v)=>LENHA[T(3-(u-20-s*11)*.45-(v>16?1:0))]);area(q,20+s*11-2,18,20+s*11+2,18,()=>LENHA[1])});
 t.peca(TINTA,q=>{area(q,4,8,34,11,(u,v)=>LENHA[T(4.6-(v-8)*.35-(u-4)/30*.7+(acaso(F(u/4),v)>.8?-1:0))]);area(q,4,12,34,15,(u,v)=>LENHA[T(2.3-(v-12)*.5+(acaso(F(u/3),v+4)>.7?.8:0))])});
 t.peca(TINTA,q=>{q.bola(35,11.5,2.6,3.6,LENHA);q.bola(35,11.5,1.3,2,()=>LENHA[5]);q.ponto(35,11,LENHA[3])});
 t.caixa(12,8,1,3,LENHA[2]);t.caixa(24,8,1,3,LENHA[2]);
});
// Tripé de galhos com a panela pendurada; o fogo e o vapor são do jogo.
const caldeirao=()=>uma(46,52,23,44,t=>{
 for(let i=0;i<9;i++){const a=i/9*2*PI;t.peca(TINTA,q=>q.bola(23+cos(a)*13,43+sin(a)*5,3.4,2.6,i%2?P.pedra:P.arenito))}
 t.peca(TINTA,q=>{q.tubo([[31,42,1.6],[24,5,1.2]],LENHA);q.tubo([[9,43,1.6],[25,4,1.2]],LENHA);q.tubo([[37,44,1.6],[21,4,1.2]],LENHA);q.bola(23,8,2.6,2,P.arenito)});
});
const panela=()=>uma(34,30,17,14,t=>{
 for(let y=0;y<8;y+=2)t.ponto(17,y,P.ferro[4]),t.ponto(17,y+1,P.ferro[2]);
 t.peca(TINTA,q=>{q.traco([7,14,10,9,17,7,24,9,27,14],P.ferro[3])});
 t.peca(TINTA,q=>{q.bola(17,19,11,9,P.ferro,{so:(x,y)=>y>14});area(q,4,13,30,15,(u,v)=>P.ferro[T((v===13?5:v===15?1.6:3.4)-(u-4)/26*1.4)])});
 for(let u=-10;u<=10;u++)t.ponto(17+u,13,abs(u)>8?'#a8421f':u%4===0?'#ffe08a':'#ec8a34');
 for(const [u,c] of [[-5,'#d8374a'],[1,'#ffe9a8'],[6,'#6fb95f']])t.caixa(17+u,12,2,1,c);
});
const pedestal=()=>uma(28,26,14,21,t=>t.peca(TINTA,q=>{
 for(const [m,y,h] of [[10,17,5],[8,14,3],[5,6,8],[8,3,3],[10,0,3]])area(q,14-m,y+1,14+m,y+h,(u,v)=>P.arenito[T((v===y+1?4.5:v===y+h?1.5:3)-(u-14)/m*.9)]);
 for(const y of [8,10,12])q.ponto(14,y,P.violeta[4]);
}));
const pedraviva=()=>uma(22,34,11,30,t=>{t.peca(TINTA,q=>{for(let v=0;v<26;v++){const k=v/26,w=k<.4?7*k/.4:7*(1-k)/.6;for(let u=-R(w);u<=R(w);u++){const n=u/(w||1);q.ponto(11+u,30-v,P.violeta[T((n<-.3?4.3:n<.25?3.3:1.8)+(k>.4?.6:-.5))])}}for(let v=5;v<19;v++)q.ponto(9,30-v,P.violeta[5])})});
function espantalho(){
 return varias(4,44,56,21,51,(t,f)=>{
  const o=f*2*PI,v=R(sin(o)*1.2);
  t.peca(TINTA,q=>{area(q,19,14,22,51,(u,y)=>LENHA[T(4-(u-19)-(acaso(u,F(y/5))>.8?1:0))]);area(q,3,24,39,26,(u,y)=>LENHA[T(4.2-(y-24)*1.2-(u>21?.5:0))])});
  for(const s of [-1,1])t.peca(TINTA,q=>{for(let i=0;i<6;i++)q.linha(21+s*15,25,21+s*(19+i%2),21+i*2+v*(i%2),P.ouro[i%3+2])});
  // casaco remendado, com a barra solta
  t.peca(TINTA,q=>{for(let j=0;j<21;j++){const m=j<4?14-j:j<13?9:9+(j-13)*.35,dx=j>12?R(v*(j-12)/8):0;for(let u=-R(m);u<=R(m);u++){if(j>17&&(u+20+j)%4===0)continue;q.ponto(21+u+dx,23+j,P.ardosia[T(3.1-u*.16+(j<2?1:0)-(abs(u)<1?1:0))])}}
   area(q,14,29,18,33,(u,y)=>P.brasa[(u+y)%2?4:3]);area(q,23,35,27,38,(u,y)=>P.jade[(u+y)%2?4:3]);viga(q,12,37,19,2,LENHA);q.caixa(20,37,3,2,P.ouro[4])});
  // cabeça de saco e chapéu de palha
  t.peca(TINTA,q=>{q.bola(21,16,6.4,6.6,P.reboco);q.caixa(18,15,2,2,TINTA);q.caixa(23,15,2,2,TINTA);q.traco([17,19,19,20,23,20,25,19],P.madeira[1]);for(const u of [18,21,24])q.caixa(u,19,1,2,P.madeira[1])});
  t.peca(TINTA,q=>{q.bola(21,22,7,2,P.brasa);q.caixa(24,22,3,6,P.brasa[3])});
  t.peca(TINTA,q=>{area(q,10+v,9,32+v,11,(u,y)=>P.ouro[T(4.4-(y-9)*.9-(u-21)*.07)]);area(q,15+v,2,27+v,8,(u,y)=>abs(u-21-v)<=6-(y<4?(4-y)*1.5:0)?P.ouro[T(4-(u-21)*.16+(acaso(F(u/2),y)>.75?-1:0))]:null);area(q,15+v,7,27+v,8,()=>P.rubi[3])});
  t.peca(TINTA,q=>q.linha(27+v,7,31+v,1,P.jade[4],1));
 });
}
const boneco=()=>uma(24,22,12,18,t=>{for(let i=0;i<5;i++)t.peca(TINTA,q=>q.bola(5+i*3.5,18+(i%2),2.6,2,P.pedra));t.peca(TINTA,q=>area(q,10,1,13,17,(u,y)=>LENHA[T(4-(u-10)-(y%6===0?1:0))]))});
const bonecoCorpo=()=>uma(40,40,20,36,t=>{
 t.peca(TINTA,q=>{area(q,4,17,36,20,(u,y)=>LENHA[T(4.4-(y-17)*.9-(u-4)*.03)]);for(const s of [-1,1])q.bola(20+s*16,18.5,2.6,3,P.arenito)});
 t.peca(TINTA,q=>{q.bola(20,25,8.4,11,P.reboco);for(const y of [20,30])area(q,11,y,29,y+1,(u,v)=>hypot((u-20)/8.4,(v-25)/11)<1?P.rubi[v===y?4:2]:null);for(let y=22;y<29;y++)if(y%2)q.ponto(20,y,LENHA[2])});
 t.peca(TINTA,q=>{for(let i=0;i<7;i++)q.linha(15+i*1.7,35,14+i*2,38+(i%2),P.ouro[2+i%3])});
 t.peca(TINTA,q=>{q.bola(20,9,6,6,P.reboco);q.linha(16,7,18,9,TINTA);q.linha(18,7,16,9,TINTA);q.linha(22,7,24,9,TINTA);q.linha(24,7,22,9,TINTA);q.linha(17,12,23,12,LENHA[1])});
 t.peca(TINTA,q=>{q.bola(20,5,7,4.6,P.ferro,{so:(x,y)=>y<=5});area(q,12,5,28,6,(u,y)=>P.ferro[T((y===5?4.6:2)-(u-20)*.1)]);q.caixa(19,0,3,2,P.rubi[4])});
});
const alvo=()=>uma(40,42,20,36,t=>{
 for(const s of [-1,1])t.peca(TINTA,q=>q.tubo([[20+s*13,36,1.5],[20+s*2,4,1.2]],LENHA));t.peca(TINTA,q=>viga(q,9,30,23,3,LENHA));
 t.peca(TINTA,q=>{for(let y=-13;y<13;y++)for(let x=-13;x<13;x++){const d=hypot(x+.5,y+.5);if(d>12.6)continue;const c=d>10.8?P.ouro:d>8.4?P.reboco:d>6.2?P.rubi:d>4.2?P.reboco:d>2.1?P.ardosia:P.ouro,aro=d>10.8&&F((Math.atan2(y,x)+PI)*4)%3===0?-1:0;q.ponto(20+x,16+y,c[T((c===P.reboco?4:3.2)-(x+y)*.045+aro+trama(x,y)*.4)])}});
});
/* ═══ Pontes, píer e barco ═══ O tabuado é chão; cada corrimão entra na fila de profundidade. */
const TABUA=['#24141f','#4a2a2e','#79493a','#a56c46','#c99159','#e9bd80'];
const ponte=()=>uma(104,58,52,29,t=>{
 t.peca(TINTA,q=>{for(let x=-46;x<=46;x++){const n=F((x+46)/6),i=(x+46)%6,a=acaso(n,5),k=1-(x/50)**2,dy=-R(k*2);for(let y=-20;y<=21;y++){const v=y+dy;
  q.ponto(52+x,29+v,i===5?TABUA[0]:TABUA[T(3.1+(i===0?.9:0)+(a>.75?.6:a<.25?-.7:0)-(y>17?1.3:0)-(y<-17?.6:0)+(acaso(x,F(y/6)+n)>.92?-1:0))])}
  if(i===2)for(const y of [-16,16])q.ponto(52+x,29+y+dy,P.ferro[4])}});
 for(let x=-46;x<=46;x++)t.caixa(52+x,51-R((1-(x/50)**2)*2),1,4,x%6===0?TABUA[0]:TABUA[1]);
});
const corrimao=()=>uma(108,34,54,28,t=>{
 for(const [y,k] of [[-9,3],[-16,4]])t.peca(TINTA,q=>{for(let x=-44;x<=44;x++){const v=28+y-R((1-(x/46)**2)*3);q.caixa(54+x,v,1,2,TABUA[k]);q.ponto(54+x,v,TABUA[k===4?5:4]);q.ponto(54+x,v+2,TABUA[1])}});
 for(const x of [-30,-15,0,15,30])t.peca(TINTA,q=>area(q,54+x-1,10,54+x+1,27,(u,v)=>v>=11-R((1-(x/46)**2)*3)?TABUA[T(3.7-(u-54-x+1)*.9)]:null));
 for(const s of [-1,1])t.peca(TINTA,q=>{const x=54+s*46;area(q,x-3,8,x+3,29,(u,v)=>TABUA[T(4-(u-x+3)*.5+(v===8?1:0))]);for(const y of [12,24])area(q,x-4,y,x+4,y+1,(u,v)=>P.ferro[T((v===y?4.4:2)-(u-x)*.2)]);area(q,x-4,6,x+4,7,(u)=>TABUA[T(4.4-(u-x)*.25)])});
});
// Lampião baixo, para os cantos das pontes e do píer.
const lamparina=()=>uma(16,22,8,20,t=>t.peca(TINTA,q=>{
 q.ponto(8,2,P.ferro[4]);for(let j=0;j<4;j++)area(q,7-j,3+j,9+j,3+j,(u)=>P.ferro[T(3.6-(u-7+j)*.45)]);area(q,3,7,13,7,(u)=>P.ouro[u<8?4:2]);
 area(q,4,8,12,17,(u,v)=>{const d=hypot((u-7.4)/4.4,(v-13)/5.2);return u===4||u===12?P.ferro[u<8?3:1]:P.luz[d<.42?3:d<.78?2:1]});area(q,3,18,13,19,(u,v)=>P.ouro[v===18?u<8?4:2:1]);
}));
const pier=()=>uma(50,82,4,2,t=>{
 t.peca(TINTA,q=>{for(let y=0;y<70;y++){const n=F(y/6),i=y%6,a=acaso(n,9),l=a>.7?-1:0,r=a<.3?1:0;for(let x=l;x<=38+r;x++)q.ponto(4+x,4+y,i===5?TABUA[0]:TABUA[T(3.2+(i===0?.9:0)+(a>.75?.6:a<.25?-.7:0)-(x>34?.8:0)+(acaso(F(x/7)+n*3,2)>.9?-1:0))]);if(i===2)for(const x of [3,35])q.ponto(4+x,4+y,P.ferro[4])}});
 for(const x of [1,41])for(const y of [2,36,70])t.peca(TINTA,q=>{area(q,x,y,x+5,y+9,(u,v)=>TABUA[T((v<y+2?4.8:3.2)-(u-x)*.45)]);area(q,x,y+5,x+5,y+5,()=>P.ferro[4])});
});
const barco=()=>uma(56,34,28,22,t=>{
 t.peca(TINTA,q=>{for(let x=-24;x<=24;x++){const k=x/24,h=R(11*(1-abs(k)**3.2)),sobe=R(abs(k)**2.6*7);for(let y=0;y<=h;y++)q.ponto(28+x,18-sobe+y,TABUA[T(y<2?5-(k>0?.8:0):y%4===3?1:3.1-y*.16-k*.6)])}
  for(let x=-19;x<=19;x++){const k=x/20,sobe=R(abs(k)**2.6*4);for(let y=0;y<R(5*(1-k*k));y++)q.ponto(28+x,16-sobe-y+1,TABUA[y>2?1:2])}});
 t.peca(TINTA,q=>{viga(q,18,12,5,5,TABUA);viga(q,34,12,5,5,TABUA)});t.peca(TINTA,q=>q.tubo([[14,20,.7],[44,8,.7]],TABUA));t.peca(TINTA,q=>q.bola(47,7,4,1.8,TABUA,{giro:-.4}));
});
module.exports={AZUL,CHAMA,LENHA,trama,uma,varias,cristal,lampiao,mastro,VAO,pecas:{portal,vortice,fogueira,fogueira_frente:fogueiraFrente,chama,chaminha,poste,poste_e:posteE,poste_duplo:posteDuplo,varal,
 banco,caldeirao,panela,pedestal,pedraviva,espantalho,boneco,boneco_corpo:bonecoCorpo,alvo,ponte,corrimao,lamparina,pier,barco}};
