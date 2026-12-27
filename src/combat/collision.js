// Colisões da partida: projéteis contra inimigos, chefes, objetivos e jogadores.
const enemyCollisionGrid=new SpatialHash(64);
const enemyCollisionCandidates=[];

function nearbyEnemies(x,y,radius){
  return enemyCollisionGrid.queryRange(x,y,Math.max(0,radius||0),enemyCollisionCandidates);
}

function hitCampaignObjectiveWithProjectile(p,target){
  if(!p||p.dead||!target||target.dead)return false;
  if(p.isCampaignWeaponProj&&p.hitTargets?.has(target))return false;
  if(Math.hypot(p.x-target.x,p.y-target.y)>=p.radius+(target.radius||0))return false;
  const owner=p.owner||player;
  const damage=typeof applyCardCrit==='function'?applyCardCrit(owner,p.dmg,target,p.weapon||null):p.dmg;
  const beforeHp=Number(target.hp)||0;
  target._lastDamageOwner=owner;
  target.takeDmg(damage);
  const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:owner?.idx||0,hpBefore:beforeHp,hpAfter:Number(target.hp)||0,amount:damage,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||owner?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||p.weapon?.type||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'objective',attackEventId:p._runAttackEventId||owner?._runAttackEventId||null}):Math.max(0,beforeHp-Number(target.hp||0));
  emitCampaignCombatImpact(owner,target,p.weapon||null,effective,p._runAttackEventId||owner?._runAttackEventId||null,
    Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1));
  if(owner?.classId==='necromancer')NecromancerSystem.onProjectileHit(p,target,damage);
  if(p.isCampaignWeaponProj){
    p.hitTargets.add(target);markEnemyWeaponStatus(target,p.weapon);
    p.weapon.damageDone=(p.weapon.damageDone||0)+effective;
    applyClassHitEffect({owner,dmg:damage,weapon:p.weapon},target);
  }else{
    applyClassHitEffect(p,target);
    markEnemyWeaponStatus(target,p.weapon||p.element||'physical');
  }
  const canContinue=p.isCampaignWeaponProj&&p.pierce>0;
  if(canContinue)p.pierce--;else p.dead=true;
  if(typeof CombatJuiceSystem==='undefined')spawnParts(target.x,target.y,p.color||'#f0d080',5,34);
  return true;
}

function collide(){
  enemyCollisionGrid.rebuild(enemies,e=>e.x,e=>e.y,e=>e.radius||0);
  const allPlayers=[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>!p.dead);
  // Enemy projectiles vs players (skip friendly pet projs)
  for(const p of projs){
    if(p.dead) continue;
    if(!p.isFriendly && (p instanceof EnemyProj||p instanceof HomingFireball||p instanceof WebShotProj||p instanceof AcidShotProj)){
      if(MXWorld.props.some(o=>!o.dead&&o.type==='ruin'&&Math.abs(o.x-p.x)<o.radius&&MXWorld.dist(o,p)<o.radius)){
        p.dead=true;spawnParts(p.x,p.y,'#efc597',3,23);continue;
      }
      if(campaignObjectives.hitSurvivorWithProjectile(p))continue;
      const allPl=[player,...(gameMode===2&&player2?[player2]:[])].filter(pl=>!pl.dead);
      for(const pl of allPl) if(p.hitPlayer(pl)) break;
      continue;
    }
    if(p.isFriendly){
      // Friendly pet projectiles only hit normal enemies, NOT bosses
      for(const e of nearbyEnemies(p.x,p.y,p.radius)){
        if(e.dead) continue;
        if(Math.hypot(p.x-e.x,p.y-e.y)<p.radius+e.radius){ const before=Number(e.hp)||0;e._lastDamageOwner=player;e._lastDamageSource='pet';e._runStatsAttackEventId=null;e.takeDmg(p.dmg);if(typeof RunStats!=='undefined')RunStats.recordDamage({playerIndex:0,hpBefore:before,hpAfter:Number(e.hp)||0,amount:p.dmg,sourceType:'pet',sourceId:activePetId||'pet',sourceName:PET_DEFS[activePetId]?.name||'Pet',targetType:e.type||'enemy'});p.dead=true; spawnParts(e.x,e.y,p.color||'#ff6622',4,28); break; }
      }
      continue;
    }
    if(p.dead) continue;
    // Player projectiles hit normal enemies
    for(const e of nearbyEnemies(p.x,p.y,p.radius)){
      if(e.dead) continue;
      if(p.isCampaignWeaponProj&&p.hitTargets.has(e))continue;
      if(Math.hypot(p.x-e.x,p.y-e.y)<p.radius+e.radius){
        const dmgMult = e.frozen ? 1.5 : 1.0;
        let projectileDamage=p.dmg*dmgMult;
        if(p.isCampaignWeaponProj&&p.opts.bossBonus&&e.type?.startsWith('boss'))projectileDamage*=1+p.opts.bossBonus;
        if(p.isCampaignWeaponProj&&p.opts.frozenCrit&&e.frozen)projectileDamage*=1+p.opts.frozenCrit;
        const finalDmg = typeof applyCardCrit==='function' ? applyCardCrit(p.owner||player, projectileDamage, e, p.weapon||null) : projectileDamage;
        const owner=p.owner||player,beforeHp=Number(e.hp)||0;
        e._lastDamageOwner=owner;e._lastDamageSource=p.isCampaignWeaponProj?'weapon':'direct';e._runStatsAttackEventId=p._runAttackEventId||owner?._runAttackEventId||null;
        if(p.isCampaignWeaponProj)e._lastRunWeapon=p.weapon?.type||'';
        if(owner?.classId==='necromancer')e._lastNecroWeapon=p.weapon?.type||'';
        e.takeDmg(finalDmg);
        if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{critico:finalDmg>projectileDamage+0.001});
        const runSourceName=p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||p.weapon?.type||'Arma'):'Ataque básico';
        const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:owner?.idx||0,hpBefore:beforeHp,hpAfter:Number(e.hp)||0,amount:finalDmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||owner?.classId||'basic',sourceName:runSourceName,rarity:p.weapon?.rarity||'unknown',targetType:e.type||'enemy',attackEventId:e._runStatsAttackEventId}):Math.max(0,beforeHp-Number(e.hp||0));
        emitCampaignCombatImpact(owner,e,p.weapon||null,effective,e._runStatsAttackEventId,
          Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1));
        if(p.owner?.classId==='necromancer')NecromancerSystem.onProjectileHit(p,e,finalDmg);
        if(p.isCampaignWeaponProj)markEnemyWeaponStatus(e,p.weapon);
        if(p.isCampaignWeaponProj){
          p.weapon.damageDone=(p.weapon.damageDone||0)+effective;p.hitTargets.add(e);
          applyClassHitEffect({owner:p.owner,dmg:finalDmg,weapon:p.weapon},e);
          if(p.opts.slow){applyWeaponSlow(e,p.opts.slow.pct,p.opts.slow.duration,p.owner);if(p.opts.iceHits){e.weaponIceHits=(e.weaponIceHits||0)+1;if(e.weaponIceHits>=p.opts.iceHits&&!e.freezeImmune){e.weaponIceHits=0;e.frozen=true;e.frozenTimer=p.owner.classId==='archer'?700:800;e._lastWeaponOwner=p.owner;}}}
          if(p.opts.poison)applyWeaponPoison(e,p.owner,p.weapon,p.opts.poison.dps,p.opts.poison.duration,p.opts.poison.maxStacks);
          if(p.opts.burn)applyWeaponBurn(e,p.owner,p.weapon,p.opts.burn.dps,p.opts.burn.duration);
          if(p.opts.explode)weaponBurst(p.owner,enemies,e.x,e.y,p.opts.explode,p.weapon,p.dmg*(p.opts.explodeMult||.35),p.color);
          if(p.opts.ricochet>0){const next=allTargets(enemies).filter(x=>x&&!x.dead&&!p.hitTargets.has(x)&&Math.hypot(x.x-e.x,x.y-e.y)<150)[0];if(next){p.target=next;p.homing=true;p.opts.ricochet--;p.dmg*=p.opts.ricochetMult||.6;p.angle=Math.atan2(next.y-p.y,next.x-p.x);p.vx=Math.cos(p.angle)*p.speed;p.vy=Math.sin(p.angle)*p.speed;}}
        }
        if(!p.isCampaignWeaponProj)applyClassHitEffect(p, e);
        const ricochetContinues=p.isCampaignWeaponProj&&p.homing&&p.target&&!p.target.dead&&!p.hitTargets.has(p.target);
        if(p.isCampaignWeaponProj&&(p.pierce>0||ricochetContinues)){if(p.pierce>0)p.pierce--;}
        else p.dead=true;
        break;
      }
    }
    // Objetivos usam a mesma rota de projéteis, sem entrar em kills, almas ou cadáveres.
    if(!p.dead&&!(p instanceof BeaconArrow)&&!(p instanceof BallistaBolt)){
      for(const target of (typeof campaignObjectiveTargets==='function'?campaignObjectiveTargets():[])){
        if(hitCampaignObjectiveWithProjectile(p,target))break;
      }
    }
    // Runas e rituais absorvem o impacto e podem ser destruídos por qualquer classe.
    if(!p.dead&&typeof BossModifierSystem!=='undefined'&&BossModifierSystem.acertarObjetos(p.x,p.y,p.radius||4,p.dmg||10)){
      if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
    // Player projectiles hit bosses
    if(!p.dead&&bossOrc&&!bossOrc.dead&&Math.hypot(p.x-bossOrc.x,p.y-bossOrc.y)<p.radius+bossOrc.radius){
      const dmg=typeof applyCardCrit==='function'?applyCardCrit(p.owner||player,p.dmg,bossOrc,p.weapon||null):p.dmg;
      const before=bossOrc.hp;bossOrc._lastDamageOwner=p.owner||player;bossOrc.takeDmg(dmg);if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{}); const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:(p.owner||player)?.idx||0,hpBefore:before,hpAfter:Number(bossOrc.hp)||0,amount:dmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||(p.owner||player)?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'boss',attackEventId:p._runAttackEventId||null}):Math.max(0,before-Number(bossOrc.hp||0)); emitCampaignCombatImpact(p.owner||player,bossOrc,p.weapon||null,effective,p._runAttackEventId||null,Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1)); if(p.owner?.classId==='necromancer'){NecromancerSystem.onBossDamaged(p.owner,bossOrc,before,bossOrc.hp);NecromancerSystem.onProjectileHit(p,bossOrc,dmg);} if(p.isCampaignWeaponProj){markEnemyWeaponStatus(bossOrc,p.weapon);p.weapon.damageDone=(p.weapon.damageDone||0)+effective;applyClassHitEffect({owner:p.owner,dmg,weapon:p.weapon},bossOrc);}else applyClassHitEffect(p,bossOrc); if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
    if(!p.dead&&bossSkel&&!bossSkel.dead&&Math.hypot(p.x-bossSkel.x,p.y-bossSkel.y)<p.radius+bossSkel.radius){
      const dmg=typeof applyCardCrit==='function'?applyCardCrit(p.owner||player,p.dmg,bossSkel,p.weapon||null):p.dmg;
      const before=bossSkel.hp;bossSkel._lastDamageOwner=p.owner||player;bossSkel.takeDmg(dmg);if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{}); const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:(p.owner||player)?.idx||0,hpBefore:before,hpAfter:Number(bossSkel.hp)||0,amount:dmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||(p.owner||player)?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'boss',attackEventId:p._runAttackEventId||null}):Math.max(0,before-Number(bossSkel.hp||0)); emitCampaignCombatImpact(p.owner||player,bossSkel,p.weapon||null,effective,p._runAttackEventId||null,Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1)); if(p.owner?.classId==='necromancer'){NecromancerSystem.onBossDamaged(p.owner,bossSkel,before,bossSkel.hp);NecromancerSystem.onProjectileHit(p,bossSkel,dmg);} if(p.isCampaignWeaponProj){markEnemyWeaponStatus(bossSkel,p.weapon);p.weapon.damageDone=(p.weapon.damageDone||0)+effective;applyClassHitEffect({owner:p.owner,dmg,weapon:p.weapon},bossSkel);}else applyClassHitEffect(p,bossSkel); if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
    if(!p.dead&&bossSpider&&!bossSpider.dead&&Math.hypot(p.x-bossSpider.x,p.y-bossSpider.y)<p.radius+bossSpider.radius){
      const dmg=typeof applyCardCrit==='function'?applyCardCrit(p.owner||player,p.dmg,bossSpider,p.weapon||null):p.dmg;
      const before=bossSpider.hp;bossSpider._lastDamageOwner=p.owner||player;bossSpider.takeDmg(dmg);if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{}); const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:(p.owner||player)?.idx||0,hpBefore:before,hpAfter:Number(bossSpider.hp)||0,amount:dmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||(p.owner||player)?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'boss',attackEventId:p._runAttackEventId||null}):Math.max(0,before-Number(bossSpider.hp||0)); emitCampaignCombatImpact(p.owner||player,bossSpider,p.weapon||null,effective,p._runAttackEventId||null,Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1)); if(p.owner?.classId==='necromancer'){NecromancerSystem.onBossDamaged(p.owner,bossSpider,before,bossSpider.hp);NecromancerSystem.onProjectileHit(p,bossSpider,dmg);} if(p.isCampaignWeaponProj){markEnemyWeaponStatus(bossSpider,p.weapon);p.weapon.damageDone=(p.weapon.damageDone||0)+effective;applyClassHitEffect({owner:p.owner,dmg,weapon:p.weapon},bossSpider);}else applyClassHitEffect(p,bossSpider); if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
    if(!p.dead&&bossMajor&&!bossMajor.dead&&!(typeof BossModifierSystem!=='undefined'&&BossModifierSystem.chefeOculto(bossMajor))&&Math.hypot(p.x-bossMajor.x,p.y-bossMajor.y)<p.radius+(bossMajor.radius||36)){
      const dmg=typeof applyCardCrit==='function'?applyCardCrit(p.owner||player,p.dmg,bossMajor,p.weapon||null):p.dmg;
      const before=bossMajor.hp;bossMajor._lastDamageOwner=p.owner||player;bossMajor.takeDmg(dmg);if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{}); const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:(p.owner||player)?.idx||0,hpBefore:before,hpAfter:Number(bossMajor.hp)||0,amount:dmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||(p.owner||player)?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'boss',attackEventId:p._runAttackEventId||null}):Math.max(0,before-Number(bossMajor.hp||0)); emitCampaignCombatImpact(p.owner||player,bossMajor,p.weapon||null,effective,p._runAttackEventId||null,Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1)); if(p.owner?.classId==='necromancer'){NecromancerSystem.onBossDamaged(p.owner,bossMajor,before,bossMajor.hp);NecromancerSystem.onProjectileHit(p,bossMajor,dmg);} if(p.isCampaignWeaponProj){markEnemyWeaponStatus(bossMajor,p.weapon);p.weapon.damageDone=(p.weapon.damageDone||0)+effective;applyClassHitEffect({owner:p.owner,dmg,weapon:p.weapon},bossMajor);}else applyClassHitEffect(p,bossMajor); if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
    if(!p.dead&&petBoss&&!petBoss.dead&&!petBoss.tamed&&Math.hypot(p.x-petBoss.x,p.y-petBoss.y)<p.radius+petBoss.radius){
      const dmg=typeof applyCardCrit==='function'?applyCardCrit(p.owner||player,p.dmg,petBoss,p.weapon||null):p.dmg;
      const before=petBoss.hp;
      petBoss._lastDamageOwner=p.owner||player;
      petBoss.takeDmg(dmg);
      if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(p.comboEventId||0,{});
      const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:(p.owner||player)?.idx||0,hpBefore:before,hpAfter:Number(petBoss.hp)||0,amount:dmg,sourceType:p.isCampaignWeaponProj?'weapon':'direct',sourceId:p.weapon?.type||(p.owner||player)?.classId||'basic',sourceName:p.isCampaignWeaponProj?(WEAPON_DEFS[p.weapon?.type]?.name||'Arma'):'Ataque básico',rarity:p.weapon?.rarity||'unknown',targetType:'boss',attackEventId:p._runAttackEventId||null}):Math.max(0,before-Number(petBoss.hp||0));
      emitCampaignCombatImpact(p.owner||player,petBoss,p.weapon||null,effective,p._runAttackEventId||null,
        Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1));
      if(p.owner?.classId==='necromancer'){
        NecromancerSystem.onBossDamaged(p.owner,petBoss,before,petBoss.hp);
        NecromancerSystem.onProjectileHit(p,petBoss,dmg);
      }
      if(p.isCampaignWeaponProj){
        markEnemyWeaponStatus(petBoss,p.weapon);
        p.weapon.damageDone=(p.weapon.damageDone||0)+effective;
        applyClassHitEffect({owner:p.owner,dmg,weapon:p.weapon},petBoss);
      }else{
        markEnemyWeaponStatus(petBoss,{type:{mage:'ice',warrior:'fire',archer:'electric',viking:'blood',necromancer:'shadow'}[p.owner?.classId]||'physical'});
        applyClassHitEffect(p,petBoss);
      }
      if(!p.isCampaignWeaponProj||p.pierce<=0)p.dead=true;else p.pierce--;
    }
  }
  // Enemies vs players — with iceBarrier slow-on-contact
  for(const e of enemies){
    if(e.dead) continue;
    // Espectro em fase: o jogo ja' o torna INVULNERAVEL enquanto ele esta
    // assim (ver damage-system) e o desenha a 28% de opacidade, que le como
    // intangivel. Mas o contato continuava machucando: por 1 segundo a cada
    // 3 ele batia sem poder ser revidado. As duas metades da mecanica
    // discordavam; atravessar agora vale para os dois lados.
    if(e.parado||(e.isSpecter&&e.phased)||e._emergeUntil>MXWorld.elapsed||globalThis.MXBestiario?.semToque(e)||globalThis.MXGregos?.semToque(e)) continue;
    for(const pl of allPlayers){
      if(Math.hypot(pl.x-e.x,pl.y-e.y)<pl.radius+e.radius){
        if(pl._dashActive&&e.damage>0){pl.takeDmg(e.damage);continue;}
        if(pl.takeDmg(e.damage)>0)globalThis.MXBonus?.espinhos(pl,e,e.damage);
        // Veneno do Escorpiao Obsidiana. A bandeira poison/isScorpion existia
        // na configuracao dele e nao era lida em lugar nenhum: ele picava como
        // um inimigo comum. Renova a cada picada e continua fora de contato.
        if(e.isScorpion&&!pl.dead){
          pl.venenoT=Math.max(pl.venenoT||0,3000);
          marcarElemento(pl,'poison',3000);
          if(Math.random()<0.10) spawnParts(pl.x,pl.y-6,'#7ee06a',2,26);
        }
        // Toque de Gelo do Zumbi. A bandeira iceTouch existia na configuracao
        // dele desde sempre e nao era lida em lugar nenhum — o zumbi batia
        // como um inimigo comum. O congelamento renova a cada toque: 1,1s,
        // mais curto que os 3,2s da teia da aranha, que e' a assinatura dela,
        // e que os 2,5s do golpe do chefe de gelo. 'slowed' deixa o jogador a
        // 55% da velocidade.
        if(e.iceTouch&&!pl.dead){
          pl.slowed=true;
          pl.slowTimer=Math.max(pl.slowTimer||0,1100);
          if(Math.random()<0.12) spawnParts(pl.x,pl.y-6,'#bfe9ff',2,26);
        }
        // iceBarrier: slow attacker on contact
        if(pl.iceBarrier && !e.frozen){
          e.slowed=true; e.slowTimer=Math.max(e.slowTimer||0, 1800);
          spawnParts(pl.x,pl.y,'#aaeeff',4,25);
        }
      }
    }
  }
  if(bossOrc&&!bossOrc.dead){
    if(globalThis.MXDuels?.contact(bossOrc)!==false)for(const pl of allPlayers) if(Math.hypot(pl.x-bossOrc.x,pl.y-bossOrc.y)<pl.radius+bossOrc.radius) if(pl.takeDmg(bossOrc.damage*0.016,true)>0)globalThis.MXBonus?.espinhos(pl,bossOrc,0);
  }
  if(bossSkel&&!bossSkel.dead){
    if(globalThis.MXDuels?.contact(bossSkel)!==false)for(const pl of allPlayers) if(Math.hypot(pl.x-bossSkel.x,pl.y-bossSkel.y)<pl.radius+bossSkel.radius) if(pl.takeDmg(bossSkel.damage*0.016,true)>0)globalThis.MXBonus?.espinhos(pl,bossSkel,0);
  }
  if(bossSpider&&!bossSpider.dead){
    if(globalThis.MXDuels?.contact(bossSpider)!==false)for(const pl of allPlayers) if(Math.hypot(pl.x-bossSpider.x,pl.y-bossSpider.y)<pl.radius+bossSpider.radius) if(pl.takeDmg(bossSpider.damage*0.016,true)>0)globalThis.MXBonus?.espinhos(pl,bossSpider,0);
  }
  if(bossMajor&&!bossMajor.dead&&!(typeof BossModifierSystem!=='undefined'&&BossModifierSystem.chefeOculto(bossMajor))){
    if(globalThis.MXDuels?.contact(bossMajor)!==false)for(const pl of allPlayers) if(Math.hypot(pl.x-bossMajor.x,pl.y-bossMajor.y)<pl.radius+(bossMajor.radius||40)) if(danoChefe(bossMajor,pl,(bossMajor.damage||30)*0.016,true)>0)globalThis.MXBonus?.espinhos(pl,bossMajor,0);
  }
  // Structure projectiles (BeaconArrow, BallistaBolt) hit enemies
  for(const p of projs){
    if(p.dead) continue;
    if(!(p instanceof BeaconArrow||p instanceof BallistaBolt)) continue;
    for(const e of nearbyEnemies(p.x,p.y,p.radius)){
      if(e.dead) continue;
      if(Math.hypot(p.x-e.x,p.y-e.y)<p.radius+e.radius){ e.takeDmg(p.dmg); p.dead=true; spawnParts(e.x,e.y,'#ff8800',3,20); break; }
    }
    const bosses=[bossOrc,bossSkel,bossSpider,bossMajor,petBoss];
    for(const e of bosses){
      if(p.dead||!e||e.dead||(e===petBoss&&e.tamed)) continue;
      if(Math.hypot(p.x-e.x,p.y-e.y)<p.radius+(e.radius||0)){ e.takeDmg(p.dmg); p.dead=true; spawnParts(e.x,e.y,'#ff8800',3,20); break; }
    }
  }
  // MithrilShield intercepts enemy projectiles hitting player
  for(const s of structures){
    if(s.dead||s.type!=='shield') continue;
    for(const e of nearbyEnemies(s.x,s.y,s.radius)){
      if(e.dead) continue;
      if(Math.hypot(e.x-s.x,e.y-s.y)<s.radius+e.radius){
        s.takeDmg(e.damage*0.025);
        spawnParts(s.x,s.y,'#a0d8ff',3,20);
      }
    }
  }
  // Obstacle collision — push players and enemies out of rocks/trees
  const obstacles = structures.filter(s=>s.type==='obstacle'&&!s.dead);
  for(const obs of obstacles){
    for(const pl of allPlayers){
      const d=Math.hypot(pl.x-obs.x,pl.y-obs.y);
      if(d<pl.radius+obs.radius&&d>0){
        const push=(pl.radius+obs.radius-d)/d;
        pl.x+=(pl.x-obs.x)*push; pl.y+=(pl.y-obs.y)*push;
      }
    }
    for(const e of nearbyEnemies(obs.x,obs.y,obs.radius)){
      if(e.dead) continue;
      const d=Math.hypot(e.x-obs.x,e.y-obs.y);
      if(d<e.radius+obs.radius&&d>0){
        const push=(e.radius+obs.radius-d)/d;
        e.x+=(e.x-obs.x)*push*0.5; e.y+=(e.y-obs.y)*push*0.5;
      }
    }
  }
  for(const wb of webBlobs){
    if(wb.dead) continue;
    for(const pl of allPlayers){
      if(Math.hypot(pl.x-wb.x,pl.y-wb.y)<pl.radius+wb.radius){
        wb.dead=true;
        // Slow player (web = slowed movement)
        pl.webbed=true; pl.webbedTimer=2800;
        webPuddles.push(new WebPuddle(wb.x,wb.y));
        spawnParts(wb.x,wb.y,'#888860',6,25);
        break;
      }
    }
  }
  // Veneno em curso, do Escorpiao. Corre longe dele tambem: quem foi picado
  // leva dano ate' o efeito passar. Quem desconta o tempo e' o Player.update,
  // no relogio do jogo; aqui so' o dano. A dose por toque e' 2*0.3 porque o
  // jogo admite um toque continuo a cada 300ms (chipT) — da' 2 por segundo,
  // abaixo dos 3 da poca do Ent, que e' objetivo de onda.
  for(const pl of allPlayers){
    if(!(pl.venenoT>0)) continue;
    pl.takeDmg(2*0.3,true);
    if(Math.random()<0.06) spawnParts(pl.x,pl.y-8,'#8ae874',1,22);
  }
  // Web/toxic puddles — slow or poison players standing in them
  for(const wp of webPuddles){
    for(const pl of allPlayers){
      if(Math.hypot(pl.x-wp.x,pl.y-wp.y)<pl.radius+wp.r*0.5){
        if(wp.toxic){
          // Veneno da poca do Ent. Faltava o sinalizador de dano CONTINUO: sem
          // ele cada gota de 0,048 acionava os 600ms de invencibilidade e a
          // seguinte era bloqueada — medido, o jogador parado dentro da poca
          // por 2,5s levava 0 de dano. Com o sinalizador o jogo admite um
          // toque a cada 300ms (chipT), entao a dose por toque e' 3*0.3 para
          // dar os 3 por segundo que esta escrito aqui desde sempre.
          pl.takeDmg(3*0.3,true);
        } else {
          pl.webbed=true; pl.webbedTimer=Math.max(pl.webbedTimer||0, 1200);
        }
      }
    }
  }
  // Coins — give XP + fly animation on touch
  for(const c of coins){
    if(c.dead) continue;
    for(const pl of allPlayers){
      const pickupBonus=getCampaignShopPickupRadius(pl);
      const distance=Math.hypot(pl.x-c.x,pl.y-c.y);
      if(getCampaignShopEffect(pl).magnetPull&&distance<pl.radius+c.radius+pickupBonus+90&&distance>12){
        const pull=Math.min(10,(pickupBonus+30)*.08);c.x+=(pl.x-c.x)/Math.max(1,distance)*pull;c.y+=(pl.y-c.y)/Math.max(1,distance)*pull;
      }
      if(distance<pl.radius+c.radius+10+pickupBonus){ c.collect(pl); break; }
    }
  }
}


// ═══════════════════════════════════════════════════════
