// Terrain materials. A low-contrast field in the middle, a jagged, high-contrast
// rim beyond the movement rectangle, and a unique inlaid insignia per chapter.
(function(g){
 'use strict';
 const {floor:F,round:R,abs:A,sin,cos,min,max,PI}=Math;
 const themes={
  crypt:{ground:['#242236','#2a293e','#302f45','#353348','#38384e','#403e53','#47475b'],edge:['#0f1020','#25253a','#48475f','#767189'],sigil:'#c5a47b',dust:'#ebc999',flame:['#ff7432','#ffb344','#fff3a5']},
  forest:{ground:['#132332','#182f37','#19363b','#1b403e','#214942','#285448','#33604e'],edge:['#081720','#122931','#20453c','#42714f'],sigil:'#8dc7a0',dust:'#9af89c',flame:['#19ad93','#60ebaf','#e0ffae']},
  snow:{ground:['#1b2e49','#203858','#294769','#2e5276','#355b80','#42688d','#537da0'],edge:['#0d192f','#233754','#496a87','#84bdd0'],sigil:'#a8e3f5',dust:'#dcfaff',flame:['#3875ec','#5ad9ff','#eeffff']},
  desert:{ground:['#804338','#904c3b','#995640','#a76046','#b56c4b','#be7851','#ca8859'],edge:['#321d2a','#603034','#99513f','#e59863'],sigil:'#ffda86',dust:'#ffde97',flame:['#eb541d','#ffac35','#fff9bd']},
  volcano:{ground:['#211925','#261c2c','#302334','#392737','#412c3a','#49313e','#533643'],edge:['#100e20','#231629','#432636','#79404a'],sigil:'#e99566',dust:'#ff9c43',flame:['#ef2815','#ff6821','#ffe16a']}
 };
 function ground(p){
   const {world,c,W,H,T,B,L,X,seed,arena,rand,int,pick,box,poly,line,oval,stroke,ring,grad,halo,gem,block,crystal}=p;
   const theme=themes[arena],pal=theme.ground,edge=theme.edge;
   const forest=arena==='forest',sand=arena==='desert',ice=arena==='snow',lava=arena==='volcano',crypt=arena==='crypt';
   const origin=R(world.origin.y/2)+5;
   const hash=new Uint8Array(256*256);
   const gen=world.random(seed^0x593af1);
   for(let j=0;j<hash.length;j++)hash[j]=F(gen()*256);
   const at=(i,j)=>hash[(i&255)+((j&255)<<8)];
   function noise(x,y,s){
     const i=F(x/s),j=F(y/s),u=x/s-i,v=y/s-j;
     return ((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)/255;
   }
   // Sand, ice sheets, moss and slate are painted once for the full extent.
   const dirt=['#333139','#3e363b','#493e3d','#514740','#584c43','#635444','#715c47'];
   const snow=['#547797','#5c84a4','#6d93ae','#7c9fb9','#88b6cd','#a2cadd','#bcdeeb'];
   const rgb=colors=>colors.map(v=>Number.parseInt(v.slice(1),16)),base=rgb(pal),path=rgb(dirt),frost=rgb(snow);
   const layer=c.createImageData(W,H-T),data=layer.data;
   for(let y=T;y<H;y++){
     const u=sin((y-T)/44),road=X+u*13;
     for(let x=0;x<W;x++){
       const j=((y-T)*W+x)*4,n=noise(x,y*1.3,43),detail=noise(x,y*1.5,9),tiny=noise(x,y*1.5,3);
       const d=min(x-L,W-x-L,y-T,B-y),worn=n*.48+detail*.31+tiny*.21;
       const route=min(A(x-road)*.71,A(y-(B-53+15*sin(x*.023))),A(y-origin-.16*A(x-X)+10*sin(x*.034)));
       let idx=F(worn*5+1.1+at(x,y)/390-max(0,23-d)*.087);
       let palette=base;
       if(forest&&route<13+(detail-.5)*15+(tiny-.5)*6)palette=path;
       if(ice&&worn+max(0,34-d)*.014>.72&&d>-2)palette=frost;
       if(sand)idx+=R(.6*sin(y*.67+3*noise(x,y,28)+x*.057));
       const color=palette[max(0,min(6,idx))];data[j]=color>>16;data[j+1]=(color>>8)&255;data[j+2]=color&255;data[j+3]=255;
     }
   }
   c.putImageData(layer,0,T);
   function crack(x,y,len,col,lit){
     const a=rand()*PI*2;
     for(let i=0;i<len;i++){
       const u=x+R(cos(a)*4)+int(-4,4),v=y+R(sin(a)*4)+int(-3,3);
       if(lit)line(x,y+1,u,v+1,lit);
       line(x,y,u,v,col);if(rand()<.2)line(u,v,u+int(-7,7),v+int(-4,5),col);
       x=u;y=v;
     }
   }
   if(crypt||ice||lava){
     // Staggered flags with individual chipped corners, occasional missing slabs.
     for(let y=T-4;y<H;){
       const h=int(11,17);
       for(let x=-int(0,25);x<W;){
         const w=int(15,33),b=int(1,3),a=int(1,3);
         let skip=rand()<(crypt?.04:ice?.48:.19);
         if(!skip){
           const d=ice?'#13234144':lava?'#130d1e72':'#12102080';
           const l=ice?'#97e0ff38':lava?'#bd718e30':'#a3a4c82a';
           poly([x,y+a,x+a,y,x+w-2,y,x+w,y+1,x+w,y+h-b,x+w-b,y+h,x+1,y+h,x,y+h-1],pick(['#14132414','#b4b7d510','#10122527','#b8a6c908']));
           stroke([x,y+h-b,x,y+a,x+a,y,x+w-b,y,x+w-1,y+b-1],d);
           box(x+a+1,y+1,w-b-a-2,1,l);box(x+1,y+a,1,int(1,h-5),l);
           if(rand()<.23)crack(x+int(3,w-4),y,int(2,4),d,l);
           if(rand()<.11)box(x+w-6,y+h-1,4,1,d);
         }
         x+=w;
       }
       y+=h;
     }
   }
   if(lava||ice){
     for(let i=0;i<W*(B-T)/3800;i++){
       const x=int(3,W-3),y=int(T+1,B);
       if(lava){
         if(i%4===0)halo(x,y,24,12,'#ed491f',.15);
         crack(x,y,int(2,6),'#1d111f','#b6442e81');
       }else{
         crack(x,y,int(2,9),'#1b416c7a','#abeef784');
         p.motion.push({kind:'ice',x,y});
         box(x+3,y,6,1,'#d7f8ff58');
       }
     }
   }
   function tuft(x,y,lit){
     const n=int(2,4);box(x-2,y,6,1,'#0e2427');
     for(let i=0;i<n;i++){
       const h=int(1,4);line(x+i-2,y,x+i-2+int(-2,1),y-h,lit?'#487d58':'#2d5a45');
     }
   }
   for(let i=0;i<W*(B-T)/23;i++){
     const x=int(0,W),y=int(T,B+2),v=rand();
     if(forest&&v<.16&&noise(x,y,21)>.41)tuft(x,y,v<.049);
     else if(sand&&v<.085){
       const n=int(4,15);box(x,y,n,1,'#6329354b');box(x+3,y+1,n,1,'#f5aa6554');box(x-4,y-1,4,1,'#7130394b');
     }else if(v<.065){
       const w=int(2,4);box(x,y,w,2,edge[0]+'a8');box(x,y-1,w-1,2,edge[2]);box(x,y-1,w-2,1,edge[3]);
     }else box(x,y,int(1,sand?4:2),1,v>.55?'#100d202b':'#ffedcc1b');
   }
   // Fragments of a processional way connect the central landmark and the oath.
   if(!forest){
     const col=ice?'#a0deec':sand?'#f9bb76':lava?'#c26954':'#b2a58c';
     for(const s of [-1,1]){
       const x=X+s*32;
       for(let y=T;y<B;y+=6){
         if(A(y-origin)<21||rand()<.2)continue;
         box(x,y,1,5,col+'46');box(x+s*3,y,1,6,col+'2d');if(rand()<.2)box(x+s,y,2,2,col+'54');
       }
       for(let i=0;i<7;i++)box(X+s*(34+i*7),origin,5,1,col+'44');
     }
   }
   const col=theme.sigil;
   function emblem(x,y,r){
     c.save();c.globalAlpha=.42;
     ring(x,y,r,R(r*.59),col);ring(x,y,r-3,R(r*.59)-2,col);
     for(let j=0;j<16;j++){
       const t=j*PI/8,u=cos(t),v=sin(t)*.59;
       line(x+(r-3)*u,y+(r-3)*v,x+r*u,y+r*v,col);
       if(!(j%4)){const a=x+r*u,b=y+r*v;poly([a-3,b,a,b-2,a+3,b,a,b+2],col)}
     }
     const n=ice?6:forest?5:sand?4:8;
     for(let j=0;j<n;j++){
       const t=2*PI*j/n-PI/2,u=t-PI/n,v=t+PI/n,R0=r-7;
       stroke([x+cos(u)*10,y+sin(u)*6,x+cos(t)*R0,y+sin(t)*R0*.59,x+cos(v)*10,y+sin(v)*6],col);
       if(ice||lava)line(x,y,x+cos(t)*R0,y+sin(t)*R0*.59,col);
     }
     ring(x,y,10,6,col);c.restore();
   }
   emblem(X,origin,40);
   p.motion.push({kind:'seal',x:X,y:origin});
   // Small anchors are inset in the surface. They never stand in for collisions.
   for(const o of world.props)if(o.type==='vault'||o.type==='rune'||o.type==='shrine'){
     const x=R(o.x/2),y=R(o.y/2)+1;
     c.save();c.globalAlpha=.61;ring(x,y,22,10,col);ring(x,y,19,8,col);c.restore();
     for(let i=0;i<8;i++){const t=PI*i/4;box(x+cos(t)*22-1,y+sin(t)*10-1,3,2,col+'b0')}
   }
   for(const z of world.zones){
     c.save();c.globalAlpha=.25;ring(R(z.x/2),R(z.y/2),18,18,col);
     for(let i=0;i<6;i++){const t=i*PI/3;box(z.x/2+18*cos(t)-1,z.y/2+18*sin(t)-1,3,3,col)}
     c.restore();
   }
   // The irregular perimeter lies outside the playable rectangle on all four sides.
   if(crypt){
     for(let x=0;x<W;x+=18){
       block(x,B+2,19,11,edge);block(x+4,B+13,18,10,edge);
       if(x%90===0){block(x,B,17,16,edge);box(x+4,B+3,7,6,edge[0]);box(x+7,B+4,1,4,'#a7865e')}
     }
     for(const s of [0,W-13])for(let y=T;y<B;y+=16){
       block(s,y,13,17,edge);if(y%3===0)block(s-2,y,17,9,edge);
     }
   }else{
     const backing=forest?'#0c1d27':ice?'#12273f':sand?'#522332':'#751d27';
     box(0,B,W,H-B,backing);
     for(let x=0;x<W;x+=3){
       const y=B+int(-2,4),r=int(5,12);
       if(forest){
         oval(x,y+r,r,r,edge[1]);oval(x,y+4,r,5,edge[2]);box(x,y,4,1,edge[3]);
         if(rand()<.5)tuft(x,y,true);
       }else if(lava){
         box(x,y,3,13,'#c83a1a');box(x,y+1,3,4,'#ef6526');box(x,y,3,1,'#ffb435');
         box(x,y+int(6,11),5,2,'#ff9334');
       }else{
         oval(x,y+6,r,7,edge[2]);oval(x,y+2,r,3,ice?'#9fc4d5':'#c0754c');
         box(x,y-1,5,1,ice?'#daf8ff':'#f9ad62');
       }
     }
     for(const s of [0,W-1]){
       for(let y=T;y<B+8;y+=5){
         const a=int(6,L-1);
         oval(s,y,a,8,edge[1]);oval(s,y-2,a-2,6,edge[2]);
         box(s===0?a-4:W-a,y-5,4,1,edge[3]);
         if(ice||lava){
           if(y%4===0)crystal(s===0?5:W-6,y+2,int(10,22),ice?['#122744','#2471a2','#72cde7','#dbfaff']:['#230f20','#a1232a','#f94e25','#ffc753']);
         }else if(forest)tuft(s===0?a:W-a,y,true);
       }
     }
   }
   // The south edge stays below the last legal position of a character.
   // Give each perimeter a second layer visible on the return from the shrines.
   for(let x=11;x<W-10;x+=int(21,40)){
     const y=B+int(10,15);
     if(ice){
       block(x-6,y-7,14,17,edge);
       for(let i=-4;i<=5;i+=2)box(x+i,y-8,2,int(2,6),'#c7eff8');
       if(x%3)crystal(x,y+4,15,['#122744','#2471a2','#72cde7','#dbfaff']);
     }else if(lava){
       const h=int(8,16);
       block(x-5,y-h+5,11,h+3,edge);box(x-3,y-h+6,6,1,'#ff7938');
       if(x%2)gem(x,y,3,6,['#210c20','#a1232a','#f94e25','#ffc753']);
     }else if(forest){
       for(let i=0;i<10;i++){
         const u=x+int(-10,10),v=y+int(-5,4);
         oval(u,v,6,4,edge[1]);oval(u,v-1,4,3,edge[2]);box(u-2,v-3,3,1,edge[3]);
         if(i%4===0)box(u,v-3,1,1,'#96e892');
       }
     }else if(sand){
       for(let i=0;i<3;i++){
         const u=x+i*4,v=y-int(1,5);
         oval(u,v+3,6,4,edge[0]);oval(u,v+2,5,3,edge[1]);box(u-3,v-1,6,2,edge[2]);box(u-1,v-1,3,1,'#e79157');
       }
     }else{
       block(x-5,y-8,12,10,edge);box(x-3,y-6,7,1,'#a37c55');
       for(const a of [x-3,x+3]){box(a,y-11,1,3,'#ffdda8');box(a,y-13,1,2,'#ff8c34')}
     }
   }
   grad(B+4,H-B-4,['#08081500','#080815b0','#080815f2']);
   grad(T,18,['#08081777','#08081700']);
   for(let i=0;i<12;i++){
     c.save();c.globalAlpha=(12-i)*.028;box(i,T,1,H-T,'#08091b');box(W-i-1,T,1,H-T,'#08091b');c.restore();
   }
 }
 g.MXGround={ground,themes};
})(globalThis);
