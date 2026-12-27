// ═══════════════════════════════════════════════
// GAME LOOP — atualiza e desenha cada quadro da partida
// ═══════════════════════════════════════════════
/* O chefe saiu de cena: música, troféu e o fim da onda, da campanha ou do duelo.
   Devolve true quando a partida mudou de tela. */
function chefeCaiu(){
  // A onda pode terminar aqui, antes da atualização final das falas.
  MXEncounters.tick();
  const defeatedBossWave=wave;
  bossMajor=null;
  if(!bossRushMode&&defeatedBossWave!==CAMPAIGN_LAST_WAVE)globalThis.MXBonus?.trofeu(defeatedBossWave);
  if(typeof Audio!=='undefined'){
    Audio.playBossDefeat();
    if(!bossRushMode&&defeatedBossWave!==CAMPAIGN_LAST_WAVE)setTimeout(()=>{if(state==='playing'&&!bossMajor)Audio.playCombatMusic(currentArena||'castle');},700);
  }
  // In boss rush: trigger next boss after brief pause
  if(bossRushMode){
    spawnParts(W/2,H/2,'#ffcc44',20,120);
    spawnLevelUpNotice(W/2,H/2-40,'🏆 BOSS DERROTADO!',0);
    bossRushAgendarProximo(2000);
  }else if(defeatedBossWave===CAMPAIGN_LAST_WAVE){
    completeCampaign();
    return true;
  }else if(wave>=5&&wave%5===0){
    // Boss waves have no timer: defeating the boss is the only victory condition.
    if(endWave()) return true;
  }
  return false;
}

const projetilDaHorda=p=>!p.isFriendly&&(p instanceof EnemyProj||p instanceof HomingFireball||p instanceof WebShotProj||p instanceof AcidShotProj);
globalThis.projetilDaHorda=projetilDaHorda;

function loop(ts){
  raf=requestAnimationFrame(loop); // always requeue first

  if(state==='boss-talk'){campaignClock.reset(ts);return}
  // Enquanto o herói morre ou volta, o mundo espera (src/player/queda-e-volta.js).
  // O mesmo vale para a queda de um chefe (src/bosses/queda-dos-chefes.js) e para a ult (src/combat/ult-cena.js).
  const emCena=state==='playing'&&(MXQueda.ativa()||MXDerrota.ativa()||MXUltCena.ativa());
  if(!emCena&&state==='playing'&&maybeStartCampaignChapter(wave)) return;
  if(!emCena&&state==='playing'&&(bossMajor||petBoss||bossOrc||bossSkel||bossSpider)&&MXEncounters.check())return;

  if(state==='dead'||state==='shop'||state==='menu'||state==='endwave'||state==='paused'||state==='temple'||state==='hub'||state==='chapter'||state==='campaign-choice'||state==='ruinas'){
    campaignClock.reset(ts);
    return;
  }

  const dt=campaignClock.step(ts).seconds;
  if(typeof RunStats!=='undefined')RunStats.tick(dt*1000,{inCombat:true,transition:emCena,players:[player,player2].filter(Boolean).map(pl=>({hp:pl.hp,maxHp:pl.maxHp}))});
  lastTs=ts;
  const t=MXUltCena.relogio(MXDerrota.relogio(MXQueda.relogio(Date.now())));

  if(emCena){
    (MXQueda.ativa()?MXQueda:MXDerrota.ativa()?MXDerrota:MXUltCena).passo(dt);
    if(state!=='playing'){campaignClock.reset(ts);return;}
  }else if(state==='playing'){
    MXTempo.passa(dt*1000);
    try {
    // Modo Chefao: cobra o proximo chefe se a hora dele chegou. Fica aqui, no
    // laco, porque um setTimeout era perdido quando o jogador pausava.
    if(bossRushMode) bossRushCobrarProximo();
    removeCampaignRandomObjects();
    campaignObjectives.update(dt);
    campaignEvents.update(dt);
    if(typeof ComboSystem!=='undefined')ComboSystem.atualizar(dt);
    if(state!=='playing'){campaignClock.reset(ts);return;}
    if((bossMajor||petBoss)&&MXEncounters.check())return;
    MXRun.tick(dt);globalThis.MXGuarda?.tick(dt);
    if(state!=='playing')return;
    player.update(dt,enemies);
    clampCampaignEntity(player);
    player.updateAbility(dt);
    if(gameMode===2&&player2&&!player2.dead){ player2.update(dt,enemies); clampCampaignEntity(player2); player2.updateAbility(dt); }
    NecromancerSystem.update(dt);
    // Último Suspiro: o tempo da horda corre mais devagar que o do herói.
    const dtHorda=dt*(globalThis.MXAmuletos?.ritmo()||1);
    const scenery=corposDeCenario();
    for(const e of enemies){
      if(e._emergeUntil>MXWorld.elapsed)continue;
      campaignObjectives.applyEnemySpeed(e);
      const aggro=campaignObjectives.enemyAggroTarget(e)||globalThis.MXAmuletos?.isca(e)||NecromancerSystem.getEnemyAggroTarget(e,[player,player2])||(player.dead&&player2&&!player2.dead?player2:player);
      const goal=MXDirector.steer(e,aggro,scenery);e._alvo=aggro;
      e.update(dtHorda,goal.x,goal.y); clampCampaignEntity(e);
    }
    // Depois de TODOS andarem, pelo mesmo motivo do heroi: separar durante o
    // laco nao adianta, porque quem ja' se moveu volta a pisar no objeto.
    MXDirector.separate(enemies,dt);
    separarInimigosDoCenario();
    globalThis.MXNavio?.tick(dtHorda);globalThis.MXBestiario?.tick(dtHorda);globalThis.MXGrecia?.tick(dtHorda);globalThis.MXDevorador?.tick(dtHorda);globalThis.MXLobo?.tick(dtHorda);globalThis.MXRino?.tick(dtHorda);globalThis.MXBorralho?.tick(dtHorda);globalThis.MXBonus?.tick(dt);globalThis.MXAmuletos?.tick(dt);MXUlt.tick(dt);
    // legacy non-boss-wave bosses (waves 2-4 mini-bosses kept for feel)
    if(bossOrc&&!bossOrc.dead){ bossOrc.update(dtHorda,player.x,player.y); clampCampaignEntity(bossOrc,36); }
    if(bossSkel&&!bossSkel.dead){ bossSkel.update(dtHorda,player.x,player.y); clampCampaignEntity(bossSkel,36); }
    if(bossSpider&&!bossSpider.dead){ bossSpider.update(dtHorda,player.x,player.y); clampCampaignEntity(bossSpider,40); }
    for(const boss of [bossOrc,bossSkel,bossSpider,bossMajor,petBoss])if(boss&&!boss.dead)NecromancerSystem.updateTargetEffects(boss,dt);
    for(const wb of webBlobs) wb.update(dtHorda);
    for(const wp of webPuddles) wp.update(dt);
    for(const s of structures) s.update(dt, enemies);
    structures=structures.filter(s=>!s.dead);
    for(const p of projs)   p.update(projetilDaHorda(p)?dtHorda:dt);
    for(const p of parts)   p.update();
    for(const m of meleeAnims) m.update();
    for(const c of coins)   c.update();
    updateFirePatches(dt);
    firePatches=firePatches.filter(fp=>fp.timer>0);
    collide();
    clampCampaignEntity(player);
    if(gameMode===2&&player2&&!player2.dead) clampCampaignEntity(player2);
    for(const e of enemies) clampCampaignEntity(e);
    // Quem morre toca a própria queda; o limite só existe para uma tela inteira caindo de uma vez.
    for(const e of enemies)if(e.dead&&!e._explodiu&&MXRun.deaths.length<40&&MXCamera.visible(e)){const dura=window.InimigosNormais?.DEFS[e.type]?.nMorte?.75:.34;MXRun.deaths.push({e,ttl:dura,dura});}
    enemies=enemies.filter(e=>!e.dead);
    projs=projs.filter(p=>!p.dead);
    coins=coins.filter(c=>!c.dead);
    releaseDeadParts();
    meleeAnims=meleeAnims.filter(m=>!m.dead);
    if(bossOrc&&bossOrc.dead){MXUlt.caiu('boss_orc');bossOrc=null;}
    if(bossSkel&&bossSkel.dead){MXUlt.caiu('boss_skel');bossSkel=null;}
    if(bossSpider&&bossSpider.dead){MXUlt.caiu('spider');bossSpider=null;}
    webBlobs=webBlobs.filter(w=>!w.dead);
    webPuddles=webPuddles.filter(w=>w.timer>0);
    // O golpe fatal foi agora: a onda não termina nem nasce mais nada com o herói no chão.
    if(MXQueda.ativa())return;
    const wildPetFight=!!(petBoss&&!petBoss.dead);
    const campaignEventActive=campaignEvents.isActive();
    const campaignBossWave=!bossRushMode&&!wildPetFight&&wave>=5&&wave%5===0;
    if(!campaignBossWave&&!campaignEventActive&&!campaignObjectives.controlsWaveTimer()) waveTimer-=dt*1000;
    if(!bossRushMode&&!wildPetFight&&!campaignEventActive&&!globalThis.MXTreino?.ativo)MXSobra.tick(dt);
    // In boss rush: end wave only when boss is dead (handled in bossMajor death trigger)
    // Regular mode: end by timer
    if(!bossRushMode && !wildPetFight && !campaignBossWave && !campaignEventActive && waveTimer<=0){
      // O 'return' so' vale se a onda encerrou. Antes ele era incondicional:
      // quando endWave() saia por uma guarda — objetivo da onda ainda por
      // cumprir, ou evento aberto — este return abortava TODA a atualizacao
      // a cada quadro, e o DESENHO fica depois daqui. Os inimigos seguiam
      // andando na memoria e a tela congelava no ultimo quadro. Travado
      // assim, o objetivo nunca era cumprido: nao tinha volta.
      if(endWave()) return;
      // Objetivo pendente: segura o relogio no zero em vez de deixar correr
      // para o negativo enquanto o jogador termina o que falta.
      waveTimer=0;
    }
    // In boss rush: keep waveTimer from going negative (it's set to 999999, just reset it)
    if(bossRushMode && waveTimer<0) waveTimer=999999;
    if(!campaignEventActive&&campaignObjectives.allowNormalSpawns())spawnTimer-=dt*1000;
    if(!campaignEventActive&&campaignObjectives.allowNormalSpawns()&&spawnTimer<=0){
      // Skip normal spawns in boss rush (only boss fights)
      if(!bossRushMode && !wildPetFight){
        const d=DIFF[difficulty]||DIFF.medium;
        const campaignSpawnCap=campaignObjectives.normalSpawnCap(d.spawnMax+Math.floor((wave-1)/(d.spawnGrow||99)));
        if(enemies.filter(e=>!e.dead).length < campaignSpawnCap){
          const baseBatch=1+Math.floor(Math.max(0,wave-1)/d.spawnBatchEvery);
          const maxBatch=MXDirector.batch(baseBatch,d.spawnBatchMax,enemies.length,difficulty);
          for(let i=0;i<maxBatch&&enemies.length<campaignSpawnCap;i++) spawnEnemy();
        }
      }
      spawnTimer=spawnInt*campaignObjectives.spawnIntervalMultiplier()*MXDirector.cadence()*MXSobra.ritmo();
    }
    if(!campaignEventActive)updateCampaignBiomeAndBoss(wildPetFight);
    if((bossMajor||petBoss)&&MXEncounters.check())return;
    // Update bossMajor
    const bossThreatHidden=bossMajor&&typeof BossModifierSystem!=='undefined'&&BossModifierSystem.chefeOculto(bossMajor);
    if(bossMajor&&!bossMajor.dead&&!bossThreatHidden){
      const focus=player.dead&&player2&&!player2.dead?player2:player;
      MXDerrota.prepara(bossMajor);
      bossMajor.update(dtHorda,focus.x,focus.y);
      if(bossMajor.diveState!=='diving')clampCampaignEntity(bossMajor,bossMajor.radius||40);
    }
    if(typeof BossModifierSystem!=='undefined')BossModifierSystem.update(dt);
    // Depois de TODOS os chefes se moverem. Colocado antes, nao adiantava:
    // eles perseguem o jogador e voltavam a pisar em cima no mesmo quadro.
    MXCamera.tether(player,player2);
    separarDosCorpos();
    separarAliadosDoCenario();
    if(MXQueda.ativa())return;
    if(bossMajor&&bossMajor.dead){
      // Primeiro a queda dele, com o mundo parado; a onda só termina depois.
      if(!bossMajor._caiu){
        bossMajor._caiu=true;MXUlt.caiu(bossMajor.type);
        if(MXDerrota.toca(bossMajor,chefeCaiu)){if(typeof Audio!=='undefined')Audio.stopMusic?.(.5);return;}
      }
      if(chefeCaiu())return;
    }else if(campaignBossWave&&!bossMajor&&bossSpawnedThisWave&&wave!==CAMPAIGN_LAST_WAVE){
      // O chefe já caiu, mas a partida voltou para esta onda: o pet selvagem aparece depois dela.
      // Onda de chefe não tem relógio, então ninguém a encerrava de novo e o jogo ficava preso.
      if(endWave()) return;
    }
    updateUI();
    updateScreenShake(dt);
    if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.atualizar(dt);
    // Pet companion update
    if(currentPet){ duplaDePets?.update(dt); currentPet.update(dt); clampCampaignEntity(currentPet); }
    if(currentPet2){ currentPet2.update(dt); clampCampaignEntity(currentPet2); }
    // Wild pet boss update
    if(petBoss&&!petBoss.dead){
      const alvo=gameMode===2&&player2&&!player2.dead&&
        (player.dead||Math.hypot(player2.x-petBoss.x,player2.y-petBoss.y)<Math.hypot(player.x-petBoss.x,player.y-petBoss.y))?player2:player;
      if(bossRushMode)MXDerrota.prepara(petBoss);
      petBoss.update(dtHorda,alvo.x,alvo.y);
      clampCampaignEntity(petBoss,petBoss.tamed?20:petBoss.radius);
    }
    // No Modo Chefão a derrota é tratada em PetWildBoss.update; durante a despedida ele ainda conta como presente.
    if(petBoss?.dead&&!MXDerrota.ativa())petBoss=null;
    // Pet projectile collisions
    checkPetProjCollisions();
    MXEncounters.tick();
    MXRun.after(dt);
    globalThis.MXTreino?.tick(dt);
    } catch(err){ console.error('[GameLoop]', err); }
  }

  // DRAW
  if(!MXScene.frame(ts))return;
  try {
  // Screen shake transform
  MXBodyFx.quadro();
  ctx.save();
  if(screenShake.t>0&&MXWorld.cfg.shake&&!MXWorld.cfg.motion) ctx.translate(screenShake.x, screenShake.y);
  const combatEmphasis=typeof CombatJuiceSystem!=='undefined'?CombatJuiceSystem.enfaseAtual():0;
  if(combatEmphasis>0&&!MXWorld.cfg.motion){
    const zoom=1+combatEmphasis*.012;
    ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-W/2,-H/2);
  }
  MXCamera.apply(ctx);
  MXScene.floor(ctx,t);
  // Web puddles + fire patches — draw under entities
  for(const wp of webPuddles) wp.draw();
  drawFirePatches(t);
  MXScene.under(ctx,t);
  globalThis.MXNavio?.under(ctx,t);globalThis.MXBestiario?.under(ctx,t);globalThis.MXGrecia?.under(ctx,t);globalThis.MXDevorador?.under(ctx,t);globalThis.MXLobo?.under(ctx,t);globalThis.MXRino?.under(ctx,t);globalThis.MXBorralho?.under(ctx,t);globalThis.MXBonus?.chao(ctx);globalThis.MXAmuletos?.chao(ctx);MXUltCena.under(ctx,t);
  globalThis.MXTreino?.chao(ctx,t);
  NecromancerSystem.draw(ctx,t);
  campaignObjectives.draw(ctx,t,true);
  campaignEvents.draw(ctx,t,true);
    MXFamiliars.drawTrail(ctx,currentPet);MXFamiliars.drawTrail(ctx,currentPet2);
  for(const boss of [bossOrc,bossSkel,bossSpider,bossMajor,petBoss]){
    if(boss&&!BossModifierSystem.chefeOculto(boss))MXDuelFX.ground(ctx,boss);
  }
  const tremor=campaignObjectives.getTremor(),verme=tremor?.phase==='action'?tremor:null;
  const ents=[
    ...MXScene.objects(ctx,t),
    ...coins.filter(c=>MXCamera.visible(c)).map(c=>({y:c.y,fn:()=>c.draw(t)})),
    ...NecromancerSystem.corpos(ctx,t),
    ...(globalThis.MXBaus?.ents(ctx,t)||[]),...(globalThis.MXBonus?.ents(ctx)||[]),...(globalThis.MXAmuletos?.ents(ctx)||[]),...MXUltCena.ents(ctx,t),...(globalThis.MXTreino?.ents(ctx,t)||[]),
    ...enemies.filter(e=>MXCamera.visible(e)).map(e=>({y:e.y,fn:()=>{MXScene.enemy(ctx,e,t);drawEnemyStatusFx(e,t);}})),
    {y:-1,fn:()=>{if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.desenharFantasmas(ctx);}},
    ...(bossOrc&&!bossOrc.dead?[{y:bossOrc.y,fn:()=>desenharChefe(bossOrc,t)}]:[]),
    ...(bossSkel&&!bossSkel.dead?[{y:bossSkel.y,fn:()=>desenharChefe(bossSkel,t)}]:[]),
    ...(bossSpider&&!bossSpider.dead?[{y:bossSpider.y,fn:()=>desenharChefe(bossSpider,t)}]:[]),
    ...(bossMajor&&!bossMajor.dead?[{y:bossMajor.y,fn:()=>desenharChefe(bossMajor,t)}]:[]),
    ...(currentPet?[{y:currentPet.y,fn:()=>currentPet.draw()}]:[]),
    ...(currentPet2?[{y:currentPet2.y,fn:()=>currentPet2.draw()}]:[]),
    ...(petBoss&&!petBoss.dead?[{y:petBoss.y,fn:()=>{
      if(!MXFeras.oculta(petBoss))MXActors.boss(ctx,petBoss,petBoss.clock);
      petBoss.draw();
      if(!MXFeras.oculta(petBoss))drawEnemyStatusFx(petBoss,t);
    }}]:[]),
    ...structures.map(s=>({y:s.y,fn:()=>s.draw(t)})),
    ...(globalThis.MXNavio?.ents(ctx,t)||[]),...(globalThis.MXBestiario?.ents(ctx,t)||[]),...(globalThis.MXGrecia?.ents(ctx,t)||[]),...(globalThis.MXDevorador?.ents(ctx,t)||[]),...(globalThis.MXLobo?.ents(ctx,t)||[]),...(globalThis.MXRino?.ents(ctx,t)||[]),...(globalThis.MXBorralho?.ents(ctx,t)||[]),...campaignObjectives.bodyEnts(ctx,t),...campaignEvents.ents(ctx,t),...MXArmadilhas.ents(ctx),...(bossMajor&&!bossMajor.dead&&globalThis.MXColossos?.ents(ctx,bossMajor,t)||[]),...MXFeras.ents(ctx,t),
    ...(verme?[{y:verme.y+24,fn:()=>MXTremorFx.verme(ctx,verme,t)}]:[]),
    {y:player.y,fn:()=>{player.draw(t);drawEnemyStatusFx(player,t);}},
    ...(gameMode===2&&player2?[{y:player2.y,fn:()=>{player2.draw(t);drawEnemyStatusFx(player2,t);}}]:[]),
  ].sort((a,b)=>a.y-b.y);
  for(const e of ents) e.fn();
  window.VeilStage?.draw(ctx,player);
  if(gameMode===2)window.VeilStage?.draw(ctx,player2);
  for(const p of projs) if(MXCamera.visible(p,118))p.draw();
  for(const wb of webBlobs) wb.draw();
  for(const m of meleeAnims) m.draw(t);
  if(MXWorld.cfg.particles){
    const stride=MXWorld.quality[2]<.5?4:MXWorld.quality[2]<.8?2:1;
    for(let i=0;i<parts.length;i+=stride)if(MXCamera.visible(parts[i],94))parts[i].draw();
  }

  if(campaignObjectives.getTodosAlvos){
    for(const alvo of campaignObjectives.getTodosAlvos())drawEnemyStatusFx(alvo,t);
  }
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.draw(ctx,t);
  // Draw pet companion and wild pet boss
  MXFamiliars.effects(ctx,currentPet);MXFamiliars.effects(ctx,currentPet2);


  if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.desenhar(ctx);
  globalThis.MXNavio?.over(ctx,t);globalThis.MXGrecia?.over(ctx,t);globalThis.MXDevorador?.over(ctx,t);globalThis.MXLobo?.over(ctx,t);globalThis.MXRino?.over(ctx,t);globalThis.MXBorralho?.over(ctx,t);globalThis.MXBonus?.desenha(ctx);globalThis.MXAmuletos?.desenha(ctx);MXUltCena.over(ctx,t);globalThis.MXColossos?.over(ctx,bossMajor);MXFeras.over(ctx,t);
  globalThis.MXTreino?.ar(ctx,t);
  MXScene.over(ctx,t);
  MXDerrota.sobre(ctx);
  MXQueda.sobre(ctx);
  MXUltCena.sobre(ctx);
  drawLevelNotices();
  ctx.restore();
  ctx.save();
  globalThis.MXAmuletos?.tela(ctx,W,H);
  MXUltCena.tela(ctx,W,H);
  campaignObjectives.drawOverlay(ctx,t,W,H);
  if(typeof ComboHUD!=='undefined'&&!globalThis.MXTreino?.ativo)ComboHUD.desenhar(ctx,[player,gameMode===2?player2:null].filter(p=>p&&!p.dead),W,H);
  // Painel do chefe: um so', no alto. Vem depois do mundo para nada passar
  // por cima dele, e antes dos avisos de onda, que precisam ficar acima.
  if(typeof BossHUD!=='undefined'){
    for(const chefe of [bossMajor,bossOrc,bossSkel,bossSpider,petBoss,campaignObjectives.getBossTarget?.()]){
      if(!chefe||chefe.dead||BossModifierSystem.chefeOculto(chefe))continue;
      if(BossHUD.desenhar(ctx,chefe))break;
      if(MXDuels.current(chefe)){MXDuelFX.hud(ctx,chefe,W/2,86);break}
    }
  }
  if(!globalThis.MXUI&&(player.abilityTimer>0||player.berserkActive))drawAbilityHUD(t);
  drawWaveAnnounce(t);
  drawWaveCountdown(t,dt);
  drawBossWarning(t);
  if(typeof CombatJuiceSystem!=='undefined'){
    if(MXWorld.cfg.flash)CombatJuiceSystem.desenharVinheta(ctx,W,H);
  }
  // Blizzard snow overlay in snow arena
  if(MXWorld.cfg.particles&&!MXWorld.cfg.motion){
    if(currentArena==='snow') drawBlizzard(t);
    if(currentArena==='volcano') drawVolcanoEmbers(t);
    if(currentArena==='forest') drawHauntedForestMotes(t);
    if(currentArena==='desert') drawDesertDust(t);
  }
  MXScene.hud(ctx,t);
  ctx.restore(); // end screen shake
  } catch(err){ console.error('[Draw]', err); }
}
