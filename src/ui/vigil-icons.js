/* Vigília · ícones em pixel art 24×24.
   Cada ícone é descrito com formas geométricas (círculo, elipse, polígono,
   traço, arco) em coordenadas de 0 a 24. O gerador amostra o centro de cada
   pixel, aplica luz vinda do alto à esquerda com quatro tons por material e
   contorna tudo com 1 px escuro. Assim todos os ícones têm o mesmo traço, a
   mesma luz e ficam simétricos.

   Para não entortar, o tamanho exibido é sempre um múltiplo inteiro de 24
   pixels do aparelho (ver size()).

   Substitui LunarArt.icon mantendo a assinatura (nome, tamanho, classe).
   Também roda no Node para gerar os SVGs das relíquias. */
(function(global){
'use strict';
const N=24,OUT='#060a12';
// Rampa de cada material: sombra, base, luz, brilho.
const M={
 bone:['#56657c','#9fb0c6','#dbe5f0','#ffffff'],
 steel:['#2f425a','#58759a','#8fadcc','#d2e6fa'],
 soul:['#1c4a70','#3683b4','#77c4ea','#d6f5ff'],
 void:['#090e18','#141d2d','#233249','#3a4d69'],
 gold:['#664414','#a57527','#d9ad52','#fbe7a6'],
 blood:['#4c1123','#8c2340','#cf4a62','#ffa0b0'],
 wood:['#3a2517','#66432c','#936645','#c3946c'],
 leaf:['#1b4330','#33704f','#5fa577','#b3e2b6'],
 violet:['#2b2250','#52458e','#8b7ecd','#d5cdff'],
 ember:['#6b200f','#b7461b','#ef8a39','#ffe28c'],
 stone:['#353a45','#5f6673','#959dab','#cfd5de'],
 ice:['#2a5873','#4f93b8','#9bd7ef','#ecfbff']
};
/* ── formas ─────────────────────────────────────────────────────── */
const C=(x,y,r,m,o)=>({t:'c',x,y,r,m,...o});
const E=(x,y,rx,ry,m,o)=>({t:'e',x,y,rx,ry,m,...o});
const P=(pts,m,o)=>({t:'p',pts,m,...o});
const R=(x,y,w,h,m,o)=>({t:'r',x,y,w,h,m,...o});
const L=(x1,y1,x2,y2,w,m,o)=>({t:'l',x1,y1,x2,y2,w,m,...o});
const A=(x,y,r1,r2,a0,a1,m,o)=>({t:'a',x,y,r1,r2,a0,a1,m,...o});   // arco de anel, graus
const Q=(pts,w,m,o)=>({t:'q',pts,w,m,...o});                       // traço por vários pontos
const S=(x,y,r,cut,m,o)=>({t:'s',x,y,r,cut,m,...o});               // círculo abaixo de y=cut
const X=s=>({...s,m:null});                                         // recorte
const D=(pts,m,tone)=>({t:'d',pts,m,flat:tone});                    // pixels avulsos
// Espelha pontos em torno de x=12 e fecha o polígono.
const sym=pts=>[...pts,...pts.slice().reverse().map(([x,y])=>[24-x,y])];
const rot=(pts,deg,cx=12,cy=12)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return pts.map(([x,y])=>[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c])};
function gear(cx,cy,ro,ri,teeth,m){
 const pts=[];
 for(let i=0;i<teeth*2;i++){
  const a=(i/(teeth*2))*Math.PI*2-Math.PI/2,a2=((i+1)/(teeth*2))*Math.PI*2-Math.PI/2,r=i%2?ri:ro;
  pts.push([cx+Math.cos(a+.06)*r,cy+Math.sin(a+.06)*r],[cx+Math.cos(a2-.06)*r,cy+Math.sin(a2-.06)*r]);
 }
 return P(pts,m);
}
function star(cx,cy,ro,ri,n,m,o){const pts=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?ri:ro;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return P(pts,m,o)}
// Andarilho encapuzado com máscara pálida; desenhado em x=12 e levado a cx, escala s, preso ao chão.
function wanderer(cx,s,cloak,o={}){
 const T=([x,y])=>[cx+(x-12)*s,23-(23-y)*s];
 const body=sym([[12,2],[14.4,4],[15.8,7.4],[16.2,11],[17.4,15],[18.4,22.5]]).map(T);
 const out=[P(body,cloak,{id:'fig'+cx})];
 out.push(E(...T([12,9.6]),3*s,3.5*s,'bone',{id:'mask'+cx}));
 const [ex,ey]=T([12,10]),dx=Math.max(1,Math.round(1.4*s));
 const exL=Math.round(ex-.5)-dx,exR=Math.round(ex-.5)+dx,eyY=Math.round(ey-.5);
 out.push(D([[exL,eyY],[exL,eyY+1],[exR,eyY],[exR,eyY+1]],'void',0));
 out.push(C(...T([12,15]),Math.max(.8,1*s),'gold',{flat:2}));
 if(o.staff){
  const sx=cx+o.staff*s,[,top]=T([0,4.6]);
  out.push(L(sx,top,sx,22.5,1.4,'wood'),C(sx,top-.6,2*s,'soul'),D([[Math.round(sx-1.2),Math.round(top-1.6)]],'bone',3));
 }
 return out;
}
// Gira formas inteiras em torno de (12,12).
function turn(shapes,deg,cx=12,cy=12){
 const p=pt=>rot([pt],deg,cx,cy)[0];
 return shapes.map(s=>{
  if(s.t==='l'){const a=p([s.x1,s.y1]),b=p([s.x2,s.y2]);return {...s,x1:a[0],y1:a[1],x2:b[0],y2:b[1]}}
  if(s.t==='c'||s.t==='e'){const [x,y]=p([s.x,s.y]);return {...s,x,y}}
  if(s.t==='a'){const [x,y]=p([s.x,s.y]);return {...s,x,y,a0:s.a0+deg,a1:s.a1+deg}}
  if(s.t==='p'||s.t==='q')return {...s,pts:rot(s.pts,deg,cx,cy)};
  if(s.t==='d')return {...s,pts:s.pts.map(([x,y])=>p([x+.5,y+.5]).map(Math.floor))};
  if(s.t==='r'){const pts=rot([[s.x,s.y],[s.x+s.w,s.y],[s.x+s.w,s.y+s.h],[s.x,s.y+s.h]],deg,cx,cy);return {t:'p',pts,m:s.m,id:s.id,flat:s.flat,glow:s.glow}}
  return s;
 });
}
/* ── desenhos ───────────────────────────────────────────────────── */
const I={
 chama:()=>[
  P([[12,1.5],[15,5],[18,9.5],[19.5,14],[18.6,18.4],[15.6,21.4],[12,22.5],[8.4,21.4],[5.4,18.4],[4.5,14],[5.6,9.8],[7.8,12.4],[8.6,8.2],[10.6,5]],'ember'),
  P([[12,8.5],[14.4,12],[15.5,15.6],[14.5,18.6],[12,19.8],[9.5,18.6],[8.5,15.6],[9.6,12]],'gold'),
  E(12,16.4,1.8,2.4,'bone',{flat:3})],
 cranio:()=>[
  P([[5,7],[2.5,2],[7.5,4.6]],'bone'),P([[19,7],[21.5,2],[16.5,4.6]],'bone'),
  E(12,10.5,7.6,7.4,'bone',{id:'k'}),R(7.5,14,9,5.5,'bone',{id:'k'}),
  E(8.9,11.2,2.3,2.5,'void',{flat:0}),E(15.1,11.2,2.3,2.5,'void',{flat:0}),
  P([[12,13.6],[10.8,15.8],[13.2,15.8]],'void',{flat:0}),
  L(10,17.5,10,19.6,.9,'void',{flat:1}),L(12,17.5,12,19.6,.9,'void',{flat:1}),L(14,17.5,14,19.6,.9,'void',{flat:1}),
  D([[8,10],[14,10]],'soul',3)],
 tenda:()=>[
  L(12,1,12,5,1.4,'wood'),P([[12.5,1.2],[16.5,2.4],[12.5,3.6]],'blood'),
  P([[12,4],[21.5,20],[2.5,20]],'bone'),
  P([[12,4],[14.6,20],[9.4,20]],'void',{flat:0}),
  P([[12,8],[9.4,20],[8.2,20]],'bone',{flat:1}),
  R(1.5,20,21,2.4,'wood')],
 livro:()=>[
  P([[1.5,6],[12,7.4],[22.5,6],[22.5,20.5],[12,21.8],[1.5,20.5]],'steel'),
  P([[3,5],[11.3,6.4],[11.3,19.8],[3,18.6]],'bone'),P([[21,5],[12.7,6.4],[12.7,19.8],[21,18.6]],'bone'),
  ...[9.4,11.8,14.2].map(y=>L(5,y,9.6,y+.5,.8,'steel',{flat:1})),...[9.4,11.8,14.2].map(y=>L(14.4,y+.5,19,y,.8,'steel',{flat:1})),
  R(15.5,18.5,1.6,4.5,'blood')],
 portal:()=>[
  R(3.5,9,17,13,'stone',{id:'a'}),C(12,9,8.5,'stone',{id:'a'}),
  R(6.8,10,10.4,12,'soul'),C(12,10,5.2,'soul',{glow:1}),
  R(2,21,20,2,'stone'),P([[10.5,0.8],[13.5,0.8],[13,3],[11,3]],'gold'),
  D([[12,8],[10,12],[14,14],[11,17]],'bone',3)],
 engrenagem:()=>[gear(12,12,10.4,7.6,8,'steel'),X(C(12,12,3.1)),A(12,12,3.1,5,0,360,'stone')],
 saida:()=>[
  R(3,2.5,11,19.5,'wood'),R(5,4.5,7,17.5,'void',{flat:0}),
  P([[5,4.5],[10,6.5],[10,20.5],[5,22]],'wood'),D([[8,13]],'gold',3),
  L(11.5,12,18.5,12,2.6,'soul'),P([[17,7.6],[22.4,12],[17,16.4]],'soul')],
 solo:()=>wanderer(10.6,1,'steel',{staff:8.6}),
 dupla:()=>[...wanderer(6.9,.8,'steel'),...wanderer(17.1,.8,'violet'),star(12,3.8,3.4,1.1,4,'soul')],
 broto:()=>[
  E(12,21,7,2.4,'wood'),L(12,20,12,10,1.8,'leaf'),
  P(rot([[3,10],[7,7.4],[11.6,10],[7,12.6]],-18,8,10),'leaf'),
  P(rot([[12.4,8],[17,4.6],[21.6,8],[17,11.4]],20,17,8),'leaf')],
 espada:()=>[
  P([[20.5,2.5],[21.5,3.5],[10.5,14.5],[8.8,12.8]],'steel',{id:'bl'}),P([[20.5,2.5],[22,2],[21.5,3.5]],'steel',{id:'bl'}),
  L(5.8,11.6,11.6,17.4,2.4,'gold'),L(4,19.4,8,15.4,2.2,'wood'),C(3.4,20.6,1.8,'gold')],
 bow:()=>[
  A(6,12,8.5,10.6,-62,62,'wood'),L(9.8,3,9.8,21,.8,'bone',{flat:2}),
  L(3,12,20,12,1.3,'wood'),P([[19,8.8],[23,12],[19,15.2]],'steel'),P([[2,9.4],[5.5,12],[2,14.6]],'blood')],
 bolt:()=>[P([[15,1],[5.5,13.5],[11.2,13.5],[8,23],[18.5,9.5],[12.8,9.5],[16.5,1]],'soul',{glow:1})],
 orb:()=>[
  C(12,10,7.6,'soul',{glow:1}),E(9.5,7.6,2,1.4,'bone',{flat:3}),D([[14,13],[15,12]],'bone',3),
  P([[6.5,17.5],[17.5,17.5],[16,20],[8,20]],'gold'),R(5,20,14,2.6,'gold')],
 moon:()=>[C(11,12,9,'bone'),X(C(16.4,8.6,7.4)),D([[19,15],[21,11],[17,20]],'soul',3)],
 time:()=>[
  P([[6.5,4.5],[17.5,4.5],[13.2,12],[17.5,19.5],[6.5,19.5],[10.8,12]],'ice'),
  P([[8.6,6.6],[15.4,6.6],[12,11]],'gold'),P([[8,19.5],[16,19.5],[12,15]],'gold'),L(12,11,12,15.5,.8,'gold',{flat:3}),
  L(5.6,4,5.6,20,1.4,'wood'),L(18.4,4,18.4,20,1.4,'wood'),
  R(3.5,1.5,17,3,'gold'),R(3.5,19.5,17,3,'gold')],
 shield:()=>[
  P(sym([[12,1.8],[20.5,3],[20.5,11],[17.6,17.2]]).concat([[12,22]]).concat([[6.4,17.2]]),'steel'),
  P([[12,1.8],[20.5,3],[20.5,11],[17.6,17.2],[12,22],[6.4,17.2],[3.5,11],[3.5,3]],'steel'),
  P([[12,4],[18.4,5],[18.4,10.8],[16,15.8],[12,19.6],[8,15.8],[5.6,10.8],[5.6,5]],'soul'),
  L(12,6,12,17,2,'bone'),L(8,9.5,16,9.5,2,'bone')],
 wind:()=>[
  A(15,8,3,4.6,-200,40,'soul'),L(2,11.6,15,11.6,1.6,'soul'),
  A(17,16,2.6,4.2,-40,190,'bone'),L(4,15.4,17,15.4,1.6,'bone'),L(6,7.6,13,7.6,1.4,'soul')],
 feather:()=>[
  P(rot([[12,1.5],[16.5,6],[17,13],[14,19],[12,21],[10,19],[7,13],[7.5,6]],35),'bone'),
  X(L(20.6,6.4,17.4,8.6,1)),X(L(4.6,14.4,7.6,12.6,1)),
  L(18.5,3.5,4,20.5,1,'steel',{flat:1}),L(5,19.5,2.5,22.5,1.3,'steel')],
 goblet:()=>[
  P([[4,3],[20,3],[19,8],[15.5,12],[8.5,12],[5,8]],'gold'),E(12,4.6,7,1.6,'blood',{flat:1}),
  R(10.8,12,2.4,6,'gold'),P([[7,21.5],[17,21.5],[15,18],[9,18]],'gold'),D([[7,6],[8,8]],'bone',3)],
 hammer:()=>[R(10.6,9,2.8,14,'wood'),R(3.5,3,17,7,'steel'),R(10,8.6,4,2,'gold'),D([[5,4],[6,4]],'bone',3)],
 sea:()=>[C(12.5,11.6,8.6,'soul',{id:'w'}),X(C(15.6,14.4,4.2)),R(1,18.4,22,4.4,'soul',{id:'w'}),R(1,20.8,22,1.8,'soul',{flat:0}),
  A(12.5,11.6,7.2,8.6,195,300,'bone',{flat:3}),D([[19,9],[20,11],[3,17],[6,16]],'bone',3)],
 crown:()=>[
  P([[3,16],[3,7],[7.5,11.5],[12,4],[16.5,11.5],[21,7],[21,16]],'gold'),R(3,15.5,18,4.5,'gold'),
  C(3,6.4,1.5,'bone'),C(12,3.4,1.5,'bone'),C(21,6.4,1.5,'bone'),
  C(7.5,17.8,1.3,'blood'),C(12,17.8,1.5,'soul'),C(16.5,17.8,1.3,'blood')],
 eye:()=>[
  P([[1.5,12],[6.5,7],[12,5.5],[17.5,7],[22.5,12],[17.5,17],[12,18.5],[6.5,17]],'bone'),
  C(12,12,4.6,'soul'),C(12,12,2,'void',{flat:0}),D([[10,10],[11,10]],'bone',3)],
 tree:()=>[
  P([[10.4,13],[13.6,13],[14.4,20],[17,22.5],[7,22.5],[9.6,20]],'wood'),
  C(12,8.5,6.4,'leaf',{id:'c'}),C(6.6,12,4.6,'leaf',{id:'c'}),C(17.4,12,4.6,'leaf',{id:'c'}),C(12,13,4,'leaf',{id:'c'})],
 star:()=>[P([[12,1],[14.2,9.8],[23,12],[14.2,14.2],[12,23],[9.8,14.2],[1,12],[9.8,9.8]],'gold'),D([[11,9],[11,10]],'bone',3)],
 heart:()=>[C(7.8,8.8,5,'blood',{id:'h'}),C(16.2,8.8,5,'blood',{id:'h'}),P([[3.1,10.6],[20.9,10.6],[12,21.5]],'blood',{id:'h'}),E(6.6,7.4,1.6,1.2,'bone',{flat:3})],
 drop:()=>[C(12,15,6.4,'soul',{id:'d'}),P([[12,1.6],[17.8,13],[6.2,13]],'soul',{id:'d'}),E(9.6,14.4,1.3,2,'bone',{flat:3})],
 pause:()=>[R(5,4,5,16,'bone'),R(14,4,5,16,'bone')],
 coin:()=>[C(12,12,9.6,'gold'),C(12,12,6.6,'gold'),P([[12,7.4],[14.6,12],[12,16.6],[9.4,12]],'bone',{flat:3}),D([[7,6],[6,7]],'bone',3)],
 castle:()=>[
  R(3,8,5,14,'stone',{id:'w'}),R(16,8,5,14,'stone',{id:'w'}),R(6,11,12,11,'stone',{id:'w'}),
  ...[3,6.2,16,19.2].map(x=>R(x,5.8,1.8,2.4,'stone',{id:'w'})),
  R(10.6,4,2.8,7,'stone'),L(12,1,12,4,.9,'wood'),P([[12.4,1],[16,2],[12.4,3]],'blood'),
  R(9.4,15,5.2,7,'void',{flat:0}),C(12,15,2.6,'void',{flat:0}),D([[4,11],[17,11]],'soul',3)],
 lock:()=>[A(12,10,3.4,5.6,180,360,'steel'),R(6.4,9.6,2.2,2,'steel'),R(15.4,9.6,2.2,2,'steel'),
  R(4.5,10.5,15,11.5,'gold'),C(12,15,1.8,'void',{flat:0}),P([[11.2,15.5],[12.8,15.5],[13.4,19],[10.6,19]],'void',{flat:0})],
 key:()=>[A(7.6,7.6,2.2,5,0,360,'gold'),L(11,11,20.5,20.5,2.6,'gold'),L(16.5,16.5,19,14,2,'gold'),L(19,19,21.5,16.5,2,'gold')],
 sword2:()=>[
  L(4,4,18,18,2.6,'steel'),L(20,4,6,18,2.6,'steel'),
  L(14.5,19.5,19.5,14.5,1.8,'gold'),L(4.5,14.5,9.5,19.5,1.8,'gold'),
  L(18.5,18.5,21.5,21.5,1.8,'wood'),L(5.5,18.5,2.5,21.5,1.8,'wood')],
 pouch:()=>[
  E(12,15.4,8,6.8,'wood',{id:'p'}),P([[8,5],[16,5],[14.4,9.6],[9.6,9.6]],'wood',{id:'p'}),
  R(8.6,8.6,6.8,2,'gold'),C(12,15.6,2,'gold'),D([[7,13],[7,14]],'bone',3)],
 paw:()=>[E(12,16.6,5.2,4.4,'bone'),C(5,10.6,2.1,'bone'),C(9.3,6.2,2.2,'bone'),C(14.7,6.2,2.2,'bone'),C(19,10.6,2.1,'bone'),
  E(12,17.2,2.6,1.8,'stone',{flat:1})],
 sound:()=>[R(2.5,8.6,5,6.8,'steel'),P([[7,8.6],[12.5,3.5],[12.5,20.5],[7,15.4]],'steel'),
  A(12.5,12,4,5.6,-50,50,'soul'),A(12.5,12,7.4,9,-50,50,'soul')],
 note:()=>[E(7.6,18,3.6,2.8,'bone'),R(9.4,4,2.2,14,'bone'),P([[11,4],[19,2],[19,6.4],[11,8.4]],'bone'),E(16.6,15.6,3.2,2.4,'soul'),R(18,5,2,10.4,'soul')],
 wave:()=>[
  L(5,2,5,23,1.8,'wood'),C(5,2,1.4,'gold'),
  P([[6,3],[20,3],[18,8],[20,13.5],[16.5,12.5],[14,15],[11.5,12.5],[8.5,15],[6,13]],'blood'),
  E(12.6,7.6,2.6,2.4,'bone'),R(11.4,9,2.4,1.6,'bone'),D([[11,7],[13,7]],'void',0)],
 potion:()=>[
  C(12,15.4,7,'ice'),R(9.6,3.6,4.8,6.4,'ice'),
  S(12,15.4,5.6,13.6,'soul'),R(9,1.5,6,3,'wood'),D([[8,12],[8,13],[9,11]],'bone',3)],
 target:()=>[C(12,12,10,'bone'),C(12,12,7.6,'blood'),C(12,12,5,'bone'),C(12,12,2.6,'blood')],
 arrow:()=>[P([[3,9],[12.5,9],[12.5,3.8],[21.5,12],[12.5,20.2],[12.5,15],[3,15]],'bone')],
 bone:()=>[
  L(6.5,17.5,17.5,6.5,3,'bone',{id:'o'}),C(4.4,17.4,2.3,'bone',{id:'o'}),C(6.6,19.6,2.3,'bone',{id:'o'}),
  C(17.4,4.4,2.3,'bone',{id:'o'}),C(19.6,6.6,2.3,'bone',{id:'o'})],
 diario:()=>[
  R(4,3,16,18,'bone'),R(2.6,2,18.8,2.6,'steel'),R(2.6,19.4,18.8,2.6,'steel'),
  Q([[7,7],[10,10],[9,13],[13,15],[16,12]],.9,'blood',{flat:1}),P([[15.5,10],[18,10.8],[16.4,13]],'blood')],
 mapa:()=>[
  P([[2.5,5],[9,3],[15,5],[21.5,3],[21.5,19],[15,21],[9,19],[2.5,21]],'bone'),
  L(9,3.5,9,18.5,1,'steel',{flat:1}),L(15,5.5,15,20.5,1,'steel',{flat:1}),
  Q([[4.5,9],[8,12],[12,8.5],[15.5,11]],.9,'soul',{flat:1}),L(15.8,13,19.2,16.6,1.2,'blood',{flat:2}),L(19.2,13,15.8,16.6,1.2,'blood',{flat:2})],
 boot:()=>[
  P([[7,2.5],[15,2.5],[15,13],[21.5,16],[21.5,20],[4.5,20],[5.6,12]],'wood'),
  R(6.6,2.5,9,3,'steel'),R(4,20,18,2.4,'void',{flat:2}),D([[8,7],[8,8]],'bone',3)],
 glove:()=>[
  P([[6,11],[18,11],[18.6,17],[16,21],[8,21],[5.4,17]],'wood',{id:'g'}),
  ...[7.4,10.6,13.8].map(x=>R(x,3.5,2.8,9,'wood',{id:'g'})),R(16.6,5.6,2.6,7.6,'wood',{id:'g'}),
  L(4.6,13,2.6,10,2.6,'wood',{id:'g'}),R(7,19.6,10,3,'gold')],
 medal:()=>[
  P([[6,1],[10.4,1],[13.4,10],[9,10]],'blood'),P([[18,1],[13.6,1],[10.6,10],[15,10]],'soul'),
  C(12,15.4,7,'gold'),star(12,15.4,4.2,1.8,5,'bone',{flat:3})],
 quiver:()=>[
  ...[8.5,12,15.5].map((x,i)=>L(x,9,x+(i-1)*1.2,2.5,1,'wood')),
  ...[8.5,12,15.5].map((x,i)=>P([[x+(i-1)*1.2-1.6,1.4],[x+(i-1)*1.2+1.6,1.4],[x+(i-1)*1.2,5]],i===1?'blood':'bone')),
  R(6,8,12,15,'wood'),R(6,11,12,1.8,'gold'),R(6,18.4,12,1.8,'gold')],
 tip:()=>[L(3,21,12,12,1.8,'wood'),P([[11,9],[21.5,2.5],[15,13]],'steel'),P([[9.5,13.5],[10.6,9.6],[14.4,13.4],[10.5,14.5]],'steel')],
 cloak:()=>[
  P([[12,2],[16,4.5],[17,9],[21,22],[3,22],[7,9],[8,4.5]],'violet'),
  E(12,8,3.2,3.6,'void',{flat:0}),D([[11,8],[13,8]],'soul',3),
  C(12,12.6,1.6,'gold'),D([[6,18],[7,15],[17,19]],'bone',3)],
 gem:()=>[
  P([[7,3],[17,3],[21,8.6],[12,22],[3,8.6]],'soul',{glow:1}),
  P([[7,3],[10.4,8.6],[3,8.6]],'ice'),P([[17,3],[13.6,8.6],[21,8.6]],'soul'),
  P([[10.4,8.6],[13.6,8.6],[12,22]],'ice'),D([[9,4],[8,5]],'bone',3)],
 rune:()=>[
  R(5.5,8,13,14.5,'stone',{id:'s'}),C(12,8.4,6.5,'stone',{id:'s'}),R(3,21,18,2,'stone',{flat:0}),
  R(11.5,5,1,13,'soul',{flat:3}),L(12,11,15.4,7.6,1,'soul',{flat:3}),L(12,11,8.6,7.6,1,'soul',{flat:3}),L(12,15,15,18,1,'soul',{flat:2}),
  D([[6,20],[7,19],[17,20]],'leaf',2)],
 coffin:()=>[P([[9,1.5],[15,1.5],[19,7],[16.6,22.5],[7.4,22.5],[5,7]],'wood'),L(12,6,12,16,2,'bone'),L(8.6,9.4,15.4,9.4,2,'bone')],
 ghost:()=>[
  C(12,9.6,7.6,'bone',{id:'g'}),R(4.4,9.6,15.2,10,'bone',{id:'g'}),
  ...[5.6,9.4,13.2,17].map(x=>P([[x-1.4,19],[x+2.4,19],[x+.5,22.6]],'bone',{id:'g'})),
  E(9.2,10,1.6,2.4,'void',{flat:0}),E(14.8,10,1.6,2.4,'void',{flat:0}),E(12,15,1.4,1.2,'void',{flat:0})],
 // Ults: uma por herói (src/combat/ult.js).
 ult_warrior:()=>[
  P([[12,.8],[15.4,5.4],[18.8,8.4],[20,13],[18.4,17.4],[14.6,19.6],[9.4,19.6],[5.6,17.4],[4,13],[5.2,8.4],[8.6,5.4]],'ember'),
  P([[12,4],[14.6,8],[16.6,11.4],[16.4,15.4],[13.6,17.6],[10.4,17.6],[7.6,15.4],[7.4,11.4],[9.4,8]],'gold'),
  P([[10.4,2.4],[13.6,2.4],[13.6,18.4],[12,22.8],[10.4,18.4]],'steel',{id:'l'}),L(12,4,12,20,.9,'bone',{flat:3}),
  R(7,4.6,10,2.2,'gold',{id:'g'}),R(10.8,.6,2.4,4,'wood',{id:'c'})],
 ult_viking:()=>[
  P([[3.4,12],[1.2,6.6],[2.2,1.4],[5,5.4],[8,8]],'bone',{id:'e'}),P([[20.6,12],[22.8,6.6],[21.8,1.4],[19,5.4],[16,8]],'bone',{id:'d'}),
  P([[4,12.6],[4.6,8.6],[7.4,5],[12,3.2],[16.6,5],[19.4,8.6],[20,12.6]],'steel',{id:'k'}),R(3.8,11.6,16.4,2.8,'gold',{id:'f'}),
  P([[4.6,14.4],[19.4,14.4],[18.2,18.4],[15.2,22.6],[12,23.4],[8.8,22.6],[5.8,18.4]],'ember',{id:'b'}),
  R(10.9,11.6,2.2,5.8,'steel',{id:'n'}),R(6.8,15,2.8,1.8,'bone',{flat:3}),R(14.4,15,2.8,1.8,'bone',{flat:3})],
 ult_mage:()=>[
  ...[[0,.6,2.6],[62,2.2,2.2],[118,1,2.6],[180,2,2.2],[242,.8,2.6],[300,2.4,2.2]].map(([g,p,w],i)=>P(rot([[12,p],[12+w,8],[12-w,8]],g),'ice',{id:'p'+i})),
  C(12,12,7.2,'soul',{id:'o'}),
  P([[6.4,9],[11,5.4],[13.4,9.6],[8.6,13]],'ice',{flat:3}),P([[13.6,5.4],[18,9.4],[15.4,12.2],[14,9.4]],'ice',{flat:2}),
  P([[9,13.8],[13.6,10.6],[15.4,14.4],[11.4,18.4]],'ice',{flat:2}),P([[6,11.4],[8,14.2],[9.6,17.6],[6.4,15]],'ice',{flat:1})],
 ult_archer:()=>[4.6,12,19.4].flatMap((x,i)=>{const t=i===1?0:3.4;return [
  L(x,6+t,x,20.4,1.4,'wood',{id:'h'+i}),P([[x,.6+t],[x+3,6.4+t],[x,5.2+t],[x-3,6.4+t]],'leaf',{id:'t'+i}),
  P([[x,17],[x+2.8,15.6],[x+2.8,20.6],[x,22.8],[x-2.8,20.6],[x-2.8,15.6]],'leaf',{id:'a'+i}),L(x,16.4,x,21.6,.9,'bone',{flat:3})]}),
 ult_necromancer:()=>[
  P([[12,23],[6,21.6],[2.6,17],[3.6,11.6],[5.6,14],[6,8.6],[9,11],[12,6],[15,11],[18,8.6],[18.4,14],[20.4,11.6],[21.4,17],[18,21.6]],'leaf',{id:'c'}),
  P([[5.6,8.4],[4.8,1.8],[8.6,4.8],[12,.8],[15.4,4.8],[19.2,1.8],[18.4,8.4]],'gold',{id:'r'}),
  E(12,12.2,6.4,5.8,'bone',{id:'k'}),R(8.4,15,7.2,4.4,'bone',{id:'k'}),
  E(9.4,12.4,1.9,2.1,'void',{flat:0}),E(14.6,12.4,1.9,2.1,'void',{flat:0}),
  D([[8,12],[9,12],[14,12],[15,12]],'leaf',3),L(12,16.4,12,19,.9,'void',{flat:0}),L(9.8,17.4,9.8,19,.9,'void',{flat:0}),L(14.2,17.4,14.2,19,.9,'void',{flat:0})],
 skulls:()=>{
  const sk=(x,y,s)=>[E(x,y,5*s,4.6*s,'bone',{id:'s'+x}),R(x-3*s,y+2*s,6*s,3.6*s,'bone',{id:'s'+x}),
   E(x-1.9*s,y+.4*s,1.3*s,1.5*s,'void',{flat:0}),E(x+1.9*s,y+.4*s,1.3*s,1.5*s,'void',{flat:0}),
   L(x,y+2.4*s,x,y+3*s,.9,'void',{flat:0})];
  return [...sk(5.6,7,.8),...sk(18.4,7,.8),...sk(12,14.2,1.05)];
 },
 scythe:()=>[L(5,22,15,5,1.8,'wood'),A(10.6,9.6,6.6,9.4,-150,-30,'steel'),P([[17.6,4.6],[22.6,9],[18,6.4]],'steel')],
 stew:()=>[
  E(12,13,9.5,3,'ember'),P([[2.5,13],[21.5,13],[18,20],[6,20]],'wood'),R(8,20,8,2,'wood'),
  C(9,12.6,1.2,'leaf',{flat:2}),C(14.6,12.8,1.2,'bone',{flat:2}),
  Q([[8,9],[7,6.5],[8.4,4]],1,'bone',{flat:2}),Q([[13.4,9],[12.4,6.5],[13.8,3.5]],1,'bone',{flat:2})],
 clover:()=>[
  L(12,13,17,22.5,1.6,'leaf'),
  ...[[12,7],[17,12],[12,17],[7,12]].map(([x,y],i)=>C(x,y,3.8,'leaf',{id:'l'+i})),C(12,12,1.6,'gold',{flat:2})],
 // Machado e picareta cruzados.
 lenhador:()=>[
  L(5,4,19,22,1.9,'wood'),L(19,4,5,22,1.9,'wood'),
  P([[1.6,8.4],[3,4],[7.4,1.4],[9.6,3.4],[7.6,5.8],[4.6,7.4]],'steel'),
  P([[13.4,2.4],[17.6,1.6],[21,4],[22.6,8.6],[19.6,8],[17.4,5.6],[14.6,5]],'steel'),
  D([[4,4],[5,3],[19,3],[18,3]],'bone',3),R(10.4,11.4,3.2,3.2,'gold')],
 // Suporte de parede com três armas em pé.
 arsenal:()=>[
  R(2,8,20,3,'wood'),R(2,17.6,20,3.4,'wood'),
  P([[5,1.4],[6.8,4],[6.8,15],[3.2,15],[3.2,4]],'steel'),R(2.2,14.6,5.6,1.8,'gold'),R(4.2,16,1.6,5.4,'wood'),
  L(12,5,12,22,1.6,'wood'),P([[12,.8],[14.6,5],[12,8],[9.4,5]],'steel'),
  L(19,2,19,22,1.6,'wood'),P([[19,2.4],[14.8,3.4],[14.2,9],[19,8]],'steel'),D([[4,5],[4,6],[15,5]],'bone',3)],
 // Bota com sola de ferro cravejada.
 solado:()=>[
  P([[7,1.6],[14.6,1.6],[14.6,11.4],[21.6,14.6],[21.6,17.6],[4.6,17.6],[5.6,10.6]],'wood'),R(6.4,1.6,9,2.8,'gold'),
  R(3.6,17,19,3,'steel'),...[4,8.6,13.2,17.8].map(x=>P([[x,20],[x+3.6,20],[x+1.8,23.4]],'steel')),D([[8,6],[8,7]],'bone',3)],
 // Bigorna de perfil: mesa, chifre e pé.
 bigorna:()=>[
  P([[6,6],[21.6,6],[21.6,11],[16.4,12.6],[15.4,16],[18.4,19.4],[18.4,22],[5.6,22],[5.6,19.4],[8.6,16],[7.8,12.6]],'steel',{id:'b'}),
  P([[7,6.4],[7,11],[1.2,7.6]],'steel',{id:'b'}),R(6.4,6,15,1.4,'steel',{flat:3}),R(5.6,20.4,12.8,1.6,'gold'),
  star(14,3,2.8,.9,4,'ember')],
 // Coroa de galho espinhento em volta de uma gota de sangue.
 espinhos:()=>[
  ...[0,45,90,135,180,225,270,315].map(a=>P(rot([[10.6,5.4],[13.4,5.4],[12,.8]],a+12),'leaf')),
  A(12,12,5,8,0,360,'leaf'),P([[12,7.6],[14.6,12.4],[13.8,15],[12,16],[10.2,15],[9.4,12.4]],'blood')],
 // Medalhão com um raio.
 trovao:()=>[
  A(12,5,3.2,5,180,360,'gold'),P([[12,4],[20.4,8.4],[20.4,17],[12,22.6],[3.6,17],[3.6,8.4]],'gold'),
  P([[12,6.4],[18.4,9.6],[18.4,16],[12,20.2],[5.6,16],[5.6,9.6]],'void',{flat:1}),
  P([[13.8,7],[8,13.8],[11.4,13.8],[10,19],[16,12],[12.6,12],[14.8,7]],'soul',{flat:3})],
 // Bolsa de moedas com a nota de dívida.
 credito:()=>[
  P([[10,2],[21,2],[21,16],[10,16]],'bone'),...[5,7.4,9.8].map(y=>R(12.4,y,6.4,1,'steel',{flat:1})),
  E(8.6,16.6,7,6,'wood',{id:'p'}),P([[5.4,8],[11.8,8],[10.6,11.6],[6.6,11.6]],'wood',{id:'p'}),R(5.6,10.6,6,1.8,'gold'),
  C(8.6,17,2.4,'gold'),C(18.4,20,2.6,'gold'),D([[4,15],[4,16]],'bone',3)],
 // Livro aberto com a página virando.
 leitura:()=>[
  P([[1.5,8],[12,9.4],[22.5,8],[22.5,21],[12,22.4],[1.5,21]],'violet'),
  P([[3,7],[11.4,8.4],[11.4,20.4],[3,19]],'bone'),P([[21,7],[12.6,8.4],[12.6,20.4],[21,19]],'bone'),
  P([[12,8.4],[14.4,2.4],[20.4,1.6],[17.6,7.6],[12.6,12]],'bone',{id:'v'}),
  ...[11.4,13.8,16.2].map(y=>L(5,y,9.6,y+.5,.8,'violet',{flat:1})),...[13.8,16.2].map(y=>L(14.4,y+.5,19,y,.8,'violet',{flat:1})),
  star(16.4,4.8,1.9,.7,4,'gold',{flat:3})],
 // Nicho de devoção: vela acesa dentro do arco.
 padroeiro:()=>[
  C(12,9.4,8.4,'stone',{id:'n'}),R(3.6,9.4,16.8,11,'stone',{id:'n'}),C(12,10,5.8,'void',{flat:0}),R(6.2,10,11.6,9.4,'void',{flat:0}),
  R(1.8,19.6,20.4,3.2,'stone'),R(10.2,13,3.6,6.6,'bone'),R(9.2,18.4,5.6,1.4,'gold'),
  P([[12,5.4],[14.2,9.4],[13.4,12],[12,12.8],[10.6,12],[9.8,9.4]],'ember',{glow:1}),E(12,10.6,1,1.5,'gold',{flat:3}),D([[12,2]],'gold',3)],
 // Caveira com chifres pregada numa placa de troféu.
 trofeu:()=>[
  P([[4,5],[20,5],[20,15],[12,22.8],[4,15]],'wood'),P([[6,7],[18,7],[18,14.4],[12,20.2],[6,14.4]],'wood',{flat:0}),
  Q([[7.6,9],[3.4,7.4],[2.4,2]],2.2,'bone'),Q([[16.4,9],[20.6,7.4],[21.6,2]],2.2,'bone'),
  E(12,10.6,5,4.6,'bone',{id:'k'}),R(9.2,12.6,5.6,4,'bone',{id:'k'}),E(10,11,1.4,1.6,'void',{flat:0}),E(14,11,1.4,1.6,'void',{flat:0}),
  D([[12,14]],'void',0),R(8.6,2.4,6.8,1.8,'gold')],
 // Concha aberta com a pérola dentro.
 perola:()=>[
  P([[12,1.6],[17.6,2.8],[21.6,6.8],[21.4,11.6],[12,13],[2.6,11.6],[2.4,6.8],[6.4,2.8]],'leaf'),
  ...[-52,-26,0,26,52].map(a=>{const [p]=rot([[12,2.6]],a,12,13);return L(12,12.4,p[0],p[1]+.6,.9,'leaf',{flat:3})}),
  P([[2,13.6],[22,13.6],[19,19.4],[12,22.6],[5,19.4]],'leaf'),E(12,14.2,8.6,2.4,'void',{flat:0}),
  C(12,12.8,4.2,'bone',{glow:1}),D([[10,11],[11,10],[10,12]],'soul',3)],
 // Escama em bico com o olho da Górgona no meio.
 escama:()=>[P([[12,1.4],[19,4],[21.4,10],[18.6,17],[12,22.8],[5.4,17],[2.6,10],[5,4]],'violet'),P([[12,4.4],[17,6.4],[18.4,10.6],[16.4,15.6],[12,19.4],[7.6,15.6],[5.6,10.6],[7,6.4]],'leaf'),P([[6.6,11],[12,7.6],[17.4,11],[12,14.6]],'bone',{flat:3}),R(11.2,8.4,1.6,5.4,'void'),L(9,17,12,19,1,'leaf',{flat:3})],
 amulet:()=>[
  A(12,6,6.4,7.4,180,360,'gold'),L(5,6,9.6,12,1,'gold'),L(19,6,14.4,12,1,'gold'),
  P([[12,10],[17.4,15.6],[12,22.4],[6.6,15.6]],'gold'),P([[12,12.6],[15,15.6],[12,19.6],[9,15.6]],'soul',{glow:1})],
 /* Amuletos das Ruínas do Véu. */
 am_olho:()=>[P([[1.5,12],[7,6.4],[12,4.6],[17,6.4],[22.5,12],[17,17.6],[12,19.4],[7,17.6]],'violet'),C(12,12,4.4,'bone',{flat:3}),C(12,12,2.6,'soul'),D([[11,11]],'bone',3)],
 am_passo:()=>[P([[5,3],[11,3],[11,12],[17.6,14.4],[20,18],[20,21],[5,21]],'soul',{glow:1}),R(5,19,15,2.4,'violet'),L(1.4,8,3.4,8,1,'ice',{flat:2}),L(.8,12,3.2,12,1,'ice',{flat:2}),L(1.4,16,3.4,16,1,'ice',{flat:2}),R(5,6,6,1.4,'ice',{flat:3})],
 am_suspiro:()=>[P(sym([[6,2],[6.4,6],[11,12],[6.4,18],[6,22]]),'ice'),R(4,1,16,3,'gold'),R(4,20,16,3,'gold'),P([[8.6,18.8],[12,14.6],[15.4,18.8]],'blood',{flat:2}),P([[9.4,7],[14.6,7],[12,10.4]],'blood',{flat:2}),L(12,10,12,15,1,'blood',{flat:2})],
 am_moeda:()=>[C(12,12,10,'gold'),P([[5,12.6],[19,12.6],[17,18.6],[12,20.4],[7,18.6]],'void',{flat:0}),P([[6,12.6],[9.4,12.6],[7.7,15.6]],'bone',{flat:3}),P([[10.4,12.6],[13.6,12.6],[12,16]],'bone',{flat:3}),P([[14.6,12.6],[18,12.6],[16.3,15.6]],'bone',{flat:3}),R(7,7,3,3,'void',{flat:0}),R(14,7,3,3,'void',{flat:0})],
 am_casca:()=>[C(12.6,11.6,9.4,'wood'),A(12.6,11.6,5.6,6.8,150,460,'wood',{flat:0}),A(12.6,11.6,2,3.2,0,300,'wood',{flat:0}),P([[3,19],[20,19],[22.4,22.4],[1.6,22.4]],'bone'),L(17,4,14,9,1,'void',{flat:0}),L(14,9,17,11,1,'void',{flat:0})],
 am_pavio:()=>[C(11,14.4,8.4,'void'),R(12.6,4.6,5,3.6,'steel'),Q([[15.4,5],[16.6,2.6],[19.6,3]],1.4,'wood'),star(20.6,3.6,3.2,1.3,4,'ember',{flat:3}),D([[7,11],[7,12],[8,10]],'bone',2),P([[7,15.6],[15,15.6],[13,18.4],[9,18.4]],'ember',{flat:2})],
 am_raiz:()=>[L(12,2,12,13,3,'wood'),Q([[12,11],[7,14],[5.4,19],[2.4,21.6]],2,'wood'),Q([[12,11],[17,14],[18.6,19],[21.6,21.6]],2,'wood'),Q([[12,12],[11,17],[12.6,22.4]],2,'wood'),E(7.4,5.2,3.4,1.9,'leaf'),E(16.8,4,3.4,1.9,'leaf')],
 am_coracao:()=>[P([[12,21.4],[3,12.4],[2.6,7.4],[6.4,4],[10,4.8],[12,7.6],[14,4.8],[17.6,4],[21.4,7.4],[21,12.4]],'blood'),L(12.6,7,9.6,12,1,'bone',{flat:3}),L(9.6,12,13.6,15.6,1,'bone',{flat:3}),L(8.6,8.4,12.4,10.4,1,'bone',{flat:3}),L(9.6,14.6,12.6,12.4,1,'bone',{flat:3}),D([[5,7],[6,6]],'bone',3)],
 am_sombra:()=>[P([[14,2],[17,3.4],[18.6,8],[19.4,14],[21,22],[8,22],[9.6,14],[10.4,8],[12,3.4]],'violet'),E(14.4,8.6,2.6,3,'void',{flat:0}),D([[13,8],[16,8]],'bone',3),P([[7,5],[9,6],[8,12],[6.4,22],[1.6,22],[3.6,14],[4.6,8]],'void'),D([[5,10],[7,10]],'soul',2)],
 magnet:()=>[A(12,10.6,4,8.6,0,180,'blood'),R(3.4,3,4.6,7.6,'blood'),R(16,3,4.6,7.6,'blood'),R(3.4,2,4.6,3.2,'bone'),R(16,2,4.6,3.2,'bone')],
 axe:()=>turn([L(12,3,12,23,1.8,'wood'),
  P([[12.6,4],[16,3],[19.6,1.4],[21.6,6.6],[19.6,12],[16,10.4],[12.6,9.6]],'steel'),P([[11.4,5],[8.4,6.6],[11.4,8.4]],'steel'),
  R(11,4,2,6,'gold'),L(20.2,2.6,20.2,10.6,1,'bone',{flat:2})],28),
 snow:()=>[0,60,120].flatMap(a=>{const [p,q]=rot([[12,1.5],[12,22.5]],a);const k=rot([[9,4],[12,6.6],[15,4]],a);const k2=rot([[9,20],[12,17.4],[15,20]],a);return [L(p[0],p[1],q[0],q[1],1.4,'ice'),Q(k,1,'ice'),Q(k2,1,'ice')]}).concat([C(12,12,2,'bone',{flat:3})]),
 mug:()=>[A(17.6,13,2.4,4.6,-90,90,'wood'),R(4,6,13,16,'wood'),R(4,9,13,1.6,'gold'),R(4,18,13,1.6,'gold'),
  C(5.8,5.6,2.6,'bone',{id:'f'}),C(10.4,4.6,3,'bone',{id:'f'}),C(15,5.6,2.6,'bone',{id:'f'})],
 horn:()=>{
  const B=t=>{const a=[3.2,5],b=[5,20.5],c=[19.6,14.6],u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]};
  const out=[];for(let i=0;i<=20;i++){const t=i/20,[x,y]=B(t);out.push(C(x,y,.9+2.9*t,'bone',{id:'h'}))}
  const band=t=>{const [x,y]=B(t),[x2,y2]=B(t+.02),nx=-(y2-y),ny=x2-x,l=Math.hypot(nx,ny),r=1.2+2.9*t;return L(x+nx/l*r,y+ny/l*r,x-nx/l*r,y-ny/l*r,1.3,'gold')};
  out.push(band(.42),band(.72),E(19.8,14.6,1.4,3.4,'void',{flat:0}));
  return out;
 },
 fist:()=>[
  R(5,7,14,11,'steel',{id:'f'}),...[5,8.6,12.2,15.8].map(x=>R(x,4,3.2,4.6,'steel',{id:'f'+x})),
  R(2,10,4,6,'steel'),R(7,18,10,4.5,'gold')],
 emblem:()=>[P([[12,1],[22,12],[12,23],[2,12]],'steel'),P([[12,5],[18,12],[12,19],[6,12]],'stone'),C(12,12,2.8,'gold')],
 armor:()=>[
  P([[3,4],[8,2.5],[12,5],[16,2.5],[21,4],[21,10],[18,11],[17,21.5],[7,21.5],[6,11],[3,10]],'steel'),
  L(12,6,12,20,1,'steel',{flat:0}),R(7,14,10,1.4,'gold'),D([[5,5],[6,4]],'bone',3)],
 whetstone:()=>[...turn([P([[3.6,9.4],[20.4,9.4],[21.6,11],[21.6,14.4],[20.4,16],[3.6,16],[2.4,14.4],[2.4,11]],'stone'),
  L(4.6,11.4,19.4,11.4,1,'stone',{flat:3}),L(5,14,13,14,1,'stone',{flat:0})],-18),D([[16,4],[18,2],[20,5],[14,3],[19,7]],'gold',3)],
 cross:()=>[L(5,5,19,19,3.4,'blood',{id:'x'}),L(19,5,5,19,3.4,'blood',{id:'x'})],
 chest:()=>[R(3,11,18,10.5,'wood'),R(3,5.5,18,5.5,'wood',{id:'lid'}),R(3,10.4,18,1.4,'wood',{flat:0}),
  R(5.6,5.5,1.8,16,'gold'),R(16.6,5.5,1.8,16,'gold'),R(10.2,9,3.6,4.6,'gold'),D([[11,10],[12,10],[11,11],[12,11]],'void',0)],
 dice:()=>[P([[12,2.5],[21.5,7.2],[12,12],[2.5,7.2]],'bone',{flat:3}),P([[2.5,7.2],[12,12],[12,22.5],[2.5,17.6]],'bone',{flat:2}),
  P([[21.5,7.2],[12,12],[12,22.5],[21.5,17.6]],'bone',{flat:1}),
  E(12,7.2,1.6,.9,'void',{flat:0}),...[[5.4,11.6],[9,18.4],[7.2,15]].map(([x,y])=>E(x,y,.8,1.1,'void',{flat:0})),
  ...[[15,12.6],[18.6,11],[15,19.2],[18.6,17.6]].map(([x,y])=>E(x,y,.8,1.1,'void',{flat:0}))],
 fishing:()=>[L(3,21.5,18.6,3,1.4,'wood'),C(6.4,17.6,2,'steel'),L(19,3.4,19,15,.8,'bone',{flat:2}),
  A(17.4,15.6,1.1,2.1,-20,200,'steel',{flat:3}),E(13.4,9,1.4,1.4,'blood',{flat:2})],
 fish:()=>[E(10.6,12,7.6,4.8,'soul',{id:'f'}),P([[16.6,12],[22.6,6.6],[21,12],[22.6,17.4]],'soul',{id:'f'}),
  P([[8,7.6],[13,5],[13.6,8]],'soul'),A(6,12,3,3.8,-60,60,'soul',{flat:0}),D([[5,10]],'void',0),D([[4,9]],'bone',3)],
 wheat:()=>[L(12,22.5,12,5,1.2,'gold'),E(12,3.6,1.3,2.2,'gold'),
  ...[6.6,10,13.4].flatMap(y=>[E(10,y,1.4,2.2,'gold'),E(14,y,1.4,2.2,'gold')]),
  L(12,19,7.4,15.6,1,'leaf'),L(12,17.4,16.6,14,1,'leaf')],
 pickaxe:()=>turn([L(12,4.5,12,23,1.8,'wood'),A(12,15.4,9,11,205,335,'steel'),R(10.8,3.8,2.4,3,'gold')],32),
 keyboard:()=>[R(1.5,6.5,21,11.5,'steel'),
  ...[0,1,2,3,4,5].map(i=>R(3.4+i*3,8.4,2,1.8,'bone',{flat:2})),...[0,1,2,3,4].map(i=>R(4.9+i*3,11.2,2,1.8,'bone',{flat:2})),
  R(7,14.4,10,1.8,'bone',{flat:2}),R(3.4,14.4,2.4,1.8,'bone',{flat:1}),R(18.2,14.4,2.4,1.8,'bone',{flat:1})],
 soil:()=>[E(12,17.6,10.4,5.2,'wood'),L(4,17,20,17,.9,'wood',{flat:0}),L(6,20,18,20,.9,'wood',{flat:0}),
  L(12,13,12,7.6,1.2,'leaf'),E(9.6,7.6,2.2,1.2,'leaf'),E(14.4,6.4,2.2,1.2,'leaf')],
 phone:()=>[R(7.5,3,9,18,'steel',{id:'ph'}),R(9,5,6,12.5,'soul',{flat:1}),D([[11,19],[12,19]],'bone',2),
  A(12,12,9.6,10.8,200,320,'bone',{flat:3}),P([[20.4,4.4],[21.6,9.6],[16.8,7.6]],'bone',{flat:3}),
  A(12,12,9.6,10.8,20,140,'bone',{flat:2}),P([[3.6,19.6],[2.4,14.4],[7.2,16.4]],'bone',{flat:2})],
 wizard:()=>[
  P([[12,1],[15,4],[17,12],[19.5,17],[4.5,17],[7,12],[10,5]],'violet'),
  E(12,18,10.5,2.6,'violet'),R(6.6,13.6,10.8,2,'gold'),star(13,8.6,2.2,.9,4,'gold',{flat:3})],
};
const alias={book:'livro',skull:'cranio',play:'arrow',sword:'espada',backpack:'pouch',spark:'star',sprout:'broto',herb:'broto',water:'drop',shadow:'moon',training:'target',map:'diario',kills:'cranio',flag:'wave',bag:'pouch',ring:'amulet',fire:'chama',ice:'snow',gold:'coin',hourglass:'time',dash:'feather',swords:'sword2',gearbox:'engrenagem',clock:'time',boots:'boot',lightning:'bolt',bowl:'stew',plot:'soil',pick:'pickaxe',settings:'engrenagem',exit:'saida',merlin:'wizard'};
/* ── rasterização ───────────────────────────────────────────────── */
function inside(s,px,py){
 switch(s.t){
  case 'c':return (px-s.x)**2+(py-s.y)**2<=s.r*s.r;
  case 's':return py>=s.cut&&(px-s.x)**2+(py-s.y)**2<=s.r*s.r;
  case 'e':return ((px-s.x)/s.rx)**2+((py-s.y)/s.ry)**2<=1;
  case 'r':return px>=s.x&&px<s.x+s.w&&py>=s.y&&py<s.y+s.h;
  case 'l':return seg(px,py,s.x1,s.y1,s.x2,s.y2)<=s.w/2;
  case 'q':for(let i=1;i<s.pts.length;i++)if(seg(px,py,...s.pts[i-1],...s.pts[i])<=s.w/2)return true;return false;
  case 'a':{const d=Math.hypot(px-s.x,py-s.y);if(d<s.r1||d>s.r2)return false;if(s.a1-s.a0>=360)return true;
   let a=Math.atan2(py-s.y,px-s.x)*180/Math.PI;while(a<s.a0)a+=360;while(a>=s.a0+360)a-=360;return a<=s.a1;}
  case 'p':{let c=false;const p=s.pts;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];
   if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c=!c}return c;}
 }
 return false;
}
function seg(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let t=((px-x1)*dx+(py-y1)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(px-x1-t*dx,py-y1-t*dy)}
const cache={};
// swap troca materiais (ex.: {blood:'gold'}) para variantes do mesmo desenho.
function grid(name,swap){
 const id=alias[name]||name,key=id+(swap?'|'+JSON.stringify(swap):'');
 if(cache[key])return cache[key];
 const make=I[id];if(!make)return null;
 const reg=new Array(N*N).fill(-1),info=[],glow=new Set();
 make().forEach((s,i)=>{
  const id=s.id!=null?'#'+s.id:i;
  let r=info.findIndex(o=>o.id===id);
  if(r<0){r=info.length;info.push({id,m:(swap&&swap[s.m])||s.m,flat:s.flat,glow:s.glow})}
  if(s.t==='d'){for(const [x,y] of s.pts)if(x>=0&&y>=0&&x<N&&y<N)reg[y*N+x]=r;return}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(inside(s,x+.5,y+.5))reg[y*N+x]=s.m?r:-1;
 });
 // Luz do alto à esquerda: borda clara, borda escura e um degradê pela caixa do pedaço.
 const box=info.map(()=>[N,N,-1,-1]);
 reg.forEach((r,i)=>{if(r<0)return;const x=i%N,y=(i/N)|0,b=box[r];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)});
 const at=(x,y)=>x<0||y<0||x>=N||y>=N?-1:reg[y*N+x];
 // Detalhes chapados (olhos, dentes, gravuras) não criam borda de luz no material em volta.
 const edge=(x,y,r)=>{const v=at(x,y);return v!==r&&(v<0||info[v].flat==null)};
 const px=new Array(N*N).fill(null);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const r=reg[y*N+x];if(r<0)continue;
  const o=info[r],ramp=M[o.m];
  if(o.flat!=null){px[y*N+x]=ramp[o.flat];continue}
  const lit=edge(x-1,y,r)||edge(x,y-1,r),dark=edge(x+1,y,r)||edge(x,y+1,r);
  const b=box[r],t=((x-b[0])/Math.max(1,b[2]-b[0])+(y-b[1])/Math.max(1,b[3]-b[1]))/2;
  let tone=t<.34?2:1;
  if(lit&&!dark)tone=t<.62?3:2;
  else if(dark&&!lit)tone=0;
  else if(lit&&dark)tone=t<.5?2:1;
  else if(edge(x+1,y+1,r)&&t>.5)tone=0;
  px[y*N+x]=ramp[tone];
  if(o.glow)glow.add(r);
 }
 // Contorno de 1 px; pedaços de alma ganham um halo translúcido por fora.
 const out=[],halo=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  if(reg[y*N+x]>=0)continue;
  const n4=[at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)];
  if(n4.some(v=>v>=0)){out.push([x,y]);continue}
  const n8=[at(x-1,y-1),at(x+1,y-1),at(x-1,y+1),at(x+1,y+1)];
  if(n8.some(v=>v>=0))out.push([x,y]);
 }
 if(glow.size)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  if(reg[y*N+x]>=0||out.some(([a,b])=>a===x&&b===y))continue;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){if(dx*dx+dy*dy>5)continue;const v=at(x+dx,y+dy);if(v>=0&&glow.has(v)){halo.push([x,y,M[info[v].m][2]]);dy=dx=3}}
 }
 return cache[key]={px,out,halo};
}
function runs(cells){
 const rows={};for(const [x,y] of cells)(rows[y]=rows[y]||[]).push(x);
 let d='';
 for(const y in rows){const xs=rows[y].sort((a,b)=>a-b);let s=xs[0],p=s;
  for(let i=1;i<=xs.length;i++){if(xs[i]===p+1){p=xs[i];continue}d+='M'+s+' '+y+'h'+(p-s+1)+'v1h-'+(p-s+1)+'z';s=p=xs[i]}}
 return d;
}
const bodies={};
function body(name,swap){
 const key=(alias[name]||name)+(swap?'|'+JSON.stringify(swap):'');
 if(bodies[key])return bodies[key];
 const g=grid(name,swap);if(!g)return '';
 const by={};g.px.forEach((c,i)=>{if(c)(by[c]=by[c]||[]).push([i%N,(i/N)|0])});
 let s='';
 if(g.halo.length){const hc={};for(const h of g.halo)(hc[h[2]]=hc[h[2]]||[]).push(h);for(const c in hc)s+='<path fill="'+c+'" opacity=".3" d="'+runs(hc[c])+'"/>'}
 s+='<path fill="'+OUT+'" d="'+runs(g.out)+'"/>';
 for(const c in by)s+='<path fill="'+c+'" d="'+runs(by[c])+'"/>';
 return bodies[key]=s;
}
// Tamanho em CSS que cai num múltiplo inteiro de 24 pixels do aparelho.
// Pedidos menores que ~20 px reais não cabem um pixel por pixel: ficam no
// tamanho pedido e o navegador reduz com suavização, sem engrossar o layout.
function size(want){
 const dpr=Math.max(1,(typeof devicePixelRatio==='number'&&devicePixelRatio)||1),dev=want*dpr;
 if(dev<20)return {s:want,crisp:false};
 const k=Math.max(1,Math.round(dev/N));
 return {s:+(k*N/dpr).toFixed(3),crisp:true};
}
function has(name){return !!I[alias[name]||name]}
function svg(name,want=24,extra=''){
 if(!has(name))return '';
 const {s,crisp}=size(+want||24);
 return '<svg class="l-glyph vg-icon '+extra+'" aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24"'+(crisp?' shape-rendering="crispEdges"':'')+'>'+body(name)+'</svg>';
}
function file(name,px=96,swap){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+px+'" height="'+px+'" viewBox="0 0 24 24" shape-rendering="crispEdges">'+body(name,swap)+'</svg>\n';
}
// Silhueta de uma cor com contorno escuro, desenhada direto num canvas (selos dos patronos).
function paintMask(ctx,name,x,y,scale,color){
 const g=grid(name);if(!g)return false;
 ctx.fillStyle=OUT;
 for(const [a,b] of g.out)ctx.fillRect(x+a*scale,y+b*scale,scale,scale);
 ctx.fillStyle=color;
 g.px.forEach((c,i)=>{if(c)ctx.fillRect(x+(i%N)*scale,y+((i/N)|0)*scale,scale,scale)});
 return true;
}
// Pinta o ícone colorido num canvas (HUD desenhada no canvas: chefe, mapa, combo).
function paint(ctx,name,x,y,scale=1,o={}){
 const g=grid(name,o.swap);if(!g)return false;
 if(o.halo!==false&&g.halo.length){ctx.globalAlpha*=.3;for(const [a,b,c] of g.halo){ctx.fillStyle=c;ctx.fillRect(x+a*scale,y+b*scale,scale,scale)}ctx.globalAlpha/=.3}
 if(o.outline!==false){ctx.fillStyle=OUT;for(const [a,b] of g.out)ctx.fillRect(x+a*scale,y+b*scale,scale,scale)}
 g.px.forEach((c,i)=>{if(c){ctx.fillStyle=c;ctx.fillRect(x+(i%N)*scale,y+((i/N)|0)*scale,scale,scale)}});
 return true;
}
// Outros arquivos registram desenhos novos (armas) com as mesmas formas.
function define(name,make){I[name]=make;delete cache[name];delete bodies[name];api.names.push(name)}
const shapes={C,E,P,R,L,A,Q,S,X,D,sym,rot,star,gear,turn,M};
const api={svg,file,has,size,paintMask,paint,grid,define,shapes,names:Object.keys(I),alias,N,OUT};
global.VigilIcons=api;
if(typeof module!=='undefined')module.exports=api;
if(global.LunarArt&&!global.LunarArt._vigil){
 const old=global.LunarArt.icon;
 global.LunarArt.legacyIcon=old;
 global.LunarArt.icon=function(id,s=24,extra=''){return svg(id,s,extra)||old(id,s,extra)};
 global.LunarArt._vigil=true;
}
})(typeof globalThis!=='undefined'?globalThis:window);
