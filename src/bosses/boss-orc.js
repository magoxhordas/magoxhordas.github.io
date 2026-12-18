// Chefe Orc (BossOrc).
// ═══════════════════════════════════════════════════════
const ORC_HIT_MS=520;   // 9 quadros do soco
class BossOrc {
  constructor(wave){
    this.x=MXWorld.w/2; this.y=220;
    this.hp=400+wave*80; this.maxHp=this.hp;
    this.speed=22+wave*1.5; this.damage=30+wave*3;
    this.radius=34; this.xpVal=60+wave*10;
    this.dead=false; this.frameIdx=0; this.frameTick=0; this.dir='down';
    this.scale=2.2; this.type='boss_orc';
    this.orcEscala=1.6;   // a arte nova tem 64px de quadro; 1.6 casa com o tamanho antigo
    this.phase=Math.random()*Math.PI*2;
    this.chargeTimer=0; this.chargeTarget=null; this.isCharging=false;
    this.chargeSpeed=0; this.chargeCd=4000; this.chargeCdTimer=0;
    // Ataque basico: soco de perto. A investida cobre a distancia; o corpo
    // a corpo antes so' tinha o dano de encostar.
    this.hitCd=2000; this.hitTimer=1600; this.hitAnim=0; this.hitAcertou=false;
    this.hitAlcance=this.radius+34;
    this.flashTimer=0;
  }
  update(dt,px,py){
    if(globalThis.MXDuels?.step(this,dt,px,py))return;
    this.chargeCdTimer-=dt*1000;
    if(this.chargeCdTimer<=0&&!this.isCharging&&this.hitAnim<=0){
      this.isCharging=true; this.chargeTimer=500;
      this.chargeTarget={x:px,y:py};
      this.chargeSpeed=this.speed*5;
      this.chargeCdTimer=this.chargeCd;
    }
    if(this.isCharging){
      this.chargeTimer-=dt*1000;
      const dx=this.chargeTarget.x-this.x, dy=this.chargeTarget.y-this.y, d=Math.hypot(dx,dy);
      if(d>2&&this.chargeTimer>0){
        this.x+=(dx/d)*this.chargeSpeed*dt;
        this.y+=(dy/d)*this.chargeSpeed*dt;
      } else { this.isCharging=false; }
    } else {
      const dx=px-this.x,dy=py-this.y,d=Math.hypot(dx,dy);
      if(d>1&&this.hitAnim<=0){this.x+=(dx/d)*this.speed*dt;this.y+=(dy/d)*this.speed*dt;}
    }
    // Ataque basico: soco. O dano sai quando o punho estende, so' em quem
    // esta no arco da frente, e ele fica parado durante o golpe.
    if(this.hitTimer>0) this.hitTimer-=dt*1000;
    if(this.hitAnim>0){
      this.hitAnim-=dt*1000;
      const prog=1-Math.max(0,this.hitAnim)/ORC_HIT_MS;
      if(!this.hitAcertou&&prog>=0.78){   // o punho so estende no fim
        this.hitAcertou=true;
        const face=this.dir==='left'?Math.PI:this.dir==='right'?0:
                   this.dir==='up'?-Math.PI/2:Math.PI/2;
        const alvos=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>p&&!p.dead);
        for(const pl of alvos){
          if(Math.hypot(pl.x-this.x,pl.y-this.y)>this.hitAlcance+pl.radius) continue;
          // Colado no alvo nao existe 'frente': atan2 de um vetor quase
          // nulo oscila e o arco rejeitaria quem ele esta pisando.
          if(Math.hypot(pl.x-this.x,pl.y-this.y)>this.radius*0.7){
            let da=Math.atan2(pl.y-this.y,pl.x-this.x)-face;
            da=Math.atan2(Math.sin(da),Math.cos(da));
            if(Math.abs(da)>1.1) continue;
          }
          pl.takeDmg(this.damage*0.75);
        }
        spawnParts(this.x+Math.cos(face)*26,this.y+Math.sin(face)*26,'#c8b070',9,55);
      }
    } else if(this.hitTimer<=0&&!this.isCharging&&
              Math.hypot(px-this.x,py-this.y)<this.hitAlcance+18){
      // Nao existe animacao de golpe de costas, entao com o jogador atras
      // dele o soco simplesmente nao sai: ele continua andando ate virar.
      const mdx=px-this.x, mdy=py-this.y;
      const paraCima=Math.abs(mdy)>Math.abs(mdx)*1.15&&mdy<0;
      const podeGolpear=!paraCima||(window.OrcSprites&&window.OrcSprites.temGolpe('up'));
      if(podeGolpear){ this.hitAnim=ORC_HIT_MS; this.hitAcertou=false; this.hitTimer=this.hitCd; }
      else this.hitTimer=260;            // tenta de novo assim que ele virar
    }
    this.x=Math.max(30,Math.min(MXWorld.w-30,this.x));
    this.y=Math.max(205,Math.min(MXWorld.h-30,this.y));
    // Direcao pelo movimento REAL, nas 4 direcoes. Antes so' havia
    // left/right e apenas durante a investida, entao os quadros de
    // frente e de costas do sprite nunca eram usados.
    if(this.hitAnim<=0){               // congela a mira durante o soco
      const mdx=px-this.x, mdy=py-this.y;
      if(Math.abs(mdx)>Math.abs(mdy)*1.15) this.dir=mdx<0?'left':'right';
      else if(Math.abs(mdy)>1) this.dir=mdy<0?'up':'down';
    }
    this.frameTick+=dt*1000;
    if(this.frameTick>150){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
    if(this.flashTimer>0)this.flashTimer-=dt*1000;
  }
  takeDmg(a){
    this.hp-=a; this.flashTimer=120;
    spawnParts(this.x,this.y,'#ff8844',6,50);
    if(this.hp<=0){
      this.dead=true; kills+=5;
      // Big coin burst — each carries XP
      const xpEach=Math.floor(this.xpVal/5);
      spawnCoin(this.x,this.y,xpEach);
      spawnCoin(this.x+15,this.y-5,xpEach);
      spawnCoin(this.x-15,this.y-5,xpEach);
      spawnCoin(this.x,this.y-10,xpEach);
      spawnCoin(this.x+8,this.y+5,xpEach);
      spawnParts(this.x,this.y,'#ff4400',20,90);
      spawnParts(this.x,this.y,'#ffdd00',15,70);
      // Boss drops guaranteed loot
      const bossLoot=['semente_trigo','semente_tomate','semente_erva','madeira','pedra'];
      for(let bi=0;bi<3;bi++){
        const item=bossLoot[Math.floor(Math.random()*bossLoot.length)];
        globalInventory[item]=(globalInventory[item]||0)+1;
        spawnLootFlyAnim(this.x+(Math.random()-0.5)*40,this.y,item);
      }
      showInvNotif('Boss derrotado! +3 itens coletados!');
      savePersistentData();
    }
  }
  draw(t){
    // Ground shadow
    ctx.fillStyle='rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+this.radius*0.7,this.radius*1.3,this.radius*0.4,0,0,Math.PI*2); ctx.fill();
    // Boss glow aura
    const pulse=0.7+0.3*Math.sin(t*0.004+this.phase);
    const ag=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,60*pulse);
    ag.addColorStop(0,'rgba(255,60,0,0.22)'); ag.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=ag; ctx.fillRect(this.x-65,this.y-65,130,130);
    // Flash on hit
    if(this.flashTimer>0){ ctx.save(); ctx.globalAlpha=this.flashTimer/120*0.6; ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    // Sprite — arte real em assets/bosses/orc/, com o grid antigo de reserva.
    const fi=this.frameIdx, fl=this.dir==='right';
    let desenhou=false;
    if(window.OrcSprites){
      // Ancora na linha da SOMBRA, nao em y+radius: o grid antigo tinha
      // linhas transparentes na base e ficava ~11px acima da propria
      // ancora. A arte nova encosta de verdade, entao usa o mesmo chao
      // onde a sombra e desenhada.
      const pes=this.y+this.radius*0.7;
      if(this.hitAnim>0&&window.OrcSprites.temGolpe(this.dir)){
        // o soco: os 9 quadros do ataque basico ao longo da animacao.
        // O temGolpe protege o caso de costas: sem quadros, o desenho
        // falharia e ele voltaria ao sprite antigo no meio da luta.
        const p=1-Math.max(0,this.hitAnim)/ORC_HIT_MS;
        const q=Math.min(window.OrcSprites.N_HIT-1,Math.floor(p*window.OrcSprites.N_HIT));
        desenhou=window.OrcSprites.desenhar(ctx,this.x,pes,this.dir,'hit',q,this.orcEscala,fl);
      }else if(this.isCharging){
        // a investida usa os quadros do Salto Esmagador, do inicio ao fim
        const p=1-Math.max(0,this.chargeTimer)/500;
        const q=Math.min(window.OrcSprites.N_ATK-1,Math.floor(p*window.OrcSprites.N_ATK));
        desenhou=window.OrcSprites.desenhar(ctx,this.x,pes,this.dir,'atk',q,this.orcEscala,fl);
      }else{
        const andando=(this._ultimoX!==this.x||this._ultimoY!==this.y);
        const q=Math.floor(t/window.OrcSprites.WALK_MS);
        desenhou=window.OrcSprites.desenhar(ctx,this.x,pes,this.dir,
                 andando?'walk':'idle',q,this.orcEscala,fl);
      }
      this._ultimoX=this.x; this._ultimoY=this.y;
    }
    if(!desenhou) drawSpriteAt(ORC_DOWN[fi%3],PAL_ORC,this.x,this.y+this.radius,fl,this.scale);
    // Boss HP bar (wide)
    drawHPBar(this.x,this.y-this.radius*this.scale-18,this.hp/this.maxHp,80);
    // BOSS label
    ctx.fillStyle='#ff4400'; ctx.font='bold 9px Courier New'; ctx.textAlign='center';
    ctx.fillText('⚠ BOSS ORC',this.x,this.y-this.radius*this.scale-22);
    ctx.textAlign='left';
  }
}
