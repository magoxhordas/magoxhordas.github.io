// The weeping grove. Layers recess from teal mist to near-black bark.
(function(g){
 'use strict';
 const {sin,cos,PI,round:R,abs:A}=Math;
 function grove(p){
   const {W,T,X,c,rand,int,pick,light,spark,box,poly,line,oval,stroke,halo,grad,gem}=p;
   const bark=['#08101e','#15192b','#282338','#433246','#694554','#997164'];
   const leaf=['#09192a','#112837','#183d44','#225247','#366d53','#54a56e'];
   grad(0,T,['#0e162c','#164456','#36877c','#183742']);
   const moon=X+73;
   halo(moon,T-51,55,56,'#9fffea',.5);oval(moon,T-51,11,11,'#d3faea');
   oval(moon+4,T-54,10,10,'#5aa7a0');
   function foliage(x,y,w,pal,glint=false){
     const h=R(w*.5);
     oval(x,y,w,h,pal[0]);oval(x,y-2,w-1,h-1,pal[1]);
     for(let i=0;i<w*1.6;i++){
       const u=int(-w+2,w-2),v=R(h*Math.sqrt(1-u*u/(w*w)));
       const xx=x+u,yy=y-int(-1,v)-1;
       const k=yy<y-h/2?3:2;
       oval(xx,yy,int(2,4),int(1,3),pal[k-1]);
       box(xx-2,yy-2,4,2,pal[k]);box(xx-1,yy-3,2,2,pal[k]);
       if(rand()<.42)box(xx,yy-3,2,1,pal[k+1]);
       if(glint&&rand()<.07)box(xx,yy-3,1,1,pal[5]);
     }
   }
   // A branch is a broken taper with an unbroken ink outline.
   function limb(x,y,u,v,width,end,colors,detail){
     let n=Math.max(2,R(Math.hypot(x-u,y-v)/5));
     const bend=int(-5,5),points=[];
     for(let j=0;j<=n;j++){
       const t=j/n;
       points.push([R(x+t*(u-x)+sin(t*PI)*bend+int(-1,1)),R(y+t*(v-y)+sin(t*PI)*3),Math.max(1,R(width+(end-width)*t))]);
     }
     for(let k=0;k<(detail?4:2);k++){
       for(let j=1;j<points.length;j++){
         const [a,b,r]=points[j-1],[e,f,q]=points[j];
         const d=Math.max(A(e-a),A(f-b),1);
         for(let i=0;i<=d;i++){
           const s=i/d,rad=R(r+(q-r)*s)-k;
           if(rad<0)continue;
           const l=R(a+(e-a)*s)-rad,h=R(b+(f-b)*s)-rad;
           box(l,h,k===3?2:rad*2+1,rad*2+1,colors[k]);
         }
       }
     }
   }
   for(let stage=0;stage<3;stage++){
     const colors=[['#2a6368','#2a6368'],['#1a414f','#1a414f'],['#102c3b','#102c3b']][stage];
     for(let x=-10;x<W+8;x+=int(14,25)){
       const y=T-9+stage*3,xx=x+int(-9,9);
       limb(x,y,xx,T-74-int(0,24),3+stage,1,colors,false);
       for(let k=0;k<2;k++){
         const s=k?1:-1,h=T-int(27,53);
         limb(x,h,xx+s*int(7,16),h-int(8,24),2,0,colors,false);
       }
     }
   }
   grad(T-29,29,['#2ab89800','#3aab965e','#0a212ddd']);
   function fungi(x,y,n){
     for(let i=0;i<n;i++){
       const u=x+int(-7,7),h=int(4,12),w=int(2,4);
       box(u-1,y-h,3,h,bark[0]);box(u,y-h,1,h-1,'#a38e91');
       box(u-w-1,y-h,w*2+3,3,bark[0]);box(u-w,y-h,w*2+1,2,'#245c55');
       box(u-w+1,y-h-1,w*2-1,2,'#3b9c76');box(u-1,y-h-2,3,1,'#68e7a0');
       box(u+1,y-h,1,1,'#cbffc2');
     }
     light(x,y-6,18,'#45efad',.23);
   }
   function vine(x,y,len){
     let u=x;
     for(let i=0;i<len;i++){
       if(i%4===0)u+=int(-1,1);
       box(u,y+i,2,1,leaf[0]);box(u,y+i,1,1,leaf[3]);
       if(rand()<.24){box(u+(i%2?1:-2),y+i,2,3,leaf[3]);box(u+(i%2?2:-2),y+i,1,2,leaf[4])}
     }
   }
   for(let i=0;i<W/11;i++)foliage(int(0,W),T-int(4,11),int(7,16),leaf);
   function tree(x,width,hollow){
     const side=x<X?1:-1;
     const top=x-side*8;
     for(const s of [-1,1]){
       limb(x,T-27,x+s*33,T-63,7,1,bark,true);
       limb(x+s*22,T-54,x+s*45,T-56,4,1,bark,true);
       limb(x+s*26,T-50,x+s*34,T-75,3,1,bark,true);
       for(let j=0;j<3;j++){
         limb(x,T-17-j*3,x+s*int(16,34),T+int(-3,4),7-j,1,bark,true);
       }
     }
     limb(x,T-8,top,T-80,width,width-4,bark,true);
     for(let i=0;i<width;i++){
       const u=x+int(-width+4,width-4),v=T-int(6,42),k=pick([0,1,3,3,4]);
       stroke([u,v,u-side*4,v-10,u-side*2,v-18,u-side*5,v-27],bark[k],i%5===0?2:1);
     }
     for(let k=0;k<4;k++){
       const s=k%2?1:-1,u=x+s*int(6,16);
       stroke([u,T-17,u+s*5,T-7,u+s*13,T-4,u+s*16,T+1],bark[4]);
       box(u+s*5,T-7,3,1,bark[5]);
     }
     if(hollow){
       oval(x,T-18,6,12,bark[4]);oval(x,T-17,6,11,bark[0]);oval(x,T-16,4,8,'#040915');
       for(const s of [-1,1]){box(x+s*2-1,T-18,2,2,'#ef8151');spark(x+s*2-1,T-17,'#ffc978')}
       p.motion.push({kind:'eyes',x,y:T-18});
       light(x,T-18,14,'#ff7036',.3);
     }
     for(let i=0;i<6;i++)foliage(x+int(-26,26),T-int(50,70),int(10,18),leaf);
     for(let i=0;i<5;i++)vine(x+int(-30,30),T-54,int(9,29));
     fungi(x+side*12,T+2,4);
   }
   for(const s of [-1,1]){
     for(let j=0;j<W/2-25;j+=96)tree(X+s*(j+119),int(10,15),j%192===0);
     tree(X+s*37,14,false);
   }
   // Close the crowns above the visible tree trunks when the camera pans north.
   for(let x=-6;x<W+20;x+=int(9,18)){
     foliage(x,int(0,14),int(16,26),leaf,true);
     if(int(0,2))vine(x,12,int(7,21));
   }
   grad(0,22,['#060920c4','#06112500']);
   // A living arch, roots meeting over an opening filled with fireflies.
   for(const s of [-1,1]){
     limb(X+s*34,T-13,X+s*22,T-38,9,6,bark,true);
     limb(X+s*22,T-38,X-s*4,T-49,6,2,bark,true);
     stroke([X+s*32,T-9,X+s*25,T-27,X+s*16,T-39,X+s*3,T-45],bark[4],2);
     for(let i=0;i<9;i++){
       const u=X+s*i*3,v=T-50+R(i*.94);
       foliage(u,v,int(5,9),leaf,true);vine(u,v,int(3,13));
     }
     fungi(X+s*22,T-1,6);
     const a=X+s*28;
     line(a,T-49,a,T-27,'#21182a');gem(a,T-25,3,5,['#14101e','#bb5c2e','#ffb23b','#fff6a0']);
     light(a,T-25,22,'#ff9c40',.54);
   }
   halo(X,T-17,34,31,'#40d2b6',.37);
   for(let i=0;i<16;i++)spark(X+int(-24,24),T-int(5,35),'#c7ff94','wisp');
   for(let i=0;i<W*3;i++){
     const u=int(0,W),y=T+int(0,4),h=int(1,5);
     if(A(u-X)<22)continue;
     line(u,y,u+int(-3,3),y-h,pick(leaf));
   }
   for(let i=0;i<8;i++){
     const u=X+int(-17,17),y=T+int(-4,9);
     oval(u,y,5,2,'#1b2a37');box(u-3,y-1,7,2,'#3b5756');box(u-2,y-1,4,1,'#64807a');
   }
 }
 g.MXGrove=grove;
})(globalThis);
