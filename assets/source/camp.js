// Vale da Fogueira. As coordenadas de construção vêm da colisão.
// All positions below are on a half-size pixel grid, including the crop beds.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs:A}=Math;
 const wood=['#160f21','#3b2530','#6f4234','#b37749'];
 const rock=['#0b1222','#202639','#404859','#737881'];
 const gold=['#2f1924','#94432b','#f79a39','#fff09c'];
 // A mata da borda: pinheiros da folha de objetos, de trás para a frente, sem tapar a água.
 function mata(W,H){
   const q=g.MXWorld.random(977),n=(a,b)=>a+Math.floor(q()*(b-a+1)),l=[],rio=y=>CampValley.river(2*y)/2;
   for(const [y0,y1,passo] of [[8,16,19],[27,42,17]])for(let x=-6;x<W+12;x+=n(passo-4,passo+5)){
     const k=(x-559)/150,y=n(y0,y1);
     if(A(x-rio(20))>40)l.push([x,A(k)<1?Math.min(y,R(30-76*(Math.sqrt(1-k*k)-1)-6)):y]);
   }
   for(let y=52;y<H;y+=n(15,21)){l.push([n(-4,24),y]);l.push([n(W-20,W+4),y+n(-6,6)])}
   for(let x=0;x<W+15;x+=n(17,26))if(A(x-rio(H-4))>38)l.push([x,H+n(34,50)]);
   return l.sort((a,b)=>a[1]-b[1]).map(([x,y])=>[x,y,'pinheiro'+n(0,2)]);
 }
 function build(){
   const p=g.MXPixel.make({w:CampValley.width,h:CampValley.height,arena:'camp',seed:731,bounds:{t:14,b:1074,l:0},random:g.MXWorld.random,names:{camp:1}},0,0);
   const {W,H,c,int,rand,pick,box,line,oval,halo,block}=p;
   function boulder(x,y,r){
     oval(x+1,y+2,r+2,5,rock[0]);oval(x,y-2,r,Math.max(3,R(r*.6)),rock[0]);
     oval(x-1,y-3,r-2,R(r*.5),rock[1]);oval(x-2,y-5,r-4,R(r*.3),rock[2]);
     box(x-r+4,y-7,5,1,rock[3]);box(x+2,y-6,4,2,'#284036');
   }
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
   for(const [r,pontos] of CampValley.estradas)path(pontos,r);
   // Os encontros das estradas ficam sem emenda.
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
   walk([116,272,122,304,207,309,377,309,488,303,631,314,631,298]);
   walk([615,311,682,308,773,308,892,309,896,256]);
   walk([380,42,373,116,391,199,381,266,374,315,386,357,356,440]);
   walk([356,440,312,470,300,520,330,548,374,552,420,548,450,520,440,470,356,440]);
   walk([114,460,130,480,213,478,353,439,451,447,515,461,560,496,590,500]);
   // Calçada da praça e do terreiro do portal: pedras em roda, falhadas na borda.
   function calcada(cx,cy,rx,ry){
     for(let i=0;i<rx*ry*.5;i++){const a=garden()*2*PI,d=Math.sqrt(garden());oval(cx+cos(a)*d*(rx+5),cy+sin(a)*d*(ry+4),2+R(garden()*4),2,garden()<.5?'#3a3238':'#463a3b')}
     for(let k=1;k>.1;k-=7/ry){
       const n=Math.max(6,R(2*PI*Math.sqrt((rx*rx+ry*ry)/2)*k/9)),vira=garden()*PI;
       for(let i=0;i<n;i++){
         if(garden()<(k>.92?.42:k>.78?.14:.04))continue;
         const a=vira+i/n*2*PI,x=R(cx+cos(a)*rx*k),y=R(cy+sin(a)*ry*k),w=3+R(garden()*1.6),cor=garden();
         oval(x,y+1,w+1,3,'#1d1822');oval(x,y,w,2,cor<.3?'#6b5a58':cor<.7?'#5b4c50':'#4d4148');
         box(x-w+1,y-2,w+1,1,cor<.3?'#94796c':'#7b6765');box(x-w+1,y-1,1,2,'#7b6765');
       }
     }
   }
   calcada(382,288,64,42);calcada(374,536,74,30);
   for(let x=13;x<W;x+=15){
     block(x,724,17,5,wood);block(x,731,17,4,wood);block(x-1,720,5,19,wood);
   }
   // As flores não nascem embaixo de árvore, pedra, recurso ou moita.
   const {objetos,nodes,flora}=CampValley,postos=[...objetos,...nodes,...flora],perto=(x,y)=>postos.some(o=>A(o.x/2-x)<27&&y>o.y/2-34&&y<o.y/2+16);
   // Vereda de flores do prado e veios expostos da pedreira.
   for(let i=0;i<360;i++){
     const x=int(508,689),y=int(574,710);
     const col=pick(['#f4ae48','#fc8788','#fbc9a2','#c89cf5']);
     if(A(y-645+(x-592)*.24)<17||perto(x,y))continue;
     line(x,y,x+1,y-5,'#52934c');box(x-1,y-6,4,2,col);box(x,y-7,2,4,col);box(x,y-6,1,1,gold[3]);
   }
   // Leito com margens irregulares. As pontes e o píer são peças da folha de objetos.
   for(let y=0;y<H;y+=4){
     const x=CampValley.river(2*y)/2;
     for(const [r,k] of [[34,'#172831'],[31,'#476763'],[28,'#449097'],[26,'#246783'],[20,'#164467'],[13,'#19395a']])box(x-r,y,2*r,4,k);
     for(let n=0;n<6;n++)box(x+int(-25,21),y+int(0,3),int(1,5),1,pick(['#7edccc55','#114565','#387397']));
     for(const s of [-1,1]){
       if(rand()<.35)boulder(x+s*31,y,int(4,7));
       if(rand()<.52)for(let j=0;j<5;j++)line(x+s*30+j-2,y,x+s*30+j-4,y-int(3,9),pick(['#7ca35e','#2c6350']));
     }
   }
   // Lago, juncos e margem, no mesmo contorno da colisão.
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
   // Sombra no pé das construções e um patamar de pedra diante de cada porta.
   for(const [id,U,V,B] of CampValley.homes){
     const x=U/2,y=V/2,w=B/2,door=x+(CampValley.portas[id]||0)/2;
     oval(x,y,w+4,9,'#101a26');oval(x,y-1,w-4,6,'#080f20');
     for(let j=0;j<4;j++)for(let i=0;i<5-(j>>1);i++){
       const u=door-22+(j>>1)*5+i*10+(j%2)*3,v=y+5+j*5;
       oval(u,v+1,5,2,'#271b2b');oval(u,v,5,2,garden()<.6?'#66514a':'#543f43');box(u-3,v-2,5,1,'#967257');
     }
   }
   return p.surface;
 }
 let chao,inteiro;
 // Enquanto a folha de objetos não chega, o chão aparece sem a mata; depois ela é pintada uma vez, numa tela nova.
 function vale(){
   chao??=build();
   const cena=g.CampValleyScene;
   if(inteiro||!cena?.objetos.naturalWidth)return inteiro||chao;
   inteiro=document.createElement('canvas');inteiro.width=chao.width;inteiro.height=chao.height;
   const c=inteiro.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(chao,0,0);
   for(const [x,y,nome] of mata(chao.width,chao.height))cena.sprite(c,nome,x,y,0,1);
   return inteiro;
 }
 g.MXCampArt={build:vale,paint(c,x,y){
   const t=vale();c.drawImage(t,R(-x),R(-y),t.width*2,t.height*2);
 }};
})(globalThis);
