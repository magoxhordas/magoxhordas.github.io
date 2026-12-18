// Liga os modificadores de ameaça dos chefes (src/campaign/boss-modifiers.js) ao estado da partida.
if(typeof BossModifierSystem!=='undefined'){
  BossModifierSystem.configurar({
    getPlayers:()=>[player,player2].filter(Boolean),
    getEnemies:()=>enemies,
    getW:()=>MXWorld.w,getH:()=>MXWorld.h,
    getArenaBounds:()=>CAMPAIGN_ARENA_BOUNDS[currentArena]||CAMPAIGN_ARENA_BOUNDS.castle,
    clampEntity:(entity,padding)=>clampCampaignEntity(entity,padding),
    spawnParts:(...args)=>spawnParts(...args),
    spawnNotice:(...args)=>spawnLevelUpNotice(...args),
    spawnEnemy:(tipo,x,y,origem)=>campaignSpawnEnemy(tipo||pickType(wave),x,y,origem),
    getSpawnCap:()=>((DIFF[difficulty]||DIFF.medium).spawnMax||14),
    creditarBonus:xpExtra=>{
      const d=DIFF[difficulty]||DIFF.medium;
      const mult=getCardGoldMult(player)*getCampaignShopGoldMult()*(d.coinMult||1);
      const moedas=Math.max(0,Math.round((xpExtra||0)*(d.coinFactor||.22)*mult));
      totalCoins+=moedas;
      return moedas;
    },
  });
}
