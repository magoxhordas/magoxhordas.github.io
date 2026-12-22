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
 function wings(c,x,y,f){
   const col='#542833',lift=R(2*sin(f))-2;
   px(c,x-1,y,3,2,col);px(c,x,y-1,1,2,col);
   for(const s of [-1,1]){
     for(let j=1;j<=7;j++){
       const v=j<4?lift*j/4:lift+cos(f-.7)*(j-4)*.87;
       px(c,x+s*j,y+v,1,j>4?1:2,col);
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
 // Cada evento acompanha as coordenadas do seu horizonte. As criaturas distantes
 // e os reflexos vivem no plano do terreno, por baixo dos inimigos e dos avisos.
 function horizon(c,t,map,pool,seen,X,T,W,B,q){
   const {cfg,arena}=g.MXWorld,paint=map.theme.flame,glint=map.theme.sigil;
   const dot=(x,y,w,h,col)=>px(c,x,y,w,h,col);
   const beam=(x,y,u,v,col,width=1)=>{
    const n=Math.max(1,Math.ceil(Math.max(A(x-u),A(y-v))));
    for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,width,width,col);
   };
   const glow=(x,y,r,col,a)=>{if(cfg.lights&&g.MXWorld.quality[0])pool(c,x,y,r,col,a)};
   const active=!cfg.motion&&cfg.particles;
   const f=t%120;
   if(arena!=='desert'&&active){
    // As ondas seguem o plano do rio em vez de acompanhar o movimento da câmera.
    for(let j=0;j<115*q;j++){
     const x=(X+(j%2?1:-1)*(j*43%W)*.54),y=T-12-(j*91.7%9);
     if(!seen(x,y,10))continue;
     const a=(f*.44+j*.61)%1;
     c.globalAlpha=.64*sin(a*PI);dot(x+9*a,y,1+R(8*sin(a*PI)),1,paint[j%3]);
    }
    c.globalAlpha=1;
   }
   // A origem acompanha o corte vertical do panorama no gerador.
   const skyY=T-320*135/446;
   if(arena==='crypt'){
    g.MXWilds.haunt(c,t,X,skyY,false,glow,Math.max(.62,q));
    const v=(t*.079)%1,x=R(v*236)+X-118,y=T-20+R(1.1*sin(t*3));
    if(seen(x,y,29)){
     c.save();
     c.beginPath();c.rect(X-93,T-47,186,36);c.clip();
     const bark='#090d24';
     for(let j=0;j<5;j++)dot(x-16+j*2,y+j,33-j*4,1,bark);
     beam(x-14,y+2,x-19,y-5,bark,2);beam(x+11,y+2,x+18,y-6,bark,2);
     beam(x+12,y,x+14,y-15,bark);dot(x+12,y-14,5,5,'#ffae66');dot(x+13,y-14,2,4,'#fffdc2');
     glow(x+14,y-12,11,'#ffad5e',.39);
     // O barqueiro se inclina sobre o remo.
     const bend=R(2*sin(t*2));
     dot(x-7+bend,y-18,7,7,bark);dot(x-6+bend,y-19,4,1,bark);
     dot(x-2+bend,y-15,2,1,'#87ffe4');
     for(let j=0;j<12;j++)dot(x-6+R(bend*(1-j/12))-F(j*.28),y-12+j,7+F(j*.32),1,bark);
     beam(x-4,y-11,x+1+bend,y-8,bark,2);
     beam(x-3+bend,y-20,x+6-bend*2,y+5,'#8b846c');
     dot(x-19,y+4,29,1,'#74f7d49a');c.restore();
    }
    if(active){
     for(let i=0;i<5;i++){
      const k=(t*.21+i/5)%1,u=X+(i-2)*27+sin(t*1.4+i*13)*7,b=T-8-k*29;
      c.globalAlpha=.76*sin(k*PI);
      dot(u-2,b,5,4,'#59dcbb');dot(u-1,b-1,3,1,'#d2fff0');
      for(let j=0;j<5;j++)dot(u+sin(j+t*4)-1,b+4+j,3-F(j/2),1,'#67ebcd');
      dot(u-1,b+1,1,1,'#123149');dot(u+1,b+1,1,1,'#123149');
     }
     c.globalAlpha=1;
    }
   }
   if(arena==='forest'){
    g.MXWilds.grove(c,t,X,skyY,false,glow,q);
    for(const o of map.motion){
     if(o.kind!=='lamp'||!seen(o.x,o.y,20))continue;
     const a=sin(t*1.8+o.x)*3,u=o.x+a,v=o.y-A(a)*.18;
     beam(o.x,o.y-o.h,u,v,'#9b675a');dot(u-5,v-5,11,11,'#240e26');
     dot(u-6,v-5,13,2,'#502035');dot(u-3,v-6,7,1,'#eead5b');
     dot(u-4,v-3,9,7,'#cb2347');dot(u-2,v-3,5,7,'#ff935b');dot(u-1,v-2,3,5,'#fff2ac');
     dot(u-4,v+5,9,1,'#df814c');dot(u-1,v+6,3,2,'#691534');
     beam(u,v+8,u+a,v+12,'#e64567',2);
    }
    if(active){
     for(let j=0;j<9;j++){
      const x=X+(j%2?1:-1)*(48+67*j%189),u=x+sin(t*1.8+j)*4;
      const v=T-47+sin(t*.9+j*2.53)*15;
      if(!seen(x,v,30)||map.motion.some(o=>o.kind==='eyes'&&A(o.x-x)<13))continue;
      beam(x,T-98,u,v,'#dcb8da9b');
      for(const s of [-1,1])for(let k=0;k<3;k++){
       const a=u+s*(4+k),b=v-5+k*3+sin(4*t+k);
       beam(u,v,a,b,'#100920');beam(a,b,a+s*2,b+3,'#100920');
      }
      dot(u-3,v-4,7,7,'#0f091f');dot(u-2,v-5,5,2,'#281029');dot(u-1,v-3,3,1,'#ff454f');
     }
    }
    for(const s of [-1,1]){
     const x=X+3+s*3,y=T-59;
     const h=(t%5)<.24?1:3;
     dot(x-1,y-1,3,h,'#ff644c');dot(x,y-1,1,h,'#fff5af');
     glow(x,y,10,'#ff3047',.46+.26*sin(t*2));
    }
   }else if(arena==='snow'){
    if(cfg.lights&&q>.3){
     for(let x=0;x<W;x+=3){
      if(!seen(x,T-75,40))continue;
      const h=8+sin(t+x*.06)*3+cos(x*.134-t)*2,y=T-74+sin(x*.035+t*.7)*6;
      c.globalAlpha=.17+.11*sin(x*.08+t);
      dot(x,y-h,3,R(h),'#72fbd6');dot(x,y,3,1,'#92ffe4');
      c.globalAlpha=.13;dot(x,y+1,3,3,'#a999fe');
     }
     c.globalAlpha=1;
     glow(X,T-56,18,'#60fdf9',.54+.2*sin(t*3));star(c,X,T-56,R(2+sin(t*4)),'#fffde8');
    }
    if(active)for(let j=0;j<12;j++){
     const x=X+47*cos(j*1.8+t*.28),y=T-32+9*sin(j*3.8+t)+.15*(x-X);
     const d=1.7+sin(t*1.5+j);
     for(let i=-4;i<=4;i++){
      const a=R(d*(1-A(i)/4));dot(x-a,y+i,1+a*2,1,i<0?'#c3ffff':'#50bcf2');
     }
    }
   }else if(arena==='desert'){
    const k=.5+.5*sin(t*2.75),y=T-39;
    for(const s of [-1,1]){
     const x=X+12*s;
     dot(x-2,y-1,5,3,'#fe5516');dot(x-1,y-2,3,5,'#ff992c');
     dot(x,y-2-R(k),1,5+R(2*k),'#fffcc3');
     glow(x,y,8+k*6,'#ff5121',.39+.53*k);
    }
    glow(X,T-42,6,'#fff7ad',.22*k);
    if(active)for(let j=0;j<33*q;j++){
     const age=(t*.42+j*.193)%1,u=X+(j%2?-1:1)*age*68+age*22;
     c.globalAlpha=(1-age)*(.35+.6*k);
     dot(u,T-16+age*7+3*sin(t*1.2+j),1+j%4,1,j%2?'#ffde77':'#ffac49');
    }
    c.globalAlpha=1;
    if(active){
     // Rajadas varrem as bases dos pilares na direção dos ventos do desfiladeiro.
     for(let j=0;j<16*q;j++){
      const z=(t*.24+j*.271)%1,x=X-169+336*z,h=T-12+(j*23)%20;
      c.globalAlpha=.26*sin(PI*z);
      for(let i=0;i<17;i++)dot(x-i*3,h+3*sin(i*.18+t*2+j),3,1+i%2,'#ffd38d');
     }
     c.globalAlpha=1;
     // A sombra da antiga criatura atravessa as dunas.
     const k=t%16;
     if(k<7){
      const u=(W+194)*k/7-97,v=T+42+(B-T-81)*k/7;
      if(seen(u,v,93)){
       const wing=27+14*sin(k*3.5);
       c.globalAlpha=.13;
       for(let j=-42;j<=43;j++){
        const z=A(j)/43;
        const a=R(wing*(1-z)*(1+sin(z*16)*.21));
        dot(u+j,v-j*.28-a,1,1+2*a,'#130e31');
       }
       for(let j=0;j<69;j++)dot(u-j-30,v+sin(j*.085)*7+9,1,Math.max(1,7-F(j*.1)),'#130e31');
       c.globalAlpha=1;
      }
     }
    }
   }else if(arena==='volcano'){
    const surge=Math.max(0,sin(t*.79))**6;
    glow(X,T-70,22+surge*27,'#ff6e24',.36+surge*.53);
    for(let i=0;i<38*q;i++){
     const u=(t*(.63+i%5*.03)+i*.347)%1,k=i%2?1:-1;
     const x=X+k*(2+u*(16+i%7*4)),y=T-70-4*u*(1-u)*(6+i%3*4+15*surge)+u*u*30;
     if(active)dot(x,y,1+i%2,2,i%2?'#ff7021':'#ffef83');
     const a=((t*26+i*7)%42);
     dot(X+sin(i*1.75)*a*.45,T-68+a,1,2,i%2?'#ff9e2c':'#ee5523');
    }
   }
   if(active&&arena==='desert'){
    for(let i=0;i<6;i++){
     const x=(t*24+i*17)%(W+82)-42,y=T-63+sin(x*.04+i)*6+i%3*5;
     if(seen(x,y))wings(c,x,y,t*3+i);
    }
   }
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
     if(kind==='spire'){
       const cycle=t*2.3+x;
       if(cfg.lights&&w.quality[0])pool(c,x,y,17+3*sin(cycle),'#ab6fff',.45+.25*sin(cycle));
       if(effects)for(let j=0;j<3;j++){
         const phase=(.34*t+x*.13+j/3)%1;
         const u=x+sin(phase*6.28+j*2)*7,v=y-18*phase;
         c.globalAlpha=sin(PI*phase);star(c,u,v,j===0?1:0,'#cca8ff');
       }
       c.globalAlpha=1;
     }
     if(kind==='eyes'){
       const look=g.MXWilds.gaze(2*x,2*y,t,whole);
       g.MXWilds.eyes(c,x,y,t,1,look,x*.021,(u,v,r,col,a)=>pool(c,u,v,r,col,a));
     }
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
     if(kind==='vein'){
       px(c,x,y,3,1,'#ffa238');
       if(effects){
        const k=(t*.7+x*.831)%1;
        c.globalAlpha=1-k;px(c,x+sin(x+t)*k*4,y-10*k,1,2,'#ffc052');c.globalAlpha=1;
       }
     }
   }
   if(arena==='ship')g.MXShipGround.vivo(c,t,map,seen,pool,q,X,T,W,B);
   else if(whole||cam.y<2*T+40)horizon(c,t,map,pool,seen,X,T,W,B,q);
   if(effects){
     for(let i=0;i<q*16*w.area/4;i++){
       const f=i*7.81+t,x=(i*113+t*9)%W,y=T+13+(i*53.4)%(B-T-17);
       if(arena==='forest'){
         const u=x+9*sin(f),v=20+(t*(9+i%7)+i*34)%(B-21);
         if(seen(u,v)){
           const d=R(sin(f*4));
           px(c,u,v,3,1,i%3?'#dd5865':'#ffab69');px(c,u+d,v-1,2,1,'#a1335e');
         }
         const a=X+sin(f*.44)*(i%2?126:56),b=T+cos(f)*13-2;
         if(i<6&&seen(a,b))moth(c,a,b,12*t+i,i%2?'#ffbf86':'#ff87bc');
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
         pool(c,a,b,11,'#56dbcc',.17+.10*sin(f));px(c,a,b,1,2,'#98ffdf');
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
   const fall=R(CampValley.river(48)/2);
   for(let i=0;i<32;i++){
     const u=fall-18+i*13%36,b=(t*35+i*23)%35;
     px(c,u,b,1,4+i%7,'#c0fff4ba');
     px(c,u,36+3*sin(i+t*6),2+i%4,2,'#c8fff0ac');
     const f=(t*.44+i*.351)%1;
     px(c,548+i*23%34+9*f,74+i*11%41,3+R(8*sin(f*PI)),1,'#acffee90');
   }
   if(cfg.particles){
     for(const [u,v,col] of [[211,635,'#ff9e4d'],[866,93,'#82f8ff'],[645,654,'#fff8ae'],[359,277,'#ffb378']]){
       for(let i=0;i<14*g.MXWorld.quality[2];i++){
         const a=t*.76+i*1.93,x=u+sin(a*.7)*(68+i*6),y=v+cos(a)*33;
         if(v===654)moth(c,x,y,t*13+i,i%2?'#ffc573':'#ff9ebc');
         else if(v===635){
           const f=(i*.54+t*.21)%1;
           px(c,x+f*21,y-59+f*84,4,1,col);px(c,x+f*21+1,y-58+f*84,2,1,'#e25049');
         }else{
           c.globalAlpha=.5+.47*sin(t*3+i);
           star(c,x,y,1+(i%2),col);c.globalAlpha=1;
         }
       }
     }
   }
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
