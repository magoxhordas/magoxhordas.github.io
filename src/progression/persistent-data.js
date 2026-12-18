// ═══════════════════════════════════════════════════════
// SISTEMA DE INVENTÁRIO PERSISTENTE
// ═══════════════════════════════════════════════════════
const LOOT_DEFS = {
  trigo:          { icon:'🌾', name:'Trigo',           desc:'Semente básica. Cresce em 2 ondas.',   growTime:2, yield:3, value:2, rarity:'comum' },
  tomate:         { icon:'🍅', name:'Tomate',           desc:'Colheita abundante. Cresce em 3 ondas.', growTime:3, yield:4, value:4, rarity:'comum' },
  erva:           { icon:'🌿', name:'Erva Mágica',      desc:'Ingrediente raro. Cresce em 4 ondas.', growTime:4, yield:2, value:8, rarity:'comum' },
  cogumelo_lua:   { icon:'🍄', name:'Cogumelo da Lua',  desc:'Raro. Cresce em 5 ondas. Emite luz mágica.', growTime:5, yield:2, value:15, rarity:'rara' },
  raiz_sangue:    { icon:'🌺', name:'Raiz de Sangue',   desc:'Mística. Cresce em 6 ondas. Poder de ataque.', growTime:6, yield:1, value:25, rarity:'mistica' },
  madeira:        { icon:'🪵', name:'Madeira',          desc:'Material de construção.',   growTime:0, yield:0, value:3, rarity:'comum' },
  pedra:          { icon:'🪨', name:'Pedra',            desc:'Material resistente.',      growTime:0, yield:0, value:3, rarity:'comum' },
};

// Inventário global persistente
let globalInventory = {
  trigo:0, tomate:0, erva:0, madeira:0, pedra:0, cogumelo_lua:0, raiz_sangue:0,
  semente_trigo:0, semente_tomate:0, semente_erva:0,
  semente_cogumelo_lua:0, semente_raiz_sangue:0,
};

let villageSave=null;
let totalWavesSurvived = 0;

// Meta-progressão
let metaUpgrades = {
  vida_base:0, dano_base:0, velocidade:0, sorte_loot:0,
  arma_sword:false, arma_bow:false, arma_axe:false,
  // Árvore de Fazenda
  farm_velocidade:0, farm_raridade:0, farm_parcelas:0,
  // Árvore de Expedição
  exp_resistencia:0, exp_eventos:0, exp_recuperacao:0,
  // Árvore do Destino
  destino_reviver:0,
  // Gastronomia Arcana
  gastro_maestria:0, gastro_precisao:0, gastro_mesa:false,
  gastro_mares:0, gastro_profundezas:false, gastro_conservacao:0,
};

// Workshops e crafting state
let workshopUpgrades = { enxada_metal:0, regador_ferro:0, vara_pesca:0, talismã_fogo:0, talismã_gelo:0, talismã_sombra:0 };
let activeCookingBuffs = []; // [{id, name, icon, timer, effect}]
let runCookingBuffs = [];    // snapshot aplicado à expedição atual
let selectedBiome = 'castelo';

// Custo das melhorias Merlin — agora organizado por árvore
const META_UPGRADE_DEFS = [
  // Árvore da Alma
  { id:'vida_base',    tree:'alma', icon:'❤️', name:'+20 Vida Base',       desc:'Aumenta a vida base do herói permanentemente.',   maxLevel:5, cost:(lv)=>({tomate:4+lv*3, madeira:3+lv*2, pedra:2+lv}) },
  { id:'dano_base',    tree:'alma', icon:'⚔️', name:'+10% Dano Base',      desc:'Aumenta o dano base de todos os personagens.',    maxLevel:5, cost:(lv)=>({erva:3+lv*2, pedra:5+lv*2, madeira:2+lv}) },
  { id:'velocidade',   tree:'alma', icon:'💨', name:'+5% Velocidade',      desc:'Melhora a velocidade de movimento permanentemente.', maxLevel:4, cost:(lv)=>({trigo:6+lv*3, madeira:3+lv*2, pedra:2+lv}) },
  { id:'sorte_loot',   tree:'alma', icon:'🍀', name:'Sorte na coleta',           desc:'Mais 15 pontos percentuais por nível na chance de obter recursos. Limite de 60%.',    maxLevel:3, cost:(lv)=>({erva:5+lv*2, tomate:3+lv*2, cogumelo_lua:1+lv}) },
  { id:'arma_sword',   tree:'alma', icon:'⚔️', name:'Desbloquear Espada',  desc:'A Espada aparecerá na loja durante as runs.',     maxLevel:1, cost:()=>({madeira:10, pedra:7}) },
  { id:'arma_bow',     tree:'alma', icon:'🏹', name:'Desbloquear Arco',    desc:'O Arco aparecerá na loja durante as runs.',       maxLevel:1, cost:()=>({madeira:8, erva:5, pedra:4}) },
  { id:'arma_axe',     tree:'alma', icon:'🪓', name:'Desbloquear Machado', desc:'O Machado aparecerá na loja durante as runs.',    maxLevel:1, cost:()=>({madeira:9, pedra:9}) },
  // Árvore da Fazenda
  { id:'farm_velocidade', tree:'fazenda', icon:'🌱', name:'Crescimento Rápido', desc:'Plantas crescem 1 onda mais rápido.', maxLevel:3, cost:(lv)=>({trigo:8+lv*4, madeira:5+lv*3, tomate:2+lv}) },
  { id:'farm_raridade',   tree:'fazenda', icon:'🌺', name:'Terra Fértil',       desc:'+20% chance de sementes raras caírem de inimigos.', maxLevel:3, cost:(lv)=>({erva:5+lv*3, pedra:4+lv*2, raiz_sangue:1+lv}) },
  { id:'farm_parcelas',   tree:'fazenda', icon:'🪴', name:'Nova Parcela',       desc:'Desbloqueia 5 parcelas extras na fazenda.', maxLevel:2, cost:(lv)=>({madeira:12+lv*6, pedra:8+lv*4}) },
  // Árvore de Expedição
  { id:'exp_resistencia', tree:'expedicao', icon:'🛡', name:'Pele Grossa',      desc:'Reduz o dano recebido em 10% por nível.', maxLevel:4, cost:(lv)=>({pedra:7+lv*4, erva:4+lv*2, madeira:3+lv}) },
  { id:'exp_eventos',     tree:'expedicao', icon:'🎲', name:'Instinto Selvagem', desc:'Aumenta a chance de eventos positivos em 5 pontos percentuais por nível.', maxLevel:3, cost:(lv)=>({erva:7+lv*3, tomate:5+lv*2, cogumelo_lua:1+lv}) },
  { id:'exp_recuperacao', tree:'expedicao', icon:'💚', name:'Toque Vital',       desc:'Ao entrar em nova onda, regenera 8% da vida máxima.', maxLevel:3, cost:(lv)=>({tomate:8+lv*4, erva:5+lv*3, raiz_sangue:1+lv}) },
  // Árvore do Destino — recursos raros, poucas cargas por partida.
  { id:'destino_reviver', tree:'destino', icon:'🧵', name:'Fio do Destino',
    desc:'Concede 1 renascimento por partida. Retorna com 35% da vida e 2,5s de proteção.',
    maxLevel:2, cost:(lv)=>({cogumelo_lua:5+lv*5, raiz_sangue:5+lv*5, pedra:18+lv*12, erva:12+lv*8}) },
];

function loadPersistentData(){
  try {
    const d = SaveSystem.readJSON('mago_hordas_v4', null, {
      validate:value=>!!value&&typeof value==='object'&&!Array.isArray(value)
    });
    if(d){
      if(Number.isSafeInteger(d.campCoins))campCoins=Math.max(0,d.campCoins);
      villageSave=d.valley||null;
      if(d.inventory) globalInventory = {...globalInventory, ...d.inventory};
      if(d.totalWaves) totalWavesSurvived = d.totalWaves;
      if(d.metaUpgrades) metaUpgrades = {...metaUpgrades, ...d.metaUpgrades};
      if(d.farmCells) farmCells = d.farmCells.map(c=>({
        ...c,
        // Compatibilidade com saves anteriores ao estado visual explicito.
        tilled:typeof c.tilled==='boolean'?c.tilled:c.state!=='empty',
      }));
      if(d.workshopUpgrades) workshopUpgrades = {...workshopUpgrades, ...d.workshopUpgrades};
    }
  } catch(e){}
}

let _saveDebounceTimer=null;
function savePersistentData(immediate=false){
  // Debounce: coalesce rapid saves into one write 800ms later (prevents race on loot drops)
  if(_saveDebounceTimer) clearTimeout(_saveDebounceTimer);
  const doSave=()=>{
    try {
      const payload={
        inventory: globalInventory, campCoins, valley:villageSave, totalWaves: totalWavesSurvived,
        metaUpgrades, farmCells: farmCells.map(c=>({...c})), workshopUpgrades,
      };
      SaveSystem.writeJSON('mago_hordas_v4',payload);
    } catch(e){}
  };
  if(immediate) doSave();
  else _saveDebounceTimer=setTimeout(doSave, 800);
}

// ── Loot drop durante o jogo ──
const LOOT_SEED_TYPES = ['semente_trigo','semente_tomate','semente_erva'];
const LOOT_SEED_RARE  = ['semente_cogumelo_lua','semente_raiz_sangue'];

function rollLootDrop(x, y){
  const chance = Math.min(.60,0.12 + (metaUpgrades.sorte_loot||0)*0.15 + (typeof getCampaignShopLootBonus==='function'?getCampaignShopLootBonus():0));
  if(Math.random() > chance) return;

  const pool = [];
  pool.push(...Array(5).fill('semente_trigo'));
  pool.push(...Array(3).fill('semente_tomate'));
  pool.push(...Array(2).fill('semente_erva'));
  pool.push(...Array(3).fill('madeira'));
  pool.push(...Array(3).fill('pedra'));
  // Rare seeds — chance aumenta com farm_raridade upgrade
  const rareMult = 1 + (metaUpgrades.farm_raridade||0)*0.2;
  if(Math.random()<0.08*rareMult) pool.push('semente_cogumelo_lua');
  if(Math.random()<0.04*rareMult) pool.push('semente_raiz_sangue');

  const item = pool[Math.floor(Math.random()*pool.length)];
  globalInventory[item] = (globalInventory[item]||0) + 1;
  savePersistentData();
  spawnLootFlyAnim(x, y, item);
  showInvNotif(`+1 ${LOOT_ITEM_NAME(item)}`);
}

const PET_MATERIALS={
  amora:['Amora','root'],melancia:['Melancia','leaf'],fruta_estelar:['Fruta Estelar','spark'],
  cogumelo:['Cogumelo Místico','mushroom'],maca_fogo:['Maçã do Fogo','fire'],mineral_sombra:['Mineral Sombrio','shadow']
};
function LOOT_ITEM_NAME(key){
  if(Object.hasOwn(PET_MATERIALS,key))return PET_MATERIALS[key][0];
  return { semente_trigo:'Semente Trigo', semente_tomate:'Semente Tomate', semente_erva:'Semente Erva',
    semente_cogumelo_lua:'Semente Cogumelo', semente_raiz_sangue:'Semente Raiz Sangue',
    madeira:'Madeira', pedra:'Pedra', trigo:'Trigo', tomate:'Tomate', erva:'Erva Mágica',
    cogumelo_lua:'Cogumelo da Lua', raiz_sangue:'Raiz de Sangue' }[key]||key;
}

function LOOT_ITEM_ICON(key){
  return { semente_trigo:'🌾', semente_tomate:'🍅', semente_erva:'🌿',
    semente_cogumelo_lua:'🍄', semente_raiz_sangue:'🌺',
    madeira:'🪵', pedra:'🪨', trigo:'🌾', tomate:'🍅', erva:'🌿',
    cogumelo_lua:'🍄', raiz_sangue:'🌺' }[key]||'📦';
}

function spawnLootFlyAnim(fromX, fromY, item){
  const canvasEl = document.getElementById('canvas');
  if(!canvasEl) return;
  const rect = canvasEl.getBoundingClientRect();
  const scaleX = rect.width/640, scaleY = rect.height/480;
  const pt=MXCamera.screen({x:fromX,y:fromY});
  const sx=rect.left+pt.x*scaleX, sy=rect.top+pt.y*scaleY;

  const fly = document.createElement('div');
  fly.className = 'loot-fly';
  fly.textContent = LOOT_ITEM_ICON(item);
  fly.style.left = sx+'px';
  fly.style.top = sy+'px';
  const tx = (Math.random()-0.5)*80;
  const ty = -70 - Math.random()*50;
  fly.style.setProperty('--tx', tx+'px');
  fly.style.setProperty('--ty', ty+'px');
  fly.style.setProperty('--tx2', tx*1.2+'px');
  fly.style.setProperty('--ty2', (ty-40)+'px');
  document.body.appendChild(fly);
  setTimeout(()=>fly.remove(), 1200);
}

let invNotifTimer = null;
function showInvNotif(msg){
  const el = document.getElementById('inv-notif');
  const txt = document.getElementById('inv-notif-text');
  if(!el||!txt) return;
  txt.textContent = msg;
  el.style.display = 'block';
  if(invNotifTimer) clearTimeout(invNotifTimer);
  invNotifTimer = setTimeout(()=>{ el.style.display='none'; }, 1800);
}

// ══ INVENTÁRIO UI ══
let inventoryOpen = false;
function toggleInventory(){
  inventoryOpen=!inventoryOpen;
  if(inventoryOpen) renderInventory();
  else MXCampUI.close('bag');
}
function renderInventory(){ MXCampUI.show('bag'); }

// ══════════════════════════════════════════════════════════
