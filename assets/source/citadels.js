// Two different silhouettes above the playfield. Catacombs are enclosed,
// the ice keep opens onto a mountain range. Coordinates use the prop grid.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs:A}=Math;
 const stone=['#0c0e1c','#222237','#434059','#79748b'];
 const frost=['#0a172e','#1c3453','#3a587b','#709abb'];
 const warm=['#281323','#713828','#bd7839','#ffce73'];
 const sapphire=['#0c1c3c','#275590','#5ab4d9','#deffff'];
 const amethyst=['#180e32','#572984','#b975f0','#ffe0ff'];
 function architecture(p){
   const {c,W,X,T,arena,box,line,stroke,oval,poly,grad,halo,block,gem,crystal,chain,int,pick,rand,light,spark}=p;
   const icy=arena==='snow',a=icy?frost:stone,cut=icy?sapphire:amethyst;
   const lit=icy?'#7be1ff':'#d498ff',tint=icy?'#3fbbff':'#a556ff';
   function cap(x,y,w){
     for(let j=0;j<w;j+=2){
       const h=int(1,4);box(x+j,y-h,2,h+2,'#90c7e2');box(x+j,y-h,2,h,'#def9fb');
       if(rand()<.21){
         const n=int(3,12);box(x+j,y+2,2,n,'#4388b4');box(x+j,y+1,1,n-1,'#c1f4fe');
       }
     }
   }
   function wall(y,b){
     box(0,y,W,b-y,a[0]);
     for(let j=0;y+j*8<b;j++){
       for(let x=-int(0,12);x<W;){
         const w=int(10,19),v=y+j*8,h=Math.min(8,b-v);
         box(x+1,v,w-1,h-1,pick(icy?['#1d3758','#264062','#223b5a','#29476b']:['#2f2b43','#302f47','#2b2a40','#28263b']));
         box(x+2,v,w-3,1,icy?'#395c7b':'#454258');
         if(rand()<.29)box(x+int(1,6),v+int(1,4),int(2,4),1,a[1]);
         x+=w;
       }
     }
     grad(y,b-y,['#07081870','#10112a00','#08081a6b']);
     for(let x=0;x<W;x+=24){block(x,y,25,5,a);block(x,b-6,25,6,a)}
   }
   function banner(x,y,n){
     const color=icy?['#142553','#284f91','#3f79ac','#a3e8fa']:['#311635','#712746','#a63d54','#ffbf69'];
     box(x-9,y,19,2,a[0]);box(x-9,y,18,1,warm[2]);
     for(let i=-6;i<=6;i++){
       const h=n-A(i)-(rand()<.16?int(1,4):0);
       box(x+i,y+1,1,h,color[A(i)===6?0:i<0&&i>-4?2:1]);
       if(A(i)===5)box(x+i,y+2,1,h-2,color[3]);
       if(i%2===0)box(x+i,y+h-1,1,1,color[3]);
     }
     gem(x,y+10,2,5,[color[0],color[2],color[3],color[3]]);
     box(x,y+15,1,5,color[3]);box(x-2,y+17,5,1,color[3]);
   }
   function pillar(x,y,h,w=16){
     box(x-w/2-1,y-h,w+4,h,'#0a09197f');
     for(let j=y-h;j<y-3;j+=11)block(x-w/2+2,j,w-4,12,a);
     box(x-2,y-h,2,h-4,a[1]);box(x+1,y-h,1,h-4,a[3]);
     block(x-w/2+1,y-h-2,w-2,6,a);block(x-w/2-1,y-h-5,w+2,5,a);
     block(x-w/2+1,y-10,w-2,7,a);block(x-w/2-1,y-5,w+2,6,a);
     box(x-w/2+3,y-9,w-6,1,icy?'#aad9ed':'#ad824c');
     if(icy)cap(x-w/2-1,y-h-5,w+2);
   }
   function candles(x,y){
     for(let j=0;j<3;j++){
       const h=int(2,6),u=x+j*3;
       box(u-1,y-h-1,4,h+2,a[0]);box(u,y-h,2,h,'#b07559');box(u,y-h,1,h-1,'#ffdfa2');
       box(u,y-h-3,1,3,'#ff9440');box(u,y-h-2,1,2,'#fff9ba');spark(u,y-h-2,'#fff5b0');
     }
     light(x+4,y-4,16,'#ffad4a',.27);
   }
   function lamp(x,y){
     const tone=icy?sapphire:warm;
     box(x-2,y-1,5,7,tone[0]);block(x-5,y-1,11,4,tone);
     poly([x-6,y-3,x+7,y-3,x+3,y+2,x-3,y+2],tone[0]);
     box(x-5,y-3,11,1,tone[3]);box(x-3,y-2,7,1,tone[2]);
     halo(x,y-8,18,22,tint,.18);
     spark(x,y-4,tone[2],'flame');light(x,y-7,31,icy?'#50ccff':'#ff812c',.65);
   }
   // Stepped, concentric voussoirs with dark mortar. The inner span is left
   // exposed for the bars and for the light cast onto the stairway.
   function arch(x,y,rise,r,thick,big){
     const base=y-rise;
     for(let u=-r+1;u<r;u++){
       const h=R(Math.sqrt(r*r-u*u));
       box(x+u,base-h,1,rise+h,'#090a1c');
     }
     if(big){
       grad(base,rise,['#100e2200',icy?'#0e4f86':'#3d185e',icy?'#43bdde':'#9b47c7'],x-r,2*r);
       for(let i=0;i<5;i++)box(x-r+i*2,y-1-i,r*2-i*4,1,i%2?cut[2]:cut[1]);
       for(let i=-r+3;i<r;i+=5){
         const v=base-R(Math.sqrt(r*r-i*i)),b=y-int(4,11);
         box(x+i-1,v,3,b-v,'#0d1020');box(x+i-1,v,1,b-v,icy?'#416286':'#564269');
         line(x+i,b,x+i,b+2,a[0]);
       }
       for(let j=0;j<2;j++){
         box(x-r,base+4+j*10,2*r,3,a[0]);box(x-r,base+4+j*10,2*r,1,a[2]);
         for(let i=-r+3;i<r;i+=5)box(x+i,base+5+j*10,1,1,warm[2]);
       }
       for(let s=0;s<3;s++)block(x-r-3-s*3,y+s*3-1,2*r+7+s*6,4,a);
       halo(x,y,30,13,tint,.56);light(x,y,44,tint,.38);
       for(let i=0;i<8;i++)spark(x+int(-r+1,r-1),y-int(1,16),lit,'wisp');
     }else if(icy){
       grad(base-3,rise+3,['#1b4275','#3f8cbb','#90e8ff'],x-r+1,2*r-2);
       box(x,base-r+2,1,rise+r-1,a[0]);box(x-r,base+6,2*r,1,a[0]);
       for(const s of [-1,1])line(x,base+5,x+s*(r-1),base,a[0]);
       light(x,y-3,19,'#43ceff',.31);
     }else{
       for(let i=-r+2;i<r;i+=4)box(x+i-1,base-3,2,rise+3,a[1]);
       if(rand()<.65){box(x-3,y-9,2,1,'#ff4658');box(x+2,y-9,2,1,'#ff4658')}
     }
     for(const s of [-1,1]){
       const q=x+(s===1?r:-r-thick);
       for(let j=base;j<y;j+=7)block(q,j,thick+1,Math.min(8,y+1-j),a);
       box(x+s*(r-1),base,1,rise,big?cut[2]:a[2]);
     }
     for(let i=0;i<=180;i++){
       const t=PI*i/180;
       for(let j=0;j<=thick;j++){
         const u=x+cos(t)*(r+j),v=base-sin(t)*(r+j);
         const k=j===0||j===thick||i%15===0?0:j===thick-1||i%15===2?3:j<3?1:2;
         box(u,v,1,1,a[k]);
       }
       box(x+cos(t)*(r-1),base-sin(t)*(r-1),1,1,big?cut[2]:a[2]);
     }
     if(big){
       block(x-5,base-r-thick-3,11,10,a);gem(x,base-r-thick,4,7,cut);
       light(x,base-r-thick,19,tint,.44);
     }else block(x-r-4,y,2*r+9,4,a);
   }
   if(!icy){
     wall(0,T);
     for(let u=-12;u<=12;u++){
       const x=X+u*74;if(x<-50||x>W+50)continue;
       if(u!==0){
         arch(x,T-11,21,10,5,false);
         banner(x+(u<0?21:-21),T-48,26);
         if(u%2===0)candles(x-4,T-5);
       }
       pillar(x+37,T,79,18);
       if(A(u)===1||u===0||u===-2)lamp(x+37,T-22);
       chain(x-37,T-68,x+37,T-68,9+int(1,11),'#0b0d18','#68607a');
     }
     arch(X,T-7,24,20,9,true);
     for(const s of [-1,1]){
       const x=X+s*36;
       pillar(x,T-1,60,16);lamp(x,T-21);candles(x+s*12-3,T+2);
       banner(X+s*56,T-52,32);
       for(let i=0;i<2;i++)candles(X+s*(95+i*58)-3,T-1);
       chain(X+s*32,T-53,X+s*108,T-61,16,'#0b0b17','#826650');
     }
     for(let i=0;i<W/4;i++){
       const x=int(0,W),y=T+int(0,4);
       if(A(x-X)>40){box(x,y,int(2,5),2,a[0]);box(x,y,int(1,3),1,a[2])}
     }
     return;
   }
   c.save();c.beginPath();c.rect(0,0,W,T);c.clip();
   grad(0,T,['#0c1437','#315795','#8fc8dd','#324e70']);
   const moon=X-92;
   halo(moon,T-55,46,45,'#a9ecff',.58);oval(moon,T-55,13,13,'#dcfbff');
   for(let i=0;i<120;i++)box(int(0,W),int(0,T-36),1,1,'#d4f7ffad');
   for(let j=0;j<2;j++){
     for(let x=-18;x<W+30;x+=int(30,65)){
       const y=T-int(26,52)+j*11;
       poly([x-56,T,x-23,y+21,x-15,y+18,x,y,x+12,y+14,x+19,y+16,x+54,T],j?'#28446a':'#5478a0');
       poly([x,y,x+18,y+18,x+32,y+39,x+4,y+22,x-8,y+21],j?'#1e3257':'#476694');
       poly([x-15,y+18,x,y,x+12,y+14,x+4,y+10,x+2,y+14,x-3,y+9],j?'#849fc1':'#acd0e7');
     }
   }
   for(let x=-2;x<W;x+=int(3,9)){
     const h=int(13,30);for(let i=0;i<3;i++)poly([x-3-i,T-h+8+i*4,x,T-h+i*3,x+4+i,T-h+8+i*4],'#152f50');
   }
   c.restore();
   wall(T-25,T);
   for(let x=0;x<W;x+=15){block(x,T-31,10,9,a);cap(x,T-31,9)}
   function tower(x,h,w){
     const y=T-h;
     box(x-w/2,y,w,h,a[0]);box(x-w/2+2,y,w-4,h,a[2]);box(x+3,y,w/2-4,h,a[1]);
     for(let j=1;j<h/6;j++)box(x-w/2+1,y+j*6,w-2,1,'#11224188');
     const tip=y-24;
     poly([x-w/2-4,y,x,tip,x+w/2+5,y],a[0]);poly([x-w/2-2,y,x,tip+2,x+w/2+2,y],'#29427f');
     poly([x-w/2-2,y,x,tip+1,x-4,y],'#638cc6');line(x-1,tip,x-w/2-2,y,'#d7faff',2);
     block(x-w/2-3,y,w+6,6,a);cap(x-w/2-3,y,w+6);
     arch(x,T-8,h-23,5,3,false);cap(x-w/2,T-5,w);
   }
   for(let j=-6;j<=6;j++){
     if(j===0)continue;
     const x=X+j*102+Math.sign(j)*20;
     if(x<-15||x>W+15)continue;
     tower(x,int(39,55),22);
     for(const s of [-1,1])crystal(x+s*20,T+3,int(12,23),sapphire,tint);
   }
   box(X-31,T-44,62,44,a[1]);
   for(let i=0;i<5;i++)block(X-30,T-44+i*8,61,9,a);
   for(const s of [-1,1]){
     tower(X+s*39,47,22);banner(X+s*61,T-32,22);
     crystal(X+s*74,T+3,25,sapphire,tint);crystal(X+s*89,T+2,13,sapphire,tint);
   }
   arch(X,T-6,20,16,8,true);cap(X-25,T-47,51);
   gem(X,T-51,4,10,cut);light(X,T-51,23,'#58dffa',.56);
   for(const s of [-1,1]){pillar(X+s*26,T,35,12);lamp(X+s*26,T-16)}
   for(let i=0;i<W/4;i++){
     const x=int(0,W);if(A(x-X)<28)continue;
     const y=T+int(0,3);oval(x,y,int(2,8),2,'#7ba6c0');box(x-1,y-1,4,1,'#d7faff');
   }
 }
 g.MXCitadels=architecture;
})(globalThis);
