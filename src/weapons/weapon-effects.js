// ═══════════════════════════════════════════════════════
// WEAPON ATTACKS
// ═══════════════════════════════════════════════════════
// Helper — returns enemies + all active bosses for weapon targeting
function allTargets(enemies){
  return [
    ...enemies,
    ...(bossOrc&&!bossOrc.dead?[bossOrc]:[]),
    ...(bossSkel&&!bossSkel.dead?[bossSkel]:[]),
    ...(bossSpider&&!bossSpider.dead?[bossSpider]:[]),
    ...(bossMajor&&!bossMajor.dead&&!(typeof BossModifierSystem!=='undefined'&&BossModifierSystem.chefeOculto(bossMajor))?[bossMajor]:[]),
    ...(petBoss&&!petBoss.dead&&!petBoss.tamed?[petBoss]:[]),
    ...(typeof campaignObjectiveTargets==='function'?campaignObjectiveTargets():[]),
    ...(typeof BossModifierSystem!=='undefined'?BossModifierSystem.alvosAtivos():[]),
  ];
}

function consumirLentidaoDeAmeaca(pl){
  const valor=pl&&pl._ameacaLentidao;
  if(pl)pl._ameacaLentidao=0;
  return valor||0;
}

function nearestWeaponTargets(player,enemies,range,limit=1,exclude=[]){
  const skipped=new Set(exclude);
  return allTargets(enemies).filter(e=>e&&!e.dead&&!skipped.has(e)&&Math.hypot(e.x-player.x,e.y-player.y)<=range)
    .sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).slice(0,limit);
}
function emitCampaignCombatImpact(owner,target,weapon,effective,attackEventId,angle){
  if(typeof CombatJuiceSystem==='undefined'||!target)return false;
  globalThis.MXCombat?.impact(owner,target,weapon,effective,attackEventId);
  const def=weapon?WEAPON_DEFS[weapon.type]:null;
  const bossTarget=!!(target.isBoss||target.type?.startsWith?.('boss')||
    target===bossOrc||target===bossSkel||target===bossSpider||target===bossMajor||target===petBoss);
  CombatJuiceSystem.impacto({
    x:target.x,y:target.y,alvo:target,arma:weapon?.type||owner?.classId||'basico',
    cooldown:def?campaignWeaponCooldown(def,weapon.rarity,owner,weapon):(owner?.atkCd||0),
    dano:Math.max(0,Number(effective)||0),
    critico:!!target._lastHitCrit,
    angulo:Number.isFinite(angle)?angle:(owner?Math.atan2(target.y-owner.y,target.x-owner.x):0),
    elemento:campaignWeaponElement(weapon?.type||owner?.classId||''),
    matou:Number(target.hp||0)<=0,
    attackEventId:attackEventId||owner?._runAttackEventId||null,
    origem:'player_weapon',
    // No golpe básico corpo a corpo, a lâmina leva um instante para chegar no alvo.
    golpe:weapon?0:globalThis.MXAnimation?.pose(owner).prox||0,
    atraso:!weapon&&/^(warrior|viking)$/.test(owner?.classId||'')?34:0,
  });
  if(bossTarget&&effective>0)CombatJuiceSystem.danoNoChefe(target,effective,target.maxHp);
  return true;
}
function weaponDamage(player,weapon,target,amount,color){
  if(!target||target.dead)return 0;
  const dmg=typeof applyCardCrit==='function'?applyCardCrit(player,amount,target,weapon):amount;
  const beforeHp=Number(target.hp||0);
  target._lastDamageOwner=player;
  target._lastDamageSource='weapon';target._lastRunWeapon=weapon?.type||'';target._runStatsAttackEventId=player?._runAttackEventId||null;
  if(player?.classId==='necromancer')target._lastNecroWeapon=weapon?.type||'';
  target.takeDmg(dmg);
  if(typeof ComboSystem!=='undefined')ComboSystem.validarEvento(weapon?._comboEventId||player?._comboEventoAtual||0,{critico:dmg>amount+0.001});
  const effective=typeof RunStats!=='undefined'?RunStats.recordDamage({playerIndex:player?.idx||0,hpBefore:beforeHp,hpAfter:Number(target.hp||0),amount:dmg,sourceType:'weapon',sourceId:weapon?.type||'unknown',sourceName:WEAPON_DEFS[weapon?.type]?.name||weapon?.type||'Arma',rarity:weapon?.rarity||'unknown',targetType:target?.type||'enemy',attackEventId:player?._runAttackEventId||null}):Math.max(0,beforeHp-Number(target.hp||0));
  emitCampaignCombatImpact(player,target,weapon,effective,player?._runAttackEventId||null);
  if(player?.classId==='necromancer')NecromancerSystem.onBossDamaged(player,target,beforeHp,Number(target.hp||0));
  weapon.damageDone=(weapon.damageDone||0)+effective;
  markEnemyWeaponStatus(target,weapon);
  if(typeof applyClassHitEffect==='function')applyClassHitEffect({owner:player,dmg,weapon},target);
  if(typeof CombatJuiceSystem==='undefined')spawnParts(target.x,target.y,color||'#ffffff',5,38);
  return effective;
}
function weaponKnockback(player,target,force){
  if(!target||target.dead||target.type?.startsWith('boss'))return;
  const a=Math.atan2(target.y-player.y,target.x-player.x);target.x+=Math.cos(a)*force;target.y+=Math.sin(a)*force;
  if(typeof clampCampaignEntity==='function')clampCampaignEntity(target,target.radius||12);
}
function weaponCone(player,enemies,angle,range,arc,weapon,amount,color,onHit){
  if(player&&(player.classId==='viking'||player.classId==='mage'))range*=1+(getCampaignShopEffect(player)[player.classId==='viking'?'meleeArea':'magicArea']||0);
  let count=0;
  for(const e of allTargets(enemies)){
    if(!e||e.dead||Math.hypot(e.x-player.x,e.y-player.y)>range+(e.radius||0))continue;
    const ea=Math.atan2(e.y-player.y,e.x-player.x);let diff=ea-angle;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
    if(Math.abs(diff)>arc/2)continue;
    weaponDamage(player,weapon,e,amount,color);if(onHit)onHit(e);count++;
  }
  return count;
}
function weaponBurst(player,enemies,x,y,radius,weapon,amount,color,onHit){
  if(player&&player.classId==='mage')radius*=1+(getCampaignShopEffect(player).magicArea||0);
  for(const e of allTargets(enemies))if(e&&!e.dead&&Math.hypot(e.x-x,e.y-y)<=radius+(e.radius||0)){weaponDamage(player,weapon,e,amount,color);if(onHit)onHit(e);}
  spawnParts(x,y,color,10,65);
}
function weaponChain(player,enemies,start,count,damages,weapon,color){
  let current=start;const hit=[];
  for(let i=0;i<count&&current;i++){
    weaponDamage(player,weapon,current,damages[Math.min(i,damages.length-1)],color);hit.push(current);
    current=allTargets(enemies).filter(e=>e&&!e.dead&&!hit.includes(e)&&Math.hypot(e.x-current.x,e.y-current.y)<130)
      .sort((a,b)=>Math.hypot(a.x-current.x,a.y-current.y)-Math.hypot(b.x-current.x,b.y-current.y))[0];
  }
}
function applyWeaponSlow(target,pct,duration,owner){
  return campaignStatusEffects.applySlow(target,pct,duration,owner);
}
function weaponShieldReduction(player){
  if(!player)return 0;const shield=getSlots(player.idx).find(w=>w&&w.type==='warrior_warshield');
  if(!shield)return 0;return {common:.03,uncommon:.04,rare:.05,epic:.05,legendary:.05}[shield.rarity]||0;
}
function weaponShieldCounter(player){
  if(!player)return;const shield=getSlots(player.idx).find(w=>w&&w.type==='warrior_warshield'&&(w.rarity==='epic'||w.rarity==='legendary'));
  if(!shield||Math.random()>=.20)return;const def=WEAPON_DEFS[shield.type],target=nearestWeaponTargets(player,enemies,def.range,1)[0];if(!target)return;
  const angle=Math.atan2(target.y-player.y,target.x-player.x);weaponCone(player,enemies,angle,def.range,Math.PI*.75,shield,campaignWeaponDamage(def,shield.rarity)*.8,def.color,e=>weaponKnockback(player,e,40));
  if(shield.rarity==='legendary')weaponBurst(player,enemies,player.x+Math.cos(angle)*80,player.y+Math.sin(angle)*80,55,shield,campaignWeaponDamage(def,shield.rarity)*.7,def.color);
}
function applyWeaponPoison(target,owner,weapon,dps,duration,maxStacks){
  const adjusted=typeof campaignModifyOutgoingDamage==='function'?campaignModifyOutgoingDamage(owner,target,dps):dps;
  return campaignStatusEffects.applyPoison(target,owner,weapon,adjusted,duration,maxStacks);
}
function applyWeaponBurn(target,owner,weapon,dps,duration){
  const adjusted=typeof campaignModifyOutgoingDamage==='function'?campaignModifyOutgoingDamage(owner,target,dps):dps;
  return campaignStatusEffects.applyBurn(target,owner,weapon,adjusted,duration);
}

const campaignWeaponSystem=CampaignWeaponSystem.create({
  getDefinition:type=>WEAPON_DEFS[type],
  getTier:rarity=>RARITIES.indexOf(rarity),
  campaignWeaponDamage,
  nearestWeaponTargets,
  spawnProjectile(x,y,angle,dmg,owner,weapon,opts){const projectile=new CampaignWeaponProj(x,y,angle,dmg,owner,weapon,opts);projs.push(projectile);return projectile;},
  weaponChain,
  addMeleeAnim:(...args)=>meleeAnims.push(new MeleeAnim(...args)),
  weaponDamage,
  weaponCone,
  weaponKnockback,
  weaponBurst,
  applyWeaponBurn,
  applyWeaponSlow,
  isPlaying:()=>state==='playing',
});
