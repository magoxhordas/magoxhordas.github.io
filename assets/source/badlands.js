// Hand-cut silhouettes for the fossil valley and the lava caldera.
(function(g){
 'use strict';
 const {round:R,abs:A,sin,cos,PI}=Math;
 const gold=['#3b1f2b','#70332d','#ca753c','#ffcc6e'];
 const bone=['#3c2331','#895041','#d59a62','#ffe1a0'];
 const obsidian=['#120f21','#25182c','#49283b','#824149'];
 const ruby=['#2b0c22','#a72127','#fb5227','#ffde66'];
 function badlands(p){
   const {W,X,T,c,arena,rand,int,pick,light,spark,box,line,stroke,poly,oval,grad,halo,block,gem,crystal,chain}=p;
   const hot=arena==='volcano';
   grad(0,T,hot?['#16142d','#4d193f','#aa2841','#f75325']:['#4b2b50','#a74754','#f2824b','#ffc773']);
   const sun=X-87;
   if(!hot){
     halo(sun,T-43,55,51,'#ffcf58',.67);
     oval(sun,T-43,17,17,'#ffcc6b');oval(sun,T-43,15,15,'#fff0ad');
   }
   for(let i=0;i<116;i++){
     const x=int(0,W),y=int(1,T-12),w=int(6,45);
     box(x,y,w,1,hot?'#ff856e23':'#ffa3604f');
     if(i%7===0){box(x+4,y-1,w*.65,2,hot?'#270f352f':'#ffe29a4f');box(x+int(3,9),y-2,w*.31,2,hot?'#260c2542':'#ffbf7e5f')}
   }
   function ridge(y,height,base,shade,far){
     for(let x=-12;x<W+21;){
       const h=int(9,height),w=int(12,40),k=int(3,8);
       if(hot){
         poly([x-11,y,x+w*.4,y-h*.56,x+w*.44,y-h*.78,x+w*.65,y-h,x+w*.99,y-h*.36,x+w+13,y],base);
         poly([x-7,y,x+w*.5,y-h*.5,x+w*.65,y-h,x+w*.56,y-h*.26],shade);
       }else{
         poly([x-14,y,x,y-h*.57,x+k,y-h*.62,x+k+1,y-h,x+w-2,y-h,x+w,y-h*.35,x+w+8,y-h*.25,x+w+16,y],base);
         poly([x-10,y,x,y-h*.56,x+k,y-h*.62,x+k+1,y-h,x+k*2,y-h,x+k*2,y-h*.43],shade);
         if(!far){box(x+k+1,y-h,w-k-3,2,'#eb8958');box(x+3,y-h*.37,w*.65,1,shade)}
       }
       x+=w+int(4,16);
     }
   }
   ridge(T-12,46,hot?'#661935':'#bf5945',hot?'#8a2438':'#de764e',true);
   ridge(T-5,34,hot?'#401632':'#833849',hot?'#732442':'#a94842',false);
   if(!hot){
     for(let j=0;j<3;j++)for(let x=0;x<W;x++){
       const h=R(6+(2-j)*5+5*sin(x*.033+j*2)+2*cos(x*.1+j));
       box(x,T-h,1,h,['#ca6742','#e59153','#ae533d'][j]);
       if(j===1)box(x,T-h,1,1,'#ffba66');
     }
     function pillar(x,h,w){
       const y=T-h;
       const rock=['#472434','#77383a','#ae583b','#ea9554'];
       for(let i=y;i<T;i+=8)block(x-w/2,i,w,Math.min(9,T+1-i),rock);
       block(x-w/2-2,T-6,w+4,7,rock);block(x-w/2-2,y-3,w+4,6,rock);
       box(x-w/2+2,y+4,w-4,1,gold[3]);
       gem(x,y+10,3,6,gold);box(x,T-13,1,6,gold[0]);box(x-2,T-11,5,1,gold[3]);
     }
     function rib(x,y,s,h){
       const w=R(h*.5);
       poly([x,y,x+s*2,y-h*.6,x+s*w*.55,y-h*.86,x+s*w,y-h,x+s*w*.5,y-h*.58,x+s*7,y],bone[0]);
       poly([x+s,y,x+s*3,y-h*.58,x+s*w*.65,y-h*.87,x+s*(w-2),y-h+2,x+s*w*.49,y-h*.57,x+s*6,y],bone[2]);
       stroke([x+s*3,y-1,x+s*4,y-h*.58,x+s*(w-2),y-h+2],bone[3]);
     }
     for(let j=-6;j<=6;j++)if(j){
       const s=Math.sign(j),x=X+j*103+s*19;
       if(x<-20||x>W+20)continue;
       pillar(x,39+int(-7,9),14);pillar(x+s*18,24,10);
       for(let i=0;i<4;i++)rib(x-s*(19+i*7),T+1,-s,11+i*4);
       for(let i=0;i<5;i++)block(x+int(-13,17),T-int(2,6),int(5,10),5,gold);
     }
     // Central fossil. Paired swept horns, weathered brow, sockets and fangs.
     const y=T-3;
     oval(X,y+1,54,5,'#6d3032');
     function local(s,points){
       return points.map((v,i)=>i%2?y+v:X+s*v);
     }
     for(const s of [-1,1]){
       const Q=arr=>local(s,arr);
       poly(Q([9,-29,26,-38,41,-40,51,-45,59,-59,59,-41,54,-33,42,-25,33,-22,27,-13]),bone[0]);
       poly(Q([14,-28,27,-37,43,-39,52,-44,58,-55,57,-41,52,-34,43,-27,30,-22,26,-16]),bone[1]);
       poly(Q([15,-28,28,-36,43,-38,52,-44,57,-52,54,-39,44,-31,27,-25]),bone[2]);
       stroke(Q([20,-32,28,-36,43,-38,52,-44,57,-52]),bone[3],2);
       for(let i=0;i<4;i++)stroke(Q([30+i*6,-36-i,33+i*6,-32-i,32+i*6,-26-i*2]),bone[1]);
       for(let i=0;i<3;i++)rib(X+s*(44+i*8),y+2,s,23-i*4);
     }
     oval(X,y-15,26,14,bone[0]);oval(X,y-28,21,12,bone[0]);
     for(const s of [-1,1]){
       const Q=arr=>local(s,arr);
       poly(Q([-1,-40,12,-38,23,-30,27,-28,30,-17,24,-10,19,-12,15,-7,12,-2,-1,-3]),bone[1]);
       poly(Q([0,-38,12,-36,20,-30,25,-27,28,-17,20,-14,16,-17,10,-9,7,-5,0,-5]),bone[2]);
       poly(Q([0,-38,12,-36,22,-28,11,-31,5,-29,2,-18,0,-17]),bone[3]);
       poly(Q([6,-23,18,-30,23,-24,19,-17,12,-14,7,-16]),bone[0]);
       poly(Q([8,-22,18,-28,20,-23,17,-18,10,-16]),'#21172a');
       stroke(Q([4,-25,17,-32,23,-29]),bone[3],2);
       stroke(Q([8,-14,15,-11,22,-15]),bone[3]);
       poly(Q([2,-16,6,-9,3,-7,1,-9]),bone[0]);
       box(X+s*14-1,y-21,3,2,'#ff992a');light(X+s*14,y-20,13,'#ff5021',.55);
       for(let i=0;i<4;i++){
         const a=2+i*4,b=i===3?1:-2;
         poly(Q([a-2,-9,a+2,-10,a+1,b,a,b+1]),bone[0]);
         poly(Q([a-1,-9,a+2,-9,a,b]),i%2?bone[3]:bone[2]);
       }
       poly(Q([19,-14,24,-14,22,-5,18,3]),bone[0]);poly(Q([20,-14,23,-14,21,-5,19,1]),bone[3]);
     }
     stroke(local(1,[1,-39,-1,-35,3,-32,1,-26]),bone[1]);
     for(let i=0;i<W/3;i++){
       const x=int(0,W);if(A(x-X)<30)continue;
       const h=int(2,5),u=T+int(0,3);
       oval(x,u,int(3,9),h,'#a95c3e');box(x-3,u-h,int(3,7),1,'#ed9e5b');
     }
     return;
   }
   // Lava flows sit behind the raised basalt ledge so they read as scenery.
   const y=T-51;
   halo(X,y,87,47,'#ff7e26',.53);
   poly([X-116,T,X-48,y+26,X-27,y+12,X-13,y,X+15,y,X+32,y+15,X+64,y+32,X+116,T],'#40122a');
   for(const s of [-1,1]){
     poly([X+s*8,y,X+s*37,y+24,X+s*52,y+28,X+s*72,T-4,X+s*24,T-2],'#651d30');
     for(let i=0;i<4;i++){
       const u=X+s*int(1,13),a=X+s*(13+i*7),b=X+s*(23+i*13);
       const path=[u,y,a,y+14,a+s*int(-2,8),y+22,b,y+30,b+s*4,y+38,X+s*(28+i*17),T-6];
       p.motion.push({kind:'flow',path,x:X,y});
       stroke(path,'#a32629',5);stroke(path,'#fa4c1b',3);stroke(path,'#ffb52f',1);
     }
   }
   oval(X,y,16,3,'#ff6621');oval(X,y-1,12,2,'#ffcc36');oval(X,y,8,1,'#fff192');
   light(X,y-3,44,'#ff5b15',.57);
   for(let i=0;i<45;i++){
     const u=X+int(-27,27),v=y-int(3,24);
     if(i<18)spark(u,v,'#ffb337','wisp');
     box(u,v,1,int(1,2),pick(['#ec3834','#ff8a36','#ffc444']));
   }
   grad(T-17,18,['#a02224','#fb551b','#ffb531','#cb3222']);
   for(let i=0;i<W/2;i++)box(int(0,W),int(T-14,T-1),int(1,11),1,pick(['#e72e1f','#ffbc24','#ffed67']));
   function rock(x,y,h,w){
     const u=y-h;
     poly([x-w,y,x-w,u+2,x-2,u,x+w,u+2,x+w,y],obsidian[0]);
     box(x-w+1,u+3,w,h-3,obsidian[2]);box(x,u+3,w-1,h-3,obsidian[1]);
     box(x-w+1,u+2,w*2-2,2,obsidian[3]);box(x-w+2,u+1,w*2-5,1,'#d95332');
     if(h>12){box(x-w+2,u+5,1,h-7,obsidian[3]);box(x+2,u+3,1,h-3,obsidian[0])}
   }
   for(let j=-5;j<=5;j++){
     const x=X+j*108;
     if(x<-52||x>W+52)continue;
     if(Math.abs(j)===2){
       for(let i=-3;i<=3;i++)rock(x+i*10,T,int(15,25),int(6,10));
       crystal(x,T-15,27,ruby,'#fe4925');
       continue;
     }
     for(const s of [-1,1]){
       const u=x+s*39;
       rock(u,T+1,38,9);rock(u+s*11,T+1,27,5);rock(u-s*10,T+1,21,5);
       crystal(u,T-32,20,ruby,'#ff5420');
       block(u-8,T-28,17,6,obsidian);box(u-6,T-26,12,1,'#e0642b');
       gem(u,T-18,3,6,ruby);light(u,T-20,29,'#ff461e',.44);
       for(let i=0;i<7;i++)spark(u+int(-7,7),T-int(10,32),'#ff6e1f','fall');
     }
     chain(x-39,T-30,x+39,T-30,14,'#140f20','#af5339');
   }
   for(let x=-2;x<W;x+=int(5,9))rock(x,T+int(0,4),int(5,13),int(4,8));
   for(let i=0;i<W/55;i++){
     const x=int(0,W);if(A(x-X)>25)crystal(x,T+2,int(12,26),ruby,'#fe4925');
   }
 }
 g.MXBadlands=badlands;
})(globalThis);
