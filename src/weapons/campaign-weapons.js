// WEAPON DEFINITIONS
// ═══════════════════════════════════════════════════════
const CAMPAIGN_WEAPON_POWER=CampaignWeaponData.POWER;
const CAMPAIGN_WEAPON_SPEED=CampaignWeaponData.SPEED;
const CAMPAIGN_WEAPON_SPECS=CampaignWeaponData.SPECS;
function campaignClassWeaponAttack(player,enemies,rarity,manualTarget,weapon,type){return campaignWeaponSystem.attack(player,enemies,rarity,manualTarget,weapon,type);}
const WEAPON_DEFS=CampaignWeaponData.createDefinitions(RARITIES,campaignClassWeaponAttack);

function campaignWeaponDamage(def,rarity){return def.baseDmg*(CAMPAIGN_WEAPON_POWER[rarity]||1);}
function campaignWeaponCooldown(def,rarity,player=null,weapon=null){
  let cd=def.cd/(CAMPAIGN_WEAPON_SPEED[rarity]||1);
  if(player)cd/=1+getCampaignShopAttackSpeedBonus(player);
  if(player&&typeof ComboSystem!=='undefined')cd/=1+ComboSystem.bonusVelocidadeAtaque(player);
  if(player?.cardEffects?.weaponDashReduction){cd*=1-player.cardEffects.weaponDashReduction;player.cardEffects.weaponDashReduction=0;}
  if(weapon?.berserkTimer>0)cd*=def.id==='viking_twinaxes'?.75:.80;
  if(def.id==='viking_bloodaxe'&&rarity==='legendary'&&player&&player.hp/player.maxHp<.35)cd*=.80;
  if(player&&typeof campaignObjectives!=='undefined')cd*=campaignObjectives.cooldownDurationMultiplier(player);
  return cd;
}
function campaignWeaponElement(type=''){
  if(type.includes('fire')||type.includes('explosive'))return 'fire';
  if(type.includes('ice')||type.includes('frost')||type.includes('frozen'))return 'ice';
  if(type.includes('lightning')||type.includes('thunder')||type.includes('storm'))return 'electric';
  if(type.includes('poison'))return 'poison';
  if(type.includes('shadow'))return 'shadow';
  if(type.includes('arcane'))return 'arcane';
  if(type.includes('solar'))return 'solar';
  if(type.includes('wind'))return 'wind';
  if(type.includes('blood'))return 'blood';
  if(type.includes('necromancer')||type.includes('profane')||type.includes('soul'))return 'shadow';
  return 'physical';
}

/* O modulo de combo recebe somente funcoes de acesso ao jogo. Isso mantem o
   motor isolado e permite que Campanha, Boss Rush, cooperativo e Dungeon
   compartilhem as mesmas regras sem duplicar estado. */
const CFG_TIER_LENDARIO=4;
if(typeof ComboSystem!=='undefined'){
  ComboSystem.configurar({
    getJogadores:()=>{
      if(typeof DNG!=='undefined'&&DNG&&DNG.running)return [DNG];
      return [player,gameMode===2?player2:null].filter(p=>p&&!p.dead);
    },
    emCombate:()=>{
      if(typeof DNG!=='undefined'&&DNG&&DNG.running)
        return !DNG.paused&&!DNG.invOpen&&!DNG.menuOpen;
      return typeof state!=='undefined'&&state==='playing';
    },
    ehChefe:alvo=>Boolean(alvo)&&Boolean(alvo.isBoss||alvo.boss||alvo.type?.startsWith?.('boss')||
      alvo===bossOrc||alvo===bossSkel||alvo===bossSpider||alvo===bossMajor||alvo===petBoss),
    ehElite:alvo=>Boolean(alvo)&&Boolean(alvo.isElite||alvo.elite||alvo.type?.includes?.('elite')||
      Number(alvo.maxHp||0)>=260),
    ehMinichefe:alvo=>Boolean(alvo)&&Boolean(alvo.isMiniboss||alvo.miniBoss),
    cooldownMaisLento:jogador=>{
      if(!jogador)return 0;
      if(typeof DNG!=='undefined'&&jogador===DNG)return jogador._comboAttackCooldown||jogador.pAttackCd||0;
      const slots=jogador.idx===0?weaponSlots:weaponSlots2;
      let maior=jogador.atkCd||0;
      for(const w of (slots||[])){
        if(!w)continue;
        const def=WEAPON_DEFS[w.type];
        if(!def||def.classId!==jogador.classId)continue;
        maior=Math.max(maior,campaignWeaponCooldown(def,w.rarity,jogador,w));
      }
      return maior;
    },
    aoMudarTier:(idx,tier,subiu,jogador)=>{
      if(!subiu||!tier||!tier.nome)return;
      const alvo=jogador&&Number.isFinite(jogador.x)&&Number.isFinite(jogador.y)?jogador:player;
      if(typeof spawnLevelUpNotice==='function'&&alvo)spawnLevelUpNotice(alvo.x,alvo.y-40,tier.nome,alvo.idx||0);
      if(typeof Audio!=='undefined'){
        if(idx>=CFG_TIER_LENDARIO&&typeof Audio.sfxWaveClear==='function')Audio.sfxWaveClear();
        else if(typeof Audio.sfxLevelUp==='function')Audio.sfxLevelUp();
      }
    },
    aoAtualizarRecorde:(jogador,valor)=>{
      if(typeof RunStats!=='undefined')RunStats.recordCombo({playerIndex:jogador?.idx||0,value:valor});
    },
  });
}

/* O bonus de dano passa pelo mesmo funil de critico usado pelas armas e
   ataques basicos. O ganho do combo depende do ciclo, nunca do dano, evitando
   realimentacao. */
if(typeof applyCardCrit==='function'&&!applyCardCrit._comboEnvolvido){
  const _critOriginal=applyCardCrit;
  window.applyCardCrit=function(pl,baseDamage,target,weapon=null){
    const d=_critOriginal(pl,baseDamage,target,weapon);
    const b=typeof ComboSystem!=='undefined'?ComboSystem.bonusDano(pl):0;
    return b>0?d*(1+b):d;
  };
  window.applyCardCrit._comboEnvolvido=true;
}

const campaignStatusEffects=CampaignStatusEffects.create({
  now:()=>performance.now(),
  resolveWeaponElement:source=>campaignWeaponElement(source),
  getCampaignShopEffect:owner=>getCampaignShopEffect(owner)
});
function campaignWeaponIconHtml(type,size=46,extraClass='',ringColor=''){
  const safe=WEAPON_DEFS[type]?type:'';
  if(!safe)return gamePixelIconHtml('orb',size,null,extraClass);
  const px=Math.max(20,Number(size)||46);
  const ring=ringColor||WEAPON_DEFS[safe].color||'#c8a84b';
  const extension='png';
  // Pixel art desenhada pelo mesmo motor dos outros ícones (src/ui/vigil-weapons.js); o PNG fica de reserva.
  if(window.VigilIcons&&VigilIcons.has(safe))return `<span class="campaign-weapon-medallion vg-weapon${px<40?' vg-weapon-sm':''} ${extraClass}" style="--weapon-size:${px}px;--weapon-ring:${ring};" aria-hidden="true">${VigilIcons.svg(safe,Math.round(px*.78),'campaign-weapon-art')}</span>`;
  return `<span class="campaign-weapon-medallion ${extraClass}" style="--weapon-size:${px}px;--weapon-ring:${ring};" aria-hidden="true"><img class="campaign-weapon-art" src="assets/weapons/${safe}.${extension}" alt=""></span>`;
}
function campaignDamageElement(source=''){
  return campaignStatusEffects.damageElement(source);
}
function markEnemyWeaponStatus(target,source,duration){
  return campaignStatusEffects.markEnemy(target,source,duration);
}
