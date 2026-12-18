// ═══════════════════════════════════════════════════════
// BOSS SKELETON — wave 4 — Esqueleto Gigante com Machado
// Reutiliza PAL_SKELETON + SKL_DOWN, escala maior + machado desenhado
// Habilidade especial: Golpe Giratório AoE a cada ~4s
// ═══════════════════════════════════════════════════════
class BossSkeleton {
  constructor(wave){
    this.x=MXWorld.w/2; this.y=220;
    this.hp=350+wave*70; this.maxHp=this.hp;
    this.speed=24+wave*1.2; this.damage=28+wave*2.5;
    this.radius=32; this.xpVal=55+wave*9;
    this.dead=false; this.frameIdx=0; this.frameTick=0; this.dir='down';
    this.scale=2.6; this.type='boss_skel';
    this.phase=Math.random()*Math.PI*2;
    this.flashTimer=0;
    // Axe spin ability
    this.spinCd=4000; this.spinTimer=this.spinCd;
    this.isSpinning=false; this.spinDur=0;
    this.axeAngle=0;
  }
  update(dt,px,py){
    if(globalThis.MXDuels?.step(this,dt,px,py))return;
    // Movement — track player
    const dx=px-this.x, dy=py-this.y, d=Math.hypot(dx,dy);
    const spd=this.isSpinning?this.speed*0.3:this.speed;
    if(d>1){this.x+=(dx/d)*spd*dt; this.y+=(dy/d)*spd*dt;}
    this.x=Math.max(32,Math.min(MXWorld.w-32,this.x));
    this.y=Math.max(205,Math.min(MXWorld.h-30,this.y));
    if(Math.abs(dx)>Math.abs(dy)) this.dir=dx>0?'right':'left';
    // Spin timer
    this.spinTimer-=dt*1000;
    if(this.spinTimer<=0&&!this.isSpinning){
      this.isSpinning=true; this.spinDur=900;
      spawnParts(this.x,this.y,'#c8c8d0',10,65);
      spawnLevelUpNotice(this.x,this.y-30,'💀 GOLPE!',0);
    }
    if(this.isSpinning){
      this.spinDur-=dt*1000;
      this.axeAngle+=dt*12; // fast spin
      if(this.spinDur<=0){
        this.isSpinning=false; this.spinTimer=this.spinCd;
        // AoE hit — hurt players within 85px
        const allPl=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
        for(const pl of allPl) if(Math.hypot(pl.x-this.x,pl.y-this.y)<85) pl.takeDmg(this.damage*0.75);
        spawnParts(this.x,this.y,'#e8e4cc',14,80);
      }
    } else {
      this.axeAngle+=dt*1.5;
    }
    // Frame animation
    this.frameTick+=dt*1000;
    if(this.frameTick>160){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
    if(this.flashTimer>0) this.flashTimer-=dt*1000;
  }
  takeDmg(a){
    this.hp-=a; this.flashTimer=110;
    spawnParts(this.x,this.y,'#d8d4c0',4,40);
    if(this.hp<=0){
      this.dead=true; kills+=4;
      const each=Math.floor(this.xpVal/6);
      for(let i=0;i<6;i++) spawnCoin(this.x+(Math.random()-0.5)*40,this.y+(Math.random()-0.5)*25,each);
      spawnParts(this.x,this.y,'#e8e4cc',18,85);
      spawnParts(this.x,this.y,'#cc8830',12,65);
    }
  }
  draw(t){
    // Shadow
    ctx.fillStyle='rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+this.radius*.7,this.radius*1.2,this.radius*.38,0,0,Math.PI*2); ctx.fill();
    // Eerie cold aura — blue/white
    const pulse=0.65+0.35*Math.sin(t*0.003+this.phase);
    const ag=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,60*pulse);
    ag.addColorStop(0,'rgba(160,180,255,0.20)'); ag.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=ag; ctx.fillRect(this.x-65,this.y-65,130,130);
    // Spin AoE indicator ring when spinning
    if(this.isSpinning){
      const ring=ctx.createRadialGradient(this.x,this.y,60,this.x,this.y,85);
      ring.addColorStop(0,'rgba(200,200,230,0.0)'); ring.addColorStop(0.7,'rgba(200,200,230,0.25)'); ring.addColorStop(1,'rgba(200,200,230,0.0)');
      ctx.fillStyle=ring; ctx.fillRect(this.x-90,this.y-90,180,180);
    }
    // Hit flash
    if(this.flashTimer>0){
      ctx.save(); ctx.globalAlpha=this.flashTimer/110*.6;
      ctx.fillStyle='#bbccff'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2); ctx.fill(); ctx.restore();
    }
    // Sprite — use SKL_DOWN with PAL_SKELETON at bigger scale
    const fi=this.frameIdx, fl=this.dir==='right';
    drawSpriteAt(SKL_DOWN[fi%3], PAL_SKELETON, this.x, this.y+this.radius, fl, this.scale);
    // ── Machado (axe) pixel art drawn around boss ──
    const axeR = this.isSpinning ? 62 : 28;
    const axeAng = this.axeAngle;
    const ax=this.x+Math.cos(axeAng)*axeR;
    const ay=this.y+Math.sin(axeAng)*axeR;
    ctx.save(); ctx.translate(ax,ay); ctx.rotate(axeAng+Math.PI/4);
    // Handle
    ctx.fillStyle='#7a4818'; ctx.fillRect(-2,-22,4,32);
    ctx.fillStyle='#9a6030'; ctx.fillRect(-1,-22,2,32);
    // Blade body
    ctx.fillStyle='#c8c8d8'; ctx.fillRect(-10,-24,18,14);
    ctx.fillStyle='#e8e8f0'; ctx.fillRect(-8,-26,14,8);
    ctx.fillStyle='#a8a8c0'; ctx.fillRect(-12,-22,6,10); // back weight
    // Edge highlight
    ctx.fillStyle='#ffffff'; ctx.fillRect(-8,-26,10,2);
    // Pommel
    ctx.fillStyle='#cc8820'; ctx.fillRect(-3,10,6,5);
    ctx.restore();
    // HP bar
    drawHPBar(this.x, this.y-this.radius*this.scale-20, this.hp/this.maxHp, 82);
    ctx.fillStyle='#aabbff'; ctx.font='bold 9px Courier New'; ctx.textAlign='center';
    ctx.fillText('💀 ESQUELETO BOSS', this.x, this.y-this.radius*this.scale-24);
    ctx.textAlign='left';
  }
}

// ═══════════════════════════════════════════════════════
