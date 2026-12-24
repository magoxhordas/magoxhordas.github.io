// ═══════════════════════════════════════════════════════
// SISTEMA DE INVENTÁRIO PERSISTENTE
// ═══════════════════════════════════════════════════════
const LOOT_DEFS = {
  trigo:          { icon:'🌾', name:'Trigo',           desc:'Semente básica. Cresce em 3 ondas.',   growTime:3, yield:3, value:2, rarity:'comum' },
  tomate:         { icon:'🍅', name:'Tomate',           desc:'Colheita abundante. Cresce em 4 ondas.', growTime:4, yield:3, value:4, rarity:'comum' },
  erva:           { icon:'🌿', name:'Erva Mágica',      desc:'Ingrediente raro. Cresce em 6 ondas.', growTime:6, yield:2, value:8, rarity:'comum' },
  cogumelo_lua:   { icon:'🍄', name:'Cogumelo da Lua',  desc:'Raro. Cresce em 8 ondas. Emite luz mágica.', growTime:8, yield:1, value:15, rarity:'rara' },
  raiz_sangue:    { icon:'🌺', name:'Raiz de Sangue',   desc:'Mística. Cresce em 10 ondas. Poder de ataque.', growTime:10, yield:1, value:25, rarity:'mistica' },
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
  destino_reviver:0, destino_credito:0, destino_leitura:0, destino_padroeiro:0, destino_trofeu:0, destino_eco:false,
  // Gastronomia Arcana
  gastro_maestria:0, gastro_precisao:0, gastro_mesa:false,
  gastro_mares:0, gastro_profundezas:false, gastro_conservacao:0,
};

// Workshops e crafting state
let workshopUpgrades = { enxada_metal:0, regador_ferro:0, vara_pesca:0, machado_picareta:0,
  primeira_arma:0, solado_ferro:0, bigorna_viagem:0,
  talismã_fogo:0, talismã_gelo:0, talismã_sombra:0, talismã_espinhos:0, talismã_trovao:0 };
let activeCookingBuffs = []; // [{id, name, icon, timer, effect}]
let runCookingBuffs = [];    // snapshot aplicado à expedição atual
let selectedBiome = 'castelo';

/* Quanto vale cada nível das melhorias permanentes. Uma tabela só: a partida, as telas e os
   textos leem daqui. Num jogo de partidas repetidas a força tem de vir da expedição; a vila dá
   um empurrão. Tudo no máximo rende perto de +60% de dano e 26% de redução. */
const META_BONUS=Object.freeze({
  vida_base:10, dano_base:.05, velocidade:.03, sorte_loot:.01, farm_raridade:.25,
  exp_resistencia:.03, exp_recuperacao:.03,
  talisma_fogo:.05, talisma_gelo:.10, talisma_sombra:.03,
  coleta:1, credito:10, leitura:1,
  // Um valor por nível, na ordem.
  espinhos:Object.freeze([.4,.7,1]), trovao_acertos:Object.freeze([12,10,8]), trovao_dano:.6,
  solado:Object.freeze([.6,.9,1.3]), padroeiro:Object.freeze([3,5,8]), trofeu:Object.freeze([.02,.03,.04]),
});
// Talismãs que cabem na mochila: comprar todos abre escolhas, não soma tudo.
const TALISMAS_POR_PARTIDA=3;
const REDUCAO_DA_VILA=.30;           // teto somado de Pele Grossa, treino e Talismã das Sombras
// A defesa da classe fica por fora do teto da vila.
function reforcaDefesa(pl,quanto){
  const nata=(typeof CLASS_DEFS!=='undefined'&&CLASS_DEFS[pl.classId]?.baseArmor)||0;
  pl.dmgReduce=Math.max(pl.dmgReduce||0,Math.min(nata+REDUCAO_DA_VILA,(pl.dmgReduce||0)+quanto));
}
/* Chance de cada inimigo largar algo para a vila. A loja da partida multiplica em vez de somar.
   Com isto o acampamento inteiro pede de 30 a 50 expedições, conforme a coleta
   (docs/BALANCING.md). */
const SAQUE_BASE=.05, SAQUE_MAXIMO=.12;
const porCento=n=>(Math.round(n*1000)/10).toLocaleString('pt-BR')+'%';
/* Preço em degraus: o primeiro nível sai de uma expedição, o último pede várias. `raro` entra
   a partir do nível `de` e cresce junto. */
const META_DEGRAUS=Object.freeze([1,2.2,4,6.5,10]);
const emDegraus=(base,raro)=>lv=>{
  const d=META_DEGRAUS[Math.max(0,Math.min(META_DEGRAUS.length-1,lv))],custo={};
  for(const [id,n] of Object.entries(base))custo[id]=Math.ceil(n*d);
  if(raro&&lv>=raro.de)custo[raro.id]=Math.ceil(raro.n*(lv-raro.de+1));
  return custo;
};

// Custo das melhorias Merlin — agora organizado por árvore
const META_UPGRADE_DEFS = [
  // Árvore da Alma
  { id:'vida_base',    tree:'alma', icon:'❤️', name:`+${META_BONUS.vida_base} Vida Base`,       desc:'Aumenta a vida base do herói permanentemente.',   maxLevel:5, cost:emDegraus({tomate:4,madeira:3,pedra:2}) },
  { id:'dano_base',    tree:'alma', icon:'⚔️', name:`+${porCento(META_BONUS.dano_base)} Dano Base`,      desc:'Aumenta o dano base de todos os personagens.',    maxLevel:5, cost:emDegraus({erva:4,pedra:5,madeira:3},{id:'raiz_sangue',de:3,n:3}) },
  { id:'velocidade',   tree:'alma', icon:'💨', name:`+${porCento(META_BONUS.velocidade)} Velocidade`,      desc:'Melhora a velocidade de movimento permanentemente.', maxLevel:4, cost:emDegraus({trigo:6,madeira:3,pedra:3}) },
  { id:'sorte_loot',   tree:'alma', icon:'🍀', name:'Sorte na coleta',           desc:`Inimigos largam ${porCento(META_BONUS.sorte_loot/SAQUE_BASE)} mais recursos para a vila por nível.`,    maxLevel:3, cost:emDegraus({erva:6,tomate:5},{id:'cogumelo_lua',de:0,n:2}) },
  { id:'arma_sword',   tree:'alma', icon:'⚔️', name:'Desbloquear Espada',  desc:'A Espada aparecerá na loja durante as runs.',     maxLevel:1, cost:()=>({madeira:10, pedra:7}) },
  { id:'arma_bow',     tree:'alma', icon:'🏹', name:'Desbloquear Arco',    desc:'O Arco aparecerá na loja durante as runs.',       maxLevel:1, cost:()=>({madeira:8, erva:5, pedra:4}) },
  { id:'arma_axe',     tree:'alma', icon:'🪓', name:'Desbloquear Machado', desc:'O Machado aparecerá na loja durante as runs.',    maxLevel:1, cost:()=>({madeira:9, pedra:9}) },
  // Árvore da Fazenda
  { id:'farm_velocidade', tree:'fazenda', icon:'🌱', name:'Crescimento Rápido', desc:'Plantas crescem 1 onda mais rápido.', maxLevel:3, cost:emDegraus({trigo:9,madeira:6,tomate:5}) },
  { id:'farm_raridade',   tree:'fazenda', icon:'🌺', name:'Terra Fértil',       desc:`+${porCento(META_BONUS.farm_raridade)} chance de sementes raras caírem de inimigos.`, maxLevel:3, cost:emDegraus({erva:6,pedra:6},{id:'raiz_sangue',de:0,n:2}) },
  { id:'farm_parcelas',   tree:'fazenda', icon:'🪴', name:'Nova Parcela',       desc:'Desbloqueia 5 parcelas extras na fazenda.', maxLevel:2, cost:(lv)=>({madeira:12+lv*6, pedra:8+lv*4}) },
  // Árvore de Expedição
  { id:'exp_resistencia', tree:'expedicao', icon:'🛡', name:'Pele Grossa',      desc:`Reduz o dano recebido em ${porCento(META_BONUS.exp_resistencia)} por nível.`, maxLevel:4, cost:emDegraus({pedra:7,erva:4,madeira:4}) },
  { id:'exp_eventos',     tree:'expedicao', icon:'🎲', name:'Instinto Selvagem', desc:'Aumenta a chance de eventos positivos em 5 pontos percentuais por nível.', maxLevel:3, cost:emDegraus({erva:8,tomate:7},{id:'cogumelo_lua',de:0,n:2}) },
  { id:'exp_recuperacao', tree:'expedicao', icon:'💚', name:'Toque Vital',       desc:`Ao entrar em nova onda, regenera ${porCento(META_BONUS.exp_recuperacao)} da vida máxima.`, maxLevel:3, cost:emDegraus({tomate:9,erva:6},{id:'raiz_sangue',de:0,n:2}) },
  // Árvore do Destino — recursos raros, poucas cargas por partida.
  { id:'destino_reviver', tree:'destino', icon:'🧵', name:'Fio do Destino',
    desc:'Concede 1 renascimento por partida. Retorna com 35% da vida e 2,5s de proteção.',
    maxLevel:2, cost:lv=>({cogumelo_lua:12+lv*16, raiz_sangue:10+lv*14, pedra:45+lv*55, erva:30+lv*40}) },
  { id:'destino_credito', tree:'destino', icon:'🪙', name:'Crédito do Mercador',
    desc:`Começa a campanha com ${META_BONUS.credito} moedas por nível para a primeira loja. Ele anota tudo.`,
    maxLevel:3, cost:emDegraus({trigo:10,tomate:8,madeira:6}) },
  { id:'destino_leitura', tree:'destino', icon:'📖', name:'Segunda Leitura',
    desc:'Na escolha da bênção, dispensa a divindade e chama outra. Uma troca por partida a cada nível.',
    maxLevel:3, cost:emDegraus({erva:9,tomate:9},{id:'cogumelo_lua',de:0,n:3}) },
  { id:'destino_padroeiro', tree:'destino', icon:'🕯', name:'Deus Padroeiro',
    desc:'Escolha uma das 15 divindades para atender mais vezes. Chance de ser ela na primeira bênção:',
    maxLevel:3, cost:emDegraus({trigo:9,erva:8},{id:'raiz_sangue',de:0,n:3}) },
  { id:'destino_trofeu', tree:'destino', icon:'🏆', name:'Troféu Vivo',
    desc:'Cada senhor de capítulo vencido na campanha aumenta o seu dano até o fim da partida.',
    maxLevel:3, cost:emDegraus({pedra:12,erva:9},{id:'raiz_sangue',de:0,n:4}) },
  { id:'destino_eco', tree:'destino', icon:'💠', name:'Quarto Eco',
    desc:'Abre mais um espaço de Eco. Pede uma Pérola Afogada, que só a Hidra guarda.',
    maxLevel:1, cost:()=>({perola_afogada:1, cogumelo_lua:28, raiz_sangue:24, pedra:110, erva:70}) },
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
const listaDeSaque=pesos=>Object.freeze(Object.entries(pesos).flatMap(([item,n])=>Array(n).fill(item)));
const SAQUE_COMUM=listaDeSaque({semente_trigo:3,semente_tomate:3,semente_erva:3,madeira:4,pedra:5});

function rollLootDrop(x, y){
  const chance = Math.min(SAQUE_MAXIMO,(SAQUE_BASE + (metaUpgrades.sorte_loot||0)*META_BONUS.sorte_loot)*(1+(typeof getCampaignShopLootBonus==='function'?getCampaignShopLootBonus():0)))*(globalThis.MXDestino?.achados||1);
  if(Math.random() > chance) return;

  // Sementes raras saem primeiro: 4% e 2% do que cai, mais Terra Fértil.
  const rareMult = (1 + (metaUpgrades.farm_raridade||0)*META_BONUS.farm_raridade)*(globalThis.MXDestino?.raros||1), sorte=Math.random();
  const comum = globalThis.MXDestino?.saque?listaDeSaque(MXDestino.saque):SAQUE_COMUM;
  const item = sorte<.02*rareMult?'semente_raiz_sangue':sorte<.06*rareMult?'semente_cogumelo_lua':
    comum[Math.floor(Math.random()*comum.length)];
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
  const scaleX = rect.width/W, scaleY = rect.height/H;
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
