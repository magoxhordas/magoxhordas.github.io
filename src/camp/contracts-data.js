/* ══════════════════════════════════════════════════════
   QUADRO DE CONTRATOS — CATALOGO

   Contratos sao metas OPCIONAIS de curto prazo, escolhidas no acampamento
   e cumpridas na proxima expedicao. Este arquivo e' so' dado declarativo:
   nenhuma regra de jogo mora aqui, so' o que cada contrato pede e o que
   paga. Quem mede, aceita e conclui e' o contracts-system.

   COMO UM CONTRATO E' MEDIDO
   Cada um aponta para UMA metrica que a telemetria de run (RunStats) ja'
   coleta — nada foi instrumentado a mais para isto funcionar. A lista de
   metricas suportadas vive no sistema, em METRICAS; se um contrato citar
   uma metrica que nao existe la', o verificador reprova.

   `exige` sao condicoes de contexto (classe, dificuldade, ameaca,
   vitoria). Elas nao contam progresso: se nao forem satisfeitas ao fim da
   run, o contrato simplesmente nao conclui.

   RECOMPENSAS
   So' moedas e materiais do acampamento — meta progressao. Nada que altere
   forca dentro da run, para o contrato nunca virar obrigacao. A ideia e'
   "vale a pena fazer", nunca "sou obrigado toda run".
   ══════════════════════════════════════════════════════ */
(function(global){
  'use strict';

  const CATEGORIAS=Object.freeze({
    combate:   {nome:'COMBATE',    cor:'#ff7a5c', icone:'espada'},
    progressao:{nome:'PROGRESSÃO', cor:'#7cc4ff', icone:'bandeira'},
    build:     {nome:'BUILD',      cor:'#c8a84b', icone:'orbe'},
    classe:    {nome:'CLASSE',     cor:'#9fe08a', icone:'elmo'},
    risco:     {nome:'RISCO',      cor:'#e05a7a', icone:'cranio'},
    semana:    {nome:'DA SEMANA',  cor:'#8fd0ff', icone:'lua'},
    vinganca:  {nome:'PROCURADO',  cor:'#ff7a6a', icone:'cranio'},
  });

  /* Peso = chance relativa de aparecer no quadro. Contrato lendario e' raro
     de proposito: ver um no quadro precisa ser um pequeno evento. */
  const TIERS=Object.freeze({
    comum:    {nome:'Comum',    cor:'#9aa8b4', peso:100},
    veterano: {nome:'Veterano', cor:'#7cc4ff', peso:58},
    epico:    {nome:'Épico',    cor:'#c07cff', peso:26},
    lendario: {nome:'Lendário', cor:'#f0b03c', peso:9},
  });

  const C=(id,nome,desc,categoria,tier,metrica,alvo,recompensa,extra)=>
    Object.freeze({id,nome,desc,categoria,tier,metrica,alvo,recompensa:Object.freeze(recompensa),...(extra||{})});

  const CONTRATOS=Object.freeze([
    /* ── COMBATE ── */
    C('exterminador','Exterminador Local','Derrote 200 inimigos em uma run.','combate','comum','kills',200,{moedas:60,itens:{madeira:2}}),
    C('maos_firmes','Mãos Firmes','Complete 2 ondas seguidas sem receber dano.','combate','veterano','ondasSemDano',2,{moedas:110,itens:{pedra:2}}),
    C('pressao','Pressão Constante','Alcance combo 100 em uma run.','combate','veterano','combo',100,{moedas:100,itens:{madeira:3}}),
    C('golpe_preciso','Golpe Preciso','Acerte 25 golpes críticos em uma run.','combate','comum','criticos',25,{moedas:65,itens:{erva:2}}),
    C('predador_elite','Predador de Elite','Derrote 40 elites na mesma run.','combate','veterano','elites',40,{moedas:120,itens:{pedra:3}}),
    C('marca_ferro','Marca de Ferro','Cause 150.000 de dano efetivo em uma run.','combate','epico','dano',150000,{moedas:190,itens:{madeira:4,pedra:2}}),

    /* ── PROGRESSÃO ── */
    C('quinta_onda','Além da Quinta Onda','Chegue à onda 5.','progressao','comum','onda',5,{moedas:45,itens:{semente_trigo:1}}),
    C('sem_voltar','Sem Voltar Atrás','Chegue à onda 10.','progressao','comum','onda',10,{moedas:80,itens:{semente_tomate:1}}),
    C('rumo_abismo','Rumo ao Abismo','Chegue à onda 15.','progressao','veterano','onda',15,{moedas:140,itens:{semente_erva:2}}),
    C('cacador_chefes','Caçador de Chefes','Derrote 1 chefe em uma run.','progressao','comum','chefes',1,{moedas:70,itens:{pedra:2}}),
    C('tempestade','Vitória na Tempestade','Conclua a campanha.','progressao','epico','chefes',1,{moedas:240,itens:{madeira:5,pedra:5}},{exige:{vitoria:true}}),

    /* ── BUILD ── */
    C('favor_divino','Favor do Véu','Obtenha 5 bênçãos em uma run.','build','comum','bencaos',5,{moedas:70,itens:{erva:2}}),
    C('devoto','Devoto','Obtenha 3 bênçãos do mesmo patrono.','build','veterano','bencaosMesmoDeus',3,{moedas:120,itens:{cogumelo_lua:1}}),
    C('escolhido','Escolhido','Obtenha 1 Ascensão em uma run.','build','epico','ascensoes',1,{moedas:200,itens:{raiz_sangue:1}}),
    C('colecionador','Colecionador de Poder','Obtenha 1 arma lendária em uma run.','build','epico','armasLendarias',1,{moedas:210,itens:{pedra:4}}),
    C('disciplina','Disciplina Arcana','Termine a run com no máximo 2 patronos diferentes.','build','veterano','deusesDistintos',2,{moedas:130,itens:{erva:3}},{comparar:'menor',exigeProgresso:{bencaos:3}}),
    C('cofre_cheio','Cofre Cheio','Termine a run com 150 moedas ou mais sobrando.','build','comum','moedasSobrando',150,{moedas:90,itens:{madeira:2}}),

    /* ── CLASSE ── */
    C('juramento_guerreiro','Juramento do Guerreiro','Vença uma run com o Guerreiro.','classe','epico','chefes',1,{moedas:220,itens:{pedra:4}},{exige:{classe:'warrior',vitoria:true}}),
    C('trilha_arqueiro','Trilha do Arqueiro','Alcance combo 130 com o Arqueiro.','classe','veterano','combo',130,{moedas:150,itens:{madeira:3}},{exige:{classe:'archer'}}),
    C('furia_nordica','Fúria Nórdica','Cause 150.000 de dano com o Viking, somando as partidas.','classe','veterano','dano',150000,{moedas:150,itens:{pedra:3}},{soma:true,exige:{classe:'viking'}}),
    C('sabedoria_arcana','Sabedoria Arcana','Derrote 600 inimigos com o Mago, somando as partidas.','classe','veterano','kills',600,{moedas:150,itens:{erva:3}},{soma:true,exige:{classe:'mage'}}),
    C('senhor_sombras','Senhor das Sombras','Derrote 600 inimigos com o Necromante, somando as partidas.','classe','veterano','kills',600,{moedas:150,itens:{cogumelo_lua:1}},{soma:true,exige:{classe:'necromancer'}}),

    /* ── RISCO ── */
    C('sob_pressao','Sob Pressão','Vença uma run com Ameaça 2 ou mais.','risco','epico','chefes',1,{moedas:260,itens:{raiz_sangue:1,pedra:3}},{exige:{ameacaMin:2,vitoria:true}}),
    C('ferro_sangue','Ferro e Sangue','Derrote um chefe sem receber dano na luta.','risco','lendario','chefesSemDano',1,{moedas:400,itens:{raiz_sangue:2,cogumelo_lua:2}}),
    C('ultimo_folego','Último Fôlego','Termine a run com menos de 30% da vida.','risco','veterano','vidaMinima',30,{moedas:160,itens:{erva:3}},{comparar:'menor'}),
    C('sem_recuar','Sem Recuar','Vença uma run no Difícil.','risco','lendario','chefes',1,{moedas:420,itens:{madeira:6,pedra:6}},{exige:{dificuldade:'hard',vitoria:true}}),
  ]);

  /* ── CONTRATO DA SEMANA ──
     Um só por semana, o mesmo para todo mundo: sai do calendário (segunda, 0h UTC), sem
     servidor. Vale sem aceitar e não ocupa vaga. `soma` junta todas as partidas da semana. */
  const W=(id,nome,desc,metrica,alvo,moedas,itens,extra)=>C('sem_'+id,nome,desc,'semana','lendario',metrica,alvo,{moedas,itens},extra);
  const SEMANAIS=Object.freeze([
    W('faxina','Faxina Geral','Derrote 2.500 inimigos, somando todas as partidas da semana. O balde é por sua conta.','kills',2500,320,{madeira:5,pedra:3},{soma:true}),
    W('diploma','Semana do Diploma','Chegue à onda 15 com o Mago. Ele vai falar disso até o ano que vem.','onda',15,340,{cogumelo_lua:2},{exige:{classe:'mage'}}),
    W('cabecas','Cabeças a Prêmio','Derrote 12 chefes, somando todas as partidas da semana. Traga só as cabeças. O resto suja o tapete.','chefes',12,380,{raiz_sangue:1,pedra:4},{soma:true}),
    W('intocavel','Nem um Arranhão','Complete 4 ondas seguidas sem receber dano. Quem encostar, perdeu.','ondasSemDano',4,360,{raiz_sangue:1,erva:3}),
    W('avo','Orgulho da Avó','Derrote 5 chefes na mesma partida com o Viking. A avó dele fazia isso antes do café.','chefes',5,340,{pedra:5},{exige:{classe:'viking'}}),
    W('coleira','Coleira de Elite','Derrote 300 elites, somando todas as partidas da semana.','elites',300,340,{pedra:4,madeira:3},{soma:true}),
    W('franja','Franja Impecável','Alcance combo 180 com o Arqueiro, sem desmanchar o penteado.','combo',180,340,{madeira:5},{exige:{classe:'archer'}}),
    W('braba','Semana Braba','Derrote 4 chefes na mesma partida, no Difícil. Leve lenço.','chefes',4,420,{raiz_sangue:2,cogumelo_lua:1},{exige:{dificuldade:'hard'}}),
    W('martelada','Conta de Marteladas','Cause 600.000 de dano, somando todas as partidas da semana. O Bento vai conferir no caderno.','dano',600000,340,{pedra:6},{soma:true}),
    W('literal','Ordem é Ordem','Chegue à onda 15 com o Guerreiro. Disseram para ele ir em frente e ele foi.','onda',15,340,{pedra:5},{exige:{classe:'warrior'}}),
    W('pontaria','Dedo Nervoso','Acerte 900 golpes críticos, somando todas as partidas da semana.','criticos',900,320,{erva:5},{soma:true}),
    W('funeral','Semana dos Finados','Derrote 600 inimigos na mesma partida com o Necromante. Ele já mandou fazer as coroas.','kills',600,340,{cogumelo_lua:2},{exige:{classe:'necromancer'}}),
    W('mao_vaca','Mão de Vaca','Termine uma partida com 250 moedas sobrando. Nem olhe para a loja.','moedasSobrando',250,320,{semente_tomate:2,semente_trigo:2}),
    W('devoto','Beato da Semana','Junte 40 bênçãos, somando todas as partidas da semana. Os patronos já estão cansados da sua voz.','bencaos',40,330,{erva:4,cogumelo_lua:1},{soma:true}),
    W('foguete','Combo de Boteco','Alcance combo 200 em uma partida, com qualquer herói.','combo',200,340,{madeira:4,erva:2}),
    W('dois_goles','Só Dois Goles','Termine uma partida em que você chegou à onda 10 com no máximo 2 patronos diferentes.','deusesDistintos',2,330,{erva:4},{comparar:'menor',exigeProgresso:{onda:10,bencaos:3}}),
  ]);
  const DIA=864e5;
  const semanaDe=(ms=Date.now())=>Math.floor((Math.floor(ms/DIA)+3)/7);
  const fimDaSemana=n=>(n*7+4)*DIA;
  // Passa pela lista inteira antes de repetir, e a volta seguinte começa em outro ponto.
  const daSemana=n=>{
    const t=SEMANAIS.length,c=SEMANAIS[(((n*7+Math.floor(n/t)*3)%t)+t)%t];
    return Object.freeze({...c,id:'semana:'+n});
  };

  /* ── VINGANÇA ──
     O último chefe que matou o jogador vira cartaz de procurado. Cada morte para o mesmo
     chefe aumenta o prêmio (até três vezes) e troca o deboche dele. */
  const V=(nome,icone,moedas,itens,...deboche)=>Object.freeze({nome,icone,moedas,itens:Object.freeze(itens),deboche:Object.freeze(deboche)});
  const CHEFES=Object.freeze({
    skeleton_king:V('Rei Cadáver','bosses/skelking',90,{pedra:2},
      'Guardei o seu crânio de reserva. O meu anda meio solto.','De novo? Vou mandar fazer uma gaveta com o seu nome.','Você morre tanto aqui que já paga aluguel.'),
    aracne:V('Aracne','bosses/aracne',115,{erva:3},
      'Embrulhei você tão bonito. Pena que se mexeu antes do laço.','Voltou para o jantar? Você É o jantar.','Tenho oito pernas e nenhuma cansou de chutar você.'),
    ice_giant:V('Gigante de Gelo','bosses/icegolem',145,{pedra:4},
      'Você ficou ótimo como picolé. Meio sem gosto.','Trouxe casaco dessa vez? Não vai ajudar.','Vou fazer uma coleção. Já tenho três de você.'),
    worm:V('Verme Devorador','bosses/sandworm',175,{pedra:3,erva:3},
      'BURP. Desculpe. Era você.','Repeti o prato. E continuo com fome.','Meu dentista mandou parar de mastigar você.'),
    balrog:V('Balrog','bosses/balrog',210,{raiz_sangue:1},
      'Ao ponto. Da próxima vez eu sirvo bem passado.','Você queima mal. Falta tempero.','Já virou carvão de estimação.'),
    hydra:V('Hidra dos Afogados','bosses/hydra',260,{raiz_sangue:1,cogumelo_lua:1},
      'Três cabeças, e nenhuma lembra o seu nome.','A da esquerda apostou que você voltava. Ganhou.','Fizemos votação. Deu três a zero contra você.'),
    medusa:V('Medusa','bosses/medusa',310,{raiz_sangue:2,cogumelo_lua:1},
      'Você ficou ótimo de pedra. Pus um vaso na sua cabeça.','Tenho duas estátuas suas. Vou começar um jogo de xadrez.','O meu cabelo já conhece você pelo cheiro.'),
    brute:V('Brutamontes','bosses/orc',90,{madeira:3},
      'Bruto esmagar. Bruto gostar. Bruto querer mais.','Bruto já saber contar: dois você.','Bruto ter pena. Mentira. Bruto não ter.'),
    hunter_spider:V('Aranha Caçadora','bosses/huntress',110,{erva:2},
      'Correu bem. Morreu melhor.','Você deixa mais rastro que lesma.','Nem precisei caçar. Você veio andando.'),
    white_wolf:V('Lobo Branco','bosses/whitewolf',120,{madeira:3},
      'Enterrei você no quintal. Lobo é assim.','Bom garoto. Agora morre.','Você eu nem mastigo mais. Só rolo por cima.'),
    dune_breaker:V('Quebra-Dunas','bosses/dunebreaker',140,{pedra:4},
      'Você tinha areia até na alma. De nada.','Atropelei sem querer. Na segunda vez foi querendo.','Já fiz uma trilha em cima de você.'),
    borralho:V('Borralho','bosses/borralho',150,{raiz_sangue:1},
      'Só queria um abraço. Você derreteu primeiro.','Voltou? Eu sabia que era amizade!','Guardei suas cinzas num potinho. São fofas.'),
    kraken:V('Kraken do Porão','bosses/kraken',175,{pedra:3,erva:3},
      'Oito abraços, e você não aguentou o segundo.','O porão já tem o seu cheiro.','Usei a sua bota de boia. Afundou, igual ao dono.'),
    chimera:V('Quimera','bosses/chimera',200,{erva:3,madeira:4},
      'A plateia pediu bis. Volte e morra de novo!','Você já faz parte do elenco. Papel de tapete.','Bééé. Foi o bode. Ele está com pena de você.'),
    ignis:V('Ignis Selvagem','pets/ignis',90,{madeira:3},
      'Eu cuspi. Era só para dizer oi.','Achei que você era lenha.','Três vezes churrasco. Que dedicação.'),
    zefiro:V('Zéfiro Selvagem','pets/zefiro',90,{madeira:3},
      'Pisquei e você tinha caído. Que coisa.','Fui, voltei e você ainda estava caindo.','Você é o meu recorde de velocidade.'),
    aurora:V('Aurora Selvagem','pets/aurora',95,{erva:3},
      'Você congelou com a boca aberta. Muito elegante.','Vou pôr você na prateleira de novo.','Já combina com a decoração.'),
    umbra:V('Umbra Selvagem','pets/umbra',95,{erva:3},
      'Você nem me viu. Ninguém vê. Tudo bem.','Eu estava atrás de você. De novo.','Olhe para trás. Brincadeira. Olhe mesmo.'),
    aegis:V('Aegis Selvagem','pets/aegis',100,{pedra:3},
      'Bateu no escudo e o escudo ganhou.','Minha juba nem despenteou.','Traga alguém maior. Você eu já conheço.'),
  });
  const APELIDOS={frost:'ice_giant',sandworm:'worm',spider:'hunter_spider',skel_king:'skeleton_king'};
  const chefeId=id=>{const v=String(id||'').replace(/^(pet[:_]|boss_)/,'');return CHEFES[APELIDOS[v]||v]?APELIDOS[v]||v:null};
  const AUMENTO=.35,MAX_MORTES=3;
  function vinganca(chefe,mortes=1){
    const b=CHEFES[chefe];if(!b)return null;
    const n=Math.max(1,Math.min(MAX_MORTES,Math.floor(mortes)||1));
    return Object.freeze({id:`vinganca:${chefe}:${n}`,nome:b.nome,categoria:'vinganca',tier:'lendario',metrica:'vinganca',alvo:1,chefe,mortes:n,
      icone:b.icone,deboche:b.deboche[n-1],desc:chefe==='hunter_spider'?'Acerte as contas no Modo Chefão.':'Acerte as contas na campanha ou no Modo Chefão.',
      recompensa:Object.freeze({moedas:Math.round(b.moedas*(1+AUMENTO*(n-1))/5)*5,itens:b.itens})});
  }

  /* Uma falha aqui e' erro de programacao, nao de dado do jogador: melhor
     estourar no carregamento do que servir um quadro quebrado. */
  const ids=new Set();
  for(const c of [...CONTRATOS,...SEMANAIS]){
    if(ids.has(c.id)) throw new Error(`Contrato duplicado: ${c.id}`);
    ids.add(c.id);
    if(!CATEGORIAS[c.categoria]) throw new Error(`Categoria invalida em ${c.id}: ${c.categoria}`);
    if(!TIERS[c.tier]) throw new Error(`Tier invalido em ${c.id}: ${c.tier}`);
    if(!(c.alvo>0)) throw new Error(`Alvo invalido em ${c.id}`);
  }

  global.ContractsData=Object.freeze({CATEGORIAS,TIERS,CONTRATOS,SEMANAIS,CHEFES,semanaDe,fimDaSemana,daSemana,chefeId,vinganca,MAX_MORTES});
})(typeof window!=='undefined'?window:globalThis);

