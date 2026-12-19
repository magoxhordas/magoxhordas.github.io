// Vale da Fogueira. As coordenadas de construção vêm da colisão.
// All positions below are on a half-size pixel grid, including the crop beds.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs:A}=Math;
 function build(){
   const p=g.MXPixel.make({w:CampValley.width,h:CampValley.height,arena:'camp',seed:731,bounds:{t:14,b:1074,l:0},random:g.MXWorld.random,names:{camp:1}},0,0);
   const {W,H,X,c,int,rand,pick,box,line,stroke,poly,oval,ring,grad,halo,block,gem,crystal}=p;
   const wood=['#160f21','#3b2530','#6f4234','#b37749'];
   const rock=['#0b1222','#202639','#404859','#737881'];
   const jade=['#09182a','#183345','#275555','#54967a'];
   const gold=['#2f1924','#94432b','#f79a39','#fff09c'];
   const blue=['#101134','#2f4baf','#44c9ff','#e5ffff'];
   const violet=['#271446','#553394','#bc68ff','#fff0ff'];
   const green=['#0c2531','#19745c','#59eaa2','#dcffa4'];
   box(0,0,W,H,'#163237');
   for(let i=0;i<9000;i++){
     const x=int(0,W),y=int(0,H);
     oval(x,y,int(2,16),int(2,8),pick(['#122c33','#1b3b37','#1d403d','#1b3939','#214338']));
   }
   for(let i=0;i<24000;i++){
     const x=int(0,W),y=int(0,H);
     box(x,y,int(1,4),1,pick(['#2f5643','#122a30','#264b3b','#214138']));
     if(i%7===0){
       line(x-1,y-2,x,y,'#477053');line(x+2,y-2,x+1,y,'#325943');
       if(i%63===0)box(x,y-2,1,1,pick(['#84b575','#f4bb74','#aa9ade']));
     }
   }
   // Três clareiras, com solo e vegetação próprios.
   for(const [u,v,rx,ry,pal] of [[210,630,185,87,['#4e3d33','#473632','#624138','#41382d']],
     [880,110,130,78,['#36364a','#383849','#454053','#2c3445']],
     [692,620,254,88,['#224a3f','#265545','#225045','#32583c']]]){
     for(let i=0;i<1150;i++){
       const a=rand()*PI*2,r=Math.sqrt(rand()),x=u+rx*r*cos(a),y=v+ry*r*sin(a);
       oval(x,y,int(4,20),int(2,9),pick(pal));
     }
     for(let i=0;i<1600;i++){
       const a=rand()*PI*2,r=Math.sqrt(rand()),x=u+rx*r*cos(a),y=v+ry*r*sin(a);
       box(x,y,int(1,4),1,pick([pal[0],pal[2],pal[3],'#d7995359']));
     }
   }
   function path(points,r=14){
     const steps=[];
     for(let j=2;j<points.length;j+=2){
       const x=points[j-2],y=points[j-1],u=points[j],v=points[j+1],d=Math.ceil(Math.hypot(u-x,v-y));
       for(let i=0;i<d;i+=3)steps.push([R(x+(u-x)*i/d),R(y+(v-y)*i/d)]);
     }
     for(const [x,y] of steps){
       const w=r+int(0,6);
       oval(x,y,w+2,w-1,'#263331');oval(x,y,w,w-3,'#3a3831');
     }
     for(const [x,y] of steps)oval(x,y,r+int(0,3),r-2,'#564034');
     for(const [x,y] of steps)for(let j=0;j<27;j++){
       const u=x+int(-r,r),v=y+int(-r,r);
       box(u,v,int(1,4),int(1,2),pick(['#684935','#453532','#76513b','#4f3a32']));
       if(rand()<.03){box(u,v,4,2,'#332830');box(u+1,v-1,3,2,'#786148')}
     }
   }
   path([380,0,373,116,391,199,381,266,374,315,386,357,356,442],16);
   path([126,242,124,304,207,309,377,309,488,303,626,314,628,268],15);
   path([135,427,152,479,213,478,353,439,451,447,515,461,608,468,622,433],12);
   path([370,169,431,196,491,168],10);path([240,202,231,219,272,241,358,270],10);
   path([615,311,681,308,773,308,892,309,896,246],13);
   path([817,318,804,221,852,146,920,149,975,225,959,305],9);
   path([894,307,902,392,853,489,859,601,930,654],12);
   path([207,478,242,535,177,585,235,615,314,607,395,577,483,564,555,536,581,473],12);
   path([453,446,492,503,555,533,639,531,697,482,703,311],10);
   path([480,565,519,619,591,644,692,606,860,605],11);
   // Blend road junctions, then put flowering shrubs along their sides.
   for(const [x,y] of [[356,441],[378,308],[378,170],[123,302],[626,305]]){
     oval(x,y,13,12,'#564034');
     for(let i=0;i<67;i++)box(x+int(-12,11),y+int(-11,11),int(1,4),1,pick(['#453532','#654832','#755139','#4f3a32']));
   }
   // Pedras de rio e filetes de bronze na rota entre o acampamento e o portal.
   // A vegetação e os mosaicos usam seu próprio sorteio e não deslocam os recursos.
   const garden=g.MXWorld.random(7651);
   function walk(points){
     for(let j=2;j<points.length;j+=2){
       const x=points[j-2],y=points[j-1],dx=points[j]-x,dy=points[j+1]-y;
       const d=Math.hypot(dx,dy);
       for(let k=0;k<d;k+=5+R(garden()*3)){
         const a=x+dx*k/d,b=y+dy*k/d;
         for(const s of [-1,0,1]){
           if(garden()<.15)continue;
           const u=a+dy/d*7*s+garden()*3,v=b-dx/d*7*s+garden()*2;
           const w=3+R(garden()*2);
           oval(u,v+1,w,2,'#271b2bc4');oval(u,v,w,2,garden()<.6?'#66514a':'#543f43');
           box(u-w+1,v-2,w+2,1,'#967257');box(u-w+1,v-1,1,2,'#876653');
         }
       }
     }
   }
   walk([126,283,127,304,207,309,377,309,488,303,626,314,628,275]);
   walk([615,311,682,308,773,308,892,309,896,256]);
   walk([380,42,373,116,391,199,381,266,374,315,386,357,356,442,374,490]);
   walk([136,450,152,479,213,478,353,439,451,447,515,461,608,468]);
   for(let i=0;i<8;i++){
     const a=i*PI/4;
     const x=382+46*cos(a),y=280+32*sin(a);
     poly([x-5,y,x,y-4,x+5,y,x,y+4],wood[0]);
     poly([x-3,y,x,y-2,x+3,y,x,y+2],gold[2]);box(x,y,1,1,gold[3]);
   }
   for(let n=0;n<2;n++)ring(382,280,43+n*6,30+n*4,'#e0aa6499');
   for(const [x,y] of [[259,179],[320,267],[438,245],[405,372],[156,365],[292,478],[908,349],[495,491],[610,549],[711,648],[62,203],[386,608],[947,398],[812,373],[821,209],[885,80]]){
     halo(x,y,29,20,y>500?'#ff8260':'#964aff',.12);
     for(let j=0;j<25;j++){
       const a=x+R(36*garden()-18),b=y+R(18*garden()-9),r=R(5*garden())+2;
       oval(a,b,r,3,'#0f1c2c');oval(a,b-2,r-1,3,'#24534b');box(a-1,b-5,3,1,'#76a262');
       if(j%4===0){
        box(a,b-8,1,7,'#809e66');box(a-2,b-8,5,2,j%3?'#f89395':'#b680f5');box(a-1,b-9,3,2,'#ffe29e');
       }
     }
   }
   function shrub(x,y,s,wild){
     for(let i=0;i<s;i++){
       const a=x+int(-13,13),v=y+int(-6,6);
       oval(a,v,5,4,'#0e2229');oval(a,v-2,5,3,'#234b3d');
       box(a-2,v-5,4,2,'#397057');box(a-3,v-5,2,1,'#69a368');
       if(wild&&i%3===0){
         const n=int(6,10);
         box(a,v-n,1,n,'#5a765b');box(a-2,v-n,5,3,'#986da9');box(a-1,v-n-2,3,3,'#ecbad8');
         box(a,v-n,1,2,'#ffcd6a');
       }
     }
   }
   for(const [x,y] of [[79,102],[128,70],[65,286],[208,335],[435,376],[302,436],[324,374],[544,324],[658,337],[281,268],[111,465],[505,224],[414,83],[182,49],[571,59],[458,271],[302,499],[409,481],[353,207]])shrub(x,y,12,x%3!==0);
   for(const [x,y] of [[313,415],[415,400],[275,235],[591,326],[530,209],[347,290],[424,478],[210,272],[197,143]]){
     for(let j=0;j<5;j++){
       const a=x+int(-7,7),v=y+int(-3,3),h=int(4,10);
       box(a,v-h,2,h,wood[0]);box(a,v-h,1,h,'#9e7670');box(a-3,v-h,7,4,j%2?'#24493f':'#3e7656');
       box(a-2,v-h-1,5,2,'#619b67');box(a,v-h-1,2,1,'#a8e693');
     }
   }
   function pine(x,y,h){
     const w=R(h*.33);
     oval(x,y,w,5,'#0a1724');
     block(x-4,y-16,9,17,wood);
     for(let j=0;j<5;j++){
       const n=R(w-j*w*.14),v=R(y-9-j*h*.13);
       poly([x-n-2,v-1,x,v-h*.33,x+n+3,v-1,x+3,v+5,x-4,v+4],'#081724');
       poly([x-n,v-2,x,v-h*.30,x+n,v-2,x,v+2],j<3?'#123336':'#1b4843');
       for(let i=-n+2;i<n-2;i+=3){
         const z=v-5-R((n-A(i))*.18)+int(-2,3);
         box(x+i,z,3,int(1,4),i>0?'#0f292e':j<3?'#215043':'#34694e');
         if(i<0&&rand()<.45)box(x+i,z,2,1,'#478159');
       }
     }
   }
   for(let x=0;x<W+15;x+=int(14,26))pine(x,int(26,44),int(45,80));
   for(let y=45;y<H;y+=int(15,26)){
     pine(int(0,28),y,int(46,84));pine(int(W-20,W+2),y,int(39,68));
   }
   for(let x=13;x<W;x+=15){
     block(x,724,17,5,wood);block(x,731,17,4,wood);block(x-1,720,5,19,wood);
   }
   for(let x=0;x<W+15;x+=int(17,28))pine(x,int(762,775),int(32,55));
   function boulder(x,y,r){
     oval(x+1,y+2,r+2,5,rock[0]);oval(x,y-2,r,Math.max(3,R(r*.6)),rock[0]);
     oval(x-1,y-3,r-2,R(r*.5),rock[1]);oval(x-2,y-5,r-4,R(r*.3),rock[2]);
     box(x-r+4,y-7,5,1,rock[3]);box(x+2,y-6,4,2,'#284036');
   }
   function stump(x,y){
     oval(x,y+2,16,5,wood[0]);
     for(let i=-12;i<=12;i+=4)block(x+i-2,y-10,6,12,wood);
     oval(x,y-10,13,7,wood[0]);oval(x,y-10,11,5,wood[3]);ring(x,y-10,8,3,wood[2]);box(x-2,y-10,4,1,wood[2]);
     for(let i=0;i<3;i++){const u=x+int(-15,-7),v=y-int(1,5);box(u,v,1,6,'#917771');box(u-2,v-1,6,3,'#348263');box(u,v-2,2,1,'#aaf287')}
   }
   for(const [x,y,r] of CampValley.rocks)boulder(x/2,y/2,R(r/2));
   // Vereda de flores do prado e veios expostos da pedreira.
   for(let i=0;i<220;i++){
     const x=int(508,689),y=int(574,710);
     if(A(y-645+(x-592)*.24)<17)continue;
     const col=pick(['#f4ae48','#fc8788','#fbc9a2','#c89cf5']);
     line(x,y,x+1,y-5,'#52934c');box(x-1,y-6,4,2,col);box(x,y-7,2,4,col);box(x,y-6,1,1,gold[3]);
   }
   for(const [u,v] of [[834,64],[923,51],[970,150],[883,67]]){
     crystal(u,v,26,blue,false);halo(u,v-8,27,27,blue[2],.24);
   }
   // Leito com margens irregulares e dois tabuleiros de madeira.
   for(let y=0;y<H;y+=4){
     const x=CampValley.river(2*y)/2;
     for(const [r,k] of [[34,'#172831'],[31,'#476763'],[28,'#449097'],[26,'#246783'],[20,'#164467'],[13,'#19395a']])box(x-r,y,2*r,4,k);
     for(let n=0;n<6;n++)box(x+int(-25,21),y+int(0,3),int(1,5),1,pick(['#7edccc55','#114565','#387397']));
     for(const s of [-1,1]){
       if(rand()<.35)boulder(x+s*31,y,int(4,7));
       if(rand()<.52)for(let j=0;j<5;j++)line(x+s*30+j-2,y,x+s*30+j-4,y-int(3,9),pick(['#7ca35e','#2c6350']));
     }
   }
   for(const v of CampValley.bridges){
     const x=CampValley.river(v)/2,y=v/2;
     box(x-45,y-20,91,48,wood[0]);
     for(let j=-6;j<=6;j++){
       const u=x+j*7;
       block(u-3,y-22,8,45,wood);box(u-1,y-20,1,39,'#aa6944');
       for(let z=0;z<6;z++)box(u+int(-1,2),y+int(-20,19),1,3,'#5b3532');
     }
     for(const s of [-1,1]){
       block(x-46,y+s*23-2,92,5,wood);
       for(const k of [-1,1])lantern(x+41*k,y+s*24-4,gold);
     }
   }
   for(const [u,v] of CampValley.pines){
     const x=R(u/2),y=R(v/2);
     if(u>980&&v<1150){pine(x,y,56);continue}
     oval(x,y,26,7,'#141b29');block(x-6,y-46,12,48,wood);
     for(const s of [-1,1]){
       line(x-2,y-10,x+s*16,y-31,wood[0],5);line(x,y-12,x+s*17,y-31,wood[2],3);
     }
     const colors=u>980?['#13263a','#135152','#308267','#69a556','#b2cf66']:['#331f32','#722c34','#b84532','#ed8138','#ffc84c'];
     for(let j=0;j<18;j++){
       const a=x+int(-19,19),b=y-24-j*2;
       for(let k=0;k<4;k++)oval(a-k,b-k*2,16-k,10-k,colors[k]);
       for(let k=0;k<14;k++){
         const i=a+int(-15,6),v=b+int(-13,-5);
         oval(i,v,int(2,6),int(1,4),pick(colors.slice(2,4)));
         box(i-1,v-2,3,1,colors[4]);
       }
       for(let k=0;k<13;k++)box(a+int(-14,8),b+int(-12,-5),int(2,5),2,pick(colors.slice(2)));
     }
     for(let j=0;j<26;j++)box(x+int(-27,28),y+int(-5,9),int(1,3),1,pick(colors.slice(1,4)));
   }
   stump(232,256);stump(438,210);
   // Pond, reed fringe and pier. Shoreline follows the collisions in src/camp.
   oval(559,106,143,76,'#12232e');oval(559,106,139,72,'#294554');
   oval(559,107,134,68,'#21657a');oval(559,106,130,64,'#174869');oval(559,106,116,58,'#14365d');
   for(let i=0;i<900;i++){
     const a=rand()*PI*2,d=Math.sqrt(rand()),x=559+cos(a)*126*d,y=106+sin(a)*62*d;
     box(x,y,int(2,10),1,pick(['#3f99a370','#205d7980','#182e5180','#4089ac80']));
   }
   for(let i=0;i<72;i++){
     const a=i*PI/36,x=R(559+cos(a)*135),y=R(108+sin(a)*69);
     if(x>462&&x<522&&y>120)continue;
     if(i%3===0)boulder(x,y,int(7,10));
     else for(let j=0;j<6;j++)line(x+int(-4,4),y,x+int(-6,6),y-int(3,13),pick(['#1e563e','#447045','#799547']));
   }
   for(let i=0;i<20;i++){
     const x=int(534,644),y=int(68,139);
     oval(x,y,6,3,'#0f2a40');oval(x,y-1,5,2,'#297b63');box(x-2,y-3,4,1,'#6caa6b');
     if(i%5===0)box(x-1,y-4,2,2,'#f2a0cd');
   }
   // A cachoeira da cabeceira e a lua refletida no lago.
   const fall=R(CampValley.river(48)/2);
   for(let s=-1;s<=1;s+=2)for(let j=0;j<12;j++){
     const x=fall+s*(22+R(garden()*4)),y=j*5;
     block(x-5,y-5,13,8,rock);box(x-3,y-4,9,1,'#589e94');
   }
   for(let i=-18;i<=18;i++){
     const h=R(32+7*garden());
     box(fall+i,0,1,h,['#296788','#74bdcb','#4c95b7','#417ca5'][(i+20)%4]);
     box(fall+i,h,2,3,'#beffe4');
   }
   halo(fall,35,37,20,'#a3ffe6',.33);
   halo(567,94,66,47,'#54dabb',.29);
   for(let j=-21;j<=21;j++){
     const w=R(Math.sqrt(441-j*j)),x=567+R(3*sin(j*.8));
     box(x-w,92+j,2*w+1,1,j%4?'#9dffe459':'#b9ffffa3');
     if(j>-16&&j<14){
       const n=R(Math.sqrt(225-(j+1)*(j+1)));
       box(x+5-n,92+j,2*n,1,'#16486893');
     }
   }
   box(468,111,50,66,wood[0]);
   for(let j=0;j<9;j++)block(468+int(-1,1),112+7*j,48,8,wood);
   for(const x of [466,512])for(const y of [109,158]){block(x,y,7,13,wood);box(x+2,y+1,3,3,'#c59859')}
   // Use only the playable beds. Three slots in the 4 × 4 layout are hidden by the cabin.
   // The field keeps its own random stream; the old draws are still consumed so the
   // rest of the valley stays exactly where it was.
   for(let n=g.CampV2.CANTEIROS.length*46*4;n>0;n--)rand();
   farmland(g.CampV2.CANTEIROS.map(bed=>[R(bed.fx*1447/2),R(bed.fy*1087/2)]));
   function farmland(beds){
     const q=g.MXWorld.random(4407),n=(a,b)=>a+Math.floor(q()*(b-a+1)),um=a=>a[n(0,a.length-1)];
     const tabua=['#1a1220','#4b2b2d','#7c4a33','#b27647','#e2ad69'];
     // Chão batido em volta, com borda irregular sobre a grama.
     for(const [x,y] of beds)for(let i=0;i<46;i++){
       const lado=i%4,u=lado<2?x+n(-2,43):x+(lado===2?n(-4,-1):n(42,45)),v=lado<2?y+(lado?n(31,35):n(-4,0)):y+n(-2,34);
       oval(u,v,n(2,4),n(1,2),'#2c2527');
     }
     for(const [x,y] of beds){
       box(x-2,y-2,46,37,'#3c2c2a');
       for(let i=0;i<70;i++)box(x+n(-3,43),y+n(-3,34),n(1,4),1,um(['#4e3930','#33262a','#5e4637','#2a2026']));
       for(let i=0;i<5;i++){const u=x+n(-2,42),v=um([y-2,y-1,y+32,y+33]);box(u,v,3,2,'#241c25');box(u,v-1,2,1,'#7d7480')}
     }
     for(const [x,y] of beds){
       box(x+1,y,40,32,tabua[0]);
       box(x+2,y+1,38,2,tabua[2]);box(x+2,y+1,38,1,tabua[3]);
       box(x+2,y+3,2,22,tabua[2]);box(x+2,y+3,1,22,tabua[3]);box(x+38,y+3,2,22,tabua[1]);
       // Terra em descanso: sombra das tábuas, torrões, pedrinhas e mato baixo.
       box(x+4,y+3,34,22,'#3d262a');box(x+4,y+3,34,2,'#22151e');box(x+4,y+5,1,20,'#2b1a21');
       for(let i=0;i<64;i++)box(x+n(5,35),y+n(5,23),n(1,3),1,um(['#4f322f','#2d1c23','#5f3e35','#472c2c']));
       for(let i=0;i<4;i++){const u=x+n(7,33),v=y+n(8,22);box(u,v,2,1,'#6c6170');box(u,v-1,1,1,'#a39aa6')}
       for(let i=0;i<5;i++){
         const u=x+n(7,33),v=y+n(9,23);
         line(u-1,v-2,u,v,'#2f6a4b');line(u+2,v-2,u+1,v,'#3f8354');box(u,v-3,1,3,'#5fa763');
       }
       // Tábua da frente, com emenda, veio e pregos.
       const emenda=x+n(12,28);
       box(x+2,y+25,38,6,tabua[1]);box(x+2,y+25,38,3,tabua[2]);box(x+2,y+25,38,1,tabua[4]);
       box(emenda,y+25,1,6,tabua[0]);
       for(let i=0;i<6;i++)box(x+n(6,33),y+n(26,29),n(2,5),1,um([tabua[1],'#8f5839','#5d3630']));
       for(const u of [emenda-2,emenda+2])box(u,y+27,1,1,'#d8c3a0');
       // Duas estacas na frente seguram as tábuas.
       for(const [u,v,h] of [[x,y+22,10],[x+38,y+22,10]]){
         box(u,v,4,h,tabua[0]);box(u+1,v+1,2,h-2,tabua[2]);box(u+1,v+1,1,h-2,tabua[3]);box(u+1,v,2,1,tabua[4]);
       }
     }
     // Tufos de grama só do lado de fora da horta, para a madeira não flutuar.
     const dentro=(u,v)=>beds.some(([x,y])=>u>=x-1&&u<=x+42&&v>=y-1&&v<=y+32);
     for(const [x,y] of beds)for(let i=0;i<15;i++){
       const lado=i%4,u=lado<2?x+n(0,42):x+(lado===2?-3:44),v=lado<2?y+(lado?35:-2):y+n(2,34);
       if(dentro(u,v)||dentro(u,v-3)||dentro(u-3,v)||dentro(u+3,v))continue;
       line(u-2,v-2,u-1,v+1,'#325943');line(u+2,v-3,u+1,v+1,'#477053');box(u,v-2-i%2,1,3+i%2,'#5c8d5c');
       if(i%7===0)box(u,v-5,2,2,um(['#f4bb74','#e396ab','#aa9ade']));
     }
   }
   function lantern(x,y,palette){
     block(x-5,y-6,11,13,wood);box(x-3,y-4,7,8,palette[2]);box(x-1,y-3,3,6,palette[3]);
     block(x-6,y-7,13,4,rock);halo(x,y,23,25,palette[2],.55);
   }
   function chest(x,y){
     block(x,y,18,16,wood);stroke([x+2,y+2,x+15,y+13],wood[1],2);
     stroke([x+2,y+13,x+15,y+2],wood[3],2);box(x+2,y+2,14,1,wood[3]);
   }
   function windows(x,y){
     block(x-12,y-10,25,24,wood);box(x-9,y-8,19,18,gold[2]);
     box(x-8,y-7,16,11,gold[3]);box(x-1,y-8,2,18,wood[1]);box(x-9,y-2,18,2,wood[1]);
     block(x-14,y+10,28,5,wood);halo(x,y,39,36,'#ff9c28',.36);
   }
   // Cada edifício tem uma cobertura, um ofício e um emblema distintos.
   const styles={
     cozinha:['#2e1728','#772539','#bb4244','#ff9253'],
     oficina:['#131528','#302640','#504467','#9580a3'],
     merlin:['#1b1335','#402363','#7845ab','#ce88ee'],
     santuario:['#0e1b28','#11423c','#16796a','#65d59b'],
     treino:['#1a122b','#222e63','#32588b','#68bec4']
   };
   for(const [id,U,V,B,H] of CampValley.homes){
     const x=U/2,y=V/2,w=B/2,top=y-H/2,roof=styles[id];
     const forge=id==='oficina',kitchen=id==='cozinha',mage=id==='merlin',pets=id==='santuario',hall=id==='treino';
     const walls=forge?rock:mage?['#191531','#352747','#614663','#987589']:pets?jade:wood;
     const accent=mage?violet:pets?green:hall?blue:gold;
     oval(x,y,w+6,10,'#101a26');oval(x,y-1,w-4,7,'#080f20');
     for(let j=0;j<8;j++){
       const yy=y-65+j*8;
       block(x-w+6,yy,2*w-12,10,walls);
       for(let i=0;i<14;i++)box(x+int(-w+10,w-16),yy+int(2,6),int(1,6),1,walls[1]);
       if(!kitchen)for(let k=-2;k<3;k++)box(x+k*20+j%2*10,yy,1,8,walls[0]);
     }
     for(let i=-w+5;i<w-10;i+=14)block(x+i,y-9,15,11,rock);
     for(const s of [-1,1]){
       for(const a of [22,w-11]){
         block(x+s*a-4,y-67,9,64,wood);
         for(const j of [9,48])block(x+s*a-5,y-j,11,6,rock);
       }
       windows(x+s*40,y-30);
       if(forge){
         const q=x+s*40;
         block(q-14,y-45,29,33,rock);
         oval(q,y-30,10,11,wood[0]);box(q-10,y-31,21,13,'#b02a29');
         for(let j=-8;j<10;j+=4)poly([q+j-3,y-20,q+j,y-int(26,37),q+j+4,y-20],pick(['#ff883b','#ffd76b']));
         for(let j=-7;j<10;j+=5)box(q+j,y-39,2,20,rock[0]);
         halo(q,y-26,27,23,'#ff6e22',.55);
       }
       if(kitchen||pets)shrub(x+s*41,y-12,8,true);
     }
     // Porta arqueada, escadas, ferragens e iluminação da soleira.
     oval(x,y-36,20,20,walls[0]);box(x-20,y-36,41,35,walls[0]);
     oval(x,y-35,16,16,accent[2]);box(x-16,y-35,33,30,accent[1]);
     if(!mage&&!pets){
       for(let j=-2;j<=2;j++)block(x-3+j*6,y-43+2*A(j),7,39-2*A(j),wood);
       for(const j of [10,29])block(x-15,y-j,31,4,rock);
       gem(x+9,y-18,2,3,gold);
     }else{
       for(let j=-2;j<=2;j++)box(x+j*6-1,y-37,2,32,accent[0]);
       gem(x,y-25,9,15,accent);halo(x,y-24,33,40,accent[2],.51);
     }
     for(let i=0;i<3;i++)block(x-17-i*3,y-6+i*5,35+i*6,6,rock);
     if(kitchen||forge){
       for(let i=0;i<9;i++)block(x-w+17,top+7+7*i,18,8,rock);
       block(x-w+14,top+5,24,7,rock);box(x-w+16,top+6,19,2,'#d89561');
     }
     // Fiadas de telha desencontradas, beiral dourado e frontão.
     function shingles(cx,cy,b,h,flare){
       poly([cx-b,cy+h+5,cx,cy-2,cx+b+2,cy+h+5],roof[0]);
       for(let j=0;j<h;j+=5){
         const k=j/h,r=R(b*(.23+.77*(flare?k*.8+k*k*.2:k)));
         box(cx-r-2,cy+j,2*r+5,9,roof[0]);
         for(let i=-r;i<r;i+=8){
           const X=cx+i,Y=cy+j+R((1-A(i)/r)*(flare?6:2));
           const l=Math.min(8,r-i);
           box(X,Y,l,7,roof[1]);box(X,Y,l-1,5,roof[2]);box(X,Y,l-1,1,roof[3]);
           if(rand()<.6)box(X+1,Y+2,Math.min(3,l),1,roof[3]);
         }
       }
       for(const s of [-1,1]){
         const dy=cy+h+3;
         stroke([cx,cy-2,cx+s*b,dy,cx+s*(b+2),dy-5],wood[0],4);
         line(cx,cy-1,cx+s*b,dy,'#bd7144',2);
         line(cx,cy-2,cx+s*b,dy-1,'#ffcb77');
         if(flare)gem(cx+s*b,dy-6,3,8,accent);
       }
       block(cx-b,cy+h+3,2*b+3,6,wood);
       box(cx-b,cy+h+4,2*b+2,1,'#efb465');
     }
     shingles(x,top,w-3,H/2-64,pets||hall);
     if(mage||hall||pets){
       for(const s of [-1,1]){
         const a=x+s*(w-16);
         block(a-12,y-63,25,59,walls);block(a-14,y-65,29,6,rock);
         shingles(a,y-101,18,32,true);
         gem(a,y-39,5,12,accent);halo(a,y-39,20,24,accent[2],.32);
       }
     }
     if(mage){
       for(let j=0;j<3;j++)ring(x,top+8,15+j*2,15+j*2,j===1?gold[2]:violet[1]);
       oval(x,top+8,12,12,gold[3]);oval(x+5,top+4,11,11,roof[1]);
       gem(x+6,top+6,3,5,violet);halo(x,top+8,34,37,violet[2],.48);
       block(518,222,14,15,rock);gem(525,220,6,11,violet);halo(525,221,23,26,violet[2],.46);
     }else if(forge){
       block(x-27,y-66,55,12,wood);for(let j=-22;j<24;j+=6)box(x+j,y-63,3,5,gold[1]);
     }else if(hall||pets){
       for(const s of [-1,1]){
         const a=x+s*37;
         poly([a-8,y-57,a+8,y-57,a+8,y-20,a,y-12,a-8,y-20],roof[1]);
         for(const z of [-7,6])box(a+z,y-57,2,36,gold[2]);
         gem(a,y-35,4,8,accent);
       }
       gem(x,top-1,5,11,gold);
     }
     const cy=y-65;
     poly([x-31,cy+7,x,cy-26,x+31,cy+7],wood[0]);
     poly([x-24,cy+4,x,cy-20,x+24,cy+4],roof[1]);
     for(const s of [-1,1]){
       line(x,cy-25,x+s*30,cy+5,gold[2],2);lantern(x+s*23,y-38,accent);
     }
     oval(x,cy,15,15,wood[0]);ring(x,cy,13,13,gold[2]);ring(x,cy,12,12,wood[2]);
     if(pets){
       oval(x,cy+3,6,4,green[2]);
       for(let j=0;j<4;j++)oval(x-7+j*5,cy-4+(j===0||j===3?2:0),2,2,green[3]);
     }else if(kitchen){
       oval(x,cy+1,8,6,gold[2]);box(x-9,cy-2,19,2,gold[3]);
       for(const i of [-4,0,4])line(x+i,cy-4,x+i+1,cy-8,gold[3]);
     }else if(forge){
       line(x-6,cy+7,x+5,cy-6,gold[2],3);line(x-3,cy-9,x+7,cy,rock[3],5);
     }else if(hall){
       poly([x-8,cy-5,x-4,cy-8,x,cy-4,x+4,cy-8,x+8,cy-5,x+8,cy,x,cy+8,x-8,cy],'#ff5267');
       box(x-5,cy-5,3,2,'#fff0cc');
     }else gem(x,cy,7,10,violet);
   }
   // Arco de expedição.
   function gateway(x,y,color,pet){
     const stone=pet?jade:rock;
     const w=pet?55:42,h=pet?90:48;
     oval(x,y+3,w+21,11,'#091429');
     for(let i=0;i<4;i++)block(x-w-i*3,y+i*4-5,2*w+6*i,6,stone);
     if(pet){
       for(let j=0;j<8;j++)for(let i=0;i<5;i++)block(x-54+i*22,y-86+j*11,23,12,stone);
       for(let i=0;i<5;i++)block(x-57+8*i,y-82-i*6,115-i*16,8,stone);
       gem(x,y-99,8,15,color);
     }
     for(const s of [-1,1]){
       const a=x+s*w;
       for(let i=0;i<h;i+=10)block(a-10,y-i-9,21,11,stone);
       block(a-14,y-h,29,8,stone);block(a-14,y-6,29,9,stone);
       gem(a,y-h-5,6,10,color);halo(a,y-h-5,21,20,color[2],.48);
       if(pet){
         block(a-9,y-65,18,6,wood);
         poly([a-7,y-60,a+7,y-60,a+7,y-28,a,y-23,a-7,y-28],jade[1]);gem(a,y-43,3,5,color);
       }
       block(a-7,y-22,15,17,stone);gem(a,y-22,5,8,color);
       line(a-3,y-14,a+4,y-14,color[2]);
     }
     const v=y-(pet?38:24),b=pet?40:30;
     oval(x,v,32,b+6,rock[0]);oval(x,v,30,b+4,stone[2]);oval(x,v,26,b+1,color[0]);
     for(let i=0;i<16;i++){
       const t=i*PI/8;line(x+26*cos(t),v+(b+1)*sin(t),x+31*cos(t),v+(b+6)*sin(t),stone[0],2);
     }
     oval(x,v,23,b-2,color[1]);oval(x,v,21,b-4,color[0]);
     ring(x,v,23,b-2,color[3]);ring(x,v,25,b,color[2]);
     if(pet){
       box(x-19,v,39,39,color[0]);box(x-16,v-9,32,32,color[1]);
       for(let i=-1;i<=1;i++){
         box(x-16,v+6+10*i,32,2,stone[0]);box(x+10*i,v-8,2,32,stone[0]);
       }
       block(x-21,v+24,43,8,stone);
       for(const s of [-1,1]){block(x+s*61-9,y-18,19,21,stone);gem(x+s*61,y-20,5,8,color)}
     }else{
       for(let j=0;j<3;j++)ring(x,v,17-j*4,b-9-j*5,j===1?color[1]:'#20478c');
       for(let i=0;i<22;i++)box(x+int(-18,18),v+int(-16,16),1,1,color[2]);
       for(const s of [-1,1]){
         const a=x+s*75;block(a-15,y-11,30,17,stone);block(a-10,y-23,20,14,stone);
         stroke([a-5,y-13,a+4,y-15,a,y-8],color[2],2);
       }
     }
     halo(x,v,55,67,color[2],.32);
   }
   gateway(374,512,blue,false);
   // Campfire and glowing stones match the existing animated ember positions.
   oval(382,280,32,18,'#1f1820');oval(382,280,26,14,'#582534');
   for(let i=0;i<15;i++){
     const a=i*PI*2/15,x=382+26*cos(a),y=280+15*sin(a);
     oval(x,y,7,6,rock[0]);oval(x,y-1,6,5,wood[2]);oval(x-1,y-3,4,2,wood[3]);
   }
   for(let i=-2;i<=2;i++){
     const u=382+i*4,b=R(23-A(i)*5);
     poly([u-6,281,u-6,275,u,281-b,u+6,275,u+4,282],i%2?gold[1]:'#fd631b');
     poly([u-3,281,u,281-b*.6,u+3,281],gold[2]);
   }
   oval(382,278,7,4,gold[3]);halo(382,275,83,65,'#ff8928',.42);
   for(const [x,y] of [[651,185],[423,179],[468,49],[68,462],[194,279],[430,315],[278,279],[432,496],[302,40]])shrub(x,y,7,true);
   return p.surface;
 }
 let cache;
 g.MXCampArt={build:()=>cache??=build(),paint(c,x,y){
   cache??=build();
   c.drawImage(cache,Math.round(-x),Math.round(-y),cache.width*2,cache.height*2);
 }};
})(globalThis);
