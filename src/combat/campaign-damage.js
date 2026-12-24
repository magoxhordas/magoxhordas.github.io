// Dano da campanha: conecta o CampaignDamageSystem ao estado da partida.
const campaignDamageSystem=CampaignDamageSystem.create({
  getDifficulty:()=>DIFF[difficulty]||DIFF.medium,
  getDestinationDamageMultiplier:()=>globalThis.MXDestino?.dano||1,
  getBlessingIncomingDamageMultiplier:pl=>typeof getBlessingIncomingDamageMultiplier==='function'?getBlessingIncomingDamageMultiplier(pl):1,
  getCampaignShopIncomingDamageMultiplier:pl=>campaignShopIncomingDamageMultiplier(pl),
  getWeaponShieldReduction:pl=>weaponShieldReduction(pl),
  getCampProgressionDamageReduction:pl=>CampProgressionSystem.damageReduction(pl),
  shouldBlessingDodge:pl=>typeof shouldBlessingDodge==='function'&&shouldBlessingDodge(pl),
  shouldCampProgressionDodge:pl=>Math.random()<(pl._campFoodDodge||0),
  shouldCampaignShopBlock:pl=>shouldCampaignShopBlock(pl),
  shouldBlessingPreventDeath:pl=>{
    const salvo=typeof shouldBlessingPreventDeath==='function'&&shouldBlessingPreventDeath(pl);
    if(salvo)MXQueda.volta(pl,{cor:pl._voltaCor});
    return salvo;
  },
  notifyFateRevive:pl=>MXQueda.volta(pl,{fio:true}),
  shouldCampProgressionPreventDeath:pl=>CampProgressionSystem.shouldPreventFatalDamage(pl),
  shouldEndGame:()=>gameMode===1||(player.dead&&(!player2||player2.dead)),
  notifyBlessingDashAvoid:pl=>{if(typeof notifyBlessingDashAvoid==='function')notifyBlessingDashAvoid(pl);},
  notifyBlessingDamageTaken:(pl,amount)=>{if(typeof notifyBlessingDamageTaken==='function')notifyBlessingDamageTaken(pl,amount);},
  notifyCampaignShopDamageTaken:(pl,amount)=>notifyCampaignShopDamageTaken(pl,amount),
  notifyCampProgressionDamageTaken:pl=>CampProgressionSystem.onPlayerDamaged(pl),
  weaponShieldCounter:pl=>weaponShieldCounter(pl),
  spawnParts:(...args)=>spawnParts(...args),
  spawnLevelUpNotice:(...args)=>spawnLevelUpNotice(...args),
  triggerScreenShake:(...args)=>triggerScreenShake(...args),
  endGame:pl=>MXQueda.morre(pl,()=>endGame()),
  incrementKills:()=>{kills++;}
});


// ═══════════════════════════════════════════════════════
