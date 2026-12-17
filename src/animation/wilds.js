// Animações compartilhadas pela abertura e pelo horizonte de combate.
// Os círculos e bandos ficam no céu. As ameaças do jogo conservam o primeiro plano.
(function(g){
 'use strict';
 const {sin,cos,PI,abs,max,min,round:R}=Math;
 function stamp(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(R(x),R(y),w,h);
 }
 function point(c,x,y,r,col){
  stamp(c,x-r,y,r*2+1,1,col);stamp(c,x,y-r,1,r*2+1,col);stamp(c,x,y,1,1,'#fffdeb');
 }
 // A ponta de cada asa segue o cotovelo com um pequeno atraso.
 function bat(c,x,y,w,t){
  const ink='#060719',lift=sin(t),tip=sin(t-.77),size=w>7?2:1;
  stamp(c,x-size,y-size,2*size+1,3*size,ink);
  for(const s of [-1,1]){
   stamp(c,x+s*size,y-size-1,1,2,ink);
   for(let j=1;j<=w;j++){
    const q=j/w,v=q<.45?lift*q*2.2:lift+tip*(q-.45)*1.62;
    const h=R((1-q)*w*.37+1+(q<.82?.8*cos(q*PI*5):0));
    stamp(c,x+s*j,y-v*w*.48,1,max(1,h),ink);
   }
  }
  if(w>=10)stamp(c,x,y,1,1,'#ff8d72');
 }
 function flock(c,t,x,y,extent,scale,level){
  // Três grupos, em profundidades diferentes, passam diante da lua e das torres.
  for(let g=0;g<3;g++){
   const count=R((g===1?8:7)*level);
   for(let i=0;i<count;i++){
    const cycle=extent+46,step=cycle/count;
    const phase=(t*(g===1?42:29+g*12)+i*step+g*43+sin(i*37)*step*.31)%cycle;
    const dx=(g===1?-1:1)*(phase-cycle/2);
    const w=max(3,R(scale*(g===0?3+i%3:g===1?5+i%4:7+i%5)));
    const u=x+dx,v=y+scale*(g*17+sin(t*.87+i*3.9+g)*9+cos(dx*.037)*7+5*sin(i*8.1));
    if(abs(dx)>extent/2+w)continue;
    const edge=min(1,max(0,(extent/2-abs(dx))/19));
    c.globalAlpha=edge;
    bat(c,u,v,w,t*(10+i%4)+2.81*i);
    c.globalAlpha=1;
   }
  }
 }
 function crown(c,t,x,y,s,pool,detail){
  const k=(1+sin(t*2.1))*.5;
  pool(x,y,29*s,'#45ffc7',.29+k*.2);
  const n=detail?34:19;
  c.save();
  for(const side of [-1,1]){
   for(let j=0;j<n;j++){
    const a=side*(t*.95+j*.072),r=(18+4*sin(3*a)+k*3)*s;
    c.globalAlpha=(1-j/n)*.82;
    stamp(c,x+cos(a)*r,y+sin(a)*r,detail&&j<5?2:1,detail&&j<5?2:1,j>6?'#76cfff':'#c4fff3');
   }
  }
  c.globalAlpha=1;
  point(c,x,y,R((2+2*k)*s),'#acfff4');
  c.restore();
 }
 function haunt(c,t,X,base,cover,light,detail){
  const cfg=g.MXWorld.cfg,s=cover?1:.375,v=cover?1:135/446;
  const y=n=>base+n*v,x=n=>X+n*s;
  const glow=(u,b,r,col,amount)=>{if(cfg.lights&&g.MXWorld.quality[0])light(u,b,r,col,amount)};
  const pulse=(1+sin(t*2.73))*.5;
  const age=t%7;
  c.save();
  for(const d of [-1,1]){
   const a=x(16*d),b=y(142);
   glow(a,b,19*s,'#40f8d6',.35+pulse*.4);
   stamp(c,a-(cover?2:0),b-(cover?1:0),cover?5:2,cover?2:1,'#edfff8');
   // Fios de energia que ligam os pináculos à coroa.
   if(cfg.particles&&age>1.05&&age<4.8){
    const k=sin((age-1.05)/3.75*PI);
    const n=cover?75:29;
    for(let j=0;j<=n;j++){
     const f=j/n,u=x((84-77*f)*d);
     const b=y(44+54*f+sin(PI*f)*(15*sin(f*20+age*4)+7*cos(f*38+age*3)));
     c.globalAlpha=k*(.58+.4*cos(f*9-t*6));
     stamp(c,u,b,cover?2:1,cover?2:1,j%3?'#ad9bff':'#f4dcff');
    }
    c.globalAlpha=1;
   }
   const lamp=x(83*d),aura=y(46);
   glow(lamp,aura,19*s,'#ae85ff',.69);
   point(c,lamp,aura,R((2+pulse*2)*s),'#d5baff');
  }
  crown(c,t,X,y(98),s,glow,cover);
  glow(X,y(185),32*s,'#7bffec',.48+.18*sin(t*3.1));
  if(cfg.particles){
   // O arco do portão expele um feixe de pequenas almas.
   for(let i=0;i<10;i++){
    const a=(t*.37+i*.119)%1;
    c.globalAlpha=.92*sin(a*PI);
    stamp(c,x(sin(i+t*3)*(5+13*a)),y(198-a*33),cover?2:1,cover?3:1,'#caffed');
   }
   c.globalAlpha=1;
  }
  // Fora do portão, espectros varrem as ameias sem tocar na área de luta.
  if(!cover&&cfg.particles){
   for(const d of [-1,1]){
    for(let i=0;i<2;i++){
     const f=(t*.094+i*.45+(d>0?.32:0))%1;
     const a=X+d*(68+f*137),b=y(218)-21*sin(f*PI)+4*cos(t*2+i);
     c.globalAlpha=.82*sin(f*PI);
     for(let j=0;j<11;j++){
      const u=a-d*j+.7*sin(t*5+j*.7),v=b+j*.41+sin(t*2+j*.51)*1.4;
      stamp(c,u,v,2,max(1,7-j),'#6bd6ce');
      stamp(c,u,v+1,1,1,'#d0ffef');
     }
     stamp(c,a-2,b-4,5,6,'#91eae0');stamp(c,a-1,b-5,3,1,'#cafff6');
     stamp(c,a-1,b-2,1,2,'#091832');stamp(c,a+1,b-2,1,2,'#091832');
    }
   }
   c.globalAlpha=1;
  }
  // O bando se renova na galeria, mesmo depois dos seis segundos da abertura.
  flock(c,t,X,y(53),cover?364:310,cover?1.27:.67,detail);
  c.restore();
 }
 function eyes(c,x,y,t,scale,look,phase,light){
  const w=g.MXWorld;
  const k=w.cfg.motion?1:min(1,abs(((t+phase)%5.7)-2.7)*7);
  const aim=w.cfg.motion?0:max(-1,min(1,look));
  const h=R(k*1.7*scale),r=max(1,R(scale*2.15)),offset=R(scale*3.9);
  c.save();
  for(const s of [-1,1]){
   const a=x+s*offset;
   stamp(c,a-r-1,y-R(scale*2.5),r*2+3,R(scale*5)+1,'#060d1e');
   if(!h){
    stamp(c,a-r,y,2*r+1,1,'#c75f29');continue;
   }
   if(w.cfg.lights&&w.quality[0])light(a,y,8*scale,'#ff6734',.42*k);
   stamp(c,a-r,y-h+1,r*2+1,2*h-1,'#ff882e');
   stamp(c,a-r+1,y-h,2*r-1,2*h+1,'#ffda60');
   const focus=a+R(aim*scale);
   stamp(c,focus,y-h+1,max(1,R(scale*.7)),max(1,2*h-1),'#421326');
   stamp(c,focus-1,y-h+1,1,1,'#ffffd1');
  }
  c.restore();
 }
 function grove(c,t,X,base,cover,light,detail){
  const w=g.MXWorld,s=cover?1:.375,v=cover?1:135/446;
  const count=R(43*detail);
  c.save();
  for(const dir of [-1,1]){
   const x=X+s*(8+104*dir);
   eyes(c,x,base+167*v,t,cover?1.65:.69,cover?-dir*.55:.3*sin(t),dir>0?2.5:.88,light);
  }
  if(w.cfg.particles){
   for(let j=0;j<count;j++){
    const x=X+s*(8+sin(j*7.63)*(83+j%5*16)+12*sin(t+j));
    const y=base+v*(63+(j*49-(t%175)*(6+j%7)+7200)%175);
    const f=sin(t*2.2+j*14.7);
    if(f<-.65)continue;
    c.globalAlpha=.41+f*.37;
    if(cover&&j%6===0)point(c,x,y,1,'#fffcb6');
    else stamp(c,x,y,1,cover?2:1,j%2?'#faff92':'#bcffe6');
   }
  }
  c.restore();
 }
 // Use coordenadas de mundo, inclusive ao escolher entre os dois heróis.
 function gaze(x,y,t,whole){
  if(whole)return .72*sin(t*.83+x);
  let distance=Infinity,look=0;
  for(const hero of campaignSharedPlayers()){
   const dx=hero.x-x,dy=hero.y-y,d=dx*dx+dy*dy;
   if(d<distance){distance=d;look=dx/76}
  }
  return look;
 }
 g.MXWilds={haunt,eyes,grove,gaze};
})(globalThis);
