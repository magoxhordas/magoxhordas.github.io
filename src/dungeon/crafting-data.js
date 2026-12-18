// ═══════════════════════════════════════════════════════
// DUNGEON ITEMS — frutas e materiais coletáveis
// ═══════════════════════════════════════════════════════
const DUNGEON_ITEMS = {
  amora:        {icon:'🫐', name:'Amora',           type:'fruit'},
  melancia:     {icon:'🍉', name:'Melancia',         type:'fruit'},
  fruta_estelar:{icon:'⭐', name:'Fruta Estelar',    type:'fruit'},
  cogumelo:     {icon:'🍄', name:'Cogumelo Místico', type:'fruit'},
  maca_fogo:    {icon:'🍎', name:'Maçã do Fogo',     type:'fruit'},
  madeira:      {icon:'🪵', name:'Madeira',           type:'material'},
  pedra:        {icon:'🪨', name:'Pedra',             type:'material'},
  mineral_sombra:{icon:'💎',name:'Mineral Sombrio',  type:'material'},
};

// ═══════════════════════════════════════════════════════
// CRAFTING RECIPES — refeições e armaduras para dungeon
// ═══════════════════════════════════════════════════════
const CRAFTING_RECIPES = {
  suco_energetico:{
    name:'Suco Energético', icon:'🥤', type:'meal',
    ingredients:{amora:1,melancia:1},
    effect:'Velocidade +25% por 45s', color:'#44ccff',
    apply(dng){ dng._speedBuff=(dng._speedBuff||0)+0.25; dng._speedBuffTimer=45000; }
  },
  sopa_regenerativa:{
    name:'Sopa Regenerativa', icon:'🍲', type:'meal',
    ingredients:{cogumelo:1,amora:1},
    effect:'Regenera 1HP/s por 60s', color:'#44ff88',
    apply(dng){ dng._regenActive=true; dng._regenActiveTimer=60000; }
  },
  elixir_estelar:{
    name:'Elixir Estelar', icon:'✨', type:'meal',
    ingredients:{fruta_estelar:1,maca_fogo:1},
    effect:'+40% Dano e 30% Crítico por 30s', color:'#ffcc00',
    apply(dng){ dng._dmgBuff=(dng._dmgBuff||0)+0.40; dng._critBuff=(dng._critBuff||0)+0.30; dng._dmgBuffTimer=30000; }
  },
  torta_explosiva:{
    name:'Torta Explosiva', icon:'💥', type:'meal',
    ingredients:{maca_fogo:2},
    effect:'AoE a cada kill por 20s', color:'#ff6600',
    apply(dng){ dng._aoe=true; dng._aoeTimer=20000; }
  },
  peitoral_madeira:{
    name:'Peitoral de Madeira', icon:'🎽', type:'armor',
    ingredients:{madeira:3,pedra:1},
    effect:'-4 dano recebido fixo', color:'#aa6622',
    apply(dng){ dng._armor=(dng._armor||0)+4; }
  },
  capacete_pedra:{
    name:'Capacete de Pedra', icon:'⛑️', type:'armor',
    ingredients:{pedra:4},
    effect:'-6 dano + +20HP máx', color:'#888888',
    apply(dng){ dng._armor=(dng._armor||0)+6; dng.pMaxHp+=20; dng.pHp=Math.min(dng.pMaxHp,dng.pHp+20); }
  },
  armadura_sombria:{
    name:'Armadura Sombria', icon:'🌑', type:'armor',
    ingredients:{mineral_sombra:1,pedra:2},
    effect:'-12 dano + +50HP + 10% vampirismo', color:'#cc88ff',
    apply(dng){ dng._armor=(dng._armor||0)+12; dng.pMaxHp+=50; dng.pHp=Math.min(dng.pMaxHp,dng.pHp+50); dng._vamp=(dng._vamp||0)+0.10; }
  },
};
