// Marcas de perigo em coordenadas de mundo. O contorno permanece com efeitos reduzidos.
(function(g){
  'use strict';
  const {sin,cos,PI,round,min,max,hypot}=Math,TAU=2*PI;
  const chalk='#fff5df',ink='#170f27';
  const unit=x=>min(1,max(0,x));
  function rect(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function path(c,h){
    c.beginPath();
    if(h.u!=null){
      const a=Math.atan2(h.v-h.y,h.u-h.x);
      c.arc(h.x,h.y,h.r,a+PI/2,a+PI*1.5);
      c.arc(h.u,h.v,h.r,a-PI/2,a+PI/2);
    }else{
      c.arc(h.x,h.y,h.r,0,TAU);
      if(h.inner){c.moveTo(h.x+h.inner,h.y);c.arc(h.x,h.y,h.inner,0,TAU,true)}
    }
    c.closePath();
  }
  function stroke(c,col,size){
    c.strokeStyle=col;c.lineWidth=size;c.stroke();
  }
  function ring(c,x,y,r,col,size){
    c.beginPath();c.arc(x,y,r,0,TAU);stroke(c,col,size);
  }
  function warning(c,h,left,total,col){
    const k=unit(1-left/total),urgent=left<185;
    const line=h.u!=null;
    c.save();
    path(c,h);
    c.globalAlpha=.16+k*.24;c.fillStyle=col;c.fill();
    c.globalAlpha=.72;stroke(c,ink,4);
    c.globalAlpha=.92;stroke(c,urgent?chalk:col,2);
    c.globalAlpha=.24+k*.57;
    if(line){
      c.translate(h.x,h.y);
      c.rotate(Math.atan2(h.v-h.y,h.u-h.x));
      const len=hypot(h.u-h.x,h.v-h.y);
      rect(c,0,-1,len*k,2,chalk);
      for(let n=14;n<len;n+=36){
        const w=h.r*(1-k);
        for(let i=0;i<4;i++)for(const s of [-1,1])rect(c,n-i*2,s*(i*2+w*.55)-1,3,2,chalk);
      }
    }else{
      const r=h.r-(h.r-(h.inner||0))*.47;
      c.beginPath();c.arc(h.x,h.y,h.r-4,-PI/2,-PI/2+TAU*k);
      stroke(c,chalk,3);
      for(let i=0;i<8;i++){
        const a=i*PI/4,R=h.r+7-8*k;
        rect(c,h.x+cos(a)*R-2,h.y+sin(a)*R-2,4,4,chalk);
      }
      if(h.fx==='pod')strand(c,h.x,h.y,h.r*.91,col);
      if(h.fx==='sword'&&!MXWorld.cfg.motion){
        const Y=h.y-107+47*k;
        rect(c,h.x-2,Y,5,25,chalk);rect(c,h.x-8,Y+4,17,4,col);
      }
      if(h.inner)ring(c,h.x,h.y,r,col,2);
      else{
        const w=9-5*k;
        rect(c,h.x-w,h.y-1,2*w,2,chalk);rect(c,h.x-1,h.y-w,2,2*w,chalk);
      }
    }
    c.restore();
  }
  // Fragmentos em trajetórias balísticas. Nenhum sorteio ocorre durante o desenho.
  function burst(c,x,y,k,col,n){
    if(!MXWorld.cfg.particles||MXWorld.cfg.motion)return;
    for(let i=0;i<n;i++){
      const u=(i*13%19)/19,a=i*2.4,r=(15+u*53)*k;
      const X=x+cos(a)*r,Y=y+sin(a)*r*.54-(28+u*33)*4*k*(1-k);
      const w=2+round((1-k)*3);
      rect(c,X,Y,w,w,i%3?col:chalk);
    }
  }
  function shard(c,x,y,height,w,col,lean){
    const h=round(height/3);
    for(let j=0;j<h;j++){
      const k=j/h,s=max(1,round(w*(1-k*k))),X=x+lean*k,Y=y-j*3;
      rect(c,X-s-1,Y,2*s+2,3,ink);
      rect(c,X-s,Y,2*s,3,col);
      rect(c,X-s,Y,s*.6,3,chalk);
    }
  }
  function arcSweep(c,x,y,r,a,col){
    c.beginPath();c.arc(x,y,r,a,a+2.1);stroke(c,col,3);
  }
  function pillar(c,x,y,k,col,fx,i){
    const wave=unit(k*7)*(1-k*k),bias=sin(i*15.7+1);
    const H=(28+13*bias)*wave;
    if(fx==='bolt'||fx==='moon'||fx==='sun'||fx==='wind'){
      if(fx==='wind'||fx==='moon'){
        const a=i*.7+k*3;
        arcSweep(c,x,y-10*wave,3+13*wave,a,fx==='moon'?'#e6b1ff':chalk);
      }else if(fx==='bolt'){
        c.beginPath();c.moveTo(x,y);
        for(let j=1;j<=4;j++)c.lineTo(round(x+9*sin(4*j+i)),round(y-H*j*.53));
        stroke(c,'#408ef0',6);stroke(c,chalk,2);
      }else{
        shard(c,x,y,H*1.45,7,'#ff8738',bias*6);
        shard(c,x,y,H*1.24,4,chalk,bias*6);
      }
    }else if(fx==='ice'){
      shard(c,x,y,H*1.4,8,col,bias*9);
      shard(c,x+5,y,H*.76,5,'#57a4f5',7);
    }else if(fx==='flame'){
      for(let j=0;j<H;j+=4){
        const u=j/H,w=(1-u)*12+1,X=x+sin(u*4+k*9+i)*u*10;
        rect(c,X-w,y-j,w*2,5,u>.63?'#f24a2b':col);
        if(u<.61)rect(c,X-w*.6,y-j,w,5,u<.35?chalk:'#ffd360');
      }
    }else if(fx==='acid'||fx==='pod'){
      const r=round(9*wave);
      rect(c,x-r,y-H,r*2,r*2,ink);rect(c,x-r+2,y-H-2,r*2-3,r*2,col);
      rect(c,x-r+3,y-H+1,4,3,chalk);
      rect(c,x+4,y-H*.6,4,4,col);
    }else if(fx==='crack'){
      shard(c,x,y,H*.6,10,'#945138',-bias*10);
      rect(c,x-6,y-H-3,11,9,'#432139');rect(c,x-6,y-H-3,10,4,col);
    }
  }
  function fissure(c,x,y,r,k,col){
    for(let n=0;n<7;n++){
      const a=n*TAU/7,reach=r*unit(k*5)*.9;
      c.beginPath();c.moveTo(x,y);
      for(let j=1;j<=5;j++){
        const t=a+(j%2?.12:-.12);
        c.lineTo(round(x+cos(t)*reach*j/5),round(y+sin(t)*reach*j/5));
      }
      stroke(c,ink,5);stroke(c,col,2);
    }
  }
  function strand(c,x,y,r,col){
    for(let n=0;n<8;n++){
      const a=n*PI/4;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*r,y+sin(a)*r);
      stroke(c,col,1.5);
      for(const z of [.39,.75]){
        const r0=z*r;
        c.beginPath();c.moveTo(x+cos(a)*r0,y+sin(a)*r0);
        c.quadraticCurveTo(x+cos(a+.39)*r0*.7,y+sin(a+.39)*r0*.7,
          x+cos(a+PI/4)*r0,y+sin(a+PI/4)*r0);
        stroke(c,chalk,1.5);
      }
    }
  }
  function impact(c,h,age,col){
    const k=unit(age/470),line=h.u!=null;
    // Na queda da aranha quem marca o chão é a teia; o disco fica só como brilho.
    const teia=h.fx==='silk'&&!line&&!h.inner&&!MXWorld.cfg.motion;
    c.save();
    c.globalAlpha=(1-k)*(teia?.22:.7);path(c,h);c.fillStyle=col;c.fill();
    if(!teia)stroke(c,MXWorld.cfg.flash?chalk:col,3);
    if(MXWorld.cfg.motion){c.restore();return}
    c.globalAlpha=1-k*k;
    const fx=h.fx;
    if(line){
      const dx=h.u-h.x,dy=h.v-h.y,len=hypot(dx,dy);
      if(fx==='slash'||fx==='silk'){
        c.save();c.translate(h.x,h.y);c.rotate(Math.atan2(dy,dx));
        if(fx==='slash'){
          const x=len*unit(.24+k*2.6);
          for(let i=-1;i<=1;i++){
            c.beginPath();c.moveTo(x-30,-36+i*5);
            c.quadraticCurveTo(x+38,0,x-32,36-i*4);
            c.quadraticCurveTo(x+18-9*i,0,x-30,-36+i*5);
            c.fillStyle=i?col:chalk;c.fill();
          }
          rect(c,0,-1,x,3,chalk);
        }else{
          for(let i=-1;i<=1;i++){
            c.beginPath();c.moveTo(0,i*10);
            c.quadraticCurveTo(len*.5,i*(36-40*k),len,-i*8);
            stroke(c,i?col:chalk,i?3:5);
          }
        }
        c.restore();
      }else{
        const n=min(22,Math.ceil(len/18));
        for(let i=0;i<=n;i++){
          const u=i/n;
          pillar(c,h.x+dx*u,h.y+dy*u,k,col,fx,i);
        }
      }
      for(const u of [.22,.56,.86])burst(c,h.x+dx*u,h.y+dy*u,k,col,7);
    }else{
      const R=(h.r+(h.inner||0))*.5;
      if(fx==='crack')fissure(c,h.x,h.y,h.r,k,col);
      if(teia){
        const s=h.x*.13+h.y*.07,abre=unit(.35+k*4);
        g.MXPixelFx.web(c,h.x,h.y+2,h.r+6,h.r+6,s,abre,ink,ink,11);
        g.MXPixelFx.web(c,h.x,h.y,h.r+6,h.r+6,s,abre,col,'#f4fffb',11);
      }
      if(fx==='maw'){
        ring(c,h.x,h.y,R,ink,18);ring(c,h.x,h.y,R+10,'#ffda76',3);
      }
      if(fx==='bolt'){
        c.beginPath();c.moveTo(h.x,h.y);
        for(let i=1;i<=8;i++)c.lineTo(h.x+16*sin(i*3.8+Math.floor(k*12)),h.y-i*20);
        stroke(c,'#4180f2',10);stroke(c,col,6);stroke(c,chalk,3);
      }else if(fx==='moon'||fx==='sun'){
        for(let i=0;i<8;i++){
          const a=i*PI/4+k*1.5;
          if(fx==='moon')arcSweep(c,h.x,h.y,R*(1-.36*k),a,col);
          else{
            const len=R*(.82+sin(PI*k)*.45);
            c.beginPath();c.moveTo(h.x+cos(a)*R*.54,h.y+sin(a)*R*.54);
            c.lineTo(h.x+cos(a)*len,h.y+sin(a)*len);stroke(c,'#ff8135',8);stroke(c,chalk,3);
          }
        }
        ring(c,h.x,h.y,R,fx==='sun'?'#ffb031':'#a762e7',7);
        ring(c,h.x,h.y,R-3,fx==='sun'?chalk:'#ead5ff',3);
      }else if(fx==='sword'){
        const y=h.y-41*(1-unit(k*6));
        for(let j=0;j<18;j++){
          const w=min(7,1+j*2);
          rect(c,h.x-w,y-4*j,2*w,4,col);rect(c,h.x-w,y-4*j,w,4,chalk);
        }
        rect(c,h.x-19,y-76,38,5,'#ffcd7a');rect(c,h.x-3,y-93,6,21,'#ffd775');
        rect(c,h.x-5,y-77,10,9,col);
      }else if(fx==='silk'){
        if(h.inner)g.MXPixelFx.ring(c,h.x,h.y,R,R,'#f4fffb',3,.3,k*.6);
      }else if(fx==='wind'){
        for(let i=0;i<6;i++){
          const a=i*PI/3+k*2;
          c.beginPath();c.arc(h.x,h.y,R+12*sin(PI*k),a,a+.88);stroke(c,chalk,4);
        }
      }else{
        const n=round(R/5)+6;
        for(let i=0;i<n;i++){
          const a=i*TAU/n,X=h.x+cos(a)*R,Y=h.y+sin(a)*R;
          if(fx==='maw')shard(c,X,Y+9,34*sin(PI*k),6,'#e5b65b',-cos(a)*11);
          else pillar(c,X,Y,k,col,fx,i);
        }
      }
      ring(c,h.x,h.y,h.r+18*k,col,3);
      burst(c,h.x,h.y,k,col,16);
    }
    c.restore();
  }
  function ground(c,b){
    if(!b||b.dead||b.tamed||b.hp<=0)return;
    const cast=MXDuels.current(b);
    if(cast){
      for(const h of cast.hits){
        const left=h.t-cast.time,total=h.t===cast.first?cast.first:min(570,h.t-cast.first);
        if(left>total)continue;
        if(left>0)warning(c,h,left,total,cast.color);
        else if(left>-470)impact(c,h,-left,cast.color);
      }
      return;
    }
    if(b.jumpState==='jumpWind'||b.jumpState==='jumping'){
      warning(c,{...b.jumpTarget,r:80},b.jumpState==='jumpWind'?b.jumpWindTimer+1200:b.jumpAirTimer,1500,'#ff7db4');
    }else if(b.leapState==='wind'||b.leapState==='air'){
      warning(c,{...b.leapTarget,r:b.leapChain===1?105:90},b.leapState==='air'?b.leapAir:b.leapWind+560,560+b.leapWindMax,'#ff9658');
    }else if(b.diveState==='diving'&&b.diveWarn>0){
      const dt=b.divePassTimer*.001;
      warning(c,{x:b.x,y:b.y,u:b.x+b.diveVx*dt,v:b.y+b.diveVy*dt,r:b.radius+13},b.diveWarn,720,'#ffb44e');
    }else if(b.whipAnim>168){
      const x=b.x-b.whipSide*50;
      c.save();c.globalAlpha=.25;c.fillStyle='#ff5e30';c.fillRect(x,b.y-110,b.whipSide*306,220);
      c.globalAlpha=.95;c.strokeStyle='#ffb37b';c.lineWidth=2;c.strokeRect(x,b.y-110,b.whipSide*306,220);
      c.restore();
    }
  }
  function charge(c,b){
    const a=MXDuels.current(b);
    if(!a||a.time>a.last+240||MXWorld.cfg.motion||!MXWorld.cfg.particles)return;
    c.save();
    const k=unit(a.time/a.first),fade=unit(1-(a.time-a.last)/240);
    const n=13;
    for(let i=0;i<n;i++){
      const u=(i/n+a.time*.0015)%1,A=2.4*i+a.time*.002;
      const r=b.radius*(1.7-u*.85);
      const x=b.x+cos(A)*r,y=b.y+sin(A)*r*.65+18-u*(47+26*k);
      c.globalAlpha=sin(u*PI)*fade;
      rect(c,x-1,y-3,3,7,a.color);rect(c,x-3,y-1,7,3,a.color);rect(c,x,y,2,2,chalk);
    }
    c.restore();
  }
  function hud(c,b,x,y){
    const a=MXDuels.current(b);
    if(!a)return;
    const next=a.beats.find(t=>t>a.time),last=a.beats.filter(t=>t<=a.time).pop()||0;
    const k=next?unit((a.time-last)/(next-last)):unit(1-(a.time-last)/760);
    const col=next?a.color:'#8ceabd';
    c.save();c.translate(round(x),round(y));c.textAlign='center';c.textBaseline='middle';
    c.font='bold 10px Georgia';
    const label=next?a.name.toUpperCase():'CONTRA-ATAQUE  +25%';
    const w=round(c.measureText(label).width/2)+13;
    rect(c,-w,0,2*w,17,'#090e20f2');
    rect(c,-w,15,2*w*k,2,col);
    for(const i of [-1,1]){
      rect(c,i*w-2,6,5,5,col);rect(c,i*w,4,1,9,chalk);
    }
    c.fillStyle=next?chalk:col;c.fillText(label,0,8);
    c.restore();
  }
  g.MXDuelFX={ground,charge,hud};
})(globalThis);
