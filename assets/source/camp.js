// Painted on the original camp's 1447 x 1087 coordinate system.
// All positions below are on a half-size pixel grid, including the crop beds.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs:A}=Math;
 function build(){
   const p=g.MXPixel.make({w:1447,h:1087,arena:'camp',seed:731,bounds:{t:14,b:1074,l:0},random:g.MXWorld.random,names:{camp:1}},0,0);
   const {W,H,X,c,int,rand,pick,box,line,stroke,poly,oval,ring,grad,halo,block,gem,crystal}=p;
   const wood=['#160f21','#3b2530','#6f4234','#b37749'];
   const rock=['#0b1222','#202639','#404859','#737881'];
   const jade=['#09182a','#183345','#275555','#54967a'];
   const gold=['#2f1924','#94432b','#f79a39','#fff09c'];
   const blue=['#101134','#2f4baf','#44c9ff','#e5ffff'];
   const violet=['#271446','#553394','#bc68ff','#fff0ff'];
   const green=['#0c2531','#19745c','#59eaa2','#dcffa4'];
   box(0,0,W,H,'#163237');
   for(let i=0;i<4200;i++){
     const x=int(0,W),y=int(0,H);
     oval(x,y,int(2,16),int(2,8),pick(['#122c33','#1b3b37','#1d403d','#1b3939','#214338']));
   }
   for(let i=0;i<12000;i++){
     const x=int(0,W),y=int(0,H);
     box(x,y,int(1,4),1,pick(['#2f5643','#122a30','#264b3b','#214138']));
     if(i%7===0){
       line(x-1,y-2,x,y,'#477053');line(x+2,y-2,x+1,y,'#325943');
       if(i%63===0)box(x,y-2,1,1,pick(['#84b575','#f4bb74','#aa9ade']));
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
   // Blend road junctions, then put flowering shrubs along their sides.
   for(const [x,y] of [[356,441],[378,308],[378,170],[123,302],[626,305]]){
     oval(x,y,13,12,'#564034');
     for(let i=0;i<67;i++)box(x+int(-12,11),y+int(-11,11),int(1,4),1,pick(['#453532','#654832','#755139','#4f3a32']));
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
     block(x,518,17,5,wood);block(x,525,17,4,wood);block(x-1,514,5,19,wood);
   }
   for(let x=0;x<W+15;x+=int(17,28))pine(x,int(553,570),int(32,55));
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
   for(const [x,y,r] of [[59,315,15],[297,371,11],[472,345,12],[488,459,12]])boulder(x,y,r);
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
   box(468,111,50,66,wood[0]);
   for(let j=0;j<9;j++)block(468+int(-1,1),112+7*j,48,8,wood);
   for(const x of [466,512])for(const y of [109,158]){block(x,y,7,13,wood);box(x+2,y+1,3,3,'#c59859')}
   // Use only the playable beds. Three slots in the 4 × 4 layout are hidden by the cabin.
   for(const bed of g.CampV2.CANTEIROS){
     const x=R(bed.fx*1447/2),y=R(bed.fy*1087/2),cw=bed.fw*1447/2,ch=bed.fh*1087/2;
     block(x,y,R(cw),R(ch),['#192828','#34272a','#52372c','#986443']);
     box(x+2,y+3,cw-5,ch-6,'#3e2a2a');
     for(let n=0;n<46;n++)box(x+int(3,35),y+int(4,26),int(1,3),1,pick(['#56392d','#2b2127']));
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
   // A wooden kitchen with an offset chimney and illuminated stove windows.
   oval(119,263,86,12,'#0d1b25');
   for(let i=0;i<11;i++)block(55,167+i*8,120,9,wood);
   for(let j=0;j<6;j++)block(54+j*20,249,21,13,rock);
   for(const x of [56,99,133,165])block(x,169,9,84,wood);
   block(101,219,36,39,wood);oval(118,221,16,14,wood[0]);
   for(let j=0;j<5;j++)block(105+6*j,218+(j===0||j===4?4:0),7,33,wood);
   for(let i=0;i<3;i++)block(97-i*3,250+i*6,43+6*i,8,rock);
   box(128,239,3,3,gold[3]);
   windows(85,233);windows(152,233);
   for(let j=0;j<6;j++)block(71,126+j*7,17,8,rock);
   block(69,124,22,7,rock);
   for(let j=0;j<9;j++){
     const y=120+j*9,l=R(12+j*7);
     for(let i=-l;i<l;i+=11)block(117+i,y,12,12,j<6?jade:['#0a1421','#122a32','#214548','#3f6b60']);
   }
   for(const s of [-1,1]){
     stroke([117,117,117+s*70,199,117+s*70,213,117,137],wood[0],5);
     line(117,119,117+70*s,200,wood[3],2);
     line(117,126,117+69*s,207,wood[2],4);
   }
   block(111,120,13,83,wood);block(106,193,23,11,wood);
   poly([104,198,132,198,132,213,118,220,104,213],jade[1]);
   for(let i=0;i<3;i++)poly([118,199+i*3,112-i,206+i*3,125+i,206+i*3],'#e7ad53');
   lantern(70,234,gold);chest(176,236);chest(181,220);
   // Store firewood between the east slope of the roof and the furrows.
   for(let j=0;j<4;j++)for(let i=j;i<5;i++){
     const x=173+i*3,y=140-j*5;
     block(x,y,10,7,wood);oval(x+7,y+3,3,2,wood[3]);box(x+7,y+3,1,1,wood[2]);
   }
   function tent(x,y,width,cloth,accent,magic){
     oval(x,y,width+9,12,'#0d1c25');
     const peak=y-116;
     poly([x-width,y,x-width+20,peak+41,x,peak,x+width-20,peak+41,x+width,y],cloth[0]);
     box(x-width+14,y-53,width*2-28,53,'#201628');
     for(const s of [-1,1]){
       const q=(arr)=>arr.map((n,i)=>i%2?n+peak:x+s*n);
       poly(q([0,0,18,18,width-17,38,width,116,width-19,106,22,59,0,53]),cloth[1]);
       poly(q([0,2,12,22,width-17,38,width-14,61,24,53,0,40]),cloth[2]);
       poly(q([2,9,23,35,width-17,38,18,39]),cloth[3]);
       poly(q([width-18,41,width-3,110,width-15,102,20,48]),cloth[2]);
       stroke(q([0,1,16,17,width-17,38,width-3,111]),cloth[0],3);
       stroke(q([0,5,16,20,width-18,39,width-1,114]),cloth[3]);
       stroke(q([0,40,24,54,width-15,61]),'#d69554',2);
       stroke(q([0,52,24,62,width-12,106]),'#dfa556',1);
       for(let j=0;j<4;j++){
         const u=24+j*6;
         box(x+s*u,peak+54+j*2,1,6,'#f5be64');
       }
       block(x+s*(width-4)-3,y-11,6,15,wood);lantern(x+s*(width-9),y-12,accent);
     }
     block(x-2,peak-11,5,14,wood);gem(x,peak-11,3,6,accent);
     if(magic){
       oval(x,peak+42,8,8,gold[3]);oval(x+3,peak+39,7,7,cloth[1]);box(x+6,peak+45,2,2,gold[2]);
     }else{
       line(x-9,peak+48,x+7,peak+32,wood[0],4);line(x-9,peak+48,x+7,peak+32,gold[2],2);
       line(x+3,peak+29,x+11,peak+37,rock[0],6);line(x+4,peak+30,x+11,peak+37,rock[3],3);
     }
     block(x-28,y-22,7,21,wood);block(x+21,y-22,7,21,wood);block(x-32,y-24,65,12,wood);
     if(magic){
       for(const s of [-1,1]){
         block(x+s*7-7,y-30,15,10,wood);box(x+s*7-6,y-29,11,7,'#efd59d');
         for(let j=0;j<3;j++)box(x+s*7-5,y-28+j*2,8-j,1,'#8a6147');
       }
       for(let i=0;i<3;i++)gem(x+(i===2?-22:18+6*i),y-27,3,5,i?violet:blue);
     }else{
       block(x-15,y-32,27,9,rock);block(x-7,y-26,13,6,rock);
       line(x+8,y-25,x+23,y-38,wood[3],3);line(x+16,y-40,x+25,y-32,rock[2],6);
       line(x+16,y-40,x+21,y-36,rock[3],2);
     }
   }
   tent(142,447,78,['#121f29','#204032','#386040','#678454'],gold,false);
   chest(198,424);chest(203,408);lantern(65,415,gold);
   for(let j=0;j<3;j++)for(let i=0;i<7;i++)block(556+i*21,263+j*10,22,11,rock);
   tent(626,275,66,['#180e32','#3e204c','#63356d','#97548b'],violet,true);
   block(518,222,14,15,rock);gem(525,220,6,11,violet);halo(525,221,23,26,violet[2],.46);
   for(let i=0;i<7;i++)gem(651+int(0,28),310+int(-7,4),3,6,violet);
   // Stone shrine and the ring at the expedition threshold.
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
   gateway(608,463,green,true);gateway(374,512,blue,false);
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
 g.MXCampArt={build,paint(c,x,y){
   cache??=build();
   c.drawImage(cache,Math.round(-x),Math.round(-y),cache.width*2,cache.height*2);
 }};
})(globalThis);
