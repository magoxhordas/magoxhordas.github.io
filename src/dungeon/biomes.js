// ═══════════════════════════════════════════════════════
// SISTEMA DE BIOMAS
// ═══════════════════════════════════════════════════════
const BIOMES = {
  dungeon: {
    name:'Dungeon', icon:'🏰',
    floorCols:['#8a7050','#927858','#7a6040','#8a7a52','#968862'],
    wallCols:['#565664','#5c5c6a','#525260','#646474','#484858'],
    wallTop:'#6e6e80', grout:'rgba(40,30,16,0.5)',
    accent:'#c8b088', glowRgb:'255,140,30',
    enemySpeedMult:1.0, enemyHpMult:1.0, poisonDmg:0,
  },
  ice: {
    name:'Cavernas de Gelo', icon:'❄️',
    floorCols:['#9ec8e8','#88b8d8','#aad0ee','#b8d8f0','#80b0cc'],
    wallCols:['#5888aa','#4a7898','#6898ba','#507090','#406880'],
    wallTop:'#7ab0d0', grout:'rgba(30,60,90,0.45)',
    accent:'#e8f6ff', glowRgb:'100,180,255',
    enemySpeedMult:0.65, enemyHpMult:1.5, poisonDmg:0,
    ambientColor:'rgba(100,180,255,0.06)',
  },
  swamp: {
    name:'Pântano Tóxico', icon:'☠️',
    floorCols:['#2a4a1a','#354d1e','#1e3a10','#3a5520','#283e16'],
    wallCols:['#1a2e0e','#243414','#1e2c0c','#28380e','#162408'],
    wallTop:'#2e4416', grout:'rgba(8,18,4,0.55)',
    accent:'#7ade4a', glowRgb:'60,220,40',
    enemySpeedMult:1.0, enemyHpMult:1.0, poisonDmg:3,
    ambientColor:'rgba(50,200,20,0.05)',
  },
  bosque: {
    name:'Bosque da Fenda', icon:'🌲',
    floorCols:['#1c3320','#22401f','#183018','#264a26','#142812'],
    wallCols:['#0f2612','#163218','#0c200e','#1a3a1c','#0a1c0a'],
    wallTop:'#245026', grout:'rgba(6,20,6,0.55)',
    accent:'#8fe07a', glowRgb:'120,240,120',
    enemySpeedMult:0.9, enemyHpMult:1.0, poisonDmg:0,
    ambientColor:'rgba(60,200,90,0.06)',
  },
  fire: {
    name:'Deserto de Fogo', icon:'🔥',
    floorCols:['#8a4020','#a04828','#7a3818','#924030','#6a3010'],
    wallCols:['#5a2a10','#6a3418','#4a2008','#603018','#3a1806'],
    wallTop:'#7a3c1a', grout:'rgba(30,10,2,0.55)',
    accent:'#ffb060', glowRgb:'255,90,10',
    enemySpeedMult:1.4, enemyHpMult:0.85, poisonDmg:0,
    ambientColor:'rgba(255,80,0,0.06)',
  },
};

function getBiomeForFloor(fl){
  const idx = Math.floor((fl-1)/5) % 4;
  return [BIOMES.dungeon, BIOMES.ice, BIOMES.swamp, BIOMES.fire][idx];
}
