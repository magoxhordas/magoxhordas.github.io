// ─── Ash particles overlay (desert) ───
const desertSandParticles=Array.from({length:70},(_,i)=>({
  x:Math.random()*W,
  y:H*(.62+Math.random()*.35),      // concentrados perto do chao
  speed:14+Math.random()*26,
  lift:1+Math.random()*3,
  size:i%5===0?2:1,
  phase:Math.random()*Math.PI*2,
}));
const desertDustGusts=[
  {period:7200, start:.06,duration:.30,y:.52,side:'left', phase:.4},
  {period:8600, start:.34,duration:.28,y:.68,side:'right',phase:2.1},
  {period:10400,start:.62,duration:.26,y:.82,side:'left', phase:4.3},
  {period:12700,start:.20,duration:.24,y:.61,side:'right',phase:1.2},
  {period:15100,start:.70,duration:.22,y:.90,side:'left', phase:3.4}
];
function drawDesertDust(t){
  ctx.save();
  ctx.globalCompositeOperation='screen';

  // Rajadas curtas e translúcidas, restritas às laterais e ao plano de fundo.
  for(const gust of desertDustGusts){
    const cycle=((t+gust.phase*1000)%gust.period)/gust.period;
    if(cycle<gust.start||cycle>gust.start+gust.duration) continue;
    const age=(cycle-gust.start)/gust.duration;
    const fade=Math.sin(age*Math.PI);
    const direction=gust.side==='left'?1:-1;
    const origin=gust.side==='left'?-W*.12:W*1.12;
    const travel=direction*(W*.46*age);
    ctx.lineCap='round';
    for(let i=0;i<4;i++){
      const y=H*gust.y+(i-1.5)*5+Math.sin(t*.0012+i+gust.phase)*2;
      const x=origin+travel+direction*i*13;
      const length=46+i*15;
      const grad=ctx.createLinearGradient(x,y,x+direction*length,y);
      grad.addColorStop(0,'rgba(255,221,154,0)');
      grad.addColorStop(.45,`rgba(244,196,118,${.30*fade})`);
      grad.addColorStop(1,'rgba(255,221,154,0)');
      ctx.strokeStyle=grad;ctx.lineWidth=1.6+i*.7;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+direction*length*.5,y-2,x+direction*length,y+1);ctx.stroke();
    }
  }

  // Poucos grãos viajam perto do chão, sem cobrir personagens ou o fóssil central.
  ctx.globalCompositeOperation='source-over';
  for(const p of desertSandParticles){
    p.x+=p.speed*.016;
    p.y+=Math.sin(t*.0014+p.phase)*p.lift*.012;
    if(p.x>W+3){p.x=-3;p.y=H*(.69+Math.random()*.28);}
    const floorFade=Math.max(.35,Math.min(1,(p.y-H*.56)/(H*.4)));
    ctx.globalAlpha=(.5+.34*Math.sin(t*.0011+p.phase)**2)*floorFade;
    ctx.fillStyle=p.size===2?'#ffdc96':'#eaa856';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.restore();
}
const emberParticles = Array.from({length:80},(_,i)=>({
  x:Math.random()*W, y:Math.random()*H,
  speed:9+Math.random()*26,
  drift:(Math.random()-0.5)*12,
  size:i%4===0?2:1,
  phase:Math.random()*Math.PI*2,
  ash:i%3===0,                       // 1/3 cinzas escuras, 2/3 brasas laranja
}));
function drawVolcanoEmbers(t){
  ctx.save();
  for(const p of emberParticles){
    p.y-=(p.speed*0.016);
    p.x+=(p.drift*0.016)+Math.sin(t*0.0017+p.phase)*0.22;
    if(p.y<-4){ p.y=H+4; p.x=Math.random()*W; }
    if(p.x>W+4) p.x=-4; if(p.x<-4) p.x=W+4;
    const pulse=.55+.42*(.5+.5*Math.sin(t*.0025+p.phase));
    if(p.ash){
      ctx.fillStyle=`rgba(28,18,18,${.45+pulse*.4})`;
      ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
    }else{
      // brasa com halo, para ler contra o fundo escuro
      const gl=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size*2.6);
      gl.addColorStop(0,`rgba(255,${170+Math.floor(60*Math.sin(t*.002+p.phase))},90,${pulse})`);
      gl.addColorStop(1,'rgba(255,90,10,0)');
      ctx.fillStyle=gl;
      ctx.fillRect(p.x-p.size*2.6,p.y-p.size*2.6,p.size*5.2,p.size*5.2);
      ctx.fillStyle=`rgba(255,${190+Math.floor(50*Math.sin(t*.003+p.phase))},140,${Math.min(1,pulse*1.2)})`;
      ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
    }
  }
  ctx.restore();
}

// ─── Forest ambient particles ───
const leafParticles = Array.from({length:30},(_,i)=>({
  x:Math.random()*W, y:Math.random()*H,
  speed:10+Math.random()*20,
  drift:5+Math.random()*15,
  phase:Math.random()*Math.PI*2,
}));
function drawForestAmbient(t){
  ctx.save(); ctx.globalAlpha=0.35;
  for(const p of leafParticles){
    p.y+=(p.speed*0.016);
    p.x+=(p.drift*0.016)*Math.sin(t*0.002+p.phase);
    if(p.y>H+4){ p.y=-4; p.x=Math.random()*W; }
    ctx.fillStyle='rgba(60,160,30,0.8)';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2);
  }
  ctx.restore();
}
