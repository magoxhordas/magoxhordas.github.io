// ═══════════════════════════════════════════════════════
// CLASS DEFINITIONS
// ═══════════════════════════════════════════════════════
const CLASS_DEFS = {
  mage: {
    id:'mage', name:'Mago', weapon:'Cajado', color:'#9933cc',
    badge:'ARCANO',
    desc:'A quinta conjuração libera Sobrecarga em área.',
    stats:{ vida:40, dano:90, veloc:55, crit:50 },
    ability:'Prisão de Geada',
    abilityDesc:'Lentidão; 2º acerto congela por 2s, com pausa de 2,5s.',
    baseHp:95, baseDmg:24, baseSpd:132, baseAtk:640, baseRange:310, baseMulti:0,
    abilityKey:'frost',
    previewPalKey:'PAL_WIZARD',
    shopItems:[
      // ── Ofensivos ──
      {icon:'❄️',name:'Magia Glacial',      flavour:'"O frio paralisa a alma."',     desc:'+20% Dano · Lentidão mais longa',       price:12, apply:p=>{p.dmg*=1.2; p.slowDur=Math.min((p.slowDur||1200)+400,2800);}},
      {icon:'🔮',name:'Orbe Duplo',          flavour:'"Dois feitiços por um."',       desc:'+1 Projétil · -12% Dano',                price:18, apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,3);p.dmg*=0.88;}},
      {icon:'🌀',name:'Vórtice de Gelo',     flavour:'"Tudo congela ao redor."',      desc:'Chance de Congelamento instantâneo',     price:20, apply:p=>{p.instantFreeze=true;}},
      {icon:'💥',name:'Carga Arcana',        flavour:'"Pressão mágica pura."',        desc:'+40% Dano · -15% Alcance',               price:16, apply:p=>{p.dmg*=1.4; p.range*=0.85;}},
      {icon:'🔵',name:'Explosão Arcana',     flavour:'"Dano em área explosivo."',     desc:'+24% Dano',                              price:20, apply:p=>{p.dmg*=1.24;}},
      {icon:'🌙',name:'Benção Lunar',        flavour:'"A lua guia os escolhidos."',   desc:'-18% CD · +8% Velocidade',               price:24, apply:p=>{p.atkCd*=0.82; p.speed*=1.08;}},
      {icon:'⚡',name:'Velocidade Arcana',   flavour:'"Mente mais rápida."',          desc:'-22% Cooldown de ataque',                price:14, apply:p=>{p.atkCd*=0.78;}},
      {icon:'🌊',name:'Torrente Gelada',     flavour:'"Ondas que não param."',        desc:'+1 Projétil · -15% Dano',                price:22, apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,4); p.dmg*=0.85;}},
      {icon:'☄️',name:'Meteoro Arcano',      flavour:'"Do céu cai a ruína."',         desc:'+55% Dano · +50% CD',                    price:26, apply:p=>{p.dmg*=1.55; p.atkCd*=1.5;}},
      // ── Defensivos ──
      {icon:'💜',name:'Escudo Mágico',       flavour:'"A magia protege o mago."',     desc:'+60 Vida Máxima',                        price:16, apply:p=>{p.maxHp+=60; p.hp=Math.min(p.hp+60,p.maxHp);}},
      {icon:'📡',name:'Visão Arcana',        flavour:'"Enxergo além do horizonte."',  desc:'+40% Alcance de detecção',               price:12, apply:p=>{p.range*=1.4;}},
      {icon:'🛡️',name:'Barreira de Gelo',   flavour:'"Paredes que não derretem."',   desc:'+50 Vida · Inimigos lentos ao encostar', price:20, apply:p=>{p.maxHp+=50; p.hp=Math.min(p.hp+50,p.maxHp); p.iceBarrier=true;}},
      {id:'mage_cristal_instavel',icon:'💎',name:'Cristal Instável',flavour:'"Poder demais cobra seu preço."',desc:'+48% Dano · +35% CD · -15 Vida',price:24,rarity:'epic',apply:p=>{p.dmg*=1.48;p.atkCd*=1.35;p.maxHp=Math.max(45,p.maxHp-15);p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'mage_runa_conservacao',icon:'🛡️',name:'Runa de Conservação',flavour:'"O círculo não pode ser rompido."',desc:'+70 Vida · +10% Defesa · -18% Velocidade',price:22,rarity:'rare',apply:p=>{p.maxHp+=70;p.hp=Math.min(p.hp+70,p.maxHp);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.10);p.speed*=0.82;}},
      {id:'mage_eco_arcano',icon:'🔷',name:'Eco Arcano',flavour:'"Toda magia deixa uma lembrança."',desc:'+1 Projétil · -22% Dano',price:20,rarity:'rare',apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,3);p.dmg*=0.78;}},
      {id:'mage_ritual_sereno',icon:'✨',name:'Ritual Sereno',flavour:'"Respire entre as hordas."',desc:'+8 Vida por onda · -10% Dano',price:18,rarity:'uncommon',apply:p=>{p.cardEffects=p.cardEffects||{};p.cardEffects.regenPerWave=(p.cardEffects.regenPerWave||0)+8;p.dmg*=0.90;}},
      // ── Estruturas ──
      {icon:'🔥',name:'Farol de Gondor',     flavour:'"Os faróis de Gondor se acendem!"',desc:'Coloca um Farol que dispara flechas',  price:22, apply:()=>placeStructure(Beacon), isStructure:true},
      {icon:'🌳',name:'Raízes do Ent',       flavour:'"Não seja precipitado."',       desc:'Raízes que desaceleram inimigos',        price:18, apply:()=>placeStructure(EntRoot), isStructure:true},
      {icon:'🔮',name:'Palantír',            flavour:'"Vejo tudo, ouço tudo."',       desc:'Orbe que pulsa dano e lentidão em área', price:26, apply:()=>placeStructure(Palantir), isStructure:true},
      {icon:'🍳',name:'Acampamento Hobbit',  flavour:'"Segundo café da manhã!"',      desc:'Hobbit que regenera vida do jogador',    price:20, apply:()=>placeStructure(HobbitHealer), isStructure:true},
      {id:'mage_selo_eclipse',icon:'🌘',name:'Selo do Eclipse',flavour:'"A noite cobra seu tributo."',desc:'+35% Dano · -18% Vida Máxima',price:27,rarity:'epic',apply:p=>{p.dmg*=1.35;p.maxHp=Math.max(45,Math.round(p.maxHp*0.82));p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'mage_passo_lunar',icon:'🌙',name:'Passo Lunar',flavour:'"Mover-se entre dois mundos."',desc:'+18% Velocidade · -12% Dano',price:18,rarity:'uncommon',apply:p=>{p.speed*=1.18;p.dmg*=0.88;}},
    ]
  },
  warrior: {
    id:'warrior', name:'Guerreiro', weapon:'Espada', color:'#cc4422',
    badge:'TANKER',
    desc:'Combate corpo a corpo. Já entra com 10% de defesa.',
    stats:{ vida:95, dano:65, veloc:50, crit:40 },
    ability:'Lâmina Incendiária',
    abilityDesc:'Ataques deixam fogo no chão.',
    baseHp:155, baseDmg:35, baseArmor:.10, baseSpd:118, baseAtk:800, baseRange:225, baseMulti:0,
    abilityKey:'fire',
    previewPalKey:'PAL_WARRIOR_P',
    shopItems:[
      {icon:'🔥',name:'Chamas Eternas',    flavour:'"O aço sempre arde."',         desc:'+20% Dano, fogo persiste mais',    price:14, apply:p=>{p.dmg*=1.2;p.fireDur=Math.min((p.fireDur||800)+200,1800);}},
      {icon:'🛡️',name:'Escudo de Ferro',   flavour:'"Forjado nas forjas do norte."',desc:'+55 Vida Máxima',                  price:18, apply:p=>{p.maxHp+=55;p.hp=Math.min(p.hp+55,p.maxHp);}},
      {icon:'⚔️',name:'Lâmina Afiada',     flavour:'"Corta armadura como seda."',  desc:'+25% Dano',                        price:12, apply:p=>{p.dmg*=1.25;}},
      {icon:'🍶',name:'Poção do Guerreiro', flavour:'"Sangue e ferro."',            desc:'Recupera 60 de Vida',              price:10, apply:p=>{p.hp=Math.min(p.hp+60,p.maxHp);}},
      {icon:'💨',name:'Carga de Guerra',    flavour:'"Velocidade é armadura."',     desc:'+15% Velocidade de Movimento',     price:12, apply:p=>{p.speed*=1.15;}},
      {icon:'⚡',name:'Fúria de Combate',   flavour:'"Atacar sem parar."',          desc:'-15% Cooldown de Ataque',          price:18, apply:p=>{p.atkCd*=0.85;}},
      {icon:'🗡️',name:'Contra-ataque',     flavour:'"Cada golpe retorna."',        desc:'+35 Vida, +12% Dano',              price:18, apply:p=>{p.maxHp+=35;p.hp=Math.min(p.hp+35,p.maxHp);p.dmg*=1.12;}},
      {icon:'🏰',name:'Fortaleza Viva',     flavour:'"Sou o castelo."',             desc:'+60 Vida · +12% Defesa',           price:26, apply:p=>{p.maxHp+=60;p.hp=Math.min(p.hp+60,p.maxHp);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.12);}},
      {id:'warrior_lamina_pesada',icon:'🗡️',name:'Lâmina Pesada',flavour:'"Um golpe deve encerrar a luta."',desc:'+45% Dano · +30% CD',price:22,rarity:'rare',apply:p=>{p.dmg*=1.45;p.atkCd*=1.30;}},
      {id:'warrior_muralha_colossal',icon:'🧱',name:'Muralha Colossal',flavour:'"Nenhuma horda atravessa."',desc:'+90 Vida · +12% Defesa · -15% Velocidade',price:26,rarity:'epic',apply:p=>{p.maxHp+=90;p.hp=Math.min(p.hp+90,p.maxHp);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.12);p.speed*=0.85;}},
      {id:'warrior_estandarte',icon:'🚩',name:'Estandarte de Batalha',flavour:'"Enquanto ele estiver erguido, lutamos."',desc:'+25 Vida · +18% Dano · -10% Alcance',price:19,rarity:'uncommon',apply:p=>{p.maxHp+=25;p.hp=Math.min(p.hp+25,p.maxHp);p.dmg*=1.18;p.range*=0.90;}},
      {id:'warrior_pulso',icon:'⚡',name:'Pulso de Combate',flavour:'"Ataque antes que cerquem você."',desc:'-14% CD · -12% Dano',price:17,rarity:'uncommon',apply:p=>{p.atkCd*=0.86;p.dmg*=0.88;}},
      {id:'warrior_juramento_bronze',icon:'🛡️',name:'Juramento de Bronze',flavour:'"O peso também protege."',desc:'+16% Defesa · -14% Velocidade',price:22,rarity:'rare',apply:p=>{p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.16);p.speed*=0.86;}},
      {id:'warrior_fio_carmesim',icon:'🗡️',name:'Fio Carmesim',flavour:'"Uma vitória paga em sangue."',desc:'+32% Dano · -22 Vida',price:21,rarity:'rare',apply:p=>{p.dmg*=1.32;p.maxHp=Math.max(55,p.maxHp-22);p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'warrior_guarda_limiar',icon:'🏰',name:'Guarda do Limiar',flavour:'"Aqui a horda termina."',desc:'+75 Vida · +18% CD',price:24,rarity:'epic',apply:p=>{p.maxHp+=75;p.hp=Math.min(p.maxHp,p.hp+75);p.atkCd*=1.18;}},
      {id:'warrior_golpe_crepuscular',icon:'🌑',name:'Golpe Crepuscular',flavour:'"Lento. Absoluto."',desc:'+46% Dano · +38% CD',price:25,rarity:'epic',apply:p=>{p.dmg*=1.46;p.atkCd*=1.38;}},
      {id:'warrior_egide_cinzas',icon:'🛡️',name:'Égide de Cinzas',flavour:'"A defesa sobrevive ao fogo."',desc:'+45 Vida · +10% Defesa · -10% Dano',price:20,rarity:'rare',apply:p=>{p.maxHp+=45;p.hp=Math.min(p.maxHp,p.hp+45);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.10);p.dmg*=0.90;}},
      {id:'warrior_avanco_colosso',icon:'👢',name:'Avanço do Colosso',flavour:'"A muralha também marcha."',desc:'+15% Velocidade · +18% Alcance · -8% Defesa',price:19,rarity:'uncommon',apply:p=>{p.speed*=1.15;p.range*=1.18;p.dmgReduce=Math.max(-0.08,(p.dmgReduce||0)-0.08);}},
      {id:'warrior_sangue_bronze',icon:'🩸',name:'Sangue de Bronze',flavour:'"Cada corte reforça o juramento."',desc:'+5% Vampirismo · +16% CD',price:21,rarity:'rare',apply:p=>{p.lifeSteal=Math.min(0.30,(p.lifeSteal||0)+0.05);p.atkCd*=1.16;}},
      {id:'warrior_forja_solar',icon:'🔥',name:'Forja Solar',flavour:'"A lâmina carrega o amanhecer."',desc:'+18% Dano · fogo +450ms · -8% Velocidade',price:22,rarity:'rare',apply:p=>{p.dmg*=1.18;p.fireDur=Math.min((p.fireDur||800)+450,2200);p.speed*=0.92;}},
      {id:'warrior_lamina_destino',icon:'⚔️',name:'Lâmina do Destino',flavour:'"O golpe chega tarde, mas decide tudo."',desc:'+38% Dano · +30% CD',price:24,rarity:'epic',apply:p=>{p.dmg*=1.38;p.atkCd*=1.30;}},
      {id:'warrior_ultimo_bastiao',icon:'🏰',name:'Último Bastião',flavour:'"Permanecer é vencer."',desc:'+110 Vida · +8% Defesa · -22% Velocidade',price:29,rarity:'epic',apply:p=>{p.maxHp+=110;p.hp=Math.min(p.maxHp,p.hp+110);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.08);p.speed*=0.78;}},
    ]
  },
  archer: {
    id:'archer', name:'Arqueiro', weapon:'Arco', color:'#22aa55',
    badge:'ATIRADOR',
    desc:'Rápido, crítico e de longo alcance.',
    stats:{ vida:35, dano:65, veloc:95, crit:85 },
    ability:'Flecha de Plasma',
    abilityDesc:'Liga 2 inimigos e replica o dano.',
    /* BALANCEAMENTO — o Arqueiro pagava o preco de ser fragil sem receber
       vantagem nenhuma em troca. Medido pelas formulas do proprio jogo
       (dano por alvo / cooldown, com a area de cada classe):

                     1 inimigo   3    6+
         mago            38      38   38
         guerreiro       41     124  165
         viking          37     112  223
         Arqueiro ANTES  38      62   62   <- ultimo em tudo, e com 80 de vida
         Arqueiro AGORA  56     106  106

       Ou seja: nem no alvo unico, que e' a especialidade dele, ele
       liderava. Agora lidera contra alvo unico (chefes) e continua o
       ultimo em horda grande, que e' o lugar certo de um atirador.

       Tres mudancas: dano 15->16, critico inato de 25% (entregando o que
       a ficha ja' prometia) e a cadeia de plasma ligando 2 alvos em vez
       de 1. A vida segue 80 de proposito — a fragilidade E' a classe. */
    baseHp:80, baseDmg:16, baseSpd:156, baseAtk:780, baseRange:330, baseMulti:1,
    baseCrit:0.25, basePlasmaChain:2,
    abilityKey:'plasma',
    previewPalKey:'PAL_ARCHER_P',
    shopItems:[
      // ── Ofensivos ──
      {icon:'🏹',name:'Flecha Perfurante',  flavour:'"Atravessa até dragões."',      desc:'+20% Dano · +8% CD',                    price:14, apply:p=>{p.dmg*=1.20;p.atkCd*=1.08;}},
      {icon:'⚡',name:'Arco Veloz',         flavour:'"Solto antes de piscar."',      desc:'-12% CD · -8% Dano',                    price:16, apply:p=>{p.atkCd*=0.88;p.dmg*=0.92;}},
      {icon:'🏹',name:'Chuva de Flechas',   flavour:'"Céu de morte."',              desc:'+1 Projétil · -15% Dano',                price:22, apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,2);p.dmg*=0.85;}},
      {icon:'⭐',name:'Flecha Crítica',     flavour:'"Sempre no ponto fraco."',      desc:'+15% Dano · +18% Alcance · +10% CD',    price:24, apply:p=>{p.dmg*=1.15;p.range*=1.18;p.atkCd*=1.10;}},
      {icon:'🌿',name:'Vínculo de Plasma',  flavour:'"Corrente de destruição."',     desc:'+1 alvo no encadeamento (máx. 3)',       price:20, apply:p=>{p.plasmaChain=Math.min((p.plasmaChain||1)+1,3);}},
      {icon:'🎯',name:'Precisão Letal',     flavour:'"Um tiro, uma vida."',          desc:'+42% Dano · +35% CD',                   price:20, apply:p=>{p.dmg*=1.42;p.atkCd*=1.35;}},
      {icon:'💨',name:'Tempestade Plasma',  flavour:'"Plasma não conhece fim."',     desc:'+1 Projétil · -22% Dano',                price:26, apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,2);p.dmg*=0.78;}},
      {icon:'🔥',name:'Flecha Ígnea',       flavour:'"Arde mesmo na chuva."',        desc:'+15% Dano · incendeia ao acertar',       price:18, apply:p=>{p.dmg*=1.15;p.igniteSelf=true;}},
      // ── Defensivos ──
      {icon:'🎯',name:'Olho de Águia',      flavour:'"Nada escapa ao meu olhar."',   desc:'+30% Alcance',                           price:14, apply:p=>{p.range*=1.30;}},
      {icon:'💨',name:'Pés Ligeiros',       flavour:'"Rápido como o vento."',        desc:'+15% Velocidade',                        price:12, apply:p=>{p.speed*=1.15;}},
      {icon:'💚',name:'Capa Élfica',        flavour:'"Invisível como sombra."',      desc:'+30 Vida · +10% Velocidade',             price:18, apply:p=>{p.maxHp+=30;p.hp=Math.min(p.hp+30,p.maxHp);p.speed*=1.10;}},
      {icon:'🌲',name:'Espírito da Floresta',flavour:'"A floresta protege seus filhos."',desc:'+60 Vida',                           price:16, apply:p=>{p.maxHp+=60;p.hp=Math.min(p.hp+60,p.maxHp);}},
      {id:'archer_tiro_espera',icon:'🎯',name:'Tiro de Espera',flavour:'"Uma flecha. Uma oportunidade."',desc:'+55% Dano · Tiro único · +60% CD',price:25,rarity:'epic',apply:p=>{p.dmg*=1.55;p.multiShot=0;p.atkCd*=1.60;}},
      {id:'archer_aljava_controlada',icon:'🏹',name:'Aljava Controlada',flavour:'"Mais flechas, menos força em cada uma."',desc:'+1 Projétil · -24% Dano',price:21,rarity:'rare',apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,2);p.dmg*=0.76;}},
      {id:'archer_mira_movel',icon:'🦅',name:'Mira em Movimento',flavour:'"Nunca permaneça no mesmo lugar."',desc:'+20% Alcance · +12% Velocidade · -12% Dano',price:19,rarity:'uncommon',apply:p=>{p.range*=1.20;p.speed*=1.12;p.dmg*=0.88;}},
      {id:'archer_capa_cacador',icon:'🛡️',name:'Capa do Caçador',flavour:'"Sobreviver também é vencer."',desc:'+35 Vida · +8% Defesa · -10% Alcance',price:18,rarity:'uncommon',apply:p=>{p.maxHp+=35;p.hp=Math.min(p.hp+35,p.maxHp);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.08);p.range*=0.90;}},
      // ── Estruturas ──
      {icon:'🦅',name:'Ninho de Águias',    flavour:'"As grandes águias estão chegando!"',desc:'Ninho que lança águias em inimigos', price:24, apply:()=>placeStructure(EagleNest), isStructure:true},
      {icon:'🛡️',name:'Escudo de Mithril', flavour:'"Mithril — mais leve que pena."',desc:'Escudo orbita o jogador bloqueando dano',price:22, apply:()=>placeStructure(MithrilShield), isStructure:true},
      {icon:'⚙️',name:'Balista Anã',       flavour:'"Forjada nas minas de Moria."', desc:'Balista pesada foca em bosses',          price:28, apply:()=>placeStructure(Ballista), isStructure:true},
      {icon:'🍳',name:'Acampamento Hobbit', flavour:'"Segundo café da manhã!"',      desc:'Hobbit que regenera vida do jogador',    price:20, apply:()=>placeStructure(HobbitHealer), isStructure:true},
      {id:'archer_lua_crescente',icon:'🌙',name:'Lua Crescente',flavour:'"A flecha segue o arco da lua."',desc:'+26% Dano · -14% Alcance',price:21,rarity:'rare',apply:p=>{p.dmg*=1.26;p.range*=0.86;}},
      {id:'archer_aljava_sombria',icon:'🏹',name:'Aljava Sombria',flavour:'"Quantidade exige sacrifício."',desc:'+1 Projétil · -20% Dano · +22% CD',price:25,rarity:'epic',apply:p=>{p.multiShot=Math.min((p.multiShot||0)+1,2);p.dmg*=0.80;p.atkCd*=1.22;}},
    ]
  },
  viking: {
    id:'viking', name:'Viking', weapon:'Machado', color:'#cc8822',
    badge:'BERSERKER',
    desc:'Dano alto e roubo de vida.',
    stats:{ vida:80, dano:85, veloc:60, crit:65 },
    ability:'Grito de Guerra',
    abilityDesc:'Converte 15% do dano em vida por 5s, até 4% da vida por segundo.',
    baseHp:130, baseDmg:34, baseSpd:135, baseAtk:780, baseRange:250, baseMulti:0,
    abilityKey:'berserk',
    previewPalKey:'PAL_VIKING_P',
    shopItems:[
      {icon:'🪓',name:'Machado Brutal',     flavour:'"Força pura e bruta."',        desc:'+25% Dano',                        price:14, apply:p=>{p.dmg*=1.25;}},
      {icon:'🩸',name:'Sede de Sangue',     flavour:'"Quanto mais mata, mais forte."',desc:'+10% Vampirismo (máx 45%)',        price:18, apply:p=>{p.lifeSteal=Math.min(0.45,(p.lifeSteal||0.15)+0.10);}},
      {icon:'💪',name:'Fúria Beserker',     flavour:'"Não há limites."',            desc:'+20% Dano, +10% Velocidade',       price:16, apply:p=>{p.dmg*=1.2;p.speed*=1.1;}},
      {icon:'🛡️',name:'Escudo de Osso',     flavour:'"Ossos dos inimigos."',        desc:'+65 Vida Máxima',                  price:14, apply:p=>{p.maxHp+=65;p.hp=Math.min(p.hp+65,p.maxHp);}},
      {icon:'⚡',name:'Machado Giratório',  flavour:'"Em todos os ângulos."',       desc:'-16% Cooldown',                    price:16, apply:p=>{p.atkCd*=0.84;}},
      {icon:'🔴',name:'Grito Ampliado',     flavour:'"O grito ecoa pela batalha."', desc:'Duração do Grito +2 segundos',     price:14, apply:p=>{p.berserkDur=Math.min((p.berserkDur||5000)+2000,10000);}},
      {icon:'🍖',name:'Banquete de Guerra', flavour:'"Come e fica mais forte."',    desc:'Recupera 100 de Vida',             price:14, apply:p=>{p.hp=Math.min(p.hp+100,p.maxHp);}},
      {icon:'💀',name:'Alma de Demônio',    flavour:'"Metade humano, metade fera."',desc:'+35% Dano · +35 Vida · +15% CD',  price:28, apply:p=>{p.dmg*=1.35;p.maxHp+=35;p.hp=Math.min(p.hp+35,p.maxHp);p.atkCd*=1.15;}},
      {id:'viking_runa_feral',icon:'🔥',name:'Runa Feral',flavour:'"A dor alimenta o machado."',desc:'+40% Dano · -18% Vida Máxima',price:23,rarity:'epic',apply:p=>{p.dmg*=1.40;p.maxHp=Math.max(60,Math.round(p.maxHp*0.82));p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'viking_armadura_runica',icon:'🛡️',name:'Armadura Rúnica',flavour:'"Pedra, ferro e juramento."',desc:'+80 Vida · +10% Defesa · -12% Velocidade',price:24,rarity:'rare',apply:p=>{p.maxHp+=80;p.hp=Math.min(p.hp+80,p.maxHp);p.dmgReduce=Math.min(0.55,(p.dmgReduce||0)+0.10);p.speed*=0.88;}},
      {id:'viking_sangria_ritual',icon:'🩸',name:'Sangria Ritual',flavour:'"O sangue perdido retorna."',desc:'+8% Vampirismo · -12% Dano',price:19,rarity:'rare',apply:p=>{p.lifeSteal=Math.min(0.45,(p.lifeSteal||0.15)+0.08);p.dmg*=0.88;}},
      {id:'viking_passo_invasor',icon:'💨',name:'Passo do Invasor',flavour:'"Chegue antes da muralha fechar."',desc:'+18% Velocidade · +12% Alcance · -8% Defesa',price:18,rarity:'uncommon',apply:p=>{p.speed*=1.18;p.range*=1.12;p.dmgReduce=Math.max(-0.08,(p.dmgReduce||0)-0.08);}},
      {id:'viking_pacto_erinias',icon:'🔥',name:'Pacto das Erínias',flavour:'"A fúria sempre cobra."',desc:'+34% Dano · -16% Vida Máxima',price:23,rarity:'epic',apply:p=>{p.dmg*=1.34;p.maxHp=Math.max(60,Math.round(p.maxHp*0.84));p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'viking_eco_tartaro',icon:'🩸',name:'Eco do Tártaro',flavour:'"O abismo devolve o sangue."',desc:'+7% Vampirismo · +24% CD',price:22,rarity:'rare',apply:p=>{p.lifeSteal=Math.min(0.42,(p.lifeSteal||0.15)+0.07);p.atkCd*=1.24;}},
      {id:'viking_couro_estige',icon:'🛡️',name:'Couro do Estige',flavour:'"Indomável, porém pesado."',desc:'+95 Vida · -18% Velocidade',price:25,rarity:'epic',apply:p=>{p.maxHp+=95;p.hp=Math.min(p.maxHp,p.hp+95);p.speed*=0.82;}},
      {id:'viking_lua_negra',icon:'🌑',name:'Fúria da Lua Negra',flavour:'"Corra antes que a noite acabe."',desc:'+20% Dano · +15% Velocidade · -10% Defesa',price:21,rarity:'rare',apply:p=>{p.dmg*=1.20;p.speed*=1.15;p.dmgReduce=Math.max(-0.10,(p.dmgReduce||0)-0.10);}},
      {id:'viking_marca_skadi',icon:'❄️',name:'Marca de Skadi',flavour:'"O inverno tempera a fúria."',desc:'+24% Dano · +14% CD',price:20,rarity:'rare',apply:p=>{p.dmg*=1.24;p.atkCd*=1.14;}},
      {id:'viking_coracao_jotun',icon:'🧊',name:'Coração de Jotun',flavour:'"Gigante no corpo e no preço."',desc:'+120 Vida · -20% Velocidade',price:27,rarity:'epic',apply:p=>{p.maxHp+=120;p.hp=Math.min(p.maxHp,p.hp+120);p.speed*=0.80;}},
      {id:'viking_machado_eclipse',icon:'🌘',name:'Machado do Eclipse',flavour:'"A noite pesa sobre o fio."',desc:'+42% Dano · +36% CD',price:25,rarity:'epic',apply:p=>{p.dmg*=1.42;p.atkCd*=1.36;}},
      {id:'viking_grito_ancestral',icon:'📯',name:'Grito Ancestral',flavour:'"Os antigos ainda respondem."',desc:'Grito +2,5s · -10% Dano',price:21,rarity:'rare',apply:p=>{p.berserkDur=Math.min((p.berserkDur||5000)+2500,11000);p.dmg*=0.90;}},
      {id:'viking_passo_fenrir',icon:'🐺',name:'Passo de Fenrir',flavour:'"A caça não espera os lentos."',desc:'+22% Velocidade · -15% Vida Máxima',price:20,rarity:'rare',apply:p=>{p.speed*=1.22;p.maxHp=Math.max(60,Math.round(p.maxHp*0.85));p.hp=Math.min(p.hp,p.maxHp);}},
      {id:'viking_juramento_valhalla',icon:'⚡',name:'Juramento de Valhalla',flavour:'"Vida e glória pelo mesmo golpe."',desc:'+9% Vampirismo · -18% Vida Máxima · +12% CD',price:28,rarity:'epic',apply:p=>{p.lifeSteal=Math.min(0.45,(p.lifeSteal||0.15)+0.09);p.maxHp=Math.max(60,Math.round(p.maxHp*0.82));p.hp=Math.min(p.hp,p.maxHp);p.atkCd*=1.12;}},
    ]
  }
};
CLASS_DEFS.necromancer=NecromancerData.CLASS_DEF;
