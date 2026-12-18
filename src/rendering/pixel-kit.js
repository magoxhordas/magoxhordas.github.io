// Integer artwork grid. One landscape pixel spans two simulation units.
// Every layer receives a private seed so painting consumes no gameplay entropy.
(function(g){
 'use strict';
 const {round:R,abs:A,max:M,min:m,sin,cos,PI}=Math;
 function make(world,layerSeed=0,extra=56,alpha=false){
   const W=Math.ceil(world.w/2),H=Math.ceil((world.h+extra)/2);
   const T=Math.round(world.bounds.t/2)-7,B=Math.round(world.bounds.b/2)+7;
   const L=Math.round(world.bounds.l/2)-6,X=R(W/2);
   const surface=document.createElement('canvas');surface.width=W;surface.height=H;
   const c=surface.getContext('2d',{alpha});c.imageSmoothingEnabled=false;
   const arena=world.arena,seed=(world.seed+layerSeed+Object.keys(world.names).indexOf(arena)*911)>>>0;
   const rand=world.random(seed),int=(a,b)=>a+Math.floor(rand()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
   const lights=[],sparks=[];
   function light(x,y,r,col,amp=.3){lights.push({x:x*2,y:y*2,r:r*2,col,amp,phase:rand()*6.28})}
   function spark(x,y,col,kind='dot'){sparks.push({x:2*x,y:2*y,col,kind,phase:rand()*6.28})}
   function box(x,y,w,h,col){
     if(w<=0||h<=0)return;
     c.fillStyle=col;c.fillRect(R(x),R(y),M(1,R(w)),M(1,R(h)));
   }
   function line(x,y,u,v,col,k=1){
     const steps=M(1,Math.ceil(M(A(u-x),A(v-y))));c.fillStyle=col;
     for(let i=0;i<=steps;i++)c.fillRect(R(x+(u-x)*i/steps),R(y+(v-y)*i/steps),k,k);
   }
   function stroke(arr,col,k=1){
     for(let j=2;j<arr.length;j+=2)line(arr[j-2],arr[j-1],arr[j],arr[j+1],col,k);
   }
   // Scanline rasterisation avoids antialiasing the edges of small silhouettes.
   function poly(arr,col){
     let top=Infinity,bottom=-Infinity;
     for(let i=1;i<arr.length;i+=2){top=m(top,arr[i]);bottom=M(bottom,arr[i])}
     c.fillStyle=col;
     for(let y=Math.ceil(top);y<bottom;y++){
       const cuts=[];
       for(let j=0,k=arr.length-2;j<arr.length;k=j,j+=2){
         const a=arr[k+1],b=arr[j+1];if((a>y)===(b>y))continue;
         cuts.push(R(arr[k]+(y-a)*(arr[j]-arr[k])/(b-a)));
       }
       cuts.sort((a,b)=>a-b);
       for(let j=0;j<cuts.length-1;j+=2)c.fillRect(cuts[j],y,M(1,cuts[j+1]-cuts[j]),1);
     }
   }
   function oval(x,y,a,b,col){
     c.fillStyle=col;
     for(let j=-b;j<=b;j++){
       const u=R(a*Math.sqrt(1-j*j/(b*b)));
       c.fillRect(R(x)-u,R(y)+j,2*u+1,1);
     }
   }
   function ring(x,y,a,b,col){
     let ox=x+a,oy=y;
     for(let j=1;j<=96;j++){const t=PI*j/48,u=x+cos(t)*a,v=y+sin(t)*b;line(ox,oy,u,v,col);ox=u;oy=v}
   }
   function grad(y,h,colors,x=0,w=W){
     const f=c.createLinearGradient(0,y,0,y+h);
     colors.forEach((col,i)=>f.addColorStop(i/(colors.length-1),col));box(x,y,w,h,f);
   }
   function halo(x,y,a,b,col,strength=.4){
     c.save();c.globalAlpha*=strength;c.translate(R(x),R(y));c.scale(1,b/a);
     const f=c.createRadialGradient(0,0,0,0,0,a);f.addColorStop(0,col);f.addColorStop(1,col+'00');
     box(-a,-a,a*2,a*2,f);c.restore();
   }
   function block(x,y,w,h,p){
     box(x,y,w,h,p[0]);box(x+1,y+1,w-2,h-2,p[1]);
     box(x+1,y+1,w-3,h-3,p[2]);box(x+2,y+1,w-4,1,p[3]);
     if(w>11){box(x+w-4,y+2,3,h-3,p[1]);box(x+1,y+2,1,h-4,p[3])}
   }
   function gem(x,y,rx,ry,p,tilt=0){
     for(let j=-ry;j<=ry;j++){
       const n=R(rx*(1-A(j)/ry)),a=R(x-j*tilt/ry),v=y+j;
       box(a-n-1,v,2*n+3,1,p[0]);box(a-n,v,2*n+1,1,p[1]);
       if(j<ry-1)box(a-n,v,n+1,1,p[2]);
       if(j>-ry+1&&j<0)box(a-n,v,1,1,p[3]);
     }
     line(x+tilt,y-ry+2,x,y,p[3]);
   }
   function crystal(x,y,h,p,glow){
     for(let i=-2;i<=2;i++){
       const r=R(h*(i===0?.5:rand()*.16+.18)),a=x+i*R(h*.22);
       gem(a,y-r,M(2,R(r*.35)),r,p,i*R(h*.07));
     }
     if(glow)light(x,y-h*.43,h*1.35,glow,.25);
   }
   function chain(x,y,u,v,drop,col,lit){
     const steps=M(2,R(Math.hypot(v-y,u-x)/3));
     for(let i=0;i<=steps;i++){
       const z=i/steps,a=x+(u-x)*z,b=y+(v-y)*z+4*drop*z*(1-z);
       box(a-2,b-1,5,3,col);box(a-1,b-1,i%2?1:3,1,lit);box(a,b,1,1,'#080818');
     }
   }
   return {motion:[],world,c,surface,W,H,T,B,L,X,arena,seed,rand,int,pick,lights,sparks,light,spark,box,line,stroke,poly,oval,ring,grad,halo,block,gem,crystal,chain};
 }
 g.MXPixel={make};
})(globalThis);
