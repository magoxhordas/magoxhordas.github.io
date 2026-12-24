// RARITY SYSTEM
// ═══════════════════════════════════════════════════════
const RARITIES = ['common','uncommon','rare','epic','legendary'];
const RARITY_NAMES = {common:'Comum',uncommon:'Incomum',rare:'Raro',epic:'Épico',legendary:'Lendário'};
const RARITY_COLORS = {common:'#aaa',uncommon:'#22dd66',rare:'#44aaff',epic:'#cc66ff',legendary:'#ffcc00'};
const RARITY_MULT = {common:1, uncommon:1.45, rare:2.0, epic:2.8, legendary:3.8}; // BALANCE v5: topo +8%

function rollRarity(){
  const r=Math.random();
  if(r<0.45) return 'common';
  if(r<0.72) return 'uncommon';
  if(r<0.88) return 'rare';
  if(r<0.96) return 'epic';
  return 'legendary';
}
function nextRarity(r){ const i=RARITIES.indexOf(r); return i<RARITIES.length-1?RARITIES[i+1]:r; }

// ═══════════════════════════════════════════════════════
// RARIDADE DE BOSS (Solo Leveling)
// ═══════════════════════════════════════════════════════
function rollBossRarity(){
  const r=Math.random();
  if(r<0.70) return 'common';
  if(r<0.90) return 'rare';
  if(r<0.98) return 'epic';
  return 'legendary';
}

// premio: quanto o chefe raro paga a mais em moedas e XP. Antes ele só tinha mais vida.
const BOSS_RARITY_SCALE = {
  common:  { hpMult:1.0, premio:1, scaleMult:1.0, col:'#aaaaaa', label:'COMUM' },
  rare:    { hpMult:1.35, premio:1.6, scaleMult:1.30, col:'#44aaff', label:'RARO' },
  epic:    { hpMult:1.70, premio:2.4, scaleMult:1.60, col:'#cc66ff', label:'ÉPICO' },
  legendary:{ hpMult:2.20, premio:4, scaleMult:2.00, col:'#ffcc00', label:'LENDÁRIO' },
};

function applyBossRarity(boss){
  // FIX v10: rollBossRarity foi sobrescrito para retornar objeto (uso da dungeon);
  // aqui precisamos do id string — normaliza para funcionar com ambos
  let rar = rollBossRarity();
  if(rar && typeof rar==='object') rar = rar.id;
  const scale = BOSS_RARITY_SCALE[rar] || BOSS_RARITY_SCALE.common;
  boss.bossRarity = rar;
  boss.hp = Math.round(boss.hp * scale.hpMult);
  boss.maxHp = Math.round(boss.maxHp * scale.hpMult);
  boss.scale = (boss.scale || 2.0) * scale.scaleMult;
  if(boss.xpVal) boss.xpVal = Math.round(boss.xpVal * scale.premio);
  return rar;
}

// ═══════════════════════════════════════════════════════
// BOSS_RARITY_TABLE — format expected by dungeon system
// ═══════════════════════════════════════════════════════
const BOSS_RARITY_TABLE = [
  {id:'common',   name:'Comum',    prob:0.70, color:'#aaaaaa', hpMult:1.0, scaleMult:1.0, coinMult:1.0},
  {id:'rare',     name:'Raro',     prob:0.20, color:'#44aaff', hpMult:1.5, scaleMult:1.3, coinMult:2.0},
  {id:'epic',     name:'Épico',    prob:0.08, color:'#cc66ff', hpMult:2.0, scaleMult:1.6, coinMult:3.5},
  {id:'legendary',name:'Lendário', prob:0.02, color:'#ffcc00', hpMult:3.0, scaleMult:2.0, coinMult:6.0},
];

// Override rollBossRarity to return full object
(function(){
  // Keep original string-only version as rollBossRarityStr
  window.rollBossRarityStr = rollBossRarity;
  window.rollBossRarity = function(){
    const r = Math.random();
    let acc = 0;
    for(const br of BOSS_RARITY_TABLE){ acc+=br.prob; if(r<acc) return br; }
    return BOSS_RARITY_TABLE[0];
  };
})();
