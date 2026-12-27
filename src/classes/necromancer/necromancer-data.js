// Dados canonicos da quinta classe. Este arquivo nao guarda estado de partida:
// almas, cadaveres e invocacoes vivem apenas no NecromancerSystem.
(function(global){
  'use strict';

  const CLASS_DEF=Object.freeze({
    id:'necromancer',name:'Necromante',weapon:'Foco Profano',color:'#70d98b',
    badge:'NECROMANCIA',desc:'Invoca mortos, recolhe almas e controla o campo.',
    stats:Object.freeze({vida:43,dano:72,veloc:55,crit:42}),
    ability:'Senhor dos Mortos',
    abilityDesc:'Começa com um servo esqueleto. O Cajado usa Almas, inimigos abatidos podem ressuscitar e o Sino fortalece os Reanimados.',
    baseHp:120,baseDmg:34,baseSpd:132,baseAtk:760,baseRange:300,baseMulti:0,
    abilityKey:'necromancy',previewPalKey:'PAL_NECROMANCER',
    shopItems:Object.freeze([]),
  });

  // Mantemos os cinco estagios oficiais do jogo. O Incomum funciona como
  // ponte real entre Comum e Raro, sem remover nenhum nivel existente.
  const WEAPON_SPECS=[
    ['necromancer_dead_staff','Cajado dos Mortos','necromancer_dead_staff','#7ae59a',18,285,1150,[
      'Ergue 1 Guerreiro Esqueleto permanente ao custo de 2 almas.',
      'O Guerreiro recebe +5% de velocidade de ataque e reposição um pouco mais rápida.',
      'Pode manter 2 Guerreiros; ambos recebem +10% de velocidade de ataque.',
      'Guerreiros recebem +20% de vida e explodem por 60% de um ataque ao morrer.',
      'Abates dos Guerreiros têm 16% de chance de erguer outro Reanimado, respeitando o limite da classe.'
    ]],
    ['necromancer_profane_grimoire','Grimório Profano','necromancer_profane_grimoire','#a66bff',22,330,900,[
      'Dispara um projétil profano que aplica Marca Profana por 3s.',
      'O projétil persegue melhor o alvo e a marca dura 3,5s.',
      'Dispara um segundo tomo de 55% contra outro alvo próximo.',
      'A morte de um marcado espalha a marca uma única vez para 1 inimigo próximo.',
      'A cada 5 disparos, uma Página Maldita explode por 160% de dano em área.'
    ]],
    ['necromancer_soul_scythe','Foice das Almas','necromancer_soul_scythe','#79e8d0',27,118,880,[
      'Corte em arco; abates com a Foice recebem +15 pontos percentuais de chance de Alma.',
      'O arco cresce 8% e o golpe recebe a progressão normal de dano.',
      'O alcance cresce 15% e a coleta de Alma cura 1 de vida.',
      'A cada 4 ataques, colhe inimigos comuns abaixo de 8% de vida e garante Alma.',
      'A cada 6s, cria um anel de Colheita de 140%; chefes nunca são executados.'
    ]],
    ['necromancer_cursed_skull','Crânio Amaldiçoado','necromancer_cursed_skull','#8d55cf',20,315,980,[
      'Lança um crânio que causa Putrefação por 4s.',
      'Uma nova aplicação renova a duração sem acumular infinitamente.',
      'A morte do amaldiçoado causa uma pequena explosão.',
      'A explosão aplica Putrefação reduzida uma única vez em inimigos próximos.',
      'Putrefação ganha dano moderado contra alvos feridos, com bônus limitado em chefes.'
    ]],
    ['necromancer_spectral_lantern','Lanterna Espectral','necromancer_spectral_lantern','#70cfff',19,320,1040,[
      'Mantém 1 Espírito rápido de vida baixa e ataque espectral.',
      'O Espírito recebe +10% de vida.',
      'Pode manter 2 Espíritos.',
      'O ataque do Espírito perfura 1 alvo com dano secundário reduzido.',
      'A cada 4 ataques, deixa um rastro espectral curto de dano baixo.'
    ]],
    ['necromancer_bone_totem','Totem de Ossos','necromancer_bone_totem','#ded3b0',17,260,1320,[
      'Ergue 1 totem sem colisão por 8s que dispara lascas de osso.',
      'O totem dura 9s.',
      'O totem ataca 15% mais rápido e dura 9,5s.',
      'A cada 4 tiros, uma lasca se fragmenta em 2 projéteis menores.',
      'Emite Pulso dos Mortos: dano baixo e +10% de ataque para summons próximos.'
    ]],
    ['necromancer_corrupted_heart','Coração Corrompido','necromancer_corrupted_heart','#e05273',23,150,1180,[
      'Pulsa dano profano ao redor e recupera vida com limite por segundo.',
      'O intervalo do pulso diminui levemente.',
      'A área do pulso cresce 15%.',
      'Ao acertar 3 inimigos, cura uma pequena quantidade com recarga interna.',
      'Abaixo de 35% de vida, o pulso causa +20% de dano e cura um pouco mais.'
    ]],
    ['necromancer_death_bell','Sino dos Mortos','necromancer_death_bell','#d9c071',16,240,1450,[
      'Toca um pulso em até 2 Reanimados, cura 25% da vida e fere inimigos próximos.',
      'A cura dos Reanimados sobe para 35%.',
      'Afeta até 3 Reanimados e cura 45% da vida.',
      'Reanimados fortalecidos causam +25% de dano por 4s.',
      'A cada quarta ativação, restaura toda a vida e duplica o dano do pulso.'
    ]],
  ];

  const SHOP_BUFFS=[
    {id:'necromancer_soul_reservoir',name:'Reservatório de Almas',pixelIcon:'orb',effect:'necroSoulCap',values:[3,3,3,3,3]},
    {id:'necromancer_profane_army',name:'Exército Profano',pixelIcon:'shadow',effect:'necroPermanentCap',values:[1,1,1,1,1]},
    {id:'necromancer_reinforced_bones',name:'Ossos Reforçados',pixelIcon:'armor',effect:'necroSummonHp',values:[.25,.25,.25,.25,.25]},
    {id:'necromancer_command_dead',name:'Comandar os Mortos',pixelIcon:'training',effect:'necroSummonAttackSpeed',values:[.15,.15,.15,.15,.15]},
    {id:'necromancer_soul_harvest',name:'Colheita de Almas',pixelIcon:'spark',effect:'necroDirectSoulChance',values:[.30,.30,.30,.30,.30]},
    {id:'necromancer_corpse_master',name:'Mestre dos Cadáveres',pixelIcon:'skull',effect:'necroCorpseMaster',values:[1,1,1,1,1]},
    {id:'necromancer_blood_pact',name:'Pacto de Sangue',pixelIcon:'heart',effect:'necroSummonDamage',values:[.20,.20,.20,.20,.20]},
    {id:'necromancer_last_breath',name:'Último Suspiro',pixelIcon:'vortex',effect:'necroLastBreath',values:[1,1,1,1,1]},
  ];

  const CONFIG=Object.freeze({
    soulBaseCap:12,soulHardCap:20,soulTtl:8000,soulDirectChance:.22,
    soulSummonChance:.14,soulPity:6,corpseBaseCap:3,corpseBuffCap:4,
    corpseDirectChance:.35,corpseSummonChance:.22,
    permanentBaseCap:2,permanentHardCap:5,temporaryCap:3,globalCoopCap:12,
    summonProcCoefficient:.35,summonBossDamage:1.2,bossDamageToSummons:1.15,
  });

  global.NecromancerData=Object.freeze({CLASS_DEF,WEAPON_SPECS,SHOP_BUFFS,CONFIG});
})(window);
