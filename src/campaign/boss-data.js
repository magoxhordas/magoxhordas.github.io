(function(global){
'use strict';
const BOSS_RUSH_LIST=[
  {id:'skeleton_king',wave:5, icon:'💀',name:'Rei Cadáver',      cls:'BossSkeletonKing', unlockWave:5, arena:'crypt'},
  {id:'aracne',        wave:10,icon:'🕷️',name:'Aracne Ancestral', cls:'BossAracne',       unlockWave:10,arena:'forest'},
  {id:'frost',         wave:15,icon:'❄️',name:'Gigante de Gelo',  cls:'BossFrostBehemoth',unlockWave:15,arena:'snow'},
  {id:'sandworm',      wave:20,icon:'🪱',name:'Verme Devorador',  cls:'BossSandworm',     unlockWave:20,arena:'desert'},
  {id:'balrog',        wave:25,icon:'🔥',name:'Balrog',           cls:'BossBalrog',       unlockWave:25,arena:'volcano'},
  {id:'hydra',         wave:30,icon:'🐉',name:'Hidra dos Afogados',cls:'BossHydra',       unlockWave:30,arena:'ship'},
  {id:'medusa',        wave:35,icon:'🐍',name:'Medusa',           cls:'BossMedusa',       unlockWave:35,arena:'greece'},
  // Guardiões: chefes do meio do capítulo, com a própria aba na tela de escolha.
  {id:'brute',         wave:12,icon:'🗿',name:'Brutamontes',      cls:'BossBrute',        unlockWave:8,arena:'snow',guardiao:true},
  // A Caçadora não é uma classe de chefe: é o objetivo da onda 9, trazido como duelo
  // (campaignObjectives.startDuel). Vida 3600, perto da Aracne deste modo.
  {id:'hunter_spider', wave:9, icon:'🕷️',name:'Aranha Caçadora', duel:'hunter_spider', hp:3600, unlockWave:9,arena:'forest', lema:'Vigia da trilha de Aracne',guardiao:true},
  {id:'white_wolf',    wave:14,icon:'🐺',name:'Lobo Branco',      cls:'BossWhiteWolf',    unlockWave:14,arena:'snow',lema:'Metade lobo, metade fera',guardiao:true},
  {id:'dune_breaker',  wave:18,icon:'🦏',name:'Quebra-Dunas',     cls:'BossDuneBreaker',  unlockWave:18,arena:'desert',lema:'Vira areia, volta martelo',guardiao:true},
  {id:'borralho',      wave:23,icon:'🌋',name:'Borralho',         cls:'BossBorralho',     unlockWave:23,arena:'volcano',lema:'Só queria um abraço',guardiao:true},
  {id:'kraken',        wave:28,icon:'🐙',name:'Kraken do Porão',  cls:'BossKraken',       unlockWave:28,arena:'ship',guardiao:true},
  {id:'chimera',       wave:33,icon:'🦁',name:'Quimera',          cls:'BossChimera',      unlockWave:33,arena:'greece',lema:'O bode é o cérebro',guardiao:true},
];

const PET_BOSS_RUSH_LIST=[
  {id:'pet_ignis',  petId:'ignis',  icon:'🔥',name:'Ignis Selvagem',  wave:8, arena:'volcano'},
  {id:'pet_zefiro', petId:'zefiro', icon:'⚡',name:'Zéfiro Selvagem', wave:10,arena:'desert'},
  {id:'pet_aurora', petId:'aurora', icon:'❄️',name:'Aurora Selvagem', wave:12,arena:'snow'},
  {id:'pet_umbra',  petId:'umbra',  icon:'🌑',name:'Umbra Selvagem',  wave:14,arena:'crypt'},
  {id:'pet_aegis',  petId:'aegis',  icon:'🦁',name:'Aegis Selvagem',  wave:16,arena:'forest'},
];

const BOSS_RUSH_ARENA_NAMES={
  crypt:'CASTELO DOS MORTOS',
  forest:'BOSQUE ANCESTRAL',
  snow:'FORTALEZA GLACIAL',
  desert:'DESERTO DEVORADOR',
  volcano:'FORJA INFERNAL',
  ship:'NAVIO DOS AFOGADOS',
  greece:'ARENA DAS GÓRGONAS'
};

global.MagoCampaignBossData=Object.freeze({
  BOSS_RUSH_LIST,
  PET_BOSS_RUSH_LIST,
  BOSS_RUSH_ARENA_NAMES
});
})(window);
