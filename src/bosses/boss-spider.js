// ═══════════════════════════════════════════════════════
// BOSS SPIDER — wave 7 — Giant Spider, shoots web to slow player
// ═══════════════════════════════════════════════════════
// Web blob projectile shot by boss spider
class WebBlob {
  constructor(x,y,tx,ty){
    this.x=x; this.y=y;
    const ang=Math.atan2(ty-y,tx-x);
    this.vx=Math.cos(ang)*280; this.vy=Math.sin(ang)*280;
    this.radius=9; this.dead=false;
    this.born=Date.now(); this.life=2200;
  }
  update(dt){
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if(Date.now()-this.born>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){
    // Sticky web blob — grey-green gooey circle with threads
    ctx.globalAlpha=0.88;
    ctx.fillStyle='#888860'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#aaaa70'; ctx.beginPath(); ctx.arc(this.x-3,this.y-3,4,0,Math.PI*2); ctx.fill();
    // Thread trail
    ctx.strokeStyle='rgba(160,160,100,0.35)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(this.x,this.y);
    ctx.lineTo(this.x-this.vx*0.08, this.y-this.vy*0.08); ctx.stroke();
    ctx.globalAlpha=1;
  }
}

// Web puddle on ground — slows players walking over it. Also used as toxic puddle (ent death).
class WebPuddle {
  constructor(x,y){
    this.x=x; this.y=y;
    this.r=40; this.life=6000; this.timer=this.life;
    this.toxic=false; // if true: poison visual, different color
    // Contorno irregular sorteado uma vez, para a poca ficar PARADA. O
    // desenho antigo usava elipse perfeita e bolhas que orbitavam o centro,
    // o que fazia a poca inteira parecer estar girando.
    this.borda=[]; for(let i=0;i<11;i++) this.borda.push(0.80+Math.random()*0.34);
    this.bolhas=[];
    this.bolhaT=120;
  }
  update(dt){
    this.timer-=dt*1000;
    if(!this.toxic) return;
    // bolhas nascem paradas, crescem e estouram no lugar
    this.bolhaT-=dt*1000;
    if(this.bolhaT<=0&&this.timer>600&&this.bolhas.length<7){
      this.bolhaT=150+Math.random()*220;
      const a=Math.random()*Math.PI*2, d=Math.sqrt(Math.random())*0.78;
      this.bolhas.push({x:Math.cos(a)*this.r*d, y:Math.sin(a)*this.r*0.58*d,
        t:0, dur:520+Math.random()*380, rMax:1.8+Math.random()*3.0});
    }
    for(const b of this.bolhas) b.t+=dt*1000;
    if(this.bolhas.length) this.bolhas=this.bolhas.filter(b=>b.t<b.dur);
  }
  draw(){
    const alpha=Math.max(0,(this.timer/this.life)*0.55);
    ctx.globalAlpha=alpha;
    if(this.toxic){
      const n=this.borda.length;
      // Contorno irregular mas REDONDO: ligar os pontos com retas dava um
      // poligono pontudo, que parecia uma folha e nao liquido. As curvas
      // passam pelos meios dos segmentos, entao a borda fica organica.
      const pto=i=>{ const a=i*Math.PI*2/n, r=this.r*this.borda[((i%n)+n)%n];
        return [this.x+Math.cos(a)*r, this.y+Math.sin(a)*r*0.58]; };
      const contorno=()=>{
        ctx.beginPath();
        let a=pto(0), b=pto(1);
        ctx.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);
        for(let i=1;i<=n;i++){
          a=pto(i); b=pto(i+1);
          ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
        }
        ctx.closePath();
      };
      // Mais translucida: e' uma poca no chao, o piso tem de aparecer por baixo.
      const g=ctx.createRadialGradient(this.x,this.y-this.r*0.10,2,this.x,this.y,this.r);
      g.addColorStop(0,'rgba(104,214,74,0.46)');
      g.addColorStop(0.55,'rgba(44,138,34,0.34)');
      g.addColorStop(1,'rgba(16,70,20,0.10)');
      ctx.fillStyle=g; contorno(); ctx.fill();
      ctx.strokeStyle='rgba(158,255,116,0.30)'; ctx.lineWidth=1.2; contorno(); ctx.stroke();
      // bolhas: crescem no lugar e estouram deixando um anel
      for(const b of this.bolhas){
        const k=b.t/b.dur, bx=this.x+b.x, by=this.y+b.y;
        if(k<0.78){
          const r=b.rMax*Math.min(1,k/0.78);
          ctx.fillStyle='rgba(126,238,86,0.62)';
          ctx.beginPath(); ctx.arc(bx,by,r,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='rgba(214,255,170,0.75)';
          ctx.beginPath(); ctx.arc(bx-r*0.3,by-r*0.35,Math.max(0.5,r*0.3),0,Math.PI*2); ctx.fill();
        } else {
          const e=(k-0.78)/0.22;
          ctx.globalAlpha=alpha*(1-e);
          ctx.strokeStyle='rgba(178,255,132,0.8)'; ctx.lineWidth=1;
          ctx.beginPath(); ctx.arc(bx,by,b.rMax*(1+e*1.6),0,Math.PI*2); ctx.stroke();
          ctx.globalAlpha=alpha;
        }
      }
    } else {
      // Web puddle
      for(let i=0;i<5;i++){
        const rx=this.x+(Math.sin(i*1.3)*this.r*0.6);
        const ry=this.y+(Math.cos(i*1.3)*this.r*0.4);
        ctx.strokeStyle='#888858'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(rx,ry,8+i*4,0,Math.PI*2); ctx.stroke();
      }
      ctx.strokeStyle='#aaaa60'; ctx.lineWidth=1.5;
      for(let a=0;a<8;a++){
        const ang=a*Math.PI/4;
        ctx.beginPath(); ctx.moveTo(this.x,this.y);
        ctx.lineTo(this.x+Math.cos(ang)*this.r,this.y+Math.sin(ang)*this.r*0.7); ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }
}

let bossSpider=null;
let webBlobs=[]; // global array
let webPuddles=[];

class BossSpider {
  constructor(wave){
    this.x=MXWorld.w/2; this.y=230;
    this.hp=450+wave*75; this.maxHp=this.hp;
    this.speed=30+wave*1.5; this.damage=20+wave*2;
    this.radius=30; this.xpVal=70+wave*10;
    this.dead=false; this.frameIdx=0; this.frameTick=0;
    this.scale=2.8; this.phase=Math.random()*Math.PI*2;
    this.flashTimer=0;
    // Web shot cooldown
    this.webCd=2200; this.webTimer=1000;
    // Crawl — boss spider moves erratically in bursts
    this.crawlAngle=Math.random()*Math.PI*2;
    this.crawlTimer=0; this.crawlDur=600;
    this.isCrawling=false;
  }
  update(dt,px,py){
    if(globalThis.MXDuels?.step(this,dt,px,py))return;
    // Erratic crawl toward player
    this.crawlTimer-=dt*1000;
    if(this.crawlTimer<=0){
      this.isCrawling=!this.isCrawling;
      this.crawlTimer=this.isCrawling?this.crawlDur:300;
      if(this.isCrawling){
        // Aim with slight random offset
        const jitter=(Math.random()-0.5)*0.8;
        this.crawlAngle=Math.atan2(py-this.y,px-this.x)+jitter;
      }
    }
    if(this.isCrawling){
      this.x+=Math.cos(this.crawlAngle)*this.speed*1.6*dt;
      this.y+=Math.sin(this.crawlAngle)*this.speed*1.6*dt;
    } else {
      const dx=px-this.x,dy=py-this.y,d=Math.hypot(dx,dy);
      if(d>1){this.x+=(dx/d)*this.speed*0.6*dt;this.y+=(dy/d)*this.speed*0.6*dt;}
    }
    this.x=Math.max(32,Math.min(MXWorld.w-32,this.x));
    this.y=Math.max(205,Math.min(MXWorld.h-30,this.y));
    // Web shot
    this.webTimer-=dt*1000;
    if(this.webTimer<=0){
      this.webTimer=this.webCd+(Math.random()-0.5)*500;
      // Shoot web at each player
      [player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead).forEach(pl=>{
        webBlobs.push(new WebBlob(this.x,this.y,pl.x,pl.y));
      });
      spawnParts(this.x,this.y,'#888860',5,30);
    }
    // Leg skitter anim
    this.frameTick+=dt*1000;
    if(this.frameTick>100){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%2;}
    if(this.flashTimer>0) this.flashTimer-=dt*1000;
  }
  takeDmg(a){
    this.hp-=a; this.flashTimer=100;
    spawnParts(this.x,this.y,'#888860',4,38);
    if(this.hp<=0){
      this.dead=true; kills+=5;
      const each=Math.floor(this.xpVal/6);
      for(let i=0;i<6;i++) spawnCoin(this.x+(Math.random()-0.5)*45,this.y+(Math.random()-0.5)*30,each);
      spawnParts(this.x,this.y,'#1a1a1a',20,90);
      spawnParts(this.x,this.y,'#888860',15,70);
    }
  }
  draw(t){
    // Web strand trails on ground — decorative
    ctx.globalAlpha=0.12+0.05*Math.sin(t*0.002);
    ctx.strokeStyle='#888858'; ctx.lineWidth=1;
    for(let i=0;i<6;i++){
      const ang=t*0.001+i*Math.PI/3;
      ctx.beginPath(); ctx.moveTo(this.x,this.y);
      ctx.lineTo(this.x+Math.cos(ang)*50,this.y+Math.sin(ang)*30); ctx.stroke();
    }
    ctx.globalAlpha=1;
    // Shadow
    ctx.fillStyle='rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+this.radius*.7,this.radius*1.5,this.radius*.4,0,0,Math.PI*2); ctx.fill();
    // Dark aura
    const pulse=0.6+0.4*Math.sin(t*0.004+this.phase);
    const ag=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,55*pulse);
    ag.addColorStop(0,'rgba(10,10,5,0.35)'); ag.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=ag; ctx.fillRect(this.x-60,this.y-60,120,120);
    // Hit flash
    if(this.flashTimer>0){
      ctx.save(); ctx.globalAlpha=this.flashTimer/100*.55;
      ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2); ctx.fill(); ctx.restore();
    }
    // Draw spider pixel art manually (large)
    const fi=this.frameIdx%2, sc=this.scale, s=Math.round(2*sc);
    const ox=this.x, oy=this.y;
    // Body — two segments
    ctx.fillStyle='#0a0a0a';
    ctx.beginPath(); ctx.ellipse(ox,oy,22*sc/2.8,18*sc/2.8,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ox,oy-20*sc/2.8,16*sc/2.8,14*sc/2.8,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a1a1a';
    ctx.beginPath(); ctx.ellipse(ox,oy,18*sc/2.8,14*sc/2.8,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ox,oy-20*sc/2.8,12*sc/2.8,10*sc/2.8,0,0,Math.PI*2); ctx.fill();
    // Red eyes (4 pairs)
    const eyeY=oy-22*sc/2.8;
    [[-10,-4],[10,-4],[-5,1],[5,1]].forEach(([ex,ey])=>{
      ctx.fillStyle='#ff2200'; ctx.beginPath();
      ctx.arc(ox+ex*sc/2.8,eyeY+ey*sc/2.8,3*sc/2.8,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#ff6644'; ctx.beginPath();
      ctx.arc(ox+ex*sc/2.8,eyeY+ey*sc/2.8-1*sc/2.8,1.5*sc/2.8,0,Math.PI*2); ctx.fill();
    });
    // 8 Legs — alternating walk pose
    ctx.strokeStyle='#0a0a0a'; ctx.lineWidth=Math.max(2,Math.round(3*sc/2.8));
    const legDirs=[[-1,-1],[-1,0],[-1,1],[-1,2],[1,-1],[1,0],[1,1],[1,2]];
    for(let li=0;li<8;li++){
      const [side,row]=legDirs[li];
      const lx=ox+side*15*sc/2.8;
      const ly=oy+row*8*sc/2.8;
      const kick=(fi+(li%2))*((li%2===0)?1:-1);
      const ex=ox+side*(38+kick*6)*sc/2.8;
      const ey=oy+row*10*sc/2.8+(li%2===fi?4:-4)*sc/2.8;
      // Mid joint
      const mx=(lx+ex)/2+side*5*sc/2.8;
      const my=(ly+ey)/2-6*sc/2.8;
      ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(mx,my); ctx.lineTo(ex,ey); ctx.stroke();
    }
    // Hourglass pattern on abdomen
    ctx.fillStyle='#cc1100';
    ctx.beginPath(); ctx.ellipse(ox,oy+2*sc/2.8,5*sc/2.8,8*sc/2.8,0,0,Math.PI*2); ctx.fill();
    // HP bar
    drawHPBar(this.x, this.y-this.radius*this.scale-20, this.hp/this.maxHp, 85);
    ctx.fillStyle='#888830'; ctx.font='bold 9px Courier New'; ctx.textAlign='center';
    ctx.fillText('🕷 ARANHA BOSS', this.x, this.y-this.radius*this.scale-24);
    ctx.textAlign='left';
  }
}
