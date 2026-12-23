// Vale da Fogueira. As coordenadas de construção vêm da colisão.
// All positions below are on a half-size pixel grid, including the crop beds.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs:A}=Math;
 const wood=['#160f21','#3b2530','#6f4234','#b37749'];
 const rock=['#0b1222','#202639','#404859','#737881'];
 const jade=['#09182a','#183345','#275555','#54967a'];
 const gold=['#2f1924','#94432b','#f79a39','#fff09c'];
 const blue=['#101134','#2f4baf','#44c9ff','#e5ffff'];
 const violet=['#271446','#553394','#bc68ff','#fff0ff'];
 const green=['#0c2531','#19745c','#59eaa2','#dcffa4'];
 // As mesmas mãos pintam o chão e as peças soltas.
 function pincel({box,line,stroke,poly,oval,ring,halo,block,gem,crystal,int,rand,pick}){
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
  function lantern(x,y,palette){
    block(x-5,y-6,11,13,wood);box(x-3,y-4,7,8,palette[2]);box(x-1,y-3,3,6,palette[3]);
    block(x-6,y-7,13,4,rock);halo(x,y,23,25,palette[2],.55);
  }
  function gateway(x,y){
    const stone=rock,color=blue,w=42,h=48;
    oval(x,y+3,w+21,11,'#091429');
    for(let i=0;i<4;i++)block(x-w-i*3,y+i*4-5,2*w+6*i,6,stone);
    for(const s of [-1,1]){
      const a=x+s*w;
      for(let i=0;i<h;i+=10)block(a-10,y-i-9,21,11,stone);
      block(a-14,y-h,29,8,stone);block(a-14,y-6,29,9,stone);
      gem(a,y-h-5,6,10,color);halo(a,y-h-5,21,20,color[2],.48);
      block(a-7,y-22,15,17,stone);gem(a,y-22,5,8,color);
      line(a-3,y-14,a+4,y-14,color[2]);
    }
    const v=y-24,b=30;
    oval(x,v,32,b+6,rock[0]);oval(x,v,30,b+4,stone[2]);oval(x,v,26,b+1,color[0]);
    for(let i=0;i<16;i++){
      const t=i*PI/8;line(x+26*cos(t),v+(b+1)*sin(t),x+31*cos(t),v+(b+6)*sin(t),stone[0],2);
    }
    oval(x,v,23,b-2,color[1]);oval(x,v,21,b-4,color[0]);
    ring(x,v,23,b-2,color[3]);ring(x,v,25,b,color[2]);
      for(let j=0;j<3;j++)ring(x,v,17-j*4,b-9-j*5,j===1?color[1]:'#20478c');
      for(let i=0;i<22;i++)box(x+int(-18,18),v+int(-16,16),1,1,color[2]);
    halo(x,v,55,67,color[2],.32);
  }
   // Copa em ondas de folha, do escuro para o claro; âmbar no bosque e verde no prado.
   function oak(x,y,amber){
     oval(x,y,26,7,'#141b29');block(x-6,y-46,12,48,wood);
     for(const s of [-1,1]){
       line(x-2,y-10,x+s*16,y-31,wood[0],5);line(x,y-12,x+s*17,y-31,wood[2],3);
     }
     const colors=amber?['#331f32','#722c34','#b84532','#ed8138','#ffc84c']:['#13263a','#135152','#308267','#69a556','#b2cf66'];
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
   return {shrub,pine,boulder,stump,lantern,gateway,oak,crystal,halo};
 }
 // Peças soltas: o que tem altura fica fora do chão, para o herói passar por trás.
 const soltas=new Map(),mundo=(w,h,seed)=>({w:2*w,h:2*h,arena:'camp',seed,bounds:{t:14,b:2*h,l:0},random:g.MXWorld.random,names:{camp:1}});
 const receitas={
   pinheiro:(d,x,y,v)=>d.pine(x,y,[58,52,63][v%3]),
   ambar:(d,x,y)=>d.oak(x,y,true),verde:(d,x,y)=>d.oak(x,y,false),
   rocha:(d,x,y,v)=>d.boulder(x,y-2,R(v/2)),
   cristal:(d,x,y)=>{d.boulder(x,y-1,15);d.crystal(x,y-5,26,blue,false);d.halo(x,y-13,27,27,blue[2],.24)},
   toco:(d,x,y)=>d.stump(x,y-3),
   portal:(d,x,y)=>d.gateway(x,y)
 };
 const medida={pinheiro:[64,80,32,74],ambar:[84,104,42,92],verde:[84,104,42,92],rocha:[44,30,22,22],cristal:[70,64,35,56],toco:[44,36,22,28],portal:[150,120,75,104]};
 function peca(nome,v=0){
   const id=nome+v;
   if(!soltas.has(id)){
     const [w,h,x,y]=medida[nome],p=g.MXPixel.make(mundo(w,h,317+v*53+nome.length*7),0,0,true);
     receitas[nome](pincel(p),x,y,v);soltas.set(id,{tela:p.surface,w,h,x,y});
   }
   return soltas.get(id);
 }
 function build(){
   const p=g.MXPixel.make({w:CampValley.width,h:CampValley.height,arena:'camp',seed:731,bounds:{t:14,b:1074,l:0},random:g.MXWorld.random,names:{camp:1}},0,0);
   const {W,H,X,c,int,rand,pick,box,line,stroke,poly,oval,ring,grad,halo,block,gem,crystal}=p;
   const {pine,boulder,shrub,lantern}=pincel(p);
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
   path([116,264,122,304,207,309,377,309,488,303,631,314,631,292],15);
   path([114,456,130,480,213,478,353,439,451,447,515,461,560,496,590,500,590,480],12);
   path([370,169,431,196,491,168],10);path([240,202,231,219,272,241,358,270],10);
   path([615,311,681,308,773,308,892,309,896,246],13);
   path([817,318,804,221,852,146,920,149,975,225,959,305],9);
   path([894,307,902,392,853,489,859,601,930,654],12);
   path([207,478,242,535,177,585,235,615,314,607,395,577,483,564,555,536,588,498],12);
   path([453,446,492,503,555,533,639,531,697,482,703,311],10);
   path([480,565,519,619,591,644,692,606,860,605],11);
   // A estrada abraça o portal e termina num terreiro diante da escadaria.
   path([356,440,312,470,300,520,330,548,374,552,420,548,450,520,440,470,356,440],11);path([330,546,374,556,420,546],14);path([330,546,300,590,296,606],10);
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
   walk([116,272,122,304,207,309,377,309,488,303,631,314,631,298]);
   walk([615,311,682,308,773,308,892,309,896,256]);
   walk([380,42,373,116,391,199,381,266,374,315,386,357,356,440]);
   walk([356,440,312,470,300,520,330,548,374,552,420,548,450,520,440,470,356,440]);
   walk([114,460,130,480,213,478,353,439,451,447,515,461,560,496,590,500]);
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
   for(const [x,y] of [[79,102],[128,70],[65,286],[208,335],[435,376],[302,436],[324,374],[544,324],[658,337],[281,268],[111,465],[505,224],[414,83],[182,49],[571,59],[458,271],[302,499],[409,481],[353,207]])shrub(x,y,12,x%3!==0);
   for(const [x,y] of [[313,415],[415,400],[275,235],[591,326],[530,209],[347,290],[424,478],[210,272],[197,143]]){
     for(let j=0;j<5;j++){
       const a=x+int(-7,7),v=y+int(-3,3),h=int(4,10);
       box(a,v-h,2,h,wood[0]);box(a,v-h,1,h,'#9e7670');box(a-3,v-h,7,4,j%2?'#24493f':'#3e7656');
       box(a-2,v-h-1,5,2,'#619b67');box(a,v-h-1,2,1,'#a8e693');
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
   // Vereda de flores do prado e veios expostos da pedreira.
   for(let i=0;i<220;i++){
     const x=int(508,689),y=int(574,710);
     if(A(y-645+(x-592)*.24)<17)continue;
     const col=pick(['#f4ae48','#fc8788','#fbc9a2','#c89cf5']);
     line(x,y,x+1,y-5,'#52934c');box(x-1,y-6,4,2,col);box(x,y-7,2,4,col);box(x,y-6,1,1,gold[3]);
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
   // Sombra no pé das construções e um patamar de pedra diante de cada porta.
   for(const [id,U,V,B] of CampValley.homes){
     const x=U/2,y=V/2,w=B/2,door=x+(CampValley.portas[id]||0)/2;
     oval(x,y,w+4,9,'#101a26');oval(x,y-1,w-4,6,'#080f20');
     for(let j=0;j<4;j++)for(let i=0;i<5-(j>>1);i++){
       const u=door-22+(j>>1)*5+i*10+(j%2)*3,v=y+5+j*5;
       oval(u,v+1,5,2,'#271b2b');oval(u,v,5,2,garden()<.6?'#66514a':'#543f43');box(u-3,v-2,5,1,'#967257');
     }
   }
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
 let chao;
 g.MXCampArt={peca,build:()=>chao??=build(),paint(c,x,y){
   chao??=build();
   c.drawImage(chao,R(-x),R(-y),chao.width*2,chao.height*2);
 }};
})(globalThis);
