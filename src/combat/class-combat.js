// ═══════════════════════════════════════════════════════
// COMBATE DAS CLASSES — grito do Viking, cura, recuo e efeitos de acerto
// ═══════════════════════════════════════════════════════
function triggerVikingWarCry(owner){
  if(!owner||owner.classId!=='viking'||owner.abilityTimer>0)return false;
  const duration=owner.berserkDur*(1+(owner.cardEffects?.buffDuration||0));
  owner.berserkActive=true;
  owner.berserkTimer=duration;
  owner.abilityTimer=12000;
  spawnParts(owner.x,owner.y,'#ff5a3d',12,58);
  spawnLevelUpNotice(owner.x,owner.y-30,'GRITO DE GUERRA',owner.idx||0);
  return true;
}
window.triggerVikingWarCry=triggerVikingWarCry;

const campaignCombatSystem=CampaignCombatSystem.create({
  getShopEffect:owner=>getCampaignShopEffect(owner),
  getEnemies:()=>allTargets(enemies),
  hasWeaponType:type=>Boolean(WEAPON_DEFS[type]),
  spawnParts:(...args)=>spawnParts(...args),
  markEnemyStatus:(enemy,type)=>markEnemyWeaponStatus(enemy,type),
  applyShopHitEffects:(owner,enemy,damage)=>applyCampaignShopHitEffects(owner,enemy,damage),
  notifyBlessingSpecial:owner=>{if(typeof notifyBlessingSpecial==='function')notifyBlessingSpecial(owner);},
  notifyBlessingHit:(owner,enemy,damage,weapon)=>{if(typeof notifyBlessingHit==='function')notifyBlessingHit(owner,enemy,damage,weapon);},
  clampEntity:(entity,radius)=>{if(typeof clampCampaignEntity==='function')clampCampaignEntity(entity,radius);},
  addFirePatch:patch=>acenderChao(patch),
  addLinkPart:(x,y,color,life)=>parts.push(new Part(x,y,color,life))
});

function healCampaignPlayer(owner,amount,x,y,useBlessing=true){
  const before=Number(owner?.hp)||0;
  const healed=campaignCombatSystem.healPlayer(owner,amount,x,y,useBlessing);
  if(healed>0&&typeof RunStats!=='undefined')RunStats.recordHeal({playerIndex:owner?.idx||0,hpBefore:before,hpAfter:Number(owner?.hp)||before,maxHp:Number(owner?.maxHp)||before,amount:healed});
  if(healed>0&&typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.cura(x??owner?.x,y??owner?.y,healed);
  return healed;
}
window.healCampaignPlayer=healCampaignPlayer;

function applyBlessingKnockback(owner,enemy){
  return campaignCombatSystem.applyBlessingKnockback(owner,enemy);
}
window.applyBlessingKnockback=applyBlessingKnockback;

function applyClassHitEffect(proj, enemy){
  const result=campaignCombatSystem.applyClassHitEffect(proj,enemy);
  const frost=proj.owner?.frostCharmLevel;
  if(frost>0 && enemy instanceof Enemy && !enemy.isBoss && !enemy.dead && !enemy.freezeImmune &&
     !enemy.frozen && Math.random()<META_BONUS.talisma_gelo){
    enemy.frozen=true;enemy.slowed=false;enemy.frozenTimer=250*(1+frost);
    markEnemyWeaponStatus(enemy,'ice',enemy.frozenTimer);
  }
  globalThis.MXBonus?.acertou(proj.owner,enemy);
  return result;
}
