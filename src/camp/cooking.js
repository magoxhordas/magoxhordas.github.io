// SISTEMA DE COZINHA
// ══════════════════════════════════════════════════════════
const COOKING_RECIPES = [
  { id:'ensopado_trigo',  icon:'🥣', pixelIcon:'stew', name:'Ensopado de Trigo',  rarity:'comum',
    desc:'+12 de vida máxima durante a expedição.',
    effect:{ max_hp_flat:12 },
    duration:'1 expedição',
    cost:{ trigo:4, madeira:1 } },
  { id:'sopa_tomate',     icon:'🍲', pixelIcon:'soup', name:'Sopa de Tomate',     rarity:'comum',
    desc:'Recupera 5% da vida máxima por onda.',
    effect:{ regen_per_wave:0.05 },
    duration:'1 expedição',
    cost:{ tomate:4, trigo:2 } },
  { id:'pocao_erva',      icon:'🧪', pixelIcon:'potion', name:'Poção de Erva',      rarity:'comum',
    desc:'+10% de dano em todos os ataques durante a expedição.',
    effect:{ dmg_mult:1.10 },
    duration:'1 expedição',
    cost:{ erva:3, tomate:2 } },
  { id:'cha_cogumelo',    icon:'🍵', pixelIcon:'cup', name:'Chá do Cogumelo Lunar', rarity:'rara',
    desc:'+12% de velocidade de movimento e +5% de esquiva.',
    effect:{ speed_mult:1.12, dodge_bonus:0.05 },
    duration:'1 expedição',
    cost:{ cogumelo_lua:1, erva:3, trigo:3 } },
  { id:'extrato_raiz',    icon:'🔴', pixelIcon:'root', name:'Extrato de Raiz de Sangue', rarity:'rara',
    desc:'+18% de dano. Cada abate restaura 1 HP.',
    effect:{ dmg_mult:1.18, lifesteal:1 },
    duration:'1 expedição',
    cost:{ raiz_sangue:2, pedra:3, erva:2 } },
  { id:'banquete_mago',   icon:'✨', pixelIcon:'feast', name:'Banquete do Mago',   rarity:'mistica',
    desc:'+12% de dano, +8% de velocidade, +10 de vida máxima e 4% de regeneração por onda.',
    effect:{ dmg_mult:1.12, speed_mult:1.08, max_hp_flat:10, regen_per_wave:0.04 },
    duration:'1 expedição',
    cost:{ raiz_sangue:1, cogumelo_lua:1, tomate:4, erva:4 } },
];

function openCookingPanel(){
  renderCookingPanel();
  document.getElementById('cooking-panel').classList.add('open');
}
function closeCookingPanel(){
  document.getElementById('cooking-panel').classList.remove('open');
}
function renderCookingPanel(){
  // Active buffs
  const buffsRow = document.getElementById('active-buffs-row');
  const mealLimit=typeof CampProgressionSystem!=='undefined'&&CampProgressionSystem?CampProgressionSystem.mealLimit():3;
  buffsRow.innerHTML = `<div class="meal-limit-label">Comidas preparadas: ${activeCookingBuffs.length}/${mealLimit}</div>`+(activeCookingBuffs.length
    ? activeCookingBuffs.map(b=>{
       const recipe=COOKING_RECIPES.find(r=>r.id===b.id);
       return `<div class="buff-chip pixel-inline">${gamePixelIconHtml(recipe?.pixelIcon||'feast',18)} ${b.name}</div>`;
     }).join('')
    : '<div style="font-size:12px;color:#6fbf8a;letter-spacing:2px;">Nenhum bônus preparado</div>');
  // Recipes
  const grid = document.getElementById('cook-grid');
  grid.innerHTML = '';
  for(const r of COOKING_RECIPES){
    const progression=typeof CampProgressionSystem!=='undefined'?CampProgressionSystem:null;
    const cost=progression?progression.recipeCost(r):r.cost;
    const canAfford = progression?progression.canAfford(cost):Object.entries(cost).every(([k,v])=>(globalInventory[k]||0)>=v);
    const unlocked = !progression||progression.recipeUnlocked(r);
    const already = activeCookingBuffs.some(b=>b.id===r.id);
    if(document.getElementById('cook-ready').checked&&(!canAfford||!unlocked||already))continue;
    const card = document.createElement('div');
    card.className = `cook-card rarity-${r.rarity}` + ((!canAfford||already||!unlocked)?' cant-afford':'');
    const costStr = Object.entries(cost).map(([k,v])=>{
      const have=progression?progression.quantity(k):(globalInventory[k]||0);
      const kind=progression?progression.ingredientPixelKind(k):gameItemPixelKind(k);
      const name=progression?progression.ingredientName(k):LOOT_ITEM_NAME(k);
      return `<span class="pixel-inline cook-owned ${have>=v?'enough':'missing'}" title="${name}">${gamePixelIconHtml(kind,16)}${have}/${v}</span>`;
    }).join(' ');
    const rarityLabel = {comum:'COMUM',rara:'RARA',mistica:'MÍSTICA'}[r.rarity];
    card.innerHTML = `<div class="cook-icon">${gamePixelIconHtml(r.pixelIcon,42)}</div>
      <div class="cook-name">${r.name}</div>
      <div class="cook-rarity rarity-${r.rarity}">${rarityLabel}</div>
      <div class="cook-effect">${r.desc}</div>
      <div class="cook-cost">${!unlocked?'<span class="recipe-locked">Requer: Receitas das Profundezas — Merlin</span>':already?`<span class="pixel-inline">${gamePixelIconHtml('spark',15)} Preparada</span>`:costStr}</div>
      <div class="cook-duration pixel-inline">${gamePixelIconHtml('clock',15)} ${r.duration}</div>`;
    if(canAfford && !already && unlocked){
      card.onclick=()=>cookRecipe(r.id);
      card.tabIndex=0;card.setAttribute('role','button');
      card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};
    }
    grid.appendChild(card);
  }
  if(!grid.childElementCount)grid.innerHTML='<p>Nenhum prato disponível. Desmarque o filtro para consultar os ingredientes.</p>';
}
function cookRecipe(id){
  const r = COOKING_RECIPES.find(r=>r.id===id);
  if(!r) return;
  const progression=typeof CampProgressionSystem!=='undefined'?CampProgressionSystem:null;
  const cost=progression?progression.recipeCost(r):r.cost;
  if(progression?!progression.canAfford(cost):!Object.entries(cost).every(([k,v])=>(globalInventory[k]||0)>=v)) return;
  if(progression){if(!progression.consume(cost))return;}
  else for(const [k,v] of Object.entries(cost)) globalInventory[k]=Math.max(0,(globalInventory[k]||0)-v);
  activeCookingBuffs = activeCookingBuffs.filter(b=>b.id!==id);
  activeCookingBuffs.push({id:r.id, name:r.name, icon:r.icon, effect:r.effect});
  if(progression)progression.setPreparedMeals(activeCookingBuffs);
  savePersistentData();
  showInvNotif(`🍲 ${r.name} preparado!`);
  renderCookingPanel();
}
function applyCookingBuffs(p){
  CampProgressionSystem.applyMealsToPlayer(p,runCookingBuffs,(pl,amount)=>healCampaignPlayer(pl,amount,undefined,undefined,false));
}
function applyCookingWaveRegen(p){
  CampProgressionSystem.applyMealWaveRegen(p,runCookingBuffs,(pl,amount)=>healCampaignPlayer(pl,amount,undefined,undefined,true));
}
function applyCookingKillEffects(p,target){
  CampProgressionSystem.applyMealKillEffects(p,target,runCookingBuffs,(pl,amount)=>healCampaignPlayer(pl,amount,undefined,undefined,true));
}

const CampProgressionSystem=CampProgressionCore.create({
  saveSystem:SaveSystem,
  getGlobalInventory:()=>globalInventory,
  getFishInventory:()=>fishInventory,
  getMetaUpgrades:()=>metaUpgrades,
  getWorkshopUpgrades:()=>workshopUpgrades,
  onTide:pl=>globalThis.MXBonus?.mare(pl),
  onShed:pl=>globalThis.MXBonus?.pele(pl),
  saveGlobal:immediate=>savePersistentData(Boolean(immediate)),
  saveFish:()=>saveFishInventory(),
  itemName:id=>LOOT_ITEM_NAME(id),
  itemPixelKind:id=>PET_MATERIALS[id]?.[1]||gameItemPixelKind(id),
  notify:message=>showInvNotif(message),
  announce:(x,y,message)=>spawnLevelUpNotice(x,y,message,0),
  getIsBossRush:()=>Boolean(bossRushMode),
  getWave:()=>Number(wave)||0,
  isBoss:target=>target===bossOrc||target===bossSkel||target===bossSpider||target===bossMajor||target===petBoss||Boolean(target?.isBoss),
});
for(const def of CampProgressionSystem.GASTRONOMY_UPGRADES){
  if(!META_UPGRADE_DEFS.some(item=>item.id===def.id))META_UPGRADE_DEFS.push(def);
  if(typeof metaUpgrades[def.id]==='undefined')metaUpgrades[def.id]=def.maxLevel===1?false:0;
}
const PET_RECIPES = [
  {id:'refresco_bosque',name:'Refresco do Bosque',pixelIcon:'bowl',rarity:'comum',duration:'1 expedição',
   desc:'Recupera 3% da vida máxima por onda.',cost:{amora:1,melancia:1},effect:{regen_per_wave:.03}},
  {id:'geleia_solar',name:'Geleia Solar',pixelIcon:'fire',rarity:'rara',duration:'1 expedição',
   desc:'Aumenta o dano em 8%.',cost:{fruta_estelar:1,maca_fogo:1},effect:{dmg_mult:1.08}},
  {id:'infusao_umbral',name:'Infusão Umbral',pixelIcon:'shadow',rarity:'rara',duration:'1 expedição',
   desc:'Reduz o dano recebido em 4%.',cost:{mineral_sombra:2,cogumelo:2},effect:{damage_reduction:.04}}
];
COOKING_RECIPES.push(...PET_RECIPES);
for(const recipe of CampProgressionSystem.FISH_RECIPES){
  if(!COOKING_RECIPES.some(item=>item.id===recipe.id))COOKING_RECIPES.push(recipe);
}
