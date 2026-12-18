/* Vigília · as 40 armas em pixel art 24×24.
   Usa o mesmo motor de vigil-icons.js (formas → pixels, luz do alto à
   esquerda, contorno de 1 px), então as armas têm o mesmo traço dos outros
   ícones. Cajados e arcos ficam na diagonal, como numa mochila de RPG; a
   cabeça do cajado fica de pé, presa na ponta.

   Cada arma registra o nome igual ao id do jogo (mage_fire_staff...).
   Roda no navegador e no Node (scripts/build-weapon-icons.cjs). */
(function(global){
'use strict';
const V=global.VigilIcons;if(!V||!V.define)return;
const {C,E,P,R,L,A,Q,X,D,sym,rot,star,turn}=V.shapes;

// Leva formas desenhadas em 0–24 para um ponto (cx,cy) com escala s.
function fit(shapes,cx,cy,s){
 const T=([x,y])=>[cx+(x-12)*s,cy+(y-12)*s];
 return shapes.map(o=>{
  switch(o.t){
   case 'c':{const [x,y]=T([o.x,o.y]);return {...o,x,y,r:o.r*s}}
   case 'e':{const [x,y]=T([o.x,o.y]);return {...o,x,y,rx:o.rx*s,ry:o.ry*s}}
   case 's':{const [x,y]=T([o.x,o.y]);return {...o,x,y,r:o.r*s,cut:cy+(o.cut-12)*s}}
   case 'r':{const [x,y]=T([o.x,o.y]);return {...o,x,y,w:o.w*s,h:o.h*s}}
   case 'l':{const [x1,y1]=T([o.x1,o.y1]),[x2,y2]=T([o.x2,o.y2]);return {...o,x1,y1,x2,y2,w:Math.max(.9,o.w*s)}}
   case 'q':return {...o,pts:o.pts.map(T),w:Math.max(.9,o.w*s)};
   case 'a':{const [x,y]=T([o.x,o.y]);return {...o,x,y,r1:o.r1*s,r2:o.r2*s}}
   case 'p':return {...o,pts:o.pts.map(T)};
   case 'd':return {...o,pts:o.pts.map(([x,y])=>T([x+.5,y+.5]).map(Math.floor))};
  }
  return o;
 });
}
// Encolhe um desenho em torno do centro para caber com 1 px de contorno.
const shrink=(shapes,k,dx=0,dy=0)=>fit(shapes,12+dx,12+dy,k);
const spiral=(cx,cy,r0,r1,turns,a0=0)=>{const pts=[];for(let i=0;i<=36;i++){const t=i/36,a=a0+t*turns*Math.PI*2,r=r0+(r1-r0)*t;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return pts};

/* ── peças ─────────────────────────────────────────────────────────── */
// Haste diagonal do cajado (de baixo à esquerda até o colar).
function shaft(m='wood',band='gold'){
 return [L(3.4,22.6,15,11,1.9,m),C(3.2,22.8,1.3,band),
  L(5.4,18.6,7.4,20.6,1.2,band,{flat:1}),L(13.6,10.2,16,12.6,2,band)];
}
// Garra em U que segura a cabeça do cajado.
const cradle=(m='gold',cx=17.8,cy=6.6)=>A(cx,cy,4.2,5.4,15,165,m);
const head=(cx=17.8,cy=6.2)=>({cx,cy});
// Lâmina reta vertical com ponta em y0 e guarda em y1.
function blade(y0,y1,hw,m='steel',o={}){
 return [P([[12,y0],[12+hw,y0+hw*1.4],[12+hw,y1],[12-hw,y1],[12-hw,y0+hw*1.4]],m,{id:'bl',...o}),
  L(12,y0+hw*2,12,y1-1,.8,m,{flat:o.fuller??1})];
}
// Arco com flecha, desenhado na horizontal e girado para o alto à direita.
function bow(limb='wood',head='steel',o={}){
 const r=o.r||8.6,span=o.span||58;
 const tip=a=>[5.6+Math.cos(a*Math.PI/180)*(r+.7),12+Math.sin(a*Math.PI/180)*(r+.7)];
 const [tx,ty]=tip(-span),[bx,by]=tip(span);
 const drawn=o.arrow!==false;
 const out=[A(5.6,12,r,r+1.6,-span,span,limb),drawn?Q([[tx,ty],[2.6,12],[bx,by]],.8,'bone',{flat:2}):L(tx,ty,bx,by,.8,'bone',{flat:2}),
  R(5.4+r,10.6,2,2.8,o.grip||'gold')];
 if(o.arrow!==false){
  out.push(L(2.6,12,19,12,1.1,'wood'),P([[2,9.8],[5.6,12],[2,14.2],[3.2,12]],o.fletch||'blood'));
  out.push(...(o.tipShapes||[P([[18,9.6],[22.6,12],[18,14.4]],head)]));
 }
 return out;
}
// Cabeça de machado barbado na lateral direita de uma haste vertical em x=12.
function axeHead(m='steel',o={}){
 const y=o.y||2;
 return [P([[12.6,y+1],[16.4,y],[20.2,y-1.6],[21.8,y+3.6],[21.2,y+8.4],[19,y+12.4],[16.6,y+10],[14.4,y+8],[12.6,y+7.6]],m,{id:'ax'+y}),
  Q([[20.4,y-.6],[21.2,y+3.6],[20.6,y+8.4],[18.8,y+11.4]],1,o.edgeM||'bone',{flat:o.edge??2}),
  P([[11.4,y+2.6],[8,y+4],[11.4,y+5.8]],o.back||m)];
}
// Crânio pequeno reaproveitado em vários itens da necromancia.
function skull(cx,cy,s,m='bone',eye='leaf'){
 return [E(cx,cy,4.4*s,4.2*s,m,{id:'sk'+cx+cy}),R(cx-2.6*s,cy+1.6*s,5.2*s,3.4*s,m,{id:'sk'+cx+cy}),
  E(cx-1.7*s,cy+.4*s,1.2*s,1.4*s,'void',{flat:0}),E(cx+1.7*s,cy+.4*s,1.2*s,1.4*s,'void',{flat:0}),
  D([[Math.floor(cx-1.7*s),Math.floor(cy+.4*s)],[Math.floor(cx+1.7*s),Math.floor(cy+.4*s)]],eye,3),
  L(cx,cy+2.4*s,cx,cy+4.2*s,.8,'void',{flat:0})];
}

/* ── Mago ──────────────────────────────────────────────────────────── */
const W={
 mage_fire_staff:()=>{const h=head();return [...shaft(),cradle('gold'),
  P([[h.cx,-.2],[h.cx+2.4,2.6],[h.cx+3.8,5.6],[h.cx+3.2,8.6],[h.cx,10.4],[h.cx-3.2,8.6],[h.cx-3.8,5.6],[h.cx-2.4,4.6],[h.cx-1.6,1.8]],'ember'),
  P([[h.cx,3.2],[h.cx+1.8,6],[h.cx+1.4,8.4],[h.cx,9.2],[h.cx-1.4,8.4],[h.cx-1.8,6]],'gold'),E(h.cx,7.8,.9,1.2,'bone',{flat:3}),
  D([[21,1],[14,2],[22,4]],'gold',3)]},
 mage_lightning_staff:()=>[...shaft('steel','gold'),cradle('steel'),C(17.8,6.4,3.4,'void',{flat:1}),
  P([[19,.6],[15.2,6.6],[17.6,6.6],[16.4,11],[20.6,4.8],[18.2,4.8],[19.8,.6]],'soul',{glow:1}),D([[13,2],[22,9],[21,1]],'soul',3)],
 mage_ice_staff:()=>[...shaft('wood','steel'),cradle('steel'),
  P([[17.8,-.4],[21,5.4],[17.8,11],[14.6,5.4]],'ice',{id:'cr'}),P([[17.8,-.4],[17.8,11],[14.6,5.4]],'ice',{flat:3}),
  P([[14,1.2],[15.4,3.2],[13.4,3]],'ice'),P([[21.6,8.6],[22.8,10.6],[20.8,10.2]],'ice'),D([[17,3]],'bone',3)],
 mage_arcane_staff:()=>[...shaft('violet','gold'),
  A(17.8,6.2,4.2,5.4,-30,40,'gold'),A(17.8,6.2,4.2,5.4,140,210,'gold'),cradle('gold'),
  C(17.8,6.2,3.6,'violet',{glow:1}),C(17.8,6.2,1.6,'bone',{flat:2}),D([[16,4],[16,5]],'bone',3),
  ...[[13,1],[22,2],[22,11]].map(([x,y])=>D([[x,y]],'violet',3))],
 mage_poison_staff:()=>[...shaft('wood','leaf'),
  Q([[14.2,11],[13.6,7.4],[15.6,4],[18.6,2.4]],1,'wood'),Q([[21.4,10.4],[22.2,6.6],[20.6,3.4]],1,'wood'),
  C(17.8,6.4,3.4,'leaf',{glow:1}),E(16.6,5.2,1,.8,'bone',{flat:3}),
  P([[17.4,10],[18.4,10],[18.6,12.4],[17.9,13.4],[17.2,12.4]],'leaf'),D([[18,15],[21,13]],'leaf',2)],
 mage_shadow_staff:()=>[...shaft('void','violet'),cradle('violet'),
  C(17.6,6.2,4.6,'violet',{id:'mo'}),X(C(20.4,4.4,3.8)),C(17.4,7.4,1.6,'void',{flat:0}),
  D([[17,7]],'soul',3),D([[22,9],[21,11],[13,1]],'violet',3)],
 mage_solar_staff:()=>[...shaft('gold','gold'),
  star(17.8,6.2,5.8,3,8,'gold',{id:'sun'}),C(17.8,6.2,2.8,'ember'),C(17.8,6.2,1.4,'bone',{flat:3}),D([[16,5]],'bone',3)],
 mage_wind_staff:()=>[...shaft('wood','steel'),cradle('steel'),
  Q(spiral(17.8,6.2,.4,4.8,1.6,-Math.PI/2),1.2,'ice',{glow:1}),
  L(12.4,1.4,15.6,1.4,1,'bone',{flat:2}),L(20.6,11.6,23,11.6,1,'bone',{flat:2}),D([[21,1],[13,9]],'ice',3)],

/* ── Guerreiro ─────────────────────────────────────────────────────── */
 warrior_longsword:()=>turn([...blade(-3,15,1.5),R(7,15,10,2,'gold'),C(7,16,1.1,'gold'),C(17,16,1.1,'gold'),
  R(11,17,2,5.6,'wood'),L(11,18.6,13,19.6,.8,'wood',{flat:0}),C(12,23.6,1.6,'gold')],45),
 warrior_greatsword:()=>turn([...blade(-4.4,14.6,2.4),P([[5,14.4],[19,14.4],[17.4,17],[6.6,17]],'gold'),
  C(12,15.7,1.2,'blood',{flat:2}),R(10.9,17,2.2,6.4,'wood'),L(10.9,19,13.1,20,.8,'wood',{flat:0}),
  P([[12,23],[13.8,24.6],[12,26.4],[10.2,24.6]],'gold')],45),
 warrior_spear:()=>turn([L(12,2,12,27,1.6,'wood'),P([[12,-4],[14.4,.6],[12,4.6],[9.6,.6]],'steel',{id:'tp'}),
  L(12,-2.6,12,3.4,.7,'steel',{flat:3}),R(10.8,4,2.4,2,'gold'),
  P([[11,6],[8.4,9.6],[9.2,12],[10.6,9.4],[11.6,7]],'blood'),C(12,26.6,1.2,'steel')],45),
 warrior_warhammer:()=>turn([L(12,6,12,25,1.9,'wood'),R(7,1,10,6.6,'steel',{id:'hd'}),R(7,1,1.8,6.6,'gold'),R(15.2,1,1.8,6.6,'gold'),
  R(8.8,4,6.4,.9,'steel',{flat:0}),R(10.4,7.4,3.2,1.8,'gold'),
  L(10.6,20,13.4,21.6,1,'blood',{flat:1}),L(10.6,22.4,13.4,24,1,'blood',{flat:1}),D([[9,2],[10,2]],'bone',3)],40),
 warrior_warshield:()=>[
  P([[12,1.4],[20.8,3.4],[20.8,11],[17.6,17.4],[12,22.6],[6.4,17.4],[3.2,11],[3.2,3.4]],'steel'),
  P([[12,3.6],[18.6,5.2],[18.6,10.8],[16,15.8],[12,19.8],[8,15.8],[5.4,10.8],[5.4,5.2]],'blood'),
  P([[12,3.6],[18.6,5.2],[18.6,10.8],[12,10.8]],'blood',{flat:2}),P([[12,10.8],[5.4,10.8],[8,15.8],[12,19.8]],'blood',{flat:2}),
  C(12,10.8,2.6,'gold'),D([[11,9]],'bone',3),...[[5,4],[19,4],[12,21]].map(([x,y])=>D([[x,y]],'bone',2))],
 warrior_twinblades:()=>{
  const dag=[P([[12,1],[13.6,3.6],[13.6,13],[10.4,13],[10.4,3.6]],'steel',{id:'d'}),L(12,4,12,12,.7,'steel',{flat:3}),
   R(8,13,8,1.8,'gold'),R(11,14.8,2,5,'blood'),C(12,20.8,1.3,'gold')];
  return [...turn(dag,-32,12,13).map(s=>({...s,id:s.id?s.id+'a':s.id})),...turn(dag,32,12,13).map(s=>({...s,id:s.id?s.id+'b':s.id}))];
 },
 warrior_chainblade:()=>[...turn([...blade(-1,12,1.7),R(7.6,12,8.8,1.8,'gold'),R(11,13.8,2,4,'wood'),C(12,18.6,1.4,'steel')],40,13,9),
  ...[[7.6,15],[5.6,16.8],[4,19],[3.2,21.4]].map(([x,y],i)=>i%2?E(x,y,1.5,1,'steel',{id:'c'+i}):E(x,y,1,1.5,'steel',{id:'c'+i})),
  ...[[7.6,15],[5.6,16.8],[4,19],[3.2,21.4]].map(([x,y])=>D([[Math.floor(x),Math.floor(y)]],'void',0))],
 warrior_spikedmace:()=>shrink(turn([L(12,8,12,26,1.9,'wood'),R(10.6,8,2.8,2,'gold'),
  ...[0,45,90,135,180,225,270,315].map(a=>P(rot([[11,-1.6],[12,-4.6],[13,-1.6]],a,12,3.6),'steel',{id:'sp'})),
  C(12,3.6,4.4,'stone'),D([[10,2],[10,1]],'bone',3),L(10.6,21,13.4,22.6,1,'blood',{flat:1}),C(12,26.4,1.3,'gold')],40),.9,-.4,.4),

/* ── Arqueira ──────────────────────────────────────────────────────── */
 archer_shortbow:()=>turn(bow('wood','steel',{r:7.4,span:56}),-45),
 archer_longbow:()=>[A(4,12,10.4,12,-68,68,'wood'),P([[7.6,.4],[9.6,1.2],[8.8,2.6]],'wood'),P([[7.6,23.6],[9.6,22.8],[8.8,21.4]],'wood'),
  L(8.4,1.6,8.4,22.4,.8,'bone',{flat:2}),R(14.6,9.8,2.2,4.4,'gold'),L(14,10.4,17.4,10.4,.8,'gold',{flat:3}),
  turn([L(2,12,19,12,1.1,'wood'),P([[18,9.8],[22.4,12],[18,14.2]],'steel'),P([[1.2,10],[4.4,12],[1.2,14],[2.2,12]],'leaf')],-58,10,12)].flat(),
 archer_crossbow:()=>turn([R(10.8,5,2.4,18,'wood'),R(9.8,18,4.4,4.6,'wood'),
  A(12,14,8,9.6,198,342,'steel'),L(4.2,11.2,12,13.6,.8,'bone',{flat:2}),L(19.8,11.2,12,13.6,.8,'bone',{flat:2}),
  L(12,-.4,12,11,1,'bone'),P([[10.4,1],[12,-2.6],[13.6,1]],'steel'),R(10.4,9.6,3.2,1.6,'gold'),R(11.4,18.6,1.2,2.6,'void',{flat:0})],45),
 archer_poisonbow:()=>turn(bow('leaf','leaf',{fletch:'leaf',grip:'wood',tipShapes:[
  P([[17.6,9.4],[22.6,12],[17.6,14.6],[18.8,12]],'leaf',{glow:1}),P([[19.4,13.4],[20.4,13.4],[20.4,15.8],[19.9,16.6],[19.4,15.8]],'leaf')]}),-45),
 archer_explosivebow:()=>turn(bow('blood','ember',{fletch:'gold',tipShapes:[
  C(19.6,12,3,'void',{id:'bm'}),R(18.6,8.2,2,1.8,'stone'),Q([[19.6,8.2],[20.6,6.6],[22,6.8]],.8,'wood',{flat:2}),
  star(22.2,6.4,1.8,.6,4,'gold',{flat:3}),D([[18,11]],'bone',2)]}),-45),
 archer_ricochetbow:()=>[...turn(bow('gold','steel',{grip:'blood',fletch:'soul'}),-45),
  ...[[3,3],[5,2],[2,6]].map(([x,y])=>D([[x,y]],'soul',3)),Q([[15.6,20.6],[19.6,22],[22.6,19]],.8,'soul',{flat:2}),Q([[22.6,19],[21.4,15]],.8,'soul',{flat:1})],
 archer_frostbow:()=>[...turn(bow('ice','ice',{grip:'steel',fletch:'bone',tipShapes:[
  P([[17.4,12],[20,8.6],[23,12],[20,15.4]],'ice',{glow:1}),P([[17.4,12],[20,8.6],[20,15.4]],'ice',{flat:3})]}),-45),
  ...[[3,4],[19,19],[21,21],[2,2]].map(([x,y])=>D([[x,y]],'ice',3))],
 archer_thunderbow:()=>turn(bow('steel','soul',{grip:'gold',fletch:'gold',tipShapes:[
  P([[18.6,8],[17,12.2],[19.4,12.2],[17.8,16],[23,11],[20.4,11],[21.8,8]],'soul',{glow:1})]}),-45),

/* ── Viking ────────────────────────────────────────────────────────── */
 viking_waraxe:()=>shrink(turn([L(12,1,12,26,1.9,'wood'),...axeHead('steel'),R(11,1.6,2,8.6,'gold',{flat:1}),
  L(10.6,21,13.4,22.6,1,'wood',{flat:0}),L(10.6,23,13.4,24.6,1,'wood',{flat:0})],28),.84,-.6,-.4),
 viking_twinaxes:()=>{
  const ax=[L(12,3,12,22,1.6,'wood'),P([[12.6,3],[16,2],[18.6,1],[19.6,5.4],[18.6,9.6],[16,8.4],[12.6,8.2]],'steel',{id:'h'}),
   Q([[18.8,1.4],[19.4,5.4],[18.6,9]],.9,'bone',{flat:2}),R(11,3,2,5.8,'gold',{flat:1})];
  return shrink([...turn(ax.map(s=>mirror(s)),-28,12,13).map(s=>({...s,id:s.id?s.id+'b':s.id})),...turn(ax,28,12,13).map(s=>({...s,id:s.id?s.id+'a':s.id}))],.82,0,.6);
 },
 viking_throwingaxe:()=>[...turn([L(12,8,12,22,1.7,'wood'),P([[12.4,6],[17.4,4.6],[20,8],[18.6,13],[12.4,11]],'steel'),
   Q([[17.8,4.8],[19.6,8.2],[18.4,12.4]],.9,'bone',{flat:2}),R(11.1,6,1.8,5.6,'gold',{flat:1}),C(12,22.4,1.2,'steel')],-24,13,14),
  A(13,14,9.4,10.4,190,250,'bone',{flat:2}),A(13,14,6.6,7.4,195,240,'bone',{flat:1})],
 viking_stormhammer:()=>[...shrink(turn([L(12,10,12,25,2,'wood'),R(4.2,1.6,15.6,8.8,'steel'),
   R(4.2,4.6,15.6,1.2,'steel',{flat:0}),R(4.2,7.4,15.6,1.2,'steel',{flat:0}),R(10.2,10,3.6,2,'gold'),
   C(12,25.4,1.5,'gold'),L(10.8,18,13.2,19.4,1,'wood',{flat:0})],38),.82,.6,.4),
  P([[4.6,1],[1.4,6.2],[3.8,6.2],[2.2,10.4],[6.8,4.6],[4.4,4.6],[6,1]],'soul',{glow:1})],
 viking_bloodaxe:()=>[...shrink(turn([L(12,1,12,26,1.9,'wood'),...axeHead('blood',{edge:3,edgeM:'steel',back:'steel'}),R(11,1.6,2,8.6,'void',{flat:2}),
   L(10.6,21,13.4,22.6,1,'blood',{flat:1})],28),.84,-.6,-.4),
  P([[20.6,15.4],[21.4,15.4],[21.8,17.6],[21,18.6],[20.2,17.6]],'blood'),D([[22,21],[19,20]],'blood',2)],
 viking_frostaxe:()=>[...shrink(turn([L(12,1,12,26,1.9,'steel'),...axeHead('ice',{edge:3,back:'ice'}),R(11,1.6,2,8.6,'steel',{flat:2}),
   L(10.6,21,13.4,22.6,1,'wood',{flat:0})],28),.84,-.6,-.4),
  P([[2.2,4],[3.6,1.4],[5,4],[3.6,6.6]],'ice'),D([[21,17],[6,2]],'ice',3)],
 viking_nordicspear:()=>turn([L(12,4,12,27,1.6,'wood'),
  P([[12,-4.6],[15.4,1.6],[13.4,5.6],[10.6,5.6],[8.6,1.6]],'steel',{id:'tp'}),L(12,-3,12,4.6,.8,'steel',{flat:3}),
  P([[9.6,6],[7,5.6],[9.6,8.2]],'steel'),P([[14.4,6],[17,5.6],[14.4,8.2]],'steel'),
  R(10.8,5.6,2.4,3.4,'gold'),...[12,15,18].map(y=>L(10.8,y,13.2,y+1,.9,'gold',{flat:1})),C(12,26.6,1.3,'gold')],45),
 viking_colossalaxe:()=>shrink(turn([L(12,0,12,26.6,2.1,'wood'),
  P([[12.8,1.6],[17,0],[21.6,-2.6],[23.4,3.4],[23,9],[21.6,13.6],[17,10.6],[12.8,9.6]],'steel',{id:'R'}),
  P([[11.2,1.6],[7,0],[2.4,-2.6],[.6,3.4],[1,9],[2.4,13.6],[7,10.6],[11.2,9.6]],'steel',{id:'L'}),
  Q([[21.8,-2],[23,3.4],[22.6,9],[21.4,13]],1,'bone',{flat:2}),Q([[2.2,-2],[1,3.4],[1.4,9],[2.6,13]],1,'steel',{flat:0}),
  R(10.6,0,2.8,11,'gold'),C(12,5.4,1.2,'blood',{flat:2}),C(12,26.8,1.6,'steel')],36),.72,0,.2),

/* ── Necromante ────────────────────────────────────────────────────── */
 necromancer_dead_staff:()=>[...shaft('bone','violet'),...skull(17.8,5.8,1.05,'bone','leaf'),
  P([[13.6,2.6],[12.6,.4],[15,1.8]],'bone'),P([[22,2.6],[23,.4],[20.6,1.8]],'bone'),D([[21,10],[14,9]],'leaf',3)],
 necromancer_profane_grimoire:()=>[R(3.6,2.6,16.4,19.6,'violet',{id:'bk'}),R(18.6,3.6,2.6,17.6,'bone',{flat:2}),
  L(19.2,5,19.2,20,.7,'bone',{flat:1}),R(3.6,2.6,2.4,19.6,'void',{flat:1}),
  ...skull(12.4,10.6,1.05,'bone','leaf'),
  P([[3.6,2.6],[7,2.6],[3.6,6]],'gold'),P([[20,2.6],[16.6,2.6],[20,6]],'gold'),P([[3.6,22.2],[7,22.2],[3.6,18.8]],'gold'),P([[20,22.2],[16.6,22.2],[20,18.8]],'gold'),
  R(10.6,18,3.6,2.4,'gold')],
 necromancer_soul_scythe:()=>[L(4.6,22.6,15,5,1.8,'bone'),L(5.8,20.4,7.4,17.8,2.4,'violet',{flat:1}),
  A(10.4,10.2,6.8,9.8,-160,-28,'leaf',{glow:1}),P([[18.4,5],[23,9.6],[18.6,6.8]],'leaf'),
  A(10.4,10.2,8.8,9.8,-150,-40,'bone',{flat:3}),C(15,5,1.4,'violet')],
 necromancer_cursed_skull:()=>[
  P([[6,6.6],[7.4,1.6],[9,5],[10.4,.6],[12,4.4],[13.6,.6],[15,5],[16.6,1.6],[18,6.6]],'leaf',{glow:1}),
  E(12,12,8,7.6,'violet',{id:'k'}),R(7,15.6,10,6,'violet',{id:'k'}),
  E(8.8,12.6,2.4,2.6,'void',{flat:0}),E(15.2,12.6,2.4,2.6,'void',{flat:0}),D([[8,12],[15,12],[9,13],[16,13]],'leaf',3),
  P([[12,15],[10.8,17.4],[13.2,17.4]],'void',{flat:0}),...[9.6,12,14.4].map(x=>L(x,19,x,21.4,.9,'void',{flat:1})),
  D([[6,9],[7,8]],'bone',2)],
 necromancer_spectral_lantern:()=>[A(12,3.4,1.6,2.8,180,360,'gold'),R(11,3.4,2,2,'gold'),
  P([[6.4,7.6],[17.6,7.6],[15,4.6],[9,4.6]],'gold'),R(7,7.6,10,11.4,'leaf',{glow:1,id:'gl'}),
  P([[12,9.6],[14,13],[13.6,16],[12,17],[10.4,16],[10,13]],'bone',{flat:3}),P([[12,12],[13,14.4],[12,15.6],[11,14.4]],'leaf',{flat:2}),
  R(6,7.6,1.6,11.4,'gold'),R(16.4,7.6,1.6,11.4,'gold'),R(11.2,7.6,1.6,11.4,'gold',{flat:1}),
  P([[5.4,19],[18.6,19],[17,22.4],[7,22.4]],'gold'),D([[8,9],[8,10]],'bone',3)],
 necromancer_bone_totem:()=>[L(12,9,12,23.4,2,'wood'),L(5,15,19,15,1.8,'bone'),C(4.6,15,1.4,'bone'),C(19.4,15,1.4,'bone'),
  ...skull(12,6,1.15,'bone','leaf'),...skull(12,16.6,.8,'bone','leaf'),
  P([[17,4],[21.6,1.4],[20,5.4]],'blood'),P([[7,4],[2.4,1.4],[4,5.4]],'blood'),R(10.4,22,3.2,1.6,'gold')],
 necromancer_corrupted_heart:()=>[
  ...[[4.1,5.3,-135],[19.9,5.3,-45],[2.8,10,180],[21.2,10,0],[12,6.4,-90]].map(([x,y,a])=>{const r=a*Math.PI/180,c=Math.cos(r),n=Math.sin(r);return P([[x-n*1.3,y+c*1.3],[x+c*3.2,y+n*3.2],[x+n*1.3,y-c*1.3]],'violet',{id:'th'})}),
  C(7.8,9,5.2,'blood',{id:'h'}),C(16.2,9,5.2,'blood',{id:'h'}),P([[2.9,10.8],[21.1,10.8],[12,21.4]],'blood',{id:'h'}),
  Q([[8,6],[10,10],[9,13.6],[12,17]],.8,'violet',{flat:1}),Q([[16.6,6.4],[14.4,10],[15.6,13]],.8,'violet',{flat:1}),
  E(6.4,7.4,1.4,1,'bone',{flat:3}),D([[12,9],[11,12]],'leaf',3)],
 necromancer_death_bell:()=>[A(12,3.6,1.6,2.8,180,360,'steel'),R(10.6,4.4,2.8,2,'steel'),
  P([[12,5.8],[16,6.6],[17.2,11],[18,16.6],[20.6,19.4],[3.4,19.4],[6,16.6],[6.8,11],[8,6.6]],'stone',{id:'bl'}),
  R(3.4,18,17.2,1.8,'gold'),...skull(12,11.6,.72,'bone','leaf'),
  C(12,21.4,1.9,'steel'),A(12,19.4,6,7,200,250,'bone',{flat:3}),D([[8,9],[8,10]],'bone',3)],
};
// Espelha uma forma em x (para o segundo machado cruzado).
function mirror(s){
 const m=([x,y])=>[24-x,y];
 if(s.t==='l')return {...s,x1:24-s.x1,x2:24-s.x2};
 if(s.t==='c'||s.t==='e')return {...s,x:24-s.x};
 if(s.t==='r')return {...s,x:24-s.x-s.w};
 if(s.t==='p'||s.t==='q')return {...s,pts:s.pts.map(m)};
 if(s.t==='a')return {...s,x:24-s.x,a0:180-s.a1,a1:180-s.a0};
 return s;
}
// Ajuste fino para o desenho caber com o contorno inteiro dentro dos 24 px.
const FIT={mage_fire_staff:.9,mage_lightning_staff:.9,mage_ice_staff:.9,mage_arcane_staff:.9,mage_poison_staff:.9,mage_shadow_staff:.9,
 mage_solar_staff:.9,mage_wind_staff:.9,necromancer_dead_staff:.9,warrior_greatsword:.94,warrior_spear:.92,archer_explosivebow:.92,
 viking_nordicspear:.9,viking_colossalaxe:.9,necromancer_soul_scythe:.9,necromancer_bone_totem:.9};
for(const [id,make] of Object.entries(W))V.define(id,FIT[id]?()=>shrink(make(),FIT[id]):make);
V.weapons=Object.keys(W);
})(typeof globalThis!=='undefined'?globalThis:window);
