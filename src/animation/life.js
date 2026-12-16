// Each moving feature uses the same two-unit pixel grid as its anchor.
// Time is absolute. Scrolling away never restarts an object or advances the run RNG.
(function(g){
 'use strict';
 const {sin,cos,round:R,floor:F,abs:A,PI}=Math;
 const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
 function star(c,x,y,r,col){
   px(c,x-r,y,1+r*2,1,col);px(c,x,y-r,1,r*2+1,col);px(c,x,y,1,1,'#fffcee');
 }
 function cloth(c,o,t){
   const {x,y,hem,color,n}=o;
   const f=t*2.95+x*.12,wind=1.8+1.6*sin(t*1.6);
   for(let j=1;j<=n;j++){
     const fold=sin(f-j*.28),u=x+R(j/n*(wind+2.4*fold));
     const edge=Math.min(6,n-j),l=Math.min(6,edge-(hem[6-edge]<j?1:0)),r=Math.min(6,edge-(hem[6+edge]<j?1:0));
     if(l+r<0)continue;
     px(c,u-l,y+j,l+r+1,1,color[0]);
     if(l+r<2)continue;
     px(c,u-l+1,y+j,l+r-1,1,color[1]);
     if(l>3)px(c,u-3+fold,y+j,2,1,color[2]);
     if(j>1){
       px(c,u-l+1,y+j,1,1,color[3]);px(c,u+r-1,y+j,1,1,color[3]);
       const k=A(10-j);
       if(k<5)px(c,u-(k<3?1:0),y+j,k<3?3:1,1,color[3]);
       if(j>13&&j<21)px(c,u-(j===17?2:0),y+j,j===17?5:1,1,color[3]);
       if(j===10)px(c,u,y+j,1,1,color[1]);
     }
   }
 }
 // Jointed wings. A bat folds the tips under the elbow, a vulture glides.
 function wings(c,x,y,f,bat){
   const col=bat?'#160f2a':'#542833',lift=R((bat?4:2)*sin(f))-(bat?0:2);
   px(c,x-1,y,3,bat?4:2,col);px(c,x,y-1,1,2,col);
   for(const s of [-1,1]){
     for(let j=1;j<=7;j++){
       const a=j/7,v=j<4?lift*j/4:lift+cos(f-.7)*(j-4)*.87;
       px(c,x+s*j,y+v,1,bat?R(4-a*3)+(j%3===0?1:0):j>4?1:2,col);
     }
   }
 }
 function moth(c,x,y,f,col){
   const w=1+R(2*A(sin(f)));
   for(const s of [-1,1]){
     px(c,x+(s<0?-w:1),y-2,w,2,col);
     px(c,x+s,y,1,1,'#edffab');
   }
   px(c,x,y-1,1,3,'#123631');
 }
 function land(c,ms,map,whole,pool){
   const w=g.MXWorld,{arena,cfg}=w,cam=g.MXCamera;
   const X=R(w.w/4),W=map.surface.width,T=R(w.bounds.t/2)-7,B=R(w.bounds.b/2);
   const t=ms*.001,q=w.quality[2],effects=cfg.particles&&!cfg.motion;
   const seen=(x,y,pad=30)=>whole||cam.visible({x:x*2,y:y*2},pad*2);
   c.save();c.scale(2,2);
   for(const o of map.motion){
     const {x,y,kind}=o;if(!seen(x,y,kind==='flow'?92:44))continue;
     if(kind==='banner')cloth(c,o,t);
     if(kind==='eyes'&&(t+x)%4.6<.22)px(c,x-3,y,6,2,'#080e19');
     if(kind==='seal'&&cfg.lights){
       for(let j=0;j<4;j++)for(let i=0;i<10;i++){
         const a=t*.61+j*PI/2-i*.036;
         c.globalAlpha=.65-i*.065;
         px(c,x+38*cos(a),y+22*sin(a),i?1:2,1,map.theme.sigil);
       }
       c.globalAlpha=1;
     }
     if(kind==='ice'&&effects&&cfg.lights){
       const k=sin(x*.22+y+2*t);
       if(k>.94)star(c,x+5,y,R((k-.94)*46),'#affaff');
     }
     if(kind==='flow'){
       const p=o.path;
       for(let i=0;i<3;i++){
         const u=(t*2.2+i*1.67+A(p[2])*.16)%5,j=F(u)*2;
         const a=p[j]+(p[j+2]-p[j])*(u%1),b=p[j+1]+(p[j+3]-p[j+1])*(u%1);
         if(b<T-18)px(c,a,b,2,2,i===1?'#ff7623':'#fff591');
       }
     }
   }
   if(!cfg.motion&&(whole||cam.y<2*T+40)){
     if(arena==='crypt'){
       // Souls rise behind the portcullis while bats cross between the torches.
       for(let i=0;i<3;i++){
         const z=(t*.28+i/3)%1,x=X+sin(t*1.4+i*13)*12,y=T-11-z*31;
         c.globalAlpha=sin(z*PI)*.75;
         px(c,x-2,y,5,4,'#b686f2');px(c,x-1,y-1,3,1,'#f9d8ff');
         for(let j=0;j<4;j++)px(c,x+sin(j+t*4)-1,y+4+j,3-F(j/2),1,'#a477ee');
         px(c,x-1,y+1,1,1,'#452468');px(c,x+1,y+1,1,1,'#452468');
       }
       c.globalAlpha=1;
     }
     if(arena==='desert'||arena==='crypt'){
       const bat=arena==='crypt';
       for(let i=0;i<5;i++){
         const x=(t*(bat?47:24)+i*17)%(W+82)-42,y=T-(bat?59:61)+sin(x*.04+i)*7+i%3*5;
         if(seen(x,y))wings(c,x,y,t*(bat?14:3)+i,bat);
       }
     }
     if(arena==='snow'&&cfg.lights&&q>.3){
       // Two undulating curtains of aurora above the tower spires.
       for(let x=0;x<W;x+=3){
         const h=6+sin(t+x*.06)*2+cos(x*.134-t)*2,y=10+sin(x*.035+t*.7)*4;
         c.globalAlpha=.14+.07*sin(x*.08+t);
         px(c,x,y-h,3,R(h),'#72fbd6');px(c,x,y,3,1,'#92ffe4');
         c.globalAlpha=.13;px(c,x,y+1,3,3,'#a999fe');
       }
       c.globalAlpha=1;
     }
     if(arena==='volcano'){
       for(let i=0;i<9;i++){
         const u=(t*(.63+i*.03)+i*.34)%1,k=i%2?1:-1;
         const x=X+k*(3+u*(16+(i%4)*7)),y=T-52-4*u*(1-u)*(17+i%3*5)+u*u*20;
         px(c,x-1,y-1,3,3,'#f94215');px(c,x,y,2,1,'#ffe674');
       }
     }
   }
   if(effects){
     for(let i=0;i<q*16*w.area/4;i++){
       const f=i*7.81+t,x=(i*113+t*9)%W,y=T+13+(i*53.4)%(B-T-17);
       if(arena==='forest'){
         const u=x+9*sin(f),v=20+(t*(9+i%7)+i*34)%(B-21);
         if(seen(u,v)){
           const d=R(sin(f*4));
           px(c,u,v,3,1,i%3?'#86ae4f':'#d4c665');px(c,u+d,v-1,2,1,'#538c49');
         }
         const a=X+sin(f*.44)*(i%2?126:56),b=T+cos(f)*13-2;
         if(i<6&&seen(a,b))moth(c,a,b,12*t+i,i%2?'#71ffd3':'#ab9aff');
       }else if(arena==='desert'){
         const u=(i*119+t*(26+i%4))%(W+56)-28;
         if(!seen(u,y,45))continue;
         for(let j=0;j<15;j++){
           c.globalAlpha=.32*(1-j/15);
           px(c,u-2*j,y+sin(f*3-j*.18)*2,3,1,'#ffd285');
         }
         c.globalAlpha=1;
         if(i%4===0)for(let j=0;j<16;j++){
           const a=j*.74+t*6;
           px(c,u+cos(a)*(j*.55+1),y-j+sin(a)*2,3,1,'#ffc97786');
         }
       }else if(arena==='crypt'&&seen(x,y)&&cfg.lights&&q>.3){
         const a=x+sin(f*2)*6,b=y+cos(f)*4;
         pool(c,a,b,11,'#b892ff',.17+.10*sin(f));px(c,a,b,1,2,'#ce9cff');
       }
     }
   }
   c.restore();
 }
 function camp(c,ms,x,y){
   const cfg=g.MXWorld.cfg;
   if(cfg.motion)return;
   const t=ms*.001;
   c.save();c.translate(R(-x),R(-y));c.scale(2,2);
   // A base fica presa ao aro de pedras. Três línguas de fogo têm ritmos distintos.
   for(let j=-1;j<=1;j++){
     const x=382+9*j,h=Math.round(23+4*sin(t*6+j)+2*sin(t*13)-Math.abs(j)*8);
     for(let i=0;i<h;i++){
       const u=i/h,dx=Math.round(u*(4*sin(t*4+j*6-u*7)+4*j));
       const w=Math.round(8*(1-u)+sin(u*8+t*7)*1.25);
       if(w<0)continue;
       px(c,x+dx-w,280-i,2*w+1,1,u>.45?'#fc5323':'#ff9125');
       if(w>=2)px(c,x+dx-w+2,280-i,2*w-3,1,'#ffc73d');
       if(w>=4)px(c,x+dx-w+4,280-i,2*w-7,1,'#fff4a1');
     }
   }
   for(let i=0;i<3;i++){
     const f=t*.68+i*2.1,u=579+cos(f)*(40-i*9),v=100+18*sin(f)+i*8,s=sin(f)>0?1:-1;
     px(c,u-4,v-1,9,3,'#102e4f');px(c,u-2,v-2,5,2,'#357693');
     px(c,u+s*4,v+sin(t*8)*1.6,3*s,2,'#367c94');
     px(c,u-s*3,v-1,1,1,'#d8f8ef');
   }
   for(let i=0;i<7;i++){
     const f=(t*.51+i*.285)%1,u=483+i*26,v=89+sin(i*11)*17;
     c.globalAlpha=.66*(1-f);
     for(let j=0;j<22;j++)px(c,u+cos(j*.286)*f*14,v+sin(j*.286)*f*6,2,1,'#9deff8');
   }
   c.globalAlpha=1;
   for(let i=0;i<3;i++)for(let j=0;j<14;j++){
     const a=t*2.55+i*PI*2/3-j*.13,r=17-j*.65;
     px(c,374+cos(a)*r,488+sin(a)*r*1.21,2,2,j<3?'#cbfbff':j<8?'#5ccffe':'#477bc6');
   }
   if(cfg.particles){
     for(let i=0;i<10;i++){
       const k=(t*.31+i*.14)%1;
       c.globalAlpha=(1-k)*.34;for(const [u,v] of [[73,132],[93,337]])px(c,u+k*16+sin(t*2+i)*3,v-42*k,6+R(9*k),5+R(4*k),'#c2b7d0');
       c.globalAlpha=1;
       px(c,382+sin(i*8+t)*(3+k*8),269-35*k,1,2,'#ffcd5f');
     }
     for(let i=0;i<9;i++)moth(c,388+sin(i*10+t*.4)*86,290+cos(i+t*.85)*30,12*t+i,i%2?'#ffbd65':'#b784ff');
   }
   c.restore();
 }
 g.MXLife={land,camp};
})(globalThis);
