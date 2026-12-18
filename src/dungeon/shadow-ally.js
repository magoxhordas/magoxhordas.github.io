// ═══════════════════════════════════════════════════════
// SHADOW ALLY CLASS — para o modo dungeon
// ═══════════════════════════════════════════════════════
class ShadowAlly {
  constructor(bossEntity, bossRar){
    this.name = bossEntity.name || 'Sombra';
    this.rarity = bossRar.id;
    this.color = bossRar.color;
    this.x = bossEntity.x; this.y = bossEntity.y;
    const hpBase = bossEntity.maxHp || 300;
    this.hp = Math.round(hpBase * 0.35 * bossRar.hpMult);
    this.maxHp = this.hp;
    this.dmg = Math.round(15 * bossRar.hpMult);
    this.speed = 1.5 + bossRar.scaleMult * 0.3;
    this.radius = Math.round((bossEntity.r || 20) * 0.7);
    this.sc = (bossEntity.sc || 1.5) * 0.65;
    this.scale = this.sc; // FIX: drawShadowAllies (horda) usa sa.scale — sem o alias dava NaN no gradient
    this.sprFn = bossEntity.sprFn;
    this.palFn = bossEntity.palFn;
    this.atkCd = 900; this.atkTimer = 400;
    this.dir = 'down'; this.frameIdx = 0; this.frameTick = 0;
    this.phase = Math.random()*Math.PI*2;
    this.dead = false;
    this.floatOff = 0;
    // Respawn system
    this._respawnOnDeath = false;
    this._runRef = null;
    this._respawning = false;
  }
  update(dt, owner, entities){
    if(this.dead){
      // Respawn após 60s se run ainda ativa
      if(this._respawnOnDeath && !this._respawning){
        this._respawning = true;
        const self = this;
        setTimeout(()=>{
          const dng = self._runRef;
          if(!dng || !dng.running) return; // run terminou
          // Revive próximo ao jogador
          self.dead = false;
          self._respawning = false;
          self.hp = Math.round(self.maxHp * 0.6);
          self.x = owner.x + (Math.random()-0.5)*80;
          self.y = owner.y + (Math.random()-0.5)*80;
          dng._parts(self.x, self.y, self.color, 20, 70);
          dng._msg(`🌑 ${self.name} retornou das sombras!`, 2500);
          updateShadowHUD();
        }, 60000);
        if(this._runRef) this._runRef._msg(`🌑 ${this.name} dissipou-se — retorna em 60s`, 2500);
      }
      return;
    }
    const dx=owner.x-this.x, dy=owner.y-this.y;
    const ownerDist=Math.hypot(dx,dy);
    let target=null, minD=240;
    for(const e of entities){
      if(e.dead||e._shadowBound) continue;
      const d=Math.hypot(e.x-this.x,e.y-this.y);
      if(d<minD){minD=d;target=e;}
    }
    if(target && ownerDist<340){
      const tdx=target.x-this.x, tdy=target.y-this.y, td=Math.hypot(tdx,tdy);
      if(td>28){ this.x+=(tdx/td)*this.speed*(dt/16.67); this.y+=(tdy/td)*this.speed*(dt/16.67);
        if(Math.abs(tdx)>Math.abs(tdy)) this.dir=tdx>0?'right':'left'; else this.dir=tdy>0?'down':'up';
      } else {
        this.atkTimer-=dt;
        if(this.atkTimer<=0){ this.atkTimer=this.atkCd; target.hp-=this.dmg; target.flash=250;
          if(target.hp<=0){
            // FIX: kill da sombra passa pelo mesmo fluxo do jogador —
            // dá moedas e, se for boss, também é ressuscitado como sombra
            if(typeof DNG!=='undefined' && DNG._applyKill && DNG.running!==undefined){ DNG._applyKill(target, null, this.dmg); }
            else target.dead=true;
          }
        }
      }
    } else if(ownerDist>80){
      this.x+=(dx/ownerDist)*(this.speed*0.75)*(dt/16.67);
      this.y+=(dy/ownerDist)*(this.speed*0.75)*(dt/16.67);
    }
    this.floatOff = Math.sin(Date.now()*0.003+this.phase)*3;
    this.frameTick+=dt; if(this.frameTick>220){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
  }
  draw(ctx2, camX, camY, ts){
    if(this.dead||!this.sprFn) return;
    const sx=Math.floor(this.x-camX), sy=Math.floor(this.y-camY+this.floatOff);
    if(!isFinite(sx)||!isFinite(sy)) return;
    // Sombra no chão + brilho suave da cor
    ctx2.save();
    ctx2.globalAlpha=0.4;
    ctx2.fillStyle='#05030c';
    ctx2.beginPath(); ctx2.ellipse(sx,sy+this.radius*this.sc*0.92,this.radius*1.2,this.radius*0.35,0,0,Math.PI*2); ctx2.fill();
    ctx2.globalAlpha=0.20+0.08*Math.sin(ts*0.004+this.phase);
    const gg=ctx2.createRadialGradient(sx,sy+this.radius*this.sc*0.8,2,sx,sy+this.radius*this.sc*0.8,this.radius*2);
    gg.addColorStop(0,this.color); gg.addColorStop(1,'rgba(0,0,0,0)');
    ctx2.fillStyle=gg;
    ctx2.beginPath(); ctx2.ellipse(sx,sy+this.radius*this.sc*0.8,this.radius*2,this.radius*0.7,0,0,Math.PI*2); ctx2.fill();
    ctx2.restore();
    // Silhueta escura sólida com CONTORNO NEON (4 direções)
    const spr=this.sprFn(); const fi=this.frameIdx;
    const sprArr=spr[fi%spr.length]||spr[0];
    const rimPal={}, corePal={};
    for(const k in this.palFn()){ rimPal[k]=this.color; corePal[k]='#0d0818'; }
    const flip=this.dir==='right';
    const baseY=sy+this.radius;
    ctx2.save(); ctx2.globalAlpha=0.9;
    drawSpriteAt(sprArr,rimPal,sx-1.6,baseY,flip,this.sc);
    drawSpriteAt(sprArr,rimPal,sx+1.6,baseY,flip,this.sc);
    drawSpriteAt(sprArr,rimPal,sx,baseY-1.6,flip,this.sc);
    drawSpriteAt(sprArr,rimPal,sx,baseY+1.6,flip,this.sc);
    ctx2.restore();
    drawSpriteAt(sprArr,corePal,sx,baseY,flip,this.sc);
    // Uma única chama de alma discreta sobre a cabeça
    const fw=((ts*0.0018)+this.phase)%1;
    ctx2.globalAlpha=(1-fw)*0.75;
    ctx2.fillStyle=this.color;
    const fh=sy-this.radius*this.sc-2-fw*7;
    ctx2.fillRect(sx-1.5,fh,3,4-fw*2);
    ctx2.globalAlpha=1;
    // HP bar
    const bw=Math.round(32*this.sc);
    ctx2.fillStyle='rgba(0,0,0,0.7)'; ctx2.fillRect(sx-bw/2,sy-this.radius*this.sc-14,bw,5);
    ctx2.fillStyle=this.color; ctx2.fillRect(sx-bw/2,sy-this.radius*this.sc-14,bw*(this.hp/this.maxHp),5);
    ctx2.font='bold 10px Courier New'; ctx2.fillStyle=this.color; ctx2.textAlign='center';
    ctx2.fillText(this.name,sx,sy-this.radius*this.sc-18); ctx2.textAlign='left';
  }
}

// ═══════════════════════════════════════════════════════
// SISTEMA DE UPGRADE E FUSÃO DAS SOMBRAS
// ═══════════════════════════════════════════════════════
