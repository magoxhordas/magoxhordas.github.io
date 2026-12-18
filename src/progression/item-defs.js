// Frutas e minerais do inventário global
const FRUIT_DEFS = [
  { key:'amora',      icon:'🫐', name:'Amora',          desc:'Fruta silvestre' },
  { key:'melancia',   icon:'🍉', name:'Melancia',        desc:'Suculenta e refrescante' },
  { key:'fruta_estelar',icon:'⭐',name:'Fruta Estelar',  desc:'Brilha no escuro' },
  { key:'cogumelo_magico',icon:'🍄',name:'Cogumelo Mágico',desc:'Fungo encantado' },
  { key:'pimenta_vulcao',icon:'🌶️',name:'Pimenta Vulcão',desc:'Queima por dentro' },
];

const MEAL_RECIPES = [
  { id:'smoothie_poder', icon:'🥤', name:'Smoothie de Poder', result:'buff_dmg',
    ingredients:[['amora',2],['melancia',1]], desc:'+25% Dano por 60s',
    apply:(p)=>{ p.dmg*=1.25; setTimeout(()=>{ if(p&&!p.dead) p.dmg/=1.25; }, 60000); showInvNotif('🥤 Smoothie: +25% Dano!'); }},
  { id:'sopa_cura', icon:'🍲', name:'Sopa Curativa', result:'buff_hp',
    ingredients:[['cogumelo_magico',1],['erva',1]], desc:'Regenera 30 HP/5s por 30s',
    apply:(p)=>{ let t=6; const iv=setInterval(()=>{ if(p&&!p.dead) p.hp=Math.min(p.maxHp,p.hp+30); if(--t<=0) clearInterval(iv); },5000); showInvNotif('🍲 Sopa: Regeneração ativa!'); }},
  { id:'picante_velocidade', icon:'🌶️', name:'Molho Relâmpago', result:'buff_spd',
    ingredients:[['pimenta_vulcao',2]], desc:'+30% Velocidade por 45s',
    apply:(p)=>{ p.speed*=1.30; setTimeout(()=>{ if(p&&!p.dead) p.speed/=1.30; }, 45000); showInvNotif('🌶️ Molho: +30% Velocidade!'); }},
  { id:'torta_estelar', icon:'🥧', name:'Torta Estelar', result:'buff_all',
    ingredients:[['fruta_estelar',2],['amora',1]], desc:'+15% Tudo por 90s',
    apply:(p)=>{ p.dmg*=1.15;p.speed*=1.15; setTimeout(()=>{ if(p&&!p.dead){p.dmg/=1.15;p.speed/=1.15;} }, 90000); showInvNotif('🥧 Torta: +15% Tudo!'); }},
  { id:'elixir_escudo', icon:'🧃', name:'Elixir Escudo', result:'buff_def',
    ingredients:[['melancia',2],['cogumelo_magico',1]], desc:'+20 HP Máximo permanente',
    apply:(p)=>{ p.maxHp+=20; p.hp=Math.min(p.hp+20,p.maxHp); showInvNotif('🧃 Elixir: +20 HP Máximo!'); }},
];

const ARMOR_DEFS = [
  { id:'peito_madeira', icon:'🪵', name:'Peitoral de Madeira', slot:'chest',
    reduction:3, cost:[['madeira',4],['pedra',2]], desc:'-3 dano fixo recebido' },
  { id:'capacete_pedra', icon:'🪨', name:'Capacete de Pedra', slot:'helm',
    reduction:4, cost:[['pedra',5],['madeira',2]], desc:'-4 dano fixo recebido' },
  { id:'peito_ferro', icon:'⛏️', name:'Peitoral de Ferro', slot:'chest',
    reduction:8, cost:[['ferro',3],['pedra',4]], desc:'-8 dano fixo recebido' },
  { id:'armadura_cristal', icon:'💎', name:'Armadura de Cristal', slot:'full',
    reduction:14, cost:[['cristal',2],['ferro',3],['pedra',3]], desc:'-14 dano fixo recebido' },
];

const MINERAL_DEFS = [
  { key:'madeira', icon:'🪵', name:'Madeira' },
  { key:'pedra',   icon:'🪨', name:'Pedra' },
  { key:'ferro',   icon:'⛏️', name:'Ferro' },
  { key:'cristal', icon:'💎', name:'Cristal' },
];

// Estado de armadura equipada
let equippedArmor = null; // { id, reduction }

function getArmorReduction(){
  return equippedArmor ? equippedArmor.reduction : 0;
}



// ═══════════════════════════════════════════════════════
