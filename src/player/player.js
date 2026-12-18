// ═══════════════════════════════════════════════
// PLAYER CLASS — o herói: movimento, ataques, vida, níveis e desenho
// ═══════════════════════════════════════════════
function drawFrozenPlayerCube(pl,t,medidas){
  const meia=Math.max(9,Math.round(medidas?.meia??23));
  const alto=Math.round(medidas?.alto??34);
  const baixo=Math.round(medidas?.baixo??19);
  const x=Math.round(pl.x),top=Math.round(pl.y-alto),bottom=Math.round(pl.y+baixo);
  const left=x-meia,right=x+meia,depth=Math.max(4,Math.round(meia*.39));
  const pulse=0.72+0.18*Math.sin(t*0.012+(pl.idx||0));
  const shimmer=((t*0.045)%58)-18;
  ctx.save();
  // Brilho frio atrás do personagem, mantendo o herói visível dentro do gelo.
  const raioBrilho=meia*1.65;
  const glow=ctx.createRadialGradient(x,pl.y-5,3,x,pl.y-5,raioBrilho);
  glow.addColorStop(0,'rgba(205,250,255,0.24)');
  glow.addColorStop(1,'rgba(80,205,255,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-raioBrilho,top-16,raioBrilho*2,(bottom-top)+depth+32);

  // Face frontal translúcida.
  ctx.globalAlpha=0.34;
  ctx.fillStyle='#74dfff';
  ctx.fillRect(left,top,right-left,bottom-top);
  // Tampa e lateral dão volume de cubo, sem esconder o personagem.
  ctx.globalAlpha=0.42;
  ctx.fillStyle='#c9f8ff';
  ctx.beginPath();
  ctx.moveTo(left,top); ctx.lineTo(left+depth,top-depth);
  ctx.lineTo(right+depth,top-depth); ctx.lineTo(right,top); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#45b9e8';
  ctx.beginPath();
  ctx.moveTo(right,top); ctx.lineTo(right+depth,top-depth);
  ctx.lineTo(right+depth,bottom-depth); ctx.lineTo(right,bottom); ctx.closePath(); ctx.fill();

  // Contorno luminoso e quinas pixeladas.
  ctx.globalAlpha=0.8*pulse; ctx.strokeStyle='#dffcff'; ctx.lineWidth=2;
  ctx.shadowBlur=10; ctx.shadowColor='#63dcff';
  ctx.strokeRect(left,top,right-left,bottom-top);
  ctx.beginPath();
  ctx.moveTo(left,top); ctx.lineTo(left+depth,top-depth); ctx.lineTo(right+depth,top-depth);
  ctx.lineTo(right,top); ctx.lineTo(right+depth,top-depth);
  ctx.lineTo(right+depth,bottom-depth); ctx.lineTo(right,bottom); ctx.stroke();
  ctx.shadowBlur=0;
  ctx.globalAlpha=0.95; ctx.fillStyle='#efffff';
  [[left-2,top-2],[right-2,top-2],[left-2,bottom-2],[right-2,bottom-2],
   [left+depth-2,top-depth-2],[right+depth-2,top-depth-2]].forEach(([px,py])=>ctx.fillRect(px,py,5,5));

  // Rachaduras e reflexo que percorre o cubo enquanto o tempo de gelo passa.
  ctx.globalAlpha=0.58; ctx.strokeStyle='#eaffff'; ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(left+4,top+11); ctx.lineTo(left+13,top+18); ctx.lineTo(left+8,top+27);
  ctx.moveTo(right-5,bottom-9); ctx.lineTo(right-14,bottom-17); ctx.lineTo(right-9,bottom-27);
  ctx.stroke();
  ctx.globalAlpha=0.28;
  ctx.fillStyle='#ffffff';
  ctx.beginPath();
  ctx.moveTo(left+shimmer,top+2); ctx.lineTo(left+shimmer+7,top+2);
  ctx.lineTo(left+shimmer+25,bottom-2); ctx.lineTo(left+shimmer+18,bottom-2);
  ctx.closePath(); ctx.fill();

  // Gelo acumulado na base e pequenos fragmentos flutuantes.
  ctx.globalAlpha=0.9; ctx.fillStyle='#a9efff';
  ctx.fillRect(left-3,bottom-3,12,5); ctx.fillRect(left+10,bottom-5,9,7);
  ctx.fillRect(right-18,bottom-4,10,6); ctx.fillRect(right-7,bottom-2,13,4);
  for(let i=0;i<5;i++){
    const a=t*0.0025+i*1.27;
    const px=x+Math.cos(a)*(meia*1.17+i%2*5),py=pl.y-7+Math.sin(a)*(meia*1.09+i%3*3);
    ctx.globalAlpha=0.45+0.1*(i%3); ctx.fillRect(Math.round(px),Math.round(py),i%2?3:2,i%2?3:2);
  }
  ctx.restore();
}

class Player {
  constructor(idx){
    this.idx=idx||0;
    this.x = this.idx===0 ? W/2-50 : W/2+50;
    this.y=H*0.72;
    this.radius=16;
    // Apply class stats
    const cid = this.idx===0 ? selectedClass.p1 : selectedClass.p2;
    this.classId = cid;
    const cd = CLASS_DEFS[cid];
    const d=DIFF[difficulty];
    const baseHp = Math.round(cd.baseHp * (d.playerHp/100));
    this.hp=baseHp; this.maxHp=baseHp;
    this.speed=cd.baseSpd; this.dmg=cd.baseDmg;
    this.atkCd=cd.baseAtk; this.atkTimer=0;
    this.range=cd.baseRange; this.multiShot=cd.baseMulti;
    if(cid==='warrior'||cid==='viking') this.range=Math.min(this.range,125); // melee: engaja perto
    this.xp=0; this.xpToNext=20; this.level=1;
    this.inv=false; this.invT=0; this.chipT=0;
    this.dir='down'; this.frameIdx=0; this.frameTick=0;
    this.isCasting=false; this.castTimer=0; this.castMaxTimer=280;
    this.isMoving=false; this.lastAngle=0;
    this.weapTimers=[0,0,0];
    this.dead=false;
    this._revivesLeft=0;
    // Class ability state
    this.abilityTimer=0;    // cooldown tracker
    this.berserkActive=false; this.berserkTimer=0; this.berserkDur=5000; this.lifeSteal=0.15;
    this.slowDur=1200;
    this.fireDur=800;
    this.plasmaChain=cd.basePlasmaChain||1;
    this.baseCrit=cd.baseCrit||0;
    this.dmgReduce=0;
    this.shopEffects={lastDamageAt:performance.now()};
    this.instantFreeze=false;
    this.frozen=false; this.frozenTimer=0; this.freezeFx=null;
    // Dash
    const dashCdByClass={mage:2200,warrior:2600,archer:1800,viking:2000,necromancer:2100};
    this._dashCd=0; this._dashMaxCd=dashCdByClass[this.classId]||2500;
    this._dashActive=false; this._dashTimer=0;
    this._dashVx=0; this._dashVy=0;
    this._dashAfterImages=[];
    if(this.classId==='necromancer')NecromancerSystem.initializePlayer(this);
  }

  update(dt, el){
    if(this.dead) return;
    CampProgressionSystem.updatePlayer(this,performance.now());
    if(typeof updateBlessingEffects==='function') updateBlessingEffects(this,dt);
    updateCampaignShopEffects(this,dt);
    if(this.frozen){
      this.frozenTimer=Math.max(0,(this.frozenTimer||0)-dt*1000);
      this.isMoving=false; this.isCasting=false; this._dashActive=false;
      if(this.frozenTimer<=0){
        this.frozen=false; this.freezeFx=null;
        spawnParts(this.x,this.y,'#bdefff',7,34);
      }else{
        if(this.idx===0) _updateDashBar(this);
        return;
      }
    }
    let dx=0,dy=0;
    if(this.idx===0){
      if(typeof GameSettings!=='undefined'){
        if(GameSettings.isActionDown('moveLeft',keys)) dx-=1;
        if(GameSettings.isActionDown('moveRight',keys)) dx+=1;
        if(GameSettings.isActionDown('moveUp',keys)) dy-=1;
        if(GameSettings.isActionDown('moveDown',keys)) dy+=1;
      }else{
        if(keys['a']||keys['A']) dx-=1;
        if(keys['d']||keys['D']) dx+=1;
        if(keys['w']||keys['W']) dy-=1;
        if(keys['s']||keys['S']) dy+=1;
      }
      // P1 also uses arrows when single player
      if(gameMode===1){
        if(keys['ArrowLeft'])  dx-=1;
        if(keys['ArrowRight']) dx+=1;
        if(keys['ArrowUp'])    dy-=1;
        if(keys['ArrowDown'])  dy+=1;
      }
    } else {
      if(keys['ArrowLeft'])  dx-=1;
      if(keys['ArrowRight']) dx+=1;
      if(keys['ArrowUp'])    dy-=1;
      if(keys['ArrowDown'])  dy+=1;
    }
    ({dx,dy}=normalizeCampaignMovementVector(dx,dy));
    /* Toque: soma a intencao analogica a' do teclado. O vetor ja' vem
       normalizado com magnitude 0..1, e a linha de baixo multiplica por
       this.speed — entao meio curso do polegar da' meia velocidade sem
       nenhuma regra nova de gameplay. So' o jogador 1 recebe o toque. */
    if(this.idx===0&&typeof InputManager!=='undefined'&&InputManager.combinarMovimento)
      ({dx,dy}=InputManager.combinarMovimento(dx,dy));
    this._moveDx=dx;this._moveDy=dy;

    // ── Dash cooldown tick ──
    if(this._dashCd>0) this._dashCd=Math.max(0,this._dashCd-dt*1000);
    // ── Dash active movement ──
    if(this._dashActive){
      this._dashTimer-=dt*1000;
      this.x+=this._dashVx*dt; this.y+=this._dashVy*dt;
      this.x=Math.max(38,Math.min(MXWorld.w-38,this.x));
      this.y=Math.max(205,Math.min(MXWorld.h-24,this.y));
      // After-image trail
      if(Math.random()<0.7) this._dashAfterImages.push({x:this.x,y:this.y,dir:this.dir,frameIdx:this.frameIdx,alpha:0.55,life:200});
      // Invincible during dash
      this.inv=true; this.invT=Math.max(this.invT,this._dashTimer);
      if(this._dashTimer<=0){
        this._dashActive=false;
        this.inv=false; this.invT=0;
        spawnParts(this.x,this.y,'#6688ff',8,45);
      }
      // Update after-images
      for(const ai of this._dashAfterImages){ ai.life-=dt*1000; ai.alpha=Math.max(0,ai.alpha-dt*2); }
      this._dashAfterImages=this._dashAfterImages.filter(ai=>ai.life>0);
      // Update dash bar
      _updateDashBar(this);
      return; // skip normal movement while dashing
    }
    // Webbed — slowed to 35% speed
    if(this.webbed){
      this.webbedTimer-=dt*1000;
      if(this.webbedTimer<=0) this.webbed=false;
    }
    if(this.slowed){
      this.slowTimer-=dt*1000;
      if(this.slowTimer<=0) this.slowed=false;
    }
    // Veneno do Escorpiao. Corre no relogio do JOGO, junto da lentidao: com
    // prazo em Date.now() ele expirava sozinho com o jogo pausado.
    if(this.venenoT>0) this.venenoT-=dt*1000;
    const objectiveMove=typeof campaignObjectives!=='undefined'?campaignObjectives.movementMultiplier(this):1;
    const threatSlow=1-consumirLentidaoDeAmeaca(this);
    const comboMove=typeof ComboSystem!=='undefined'?ComboSystem.bonusMovimento(this):0;
    const moveMult=(this._rvSnare>MXWorld.elapsed ? .62 : 1)*(this.webbed?0.32:(this.slowed?0.55:1))*CampProgressionSystem.movementMultiplier(this)*objectiveMove*threatSlow*(1+comboMove)*(1+(window.getBlessingMoveBonus?.(this)||0));
    this.x+=dx*this.speed*moveMult*dt; this.y+=dy*this.speed*moveMult*dt;
    this.x=Math.max(38,Math.min(MXWorld.w-38,this.x));
    this.y=Math.max(205,Math.min(MXWorld.h-24,this.y));
    this.isMoving=(Math.abs(dx)>1e-4||Math.abs(dy)>1e-4);
    // Fisica em 360 graus, sprite em 4: escolhe pelo eixo dominante.
    if(typeof InputManager!=='undefined'&&InputManager.direcaoVisual)
      this.dir=InputManager.direcaoVisual(dx,dy,this.dir);
    else if(dx<0) this.dir='left'; else if(dx>0) this.dir='right';
    else if(dy<0) this.dir='up'; else if(dy>0) this.dir='down';
    // Update dash bar
    if(this.idx===0) _updateDashBar(this);

    this.frameTick+=dt*1000;
    if(this.isCasting){
      this.castTimer-=dt*1000;
      if(this.castTimer<=0){this.isCasting=false;this.frameIdx=0;}
      else this.frameIdx=Math.floor(this.castTimer/120)%2+3;
    } else if(this.isMoving){
      // Animacao suave: ciclo de 4 passos (passo/apoio/passo/apoio) a 110ms
      if(this.frameTick>110){this.frameTick=0;this._walkStep=((this._walkStep||0)+1)%4;}
      this.frameIdx=[1,0,2,0][this._walkStep||0];
    } else { this.frameIdx=0; this._walkStep=0; }

    if(this.inv){this.invT-=dt*1000;if(this.invT<=0)this.inv=false;}
    if(this.chipT>0)this.chipT-=dt*1000;
    this.atkTimer-=dt*1000;
    let manualAttack=false,manualTarget=null;
    const manualMode=this.idx===0&&typeof GameSettings!=='undefined'&&!GameSettings.autoAttack;
    if(manualMode&&this.atkTimer<=0&&GameSettings.hasManualAttack('campaign')){
      const aim=GameSettings.consumeManualAttack('campaign');
      if(aim){
        manualTarget={x:aim.x,y:aim.y,_manualAim:true,dead:true};
        manualAttack=true;
      }
    }
    const attackAllowed=this.idx!==0||typeof GameSettings==='undefined'||GameSettings.autoAttack||manualAttack;
    // One visual target lookup per wind-up. The hit still chooses its own
    // target on the original simulation tick.
    if(this.atkTimer>135||!attackAllowed||this.atkTimer<=0)this._rvReady=null;
    else if(!this.isCasting&&this._rvReady==null){
      const aim=this.findNearest(el);
      this._rvReady=aim?Math.atan2(aim.y-this.y,aim.x-this.x):false;
    }
    if(this.atkTimer<=0&&attackAllowed){
      const tgt=manualTarget||this.findNearest(el);
      if(tgt){
        const proc=notifyCampaignShopAttack(this,tgt,this.dmg);
        const objectiveCd=typeof campaignObjectives!=='undefined'?campaignObjectives.cooldownDurationMultiplier(this):1;
        const comboSpeed=typeof ComboSystem!=='undefined'?ComboSystem.bonusVelocidadeAtaque(this):0;
        const cdBasico=Math.max(120,this.atkCd/((1+getCampaignShopAttackSpeedBonus(this))*(1+comboSpeed))*proc*objectiveCd);
        if(typeof ComboSystem!=='undefined')ComboSystem.abrirEvento(this,null,cdBasico,'player_weapon');
        this.fireAt(tgt);MXCombat.cast(this,tgt);this.atkTimer=cdBasico;
      }
    }
    this.updateArrowQueue(dt);
    const ws=this.idx===0?weaponSlots:weaponSlots2;
    for(let i=0;i<3;i++){
      const w=ws[i]; if(!w) continue;
      this.weapTimers[i]-=dt*1000;
      const def=WEAPON_DEFS[w.type];
      if(!def||def.classId!==this.classId)continue;
      if(w.berserkTimer>0)w.berserkTimer=Math.max(0,w.berserkTimer-dt*1000);
      const cd=campaignWeaponCooldown(def,w.rarity,this,w);
      if(this.weapTimers[i]<=0&&attackAllowed){
        const weaponTarget=manualTarget||nearestWeaponTargets(this,el,def.range,1)[0];
        if(weaponTarget){
          this._runAttackEventId=typeof RunStats!=='undefined'?RunStats.createAttackEvent(this.idx||0):null;
          const proc=notifyCampaignShopAttack(this,weaponTarget,campaignWeaponDamage(def,w.rarity),w);
          if(typeof ComboSystem!=='undefined')ComboSystem.abrirEvento(this,w,cd*proc,'player_weapon');
          const attacked=def.attack(this,el,w.rarity,manualTarget,w);
          if(attacked===false&&typeof ComboSystem!=='undefined')w._comboEventId=0;
          this.weapTimers[i]=attacked===false?Math.min(280,cd*.25):cd*proc;
        }
      }
    }
  }

  findNearest(list){
    let best=null,md=this.range;
    const all=allTargets(list);
    for(const e of all){if(e.dead)continue;const d=Math.hypot(e.x-this.x,e.y-this.y);if(d<md){md=d;best=e;}}
    return best;
  }

  fireAt(tgt){
    this._runAttackEventId=typeof RunStats!=='undefined'?RunStats.createAttackEvent(this.idx||0):null;
    const angle=Math.atan2(tgt.y-this.y,tgt.x-this.x);
    this.lastAngle=angle;
    const skinAttack=typeof getHeroSkinAttackColors==='function'
      ?getHeroSkinAttackColors()
      :{primary:null,secondary:null,themed:false};

    if(this.classId==='necromancer'){
      NecromancerSystem.basicAttack(this,tgt,{spawnProjectile:(x,y,a,dmg,owner,weapon,opts)=>{const projectile=new CampaignWeaponProj(x,y,a,dmg,owner,weapon,opts);projs.push(projectile);return projectile;}});
      spawnParts(this.x,this.y-12,skinAttack.primary||'#70d98b',5,42);
      this.isCasting=true;this.castTimer=300;this.castMaxTimer=300;
    } else if(this.classId==='archer'){
      // Archer: fires ArrowProj (homing). multiShot means extra sequential arrows
      // with a small staggered delay — stored in pendingArrows queue
      const shots=1+(this.multiShot||0);
      // Fire first arrow immediately
      const a1=new ArrowProj(this.x,this.y,tgt,this.dmg,this);
      a1.comboEventId=this._comboEventoAtual||0;
      projs.push(a1);
      spawnParts(this.x,this.y-10,skinAttack.primary||'#22ff88',4,40);
      // Queue extra shots with delay
      if(shots>1){
        if(!this._arrowQueue) this._arrowQueue=[];
        for(let i=1;i<shots;i++){
          this._arrowQueue.push({delay:i*120, tgt, dmg:this.dmg,attackEventId:this._runAttackEventId,comboEventId:this._comboEventoAtual||0});
        }
      }
      this.isCasting=true; this.castTimer=280; this.castMaxTimer=280;
    } else if(this.classId==='warrior'||this.classId==='viking'){
      // ── Guerreiro: talho frontal de espada · Viking: giro de machado 360° ──
      const isViking=this.classId==='viking';
      const meleeR=(isViking?95:110)*(1+(isViking?(getCampaignShopEffect(this).meleeArea||0):0));
      const arc=Math.PI*0.95;
      const targets=allTargets(enemies);
      let hits=0;
      for(const e of targets){
        if(e.dead) continue;
        const d=Math.hypot(e.x-this.x,e.y-this.y);
        if(d>meleeR+(e.radius||12)) continue;
        if(!isViking){
          const ea=Math.atan2(e.y-this.y,e.x-this.x);
          let diff=ea-angle; while(diff>Math.PI)diff-=Math.PI*2; while(diff<-Math.PI)diff+=Math.PI*2;
          if(Math.abs(diff)>arc/2) continue;
        }
        if(isViking&&hits===0) triggerVikingWarCry(this);
        const dmg=(typeof applyCardCrit==='function')?applyCardCrit(this,this.dmg,e):this.dmg;
        const before=Number(e.hp)||0;e._lastDamageOwner=this;e._lastDamageSource='direct';e._runStatsAttackEventId=this._runAttackEventId;e.takeDmg(dmg);
        if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(this._comboEventoAtual||0,{critico:dmg>this.dmg+0.001});
        const effective=typeof RunStats!=='undefined'
          ?RunStats.recordDamage({playerIndex:this.idx||0,hpBefore:before,hpAfter:Number(e.hp)||0,amount:dmg,sourceType:'direct',sourceId:this.classId,sourceName:'Ataque básico',targetType:e.type||'enemy',attackEventId:this._runAttackEventId})
          :Math.max(0,before-(Number(e.hp)||0));
        emitCampaignCombatImpact(this,e,null,effective,this._runAttackEventId,angle);
        hits++;
        // efeito de classe: viking sempre (roubo de vida); guerreiro até 2 focos de fogo por golpe
        if(isViking||hits<=2) applyClassHitEffect({owner:this,dmg},e);
        else window.notifyBlessingHit?.(this,e,dmg);
      }
      const meleeColor=skinAttack.primary||(isViking?'#ffcc44':'#ff8a50');
      meleeAnims.push(new MeleeAnim(isViking?'axe':'sword', this.x, this.y, angle, meleeR, meleeColor));
      if(isViking&&hits>0) spawnParts(this.x,this.y,skinAttack.secondary||'#ffcc44',6,45);
      this.isCasting=true; this.castTimer=isViking?340:260; this.castMaxTimer=this.castTimer;
    } else {
      // Mage: spread multishot (original behaviour)
      const sp=Math.PI/10, n=1+(this.multiShot||0);
      const c=skinAttack.primary||'#cc66ff';
      for(let i=0;i<n;i++){
        const proj=new Proj(this.x,this.y,angle-(n-1)*sp/2+i*sp,this.dmg,c,skinAttack.secondary);
        proj.owner=this;
        proj._runAttackEventId=this._runAttackEventId;
        proj.comboEventId=this._comboEventoAtual||0;
        proj.radius*=1+(getCampaignShopEffect(this).magicArea||0);
        const projectileSpeed=1+(this.cardEffects?.projectileSpeed||0);
        proj.vx*=projectileSpeed; proj.vy*=projectileSpeed;
        projs.push(proj);
      }
      spawnParts(this.x,this.y-14,c,5,50);
      this.isCasting=true; this.castTimer=320; this.castMaxTimer=320;
    }
  }

  updateArrowQueue(dt){
    if(!this._arrowQueue||this._arrowQueue.length===0) return;
    const remaining=[];
    for(const entry of this._arrowQueue){
      entry.delay-=dt*1000;
      if(entry.delay<=0){
        if(entry.tgt._manualAim||!entry.tgt.dead){
          const a=new ArrowProj(this.x,this.y,entry.tgt,entry.dmg,this);
          a._runAttackEventId=entry.attackEventId||this._runAttackEventId||null;
          a.comboEventId=entry.comboEventId||0;
          projs.push(a);
          const skinAttack=typeof getHeroSkinAttackColors==='function'?getHeroSkinAttackColors():null;
          spawnParts(this.x,this.y-10,skinAttack?.primary||'#22ff88',3,35);
        }
      } else {
        remaining.push(entry);
      }
    }
    this._arrowQueue=remaining;
  }

  takeDmg(a,continuous){
    const antes=this.hp;
    const result=campaignDamageSystem.damagePlayer(this,a,continuous);
    const sofrido=Math.max(0,antes-this.hp);
    if(sofrido>0)this._rvHurt=.16;
    if(typeof ComboSystem!=='undefined'){
      if(sofrido>0)ComboSystem.notificarDanoRecebido(this,sofrido,this.maxHp);
      if(this.dead)ComboSystem.notificarMorte(this);
    }
    if(typeof CombatJuiceSystem!=='undefined'&&sofrido>0){
      CombatJuiceSystem.danoNoJogador({
        x:this.x,y:this.y,quantidade:sofrido,vidaMaxima:this.maxHp,
        angulo:Number.isFinite(this._ultimaDirecaoDano)?this._ultimaDirecaoDano:undefined,
      });
      CombatJuiceSystem.checarVidaCritica(this,this.hp,this.maxHp);
    }
    return result;
  }

  updateAbility(dt){
    if(this.abilityTimer>0){
      const cdBoost=this.cardEffects?.abilityCd||0;
      const shopCd=getCampaignShopEffect(this).cooldownReduction||0;
      const objectiveRecovery=typeof campaignObjectives!=='undefined'?campaignObjectives.cooldownRecoveryMultiplier(this):1;
      this.abilityTimer-=dt*1000*(1+cdBoost+shopCd/(1-Math.min(.45,shopCd)))*objectiveRecovery;
    }
    if(this.berserkActive){
      this.berserkTimer-=dt*1000;
      if(this.berserkTimer<=0){ this.berserkActive=false; }
    }
  }

  gainXP(a){
    const actual=a*(this.xpGainMult||1);
    if(typeof RunStats!=='undefined')RunStats.recordXP({playerIndex:this.idx||0,amount:actual,level:this.level});
    this.xp+=actual;
    while(this.xp>=this.xpToNext){
      this.xp-=this.xpToNext;
      this.xpToNext=Math.floor(this.xpToNext*1.35);
      this.level++;
      // Auto-apply level-up buffs — no screen, no state conflict
      applyLevelUpBuff(this);
      spawnLevelUpNotice(this.x, this.y, this.level, this.idx);
    }
  }

  draw(t){
    if(this.dead){if(gameMode===2)MXActors.fallen(ctx,this,MXAnimation.pose(this));return;}
    if(this.inv&&!this.frozen&&MXWorld.cfg.flash){
      ctx.save();ctx.strokeStyle='#ebf4ffa0';ctx.lineWidth=1.2;ctx.beginPath();
      ctx.ellipse(this.x,this.y-6,21,26,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    // Shadow
    ctx.fillStyle='rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+14,16,5,0,0,Math.PI*2); ctx.fill();
    // Berserk glow for viking
    if(this.berserkActive){
      ctx.save(); ctx.globalAlpha=0.35+0.15*Math.sin(t*0.01);
      ctx.fillStyle='#ff6600'; ctx.beginPath(); ctx.arc(this.x,this.y,24,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    // Direction + sprite set — IDENTICAL to original
    let direction='down', flipX=false;
    if(this.dir==='up') direction='up';
    else if(this.dir==='left') direction='side';
    else if(this.dir==='right'){direction='side'; flipX=true;}
    // Estado do heroi para a arte em PNG: conjurar tem prioridade sobre andar.
    // castTimer decresce de castMaxTimer ate 0 -> progresso 0..1 percorre o golpe.
    let heroState='idle', heroArg=0;
    if(this.isCasting){
      heroState='atk';
      heroArg=1-Math.max(0,Math.min(1,this.castTimer/(this.castMaxTimer||1)));
    } else if(this.isMoving) heroState='walk';
    const pose=MXAnimation.pose(this);
    // Aim the artwork at the same target as the cast, without steering movement.
    if(pose.state==='dash'||pose.land>0||pose.prepare>0||((this.isCasting||pose.recover>0)&&Number.isFinite(this.lastAngle))){
      const angle=pose.state==='dash'||pose.land>0?pose.dashAngle:pose.prepare>0?this._rvReady:this.lastAngle;
      const side=Math.abs(Math.cos(angle))>.7071;
      direction=side?'side':Math.sin(angle)<0?'up':'down';
      flipX=side&&Math.cos(angle)>0;
    }
    if(heroState==='walk'){heroState='walkFrame';heroArg=pose.frame;}
    const heroVisual=getHeroVisual(this.classId,direction,this.frameIdx,null,null,heroState,heroArg);
    const sprites=heroVisual.frames;
    const fi=Math.min(this.frameIdx, sprites.length-1);
    // Animacao suave: bob ao andar, respiracao parado, pop ao conjurar.
    // O supersampling 2x permite meio-pixel: o movimento fica fluido.
    const feetY=this.y+14;
    let bobY=0, sclX=1, sclY=1;
    MXAnimation.aura(ctx,this,t,pose);
    if(MXWorld.cfg.motion){ bobY=0; }
    else if(this.isCasting){ sclX=1.02; sclY=.99; }
    else if(this.isMoving){
      const ph=((this._walkStep||0)+Math.min(1,this.frameTick/110))*Math.PI/2;
      bobY=-Math.abs(Math.sin(ph))*1.6;
    } else { sclY=1+0.018*Math.sin(t*0.004+(this.idx||0)*2); }
    ctx.save();
    ctx.translate(this.x, feetY); ctx.scale(sclX, sclY); ctx.translate(-this.x, -feetY);
    const heroRendered=MXAnimation.draw(ctx,this,feetY+bobY,pose,t,flipX,direction,heroArg)
      ||drawHeroVisual(heroVisual,this.x,feetY+bobY,flipX);
    if(!heroRendered){
      this._ultimoQuadroHeroi=null;
      drawSpriteAt(sprites[fi],heroVisual.pal,this.x,feetY+bobY,flipX,1);
    }else{
      const frameSize=heroVisual.imgFrame||HERO_IMG_FRAME;
      this._ultimoQuadroHeroi={img:heroVisual.img,w:frameSize,h:frameSize,flip:flipX,
        dx:Math.round(this.x-frameSize/2),dy:Math.round((feetY+bobY)-(heroVisual.imgFeet||HERO_IMG_FEET)),
        cx:this.x,feetY,sclX,sclY};
    }
    ctx.restore();
    if(this.isCasting&&typeof drawHeroSkinAttackEffect==='function'){
      const attackProgress=Math.max(0,Math.min(1,1-this.castTimer/(this.castMaxTimer||280)));
      drawHeroSkinAttackEffect(ctx,this.x,this.y,{progress:attackProgress,direction:this.dir,scale:1});
    }
    if(this.frozen&&this.freezeFx==='iceCube') drawFrozenPlayerCube(this,t);
    if(this.webbed){
      ctx.save(); ctx.translate(this.x,this.y-4);
      ctx.strokeStyle='rgba(225,242,236,0.9)'; ctx.lineWidth=1;
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*19,Math.sin(a)*13); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0,0,11,7,0,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    // P2 indicator
    if(this.idx===1){
      ctx.save(); ctx.globalAlpha=0.28; ctx.fillStyle='#0088ff';
      ctx.beginPath(); ctx.arc(this.x,this.y,20,0,Math.PI*2); ctx.fill(); ctx.restore();
      ctx.fillStyle='#44aaff'; ctx.font='bold 8px Courier New'; ctx.textAlign='center';
      ctx.fillText('P2',this.x,this.y-40); ctx.textAlign='left';
    }
    const dashPct=this._dashCd<=0?1:Math.max(0,1-this._dashCd/this._dashMaxCd);
    if(gameMode===2&&dashPct<1)drawDashCooldownBar(this.x,this.y-43,dashPct,44);
    if(gameMode===2)drawHPBar(this.x,this.y-36,this.hp/this.maxHp,44);
  }

  _getPal(){
    return getHeroVisual(this.classId,'down',0).pal;
  }
}
