/* Peças da Casa de Treino (sino, laje de runa, fardo e almofada) e os troféus dos chefes em volta
   da fogueira. Mesmo material das outras peças da vila: um pixel daqui vale dois no mundo. */
const {P,T,TINTA,acaso,area,gema,viga,sin,cos,PI,R,F,abs,hypot,Tela}=require('./vila.cjs');
const {uma,varias,LENHA,AZUL}=require('./vila-objetos.cjs');
const quadros=(n,w,h,ax,ay,fn)=>({q:[...Array(n)].map((_,i)=>{const t=new Tela(w,h);fn(t,i);return t}),ax,ay});

/* ═══ Casa de Treino ═══ */
// Sino no poste: parado, puxado para a esquerda e para a direita.
const sino=()=>quadros(3,30,44,15,40,(t,f)=>{
 const v=[0,-3,3][f];
 t.peca(TINTA,q=>{area(q,4,6,6,40,(u,y)=>LENHA[T(4-(u-4)*1.2-(acaso(u,F(y/5))>.8?1:0))]);area(q,23,6,25,40,(u,y)=>LENHA[T(3.4-(u-23)*1.2-(acaso(u,F(y/5)+4)>.8?1:0))]);area(q,2,3,27,6,(u,y)=>LENHA[T(4.6-(y-3)*.8-(u-2)*.05)])});
 for(const x of [5,24])t.peca(TINTA,q=>area(q,x-3,38,x+3,41,(u,y)=>P.pedra[T((y===38?4.6:2.6)-(u-x)*.4)]));
 t.peca(TINTA,q=>{q.linha(15,7,15+v*.4,11,P.ferro[4],1);q.bola(15+v*1.4,29,2.2,2.2,P.ferro);
  for(let y=0;y<16;y++){const k=y/15,m=y<3?3+y:y>12?7+(y-12)*1.1:6+k*.8,dx=v*k;for(let u=-R(m);u<=R(m);u++)q.ponto(15+u+dx,11+y,P.ouro[T(3.6-u/m*1.7+(y===12?1:0)-(y===13?1.6:0)-(y===15?1:0))])}});
});
// Laje com runa: apagada e acesa. O desenho da runa é a forma, a cor é da runa.
const LAJES=[
 {cor:['#3a1220','#7d1f2c','#e0483a','#ffb08a'],risco:q=>q([15,5,20,12,15,18,10,12,15,5])},                       // losango vermelho
 {cor:['#0d2445','#1d4f9a','#48a6f2','#c8f2ff'],risco:q=>{q([9,8,15,5,21,8]);q([9,13,15,10,21,13]);q([9,18,15,15,21,18])}}, // ondas azuis
 {cor:['#123523','#1f6d42','#59cf74','#d3ffc0'],risco:q=>{q([15,18,15,6]);q([15,11,10,6]);q([15,13,20,8])}},       // galho verde
 {cor:['#40280c','#8a5320','#f0b648','#fff3b4'],risco:q=>{q([15,4,15,19]);q([8,12,22,12]);q([10,7,20,17]);q([20,7,10,17])}}  // sol dourado
];
const laje=n=>()=>quadros(2,32,26,15,13,(t,f)=>{
 t.peca(TINTA,q=>area(q,1,2,29,22,(u,v)=>{
  if((u<3||u>27)&&(v<4||v>20))return null;
  if(v>19)return P.pedra[T(1.2-(u-15)*.03)];
  const borda=u<4||u>26||v<5||v>16;return P.pedra[T((borda?3.9:2.5)-(u-15)*.04-(v-10)*.05+(acaso(F(u/3)+n*7,F(v/3))>.8?-.7:0))];
 }));
 const c=LAJES[n].cor;
 if(f)area(t,4,5,26,17,(u,v)=>hypot((u-15)/12,(v-11)/8)<1&&(u+v)%2?c[1]:null);
 LAJES[n].risco(p=>t.traco(p.map((k,i)=>i%2?5+(k-5)*.92:k),f?c[2]:c[1],2));
 if(f)LAJES[n].risco(p=>t.traco(p.map((k,i)=>i%2?5+(k-5)*.92:k),c[3],1));
});
// Fardo de palha: inteiro, rasgado e quase desfeito.
const fardo=()=>quadros(3,34,28,17,24,(t,f)=>{
 const palha=['#4d2712','#7d5220','#b98230','#dcab48','#f3d077','#fff0b0'];
 t.peca(TINTA,q=>area(q,3,5,31,25,(u,v)=>{
  const bico=(u<5||u>29)&&(v<7||v>23);if(bico)return null;
  if(f>0&&hypot(u-28,v-7)<4+f*3+acaso(u,v)*2)return null;
  if(f>1&&(hypot(u-6,v-8)<7+acaso(v,u)*2||hypot(u-18,v-4)<5))return null;
  const topo=v<11,a=acaso(F(u/(topo?5:2)),F(v/(topo?1:4))+f);
  return palha[T((topo?4.2:2.7)+(a>.7?.9:a<.28?-1:0)-(u-17)*.045-(v>22?1:0)-(v===11?1.4:0))];
 }));
 for(const x of [10,24])if(f<2||x===24)for(let v=6;v<25;v++)if(t.cheio(x,v)){t.ponto(x,v,P.rubi[v<11?4:3]);t.ponto(x+1,v,P.rubi[1])}
 for(let i=0;i<5+f*5;i++){const x=R(5+acaso(i,f)*24),s=acaso(i,9)>.5?1:-1;let y=4;while(y<24&&!t.cheio(x,y))y++;t.linha(x,y,x+s*(2+f),y-3+acaso(i,5),palha[3+i%2])}
 if(f)for(let i=0;i<f*6;i++)t.linha(2+acaso(i,21)*28,25+(i%2),5+acaso(i,21)*28,26,palha[2+i%3]);
});
// Almofada remendada, girando no ar.
// Fofa no meio, bico nos quatro cantos, listra azul e penas escapando da costura.
const almofada=()=>varias(4,26,26,13,13,(t,k,i)=>{
 const a=i*PI/8,ca=cos(a),sa=sin(a);
 t.peca(TINTA,q=>area(q,0,0,25,25,(x,y)=>{
  const u=(x-12.5)*ca+(y-12.5)*sa,v=-(x-12.5)*sa+(y-12.5)*ca,au=abs(u),av=abs(v);
  if(au>6.8+(av/8)**2*1.7||av>6.8+(au/8)**2*1.7)return null;
  const luz=-(x+y-25)*.1+(1-hypot(u,v)/9)*1.1,bico=au>7&&av>7;
  if(bico)return P.ouro[T(3.4+luz)];
  return (abs(au-4.2)<1.1?AZUL:P.reboco)[T((abs(au-4.2)<1.1?2.8:3.5)+luz)];
 }));
});

/* ═══ Troféus ═══ Pedestal baixo de pedra com plaquinha dourada; a peça do chefe em cima. */
function base(t,cor){
 t.peca(TINTA,q=>{for(const [m,y,h] of [[13,38,5],[11,33,5],[12,31,2]])area(q,17-m,y,17+m,y+h-1,(u,v)=>P.arenito[T((v===y?4.6:v===y+h-1?1.4:2.9)-(u-17)/m*.9+(acaso(F(u/4),v)>.85?-.7:0))])});
 t.caixa(13,35,9,3,P.ouro[1]);t.caixa(13,35,9,2,P.ouro[3]);t.caixa(13,35,4,1,P.ouro[5]);t.ponto(17,36,cor);
}
const trofeu=(cor,fn)=>()=>uma(34,46,17,42,t=>{base(t,cor);fn(t)});
const OSSO=['#2a1f33','#574a5c','#94867f','#cabca0','#efe6c6','#fffdf0'];
/* O rosto da Medusa em miniatura, de centro em (17,19). `olho`: 0 fechado, 1 aceso, 2 disparando.
   `fase` balança as cobras. O Eco Olhar de Pedra (bonus-medusa.cjs) usa a mesma cabeça. */
const MARMORE=['#3a2f45','#6b5b6b','#a08f92','#cdbbae','#efe2c8','#fffaf0'];
const FIOS=[[-1,[17,12],[8,9],[4,3]],[1,[17,12],[26,9],[30,3]],[-1,[15,11],[12,5],[14,1]],[1,[19,11],[22,5],[21,1]],[-1,[13,16],[4,16],[2,11]],[1,[21,16],[30,16],[32,11]],[-1,[12,21],[5,24],[3,29]],[1,[22,21],[29,24],[31,29]]];
function cabecaMedusa(t,{olho=1,fase=null,x=0,y=0}={}){
 const m=(p,r,n,k)=>[p[0]+x+(fase===null?0:sin(fase+n*1.9)*k),p[1]+y+(fase===null?0:cos(fase*1.3+n)*k*.5),r];
 FIOS.forEach(([s,a,b,c],n)=>{const f=m(c,1.4,n,1.8);t.peca(TINTA,q=>q.tubo([m(a,2.5,n,0),m(b,2,n,1),f],P.jade));t.peca(TINTA,q=>q.bola(f[0]+s*.4,f[1],2.3,1.8,P.jade));t.ponto(f[0]+s,f[1]-1,olho>1?'#ffffff':'#ffe08a')});
 t.peca(TINTA,q=>{q.bola(17+x,19+y,7,7.6,MARMORE);q.poli([12+x,23+y,22+x,23+y,19+x,29+y,15+x,29+y],(u,v)=>MARMORE[T(3.4-(u-x-17)*.25-(v-y-23)*.12)])});
 for(const s of [-1,1])t.peca(TINTA,q=>q.tubo([[17+s*6+x,16+y,2],[17+s*3+x,12.4+y,2.3],[17+x,13.6+y,2]],P.jade));
 for(const s of [-1,1]){
  const u=17+s*3+x;if(!olho){t.linha(u-1,19+y,u+1,19+y,MARMORE[1],1);continue}
  if(olho>1){t.caixa(u-1,17+y,3,3,'#a94df0');t.caixa(u-1,18+y,3,1,'#ffffff');t.ponto(u,17+y,'#f0ccff')}else{t.caixa(u-1,18+y,3,2,'#8a3fd6');t.caixa(17+s*3-(s<0?1:0)+x,18+y,2,1,'#f0ccff')}
 }
 // Diadema e lágrima de ouro da máscara.
 t.caixa(13+x,13+y,9,2,P.ouro[2]);t.caixa(13+x,13+y,9,1,P.ouro[4]);t.caixa(16+x,11+y,3,3,P.ouro[4]);t.ponto(17+x,12+y,'#d79bff');t.caixa(21+x,21+y,1,3,P.ouro[3]);
 t.linha(17+x,20+y,17+x,22+y,MARMORE[2],1);t.linha(15+x,25+y,19+x,25+y,'#7d2436',1);t.ponto(24+x,21+y,MARMORE[1]);t.ponto(23+x,22+y,MARMORE[1]);
}
const trofeus={
 // Caveira com a coroa torta
 trofeu_skeleton_king:trofeu('#7fd6ff',t=>{
  t.peca(TINTA,q=>{q.bola(17,20,8,7.4,OSSO);area(q,12,25,22,30,(u,v)=>OSSO[T((v===30?2:3.6)-(u-17)*.14-((u-12)%3===2?1.8:0))])});
  for(const s of [-1,1]){t.caixa(17+s*4-1,19,3,4,'#0c1230');t.ponto(17+s*4,21,'#5fe3ff')}t.caixa(16,24,2,2,OSSO[1]);
  t.peca(TINTA,q=>{area(q,9,10,25,14,(u,v)=>P.ouro[T((v===10?4.6:v===14?1.6:3.4)-(u-17)*.1)]);for(const x of [10,17,24])for(let j=0;j<6;j++)area(q,x-(2-F(j/2.2)),9-j,x+(2-F(j/2.2)),9-j,(u)=>P.ouro[T(3.8-(u-x)*.7)])});
  for(const x of [13,21])t.caixa(x,11,2,2,P.rubi[4]);t.caixa(17,11,2,2,'#5fe3ff');
 }),
 // Cabeça da Aracne: olhos em cacho e duas presas
 trofeu_aracne:trofeu('#d6b0f5',t=>{
  for(const s of [-1,1]){t.peca(TINTA,q=>q.tubo([[17+s*7,18,1.8],[17+s*14,9,1.5],[17+s*13,2,.8]],P.violeta));t.peca(TINTA,q=>q.tubo([[17+s*7,22,1.7],[17+s*15,17,1.3],[17+s*15,11,.7]],P.violeta))}
  t.peca(TINTA,q=>q.bola(17,18,9,8.4,P.violeta));
  for(const s of [-1,1])t.peca(TINTA,q=>q.tubo([[17+s*4,24,2.2],[17+s*5,28,1.6],[17+s*2,31,.6]],OSSO));
  for(const [x,y,r] of [[13,17,2],[20,17,2],[10,14,1],[24,14,1],[14,12,1],[20,12,1]]){t.caixa(x,y,r+1,r+1,'#ff4f6a');t.ponto(x,y,'#ffd0d6')}
  for(let i=0;i<4;i++)t.ponto(14+i*2,9,P.violeta[5]);
 }),
 // Punho do Gigante de Gelo
 trofeu_ice_giant:trofeu('#e9fdff',t=>{
  t.peca(TINTA,q=>area(q,11,22,23,31,(u,v)=>AZUL[T(3.4-(u-17)*.2-(acaso(F(u/3),F(v/3))>.7?.9:0))]));
  t.peca(TINTA,q=>{for(let i=0;i<4;i++)area(q,8+i*5,10,11+i*5,19,(u,v)=>AZUL[T((v<12?4.8:v>17?2:3.5)-(u-8-i*5)*.6)])});
  t.peca(TINTA,q=>{area(q,8,16,26,23,(u,v)=>AZUL[T((v===16?4.4:2.9)-(u-17)*.1-(v>21?1:0))]);q.bola(25,18,3.2,4,AZUL)});
  for(const [x,h] of [[10,6],[17,9],[23,5]])t.peca(TINTA,q=>{for(let j=0;j<h;j++){const m=R(2*(1-j/h));area(q,x-m,9-j,x+m,9-j,(u)=>AZUL[T(4.4-(u-x)*.9)])}});
 }),
 // Boca do Verme das Areias: três anéis de dentes
 trofeu_worm:trofeu('#ffd98a',t=>{
  const areia=['#3a1d18','#6e3b22','#a9652c','#d8973d','#f2c766','#fff0b4'];
  t.peca(TINTA,q=>q.bola(17,17,13,13,areia));
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const d=hypot(x,y);if(d<9.6)t.ponto(17+x,17+y,d>7.4?'#7d2436':d>4?'#4d1228':'#1b0614')}
  for(const [n,r,h] of [[14,9.4,4],[9,6,3]])for(let i=0;i<n;i++){const a=i/n*2*PI+(n===9?.3:0);t.linha(17+cos(a)*r,17+sin(a)*r,17+cos(a)*(r-h),17+sin(a)*(r-h),OSSO[4],h>3?2:1);t.ponto(17+cos(a)*r,17+sin(a)*r,OSSO[5])}
 }),
 // Chifres do Balrog com a brasa acesa entre eles
 trofeu_balrog:trofeu('#ffb03c',t=>{
  for(const s of [-1,1])t.peca(TINTA,q=>{q.tubo([[17+s*4,24,4],[17+s*12,20,3.4],[17+s*14,10,2.4],[17+s*9,3,.7]],['#1a0d18','#38202a','#64383a','#94573f','#c98a52','#f1c98a']);for(const [x,y] of [[8,23],[12,19],[13.5,14]])q.linha(17+s*x-1,y-2,17+s*x+1,y+2,'#2a1420',1)});
  t.peca(TINTA,q=>q.bola(17,25,6.4,5.6,P.brasa));
  for(const s of [-1,1]){t.caixa(17+s*3-1,24,3,2,'#ffdf78');t.ponto(17+s*3,24,'#fffbe0')}t.traco([14,28,16,29,18,29,20,28],'#ffb03c');
  for(const [x,h,c] of [[14,5,2],[17,8,3],[20,5,2]])for(let j=0;j<h;j++)t.caixa(x-(j<h*.5?1:0),19-j,j<h*.5?3:1,1,['#c93a26','#f2742a','#ffb03c','#fff0a8'][Math.min(3,F(j/h*3)+c-2)]);
 }),
 // Cabeça da Hidra, de boca aberta e crista vermelha
 trofeu_hydra:trofeu('#b9f0b9',t=>{
  t.peca(TINTA,q=>q.tubo([[15,28,4.6],[12,23,5],[13,17,5]],P.jade));
  t.peca(TINTA,q=>{for(const [x,y,u,v] of [[9,20,2,18],[9,15,2,10],[11,10,6,4]])q.poli([x,y-3,u,v,x+2,y+3],P.rubi[4])});
  t.peca(TINTA,q=>{q.poli([12,20,29,24,28,27,14,27],P.jade[2]);q.poli([13,19,27,22,27,23,13,23],P.rubi[2])});
  t.peca(TINTA,q=>{q.bola(15,14,7,6,P.jade);q.poli([14,9,30,14,31,18,14,19],(u,v)=>P.jade[T(4.3-(v-10)*.35-(u-14)*.02)])});
  for(const x of [20,24,28])t.linha(x,19,x,21,OSSO[5],1);for(const x of [19,23,26])t.linha(x,23,x,22,OSSO[4],1);
  t.caixa(17,12,4,3,'#ffe08a');t.caixa(19,12,1,3,TINTA);t.ponto(29,15,TINTA);
 }),
 // Cabeça da Medusa: rosto de mármore, olhos ainda acesos e as cobras mais ofendidas do que nunca
 trofeu_medusa:trofeu('#d79bff',t=>cabecaMedusa(t))
};
module.exports={cabecaMedusa,pecas:{sino,laje0:laje(0),laje1:laje(1),laje2:laje(2),laje3:laje(3),fardo,almofada,...trofeus}};
