// Integrated Camp meta progression: ingredients, fish recipes, boss artifacts
// and equipped Echoes. The module keeps the existing global inventories and
// Merlin/Cooking contracts; dependencies are injected by index.html.
(function(global){
  'use strict';

  const SAVE_KEY='mvh_camp_progression_v1';
  const COMMON_RECIPE_INGREDIENTS=new Set(['trigo','tomate','erva']);
  // O bruto de cada mapa. Sem o do deserto, o do navio e o da arena, tudo que fala de elite ficava parado nas ondas 16-20 e 26-35.
  const ELITE_ENEMY_TYPES=new Set(['shield_orc','corrupt_ent','crystal_golem','obsidian_scorpion','demon_knight','caranguejo','minotauro','troll','ice_golem']);
  // Ecos e refeições contam só o tempo de luta: pausa e loja não gastam duração nem recarga.
  const agoraNaLuta=()=>global.MXTempo?.agora()??performance.now();

  const ARTIFACT_DEFS=Object.freeze({
    coroa_quebrada:{id:'coroa_quebrada',name:'Coroa Quebrada',origin:'Rei Cadáver',wave:5,pixelKind:'crown',color:'#d7c36a'},
    olho_aracne:{id:'olho_aracne',name:'Olho de Aracne',origin:'Aracne Ancestral',wave:10,pixelKind:'eye',color:'#c05cff'},
    coracao_congelado:{id:'coracao_congelado',name:'Coração Congelado',origin:'Gigante de Gelo',wave:15,pixelKind:'ice',color:'#7de8ff'},
    presa_fossil:{id:'presa_fossil',name:'Presa Fóssil',origin:'Verme Devorador',wave:20,pixelKind:'fang',color:'#e8d39a'},
    nucleo_infernal:{id:'nucleo_infernal',name:'Núcleo Infernal',origin:'Balrog',wave:25,pixelKind:'fire',color:'#ff5b2d'},
    perola_afogada:{id:'perola_afogada',name:'Pérola Afogada',origin:'Hidra dos Afogados',wave:30,pixelKind:'perola',color:'#5fdcc6'},
    escama_gorgona:{id:'escama_gorgona',name:'Escama da Górgona',origin:'Medusa',wave:35,pixelKind:'escama',color:'#c78aee'},
  });

  const FISH_NAMES=Object.freeze({
    truta:'Truta Arco-Íris',carpa:'Carpa Dourada',perca:'Perca Listrada',enguia:'Enguia Elétrica',
    bagre:'Bagre-Sombra',lampreia:'Lampreia Antiga',lanterna:'Peixe-Lanterna',fantasma:'Peixe-Fantasma',
    dragao:'Peixe-Dragão',celestial:'Peixe Celestial',
  });

  const FISH_RECIPES=Object.freeze([
    {id:'truta_ervas',pixelIcon:'peixe:truta',name:'Truta com Ervas',rarity:'comum',duration:'1 expedição',
      desc:'+14 de vida máxima e 2% de regeneração por onda.',
      cost:{truta:1,erva:2,tomate:2},effect:{max_hp_flat:14,regen_per_wave:.02}},
    {id:'carpa_assada',pixelIcon:'peixe:carpa',name:'Carpa Dourada Assada',rarity:'comum',duration:'1 expedição',
      desc:'+6% de velocidade e +8 de vida máxima.',
      cost:{carpa:1,trigo:3,tomate:1},effect:{speed_mult:1.06,max_hp_flat:8}},
    {id:'caldeirada_perca',pixelIcon:'peixe:perca',name:'Caldeirada de Perca',rarity:'comum',duration:'1 expedição',
      desc:'+8% de XP durante toda a expedição.',
      cost:{perca:1,tomate:2,trigo:2},effect:{xp_mult:1.08}},
    {id:'enguia_eletrificada',pixelIcon:'electric',name:'Enguia Eletrificada',rarity:'rara',duration:'1 expedição',
      desc:'+9% de dano e +3% de velocidade.',
      cost:{enguia:1,erva:3,trigo:2},effect:{dmg_mult:1.09,speed_mult:1.03}},
    {id:'ensopado_bagre',pixelIcon:'shadow',name:'Ensopado de Bagre-Sombra',rarity:'rara',duration:'1 expedição',
      desc:'+7% de dano e 4% de redução de dano recebido.',
      cost:{bagre:1,erva:3,cogumelo_lua:1},effect:{dmg_mult:1.07,damage_reduction:.04}},
    {id:'caldo_lampreia',pixelIcon:'bowl',name:'Caldo de Lampreia Antiga',rarity:'rara',duration:'1 expedição',
      desc:'Recupera 1 HP por abate, no máximo uma vez a cada 1,5s.',
      cost:{lampreia:1,tomate:3,erva:2},effect:{kill_heal_flat:1,kill_heal_cd:1500}},
    {id:'lanterna_lunar',pixelIcon:'moon',name:'Peixe-Lanterna ao Molho Lunar',rarity:'rara',duration:'1 expedição',
      desc:'+10% de dano, +5% de velocidade e 2% de regeneração por onda.',
      cost:{lanterna:1,cogumelo_lua:1,erva:3},effect:{dmg_mult:1.10,speed_mult:1.05,regen_per_wave:.02}},
    {id:'fantasma_defumado',pixelIcon:'shadow',name:'Peixe-Fantasma Defumado',rarity:'rara',duration:'1 expedição',
      desc:'+10% de velocidade e 5% de redução de dano recebido.',
      cost:{fantasma:1,cogumelo_lua:1,trigo:3},effect:{speed_mult:1.10,damage_reduction:.05}},
    {id:'banquete_dragao',pixelIcon:'fire',name:'Banquete do Peixe-Dragão',rarity:'mistica',duration:'1 expedição',requires:'gastro_profundezas',
      desc:'+16% de dano e +20 de vida máxima nesta expedição.',
      cost:{dragao:1,raiz_sangue:2,tomate:3,erva:3},effect:{dmg_mult:1.16,max_hp_flat:20}},
    {id:'banquete_celestial',pixelIcon:'spark',name:'Banquete Celestial',rarity:'mistica',duration:'1 expedição',requires:'gastro_profundezas',
      desc:'+14% de dano, +8% de velocidade, +6% de vida máxima e 4% de regeneração por onda.',
      cost:{celestial:1,cogumelo_lua:2,raiz_sangue:2,tomate:3,erva:3},
      effect:{dmg_mult:1.14,speed_mult:1.08,max_hp_mult:1.06,regen_per_wave:.04}},
  ]);

  // Tetos somados de tudo que está na mesa. Prato repetido no mesmo efeito para de compensar.
  const LIMITES_DA_MESA=Object.freeze({dano:1.35,velocidade:1.25,regen:.12,reducao:.18});

  const EXCELLENT_BONUSES=Object.freeze({
    ensopado_trigo:{regen_per_wave:.02},
    sopa_tomate:{regen_per_wave:.02},
    pocao_erva:{damage_reduction:.02},
    cha_cogumelo:{dmg_mult_bonus:.04},
    extrato_raiz:{kill_heal_flat:1},
    banquete_mago:{max_hp_flat:5},
    refresco_bosque:{speed_mult_bonus:.03},
    geleia_solar:{xp_mult_bonus:.03},
    infusao_umbral:{max_hp_flat:5},
    truta_ervas:{regen_per_wave:.01},
    carpa_assada:{damage_reduction:.02},
    caldeirada_perca:{xp_mult_bonus:.03},
    enguia_eletrificada:{speed_mult_bonus:.03},
    ensopado_bagre:{elite_kill_heal_ratio:.02,elite_kill_heal_cd:8000},
    caldo_lampreia:{kill_heal_flat:1,kill_heal_cd_override:1200},
    lanterna_lunar:{dmg_mult_bonus:.03},
    fantasma_defumado:{damage_reduction:.02},
    banquete_dragao:{max_hp_flat:10},
    banquete_celestial:{regen_per_wave:.02},
  });

  const GASTRONOMY_UPGRADES=Object.freeze([
    {id:'gastro_maestria',tree:'gastronomia',pixelKind:'bowl',name:'Maestria Culinária',
      desc:'Aumenta em 5% por nível a eficácia dos bônus positivos das comidas.',maxLevel:3,
      cost:lv=>[
        {trigo:11,tomate:9,erva:6},
        {trigo:17,tomate:13,erva:9,truta:1},
        {trigo:22,tomate:18,erva:15,perca:1,cogumelo_lua:2},
      ][lv]},
    {id:'gastro_precisao',tree:'gastronomia',pixelKind:'target',name:'Precisão do Arquimago',
      desc:'Amplia a faixa Excelente do preparo: 8% → 9,5% → 11% → 12,5%.',maxLevel:3,
      cost:lv=>[
        {madeira:11,pedra:9,truta:1},
        {madeira:17,pedra:15,carpa:1,erva:9},
        {madeira:22,pedra:18,enguia:1,cogumelo_lua:2},
      ][lv]},
    {id:'gastro_mesa',tree:'gastronomia',pixelKind:'feast',name:'Mesa do Arquimago',
      desc:'Desbloqueia o quarto espaço de comida preparada.',maxLevel:1,
      cost:()=>({madeira:33,pedra:29,cogumelo_lua:4,raiz_sangue:3,dragao:1})},
    {id:'gastro_mares',tree:'gastronomia',pixelKind:'fishing',name:'Sabedoria das Marés',
      desc:'Melhora moderadamente a chance de peixes incomuns, raros e épicos sem banalizar o Celestial.',maxLevel:3,
      cost:lv=>[
        {truta:2,carpa:1,madeira:9},
        {perca:2,lampreia:1,erva:9,pedra:11},
        {enguia:1,bagre:1,lanterna:1,cogumelo_lua:2,pedra:15},
      ][lv]},
    {id:'gastro_profundezas',tree:'gastronomia',pixelKind:'abyss',name:'Receitas das Profundezas',
      desc:'Desbloqueia os banquetes do Peixe-Dragão e do Peixe Celestial.',maxLevel:1,
      cost:()=>({lanterna:1,fantasma:1,raiz_sangue:3,cogumelo_lua:3,pedra:18})},
    {id:'gastro_conservacao',tree:'gastronomia',pixelKind:'chest',name:'Conservação Arcana',
      desc:'Economiza até 1 ingrediente comum por nível em cada receita, nunca abaixo de 1.',maxLevel:2,
      cost:lv=>[
        {trigo:15,tomate:15,erva:9,madeira:9},
        {trigo:22,tomate:22,erva:15,cogumelo_lua:2,carpa:1},
      ][lv]},
  ]);

  function echo(id,artifact,name,desc,cost){
    return Object.freeze({id,artifact,name,origin:ARTIFACT_DEFS[artifact].origin,desc,cost:Object.freeze(cost)});
  }
  /* A força de cada Eco. Cabe um por chefe, então até sete valem juntos: cada um rende
     cerca de três quartos do que rendia quando só três ou quatro cabiam (docs/BALANCING.md). */
  const FORCA_DO_ECO=Object.freeze({
    rei_carrasco:.075,rei_devorador:.03,rei_ossos:.06,
    aracne_instinto:.075,aracne_passos:.06,aracne_carapaca:.045,
    gelo_ultimo:.11,gelo_coracao:.06,gelo_constituicao:.075,
    verme_predador:.09,verme_titas:.06,verme_fome:.075,
    balrog_furia:.11,balrog_pressa:.075,balrog_sangue:.045,hidra_cabeca:.006,
  });
  const F=FORCA_DO_ECO,pct=n=>(Math.round(n*1000)/10).toLocaleString('pt-BR')+'%';
  const ECHO_DEFS=Object.freeze([
    echo('rei_carrasco','coroa_quebrada','Carrasco',`Inimigos abaixo de 25% de HP recebem +${pct(F.rei_carrasco)} de dano.`,{coroa_quebrada:1,trigo:8,pedra:6}),
    echo('rei_devorador','coroa_quebrada','Devorador de Almas',`Matar um Elite cura ${pct(F.rei_devorador)} da vida máxima; recarga de 8s.`,{coroa_quebrada:2,tomate:11,erva:8}),
    echo('rei_ossos','coroa_quebrada','Ossos do Rei',`+${pct(F.rei_ossos)} de vida máxima durante a expedição.`,{coroa_quebrada:3,cogumelo_lua:3,pedra:15}),
    echo('aracne_instinto','olho_aracne','Instinto da Caçadora',`Após 5s sem sofrer dano, causa +${pct(F.aracne_instinto)} de dano.`,{olho_aracne:1,erva:9,madeira:8}),
    echo('aracne_passos','olho_aracne','Passos na Teia',`+${pct(F.aracne_passos)} de velocidade de movimento.`,{olho_aracne:2,trigo:11,madeira:11}),
    echo('aracne_carapaca','olho_aracne','Carapaça de Seda',`Reduz em ${pct(F.aracne_carapaca)} o dano recebido, respeitando o limite global.`,{olho_aracne:3,cogumelo_lua:3,madeira:15}),
    echo('gelo_ultimo','coracao_congelado','Último Fôlego',`Abaixo de 30% de HP, recebe ${pct(F.gelo_ultimo)} de redução de dano.`,{coracao_congelado:1,tomate:11,pedra:8}),
    echo('gelo_coracao','coracao_congelado','Coração do Inverno',`Ao iniciar cada luta de chefe, recupera ${pct(F.gelo_coracao)} da vida máxima.`,{coracao_congelado:2,carpa:1,erva:11,pedra:11}),
    echo('gelo_constituicao','coracao_congelado','Constituição Glacial',`+${pct(F.gelo_constituicao)} de vida máxima durante a expedição.`,{coracao_congelado:3,cogumelo_lua:3,pedra:18}),
    echo('verme_predador','presa_fossil','Predador Ancestral',`+${pct(F.verme_predador)} de dano contra Elites.`,{presa_fossil:1,erva:9,pedra:8}),
    echo('verme_titas','presa_fossil','Caçador de Titãs',`+${pct(F.verme_titas)} de dano contra Chefes.`,{presa_fossil:2,perca:1,madeira:13,pedra:13}),
    echo('verme_fome','presa_fossil','Fome do Deserto',`Matar um Elite concede +${pct(F.verme_fome)} de velocidade por 8s.`,{presa_fossil:3,raiz_sangue:2,trigo:15}),
    echo('balrog_furia','nucleo_infernal','Fúria das Profundezas',`Abaixo de 25% de HP: +${pct(F.balrog_furia)} de dano e +${pct(F.balrog_pressa)} de velocidade por 6s; recarga de 35s.`,{nucleo_infernal:1,raiz_sangue:2,pedra:15}),
    echo('balrog_sangue','nucleo_infernal','Sangue Infernal',`Na primeira queda abaixo de 35% de HP por onda, recupera ${pct(F.balrog_sangue)} da vida máxima.`,{nucleo_infernal:2,raiz_sangue:3,cogumelo_lua:3}),
    echo('balrog_chama','nucleo_infernal','Chama Eterna','Uma vez por expedição, impede dano fatal: permanece com 1 HP e 2s de proteção.',{nucleo_infernal:3,raiz_sangue:4,cogumelo_lua:4,pedra:27}),
    echo('hidra_bocas','perola_afogada','Três Bocas','A cada 7 ataques básicos, o golpe sai mais duas vezes, com metade do dano.',{perola_afogada:1,raiz_sangue:3,madeira:18}),
    echo('hidra_mare','perola_afogada','Maré Cheia','Ao apanhar com menos de 40% de HP, uma onda empurra todos para longe e os deixa lentos. Uma vez por onda.',{perola_afogada:1,cogumelo_lua:4,pedra:22}),
    echo('hidra_cabeca','perola_afogada','Cabeça Nova',`Depois de 6s sem sofrer dano, recupera ${pct(F.hidra_cabeca)} da vida máxima por segundo.`,{perola_afogada:2,raiz_sangue:4,cogumelo_lua:4,erva:30}),
    echo('medusa_olhar','escama_gorgona','Olhar de Pedra','A cada 9s, o inimigo mais próximo vira pedra por 1,7s. Chefes não viram.',{escama_gorgona:1,cogumelo_lua:5,pedra:26}),
    echo('medusa_cobras','escama_gorgona','Cabelo Vivo','A cada 3s, uma cobra salta das costas e morde quem chegar perto, com 70% do dano.',{escama_gorgona:1,raiz_sangue:4,erva:26}),
    echo('medusa_pele','escama_gorgona','Troca de Pele','Ao apanhar com menos de 50% de HP, larga a pele no lugar e fica 1,5s sem poder ser atingido. A casca estoura em quem estiver perto. Uma vez por onda.',{escama_gorgona:2,raiz_sangue:5,cogumelo_lua:5,madeira:30}),
  ]);

  // Cabe um Eco de cada chefe. O primeiro da lista fica; outro do mesmo chefe sai.
  const chefeDoEco=id=>ECHO_DEFS.find(def=>def.id===id)?.artifact;
  function umPorChefe(ids){
    const vistos=new Set();
    return ids.filter(id=>{const chefe=chefeDoEco(id);return chefe&&!vistos.has(chefe)&&vistos.add(chefe)});
  }
  // O que a antiga melhoria Quarto Eco custava. Quem comprou recebe tudo de volta.
  const QUARTO_ECO=Object.freeze({perola_afogada:1,cogumelo_lua:28,raiz_sangue:24,pedra:110,erva:70});
  const TALISMAS_ANTIGOS=['talismã_fogo','talismã_gelo','talismã_sombra'];

  function defaultState(){
    return {
      version:1,
      artifacts:Object.fromEntries(Object.keys(ARTIFACT_DEFS).map(id=>[id,0])),
      echoesUnlocked:{},equippedEchoes:[],preparedMeals:[],seenArtifacts:{},curse:null,
      // null = ainda não escolheu: quem já tinha talismãs segue levando os três de antes.
      talismans:null,patron:null,
    };
  }

  function nonNegativeInt(value){ return Math.max(0,Math.floor(Number(value)||0)); }
  function migrateState(raw){
    const base=defaultState();
    if(!raw||typeof raw!=='object'||Array.isArray(raw)) return base;
    for(const id of Object.keys(base.artifacts)) base.artifacts[id]=nonNegativeInt(raw.artifacts?.[id]);
    for(const def of ECHO_DEFS) if(raw.echoesUnlocked?.[def.id]) base.echoesUnlocked[def.id]=true;
    const valid=new Set(ECHO_DEFS.map(item=>item.id));
    base.equippedEchoes=umPorChefe((Array.isArray(raw.equippedEchoes)?raw.equippedEchoes:[]).filter(id=>valid.has(id)&&base.echoesUnlocked[id]));
    base.preparedMeals=Array.isArray(raw.preparedMeals)?raw.preparedMeals.filter(meal=>meal&&typeof meal.id==='string').slice(0,4):[];
    for(const id of Object.keys(base.artifacts)) if(raw.seenArtifacts?.[id]) base.seenArtifacts[id]=true;
    // A lista de maldições mora com o Merlin (meta-shop.js); aqui só fica a escolhida.
    if(typeof raw.curse==='string'&&/^[a-z]{1,20}$/.test(raw.curse)) base.curse=raw.curse;
    if(Array.isArray(raw.talismans)) base.talismans=Array.from(new Set(raw.talismans.filter(id=>typeof id==='string'&&/^talismã_[a-z]{3,20}$/.test(id)))).slice(0,3);
    if(typeof raw.patron==='string'&&/^[a-z]{1,20}$/.test(raw.patron)) base.patron=raw.patron;
    return base;
  }

  function scaleBonusValue(key,value,mult){
    if(typeof value!=='number') return value;
    if(key==='kill_heal_cd'||key==='elite_kill_heal_cd'||key==='kill_heal_cd_override') return value;
    if(/_mult$/.test(key)) return Math.round((1+(value-1)*mult)*10000)/10000;
    return value>=1?Math.round(value*mult):Math.round(value*mult*10000)/10000;
  }

  function mergeExcellent(effect,extra){
    const result={...effect};
    for(const [key,value] of Object.entries(extra||{})){
      if(key.endsWith('_mult_bonus')){
        const real=key.replace('_bonus','');
        result[real]=Math.round(((result[real]||1)+value)*10000)/10000;
      }else if(key==='kill_heal_cd_override') result.kill_heal_cd=value;
      else result[key]=Math.round(((result[key]||0)+value)*10000)/10000;
    }
    return result;
  }

  function create(deps){
    const d=deps||{};
    const saveSystem=d.saveSystem;
    if(!saveSystem) throw new TypeError('CampProgressionCore.create requer SaveSystem.');
    const getGlobal=d.getGlobalInventory||(()=>({}));
    const getFish=d.getFishInventory||(()=>({}));
    const getMeta=d.getMetaUpgrades||(()=>({}));
    const getWorkshop=d.getWorkshopUpgrades||(()=>({}));
    const onTide=d.onTide||(()=>{}),onShed=d.onShed||(()=>{});
    const saveGlobal=d.saveGlobal||(()=>{});
    const saveFish=d.saveFish||(()=>{});
    const notify=d.notify||(()=>{});
    const announce=d.announce||(()=>{});
    const getIsBossRush=d.getIsBossRush||(()=>false);
    const getWave=d.getWave||(()=>0);
    const isBoss=d.isBoss||(()=>false);
    const isElite=d.isElite||((target)=>!isBoss(target)&&(target?.isElite===true||ELITE_ENEMY_TYPES.has(target?.type)));
    let state=migrateState(saveSystem.readJSON(SAVE_KEY,null));

    function save(){ state.version=1; saveSystem.writeJSON(SAVE_KEY,state); }
    function exportState(){ return JSON.parse(JSON.stringify(state)); }

    function ingredientSource(id){
      if(Object.hasOwn(ARTIFACT_DEFS,id)) return 'artifact';
      if(Object.hasOwn(FISH_NAMES,id)) return 'fish';
      return 'global';
    }
    function quantity(id){
      const src=ingredientSource(id);
      return nonNegativeInt(src==='artifact'?state.artifacts[id]:src==='fish'?getFish()[id]:getGlobal()[id]);
    }
    function ingredientName(id){
      return ARTIFACT_DEFS[id]?.name||FISH_NAMES[id]||d.itemName?.(id)||id;
    }
    function ingredientPixelKind(id){
      return ARTIFACT_DEFS[id]?.pixelKind||(Object.hasOwn(FISH_NAMES,id)?'peixe:'+id:d.itemPixelKind?.(id)||'spark');
    }
    function canAfford(cost){ return Object.entries(cost||{}).every(([id,amount])=>quantity(id)>=nonNegativeInt(amount)); }
    function consume(cost){
      if(!canAfford(cost)) return false;
      let touchedGlobal=false,touchedFish=false,touchedArtifact=false;
      for(const [id,raw] of Object.entries(cost||{})){
        const amount=nonNegativeInt(raw),src=ingredientSource(id);
        if(src==='artifact'){state.artifacts[id]=Math.max(0,quantity(id)-amount);touchedArtifact=true;}
        else if(src==='fish'){const inv=getFish();inv[id]=Math.max(0,quantity(id)-amount);touchedFish=true;}
        else{const inv=getGlobal();inv[id]=Math.max(0,quantity(id)-amount);touchedGlobal=true;}
      }
      if(touchedGlobal) saveGlobal(true);
      if(touchedFish) saveFish();
      if(touchedArtifact) save();
      return true;
    }
    // O caminho de volta de consume: cada material para o estoque de onde saiu.
    function giveBack(cost){
      const from={global:false,fish:false,artifact:false};
      for(const [id,raw] of Object.entries(cost||{})){
        const src=ingredientSource(id),total=quantity(id)+nonNegativeInt(raw);from[src]=true;
        if(src==='artifact')state.artifacts[id]=total;else (src==='fish'?getFish():getGlobal())[id]=total;
      }
      if(from.global) saveGlobal(true);
      if(from.fish) saveFish();
      if(from.artifact) save();
    }
    function curse(){ return state.curse; }
    function setCurse(id){ state.curse=id||null;save(); }
    // Divindade que o Padroeiro chama mais vezes (Merlin).
    function patron(){ return state.patron; }
    function setPatron(id){ state.patron=id||null;save(); }
    /* Talismãs que vão para a partida: só os já forjados, até três. Quem nunca escolheu leva os
       três de antes, para nenhum salvamento perder força. */
    function talismas(){
      const niveis=getWorkshop();
      return (state.talismans||TALISMAS_ANTIGOS).filter(id=>Number(niveis[id])>0).slice(0,3);
    }
    function levaTalisma(id){ return talismas().includes(id); }
    function talismaNivel(id){ return levaTalisma(id)?nonNegativeInt(getWorkshop()[id]):0; }
    function toggleTalisma(id,soEntra=false){
      if(!(Number(getWorkshop()[id])>0)) return {ok:false,reason:'locked'};
      const lista=talismas(),i=lista.indexOf(id);
      if(i>=0&&soEntra) return {ok:true,equipped:true};
      if(i<0&&lista.length>=3) return {ok:false,reason:'limit'};
      if(i>=0)lista.splice(i,1);else lista.push(id);
      state.talismans=lista;save();return {ok:true,equipped:i<0};
    }
    function echoLimit(){ return Object.keys(ARTIFACT_DEFS).length; }
    // Uma vez só: a marca da compra sai do salvamento junto com a devolução.
    function devolveQuartoEco(){
      const melhorias=getMeta(),comprou=Boolean(melhorias.destino_eco);
      delete melhorias.destino_eco;
      if(comprou)giveBack(QUARTO_ECO);
      return comprou;
    }

    function recipeCost(recipe){
      const cost={...(recipe?.cost||{})};
      let savings=Math.min(2,nonNegativeInt(getMeta().gastro_conservacao));
      const common=Object.keys(cost).filter(id=>COMMON_RECIPE_INGREDIENTS.has(id)&&cost[id]>1)
        .sort((a,b)=>cost[b]-cost[a]||a.localeCompare(b));
      while(savings>0&&common.length){
        let changed=false;
        for(const id of common){
          if(savings<=0) break;
          if(cost[id]>1){cost[id]--;savings--;changed=true;}
        }
        if(!changed) break;
      }
      return cost;
    }
    function recipeUnlocked(recipe){ return !recipe?.requires||Boolean(getMeta()[recipe.requires]); }
    function mealLimit(){ return getMeta().gastro_mesa?4:3; }
    function excellentThreshold(){ return Math.round((.08+.015*Math.min(3,nonNegativeInt(getMeta().gastro_precisao)))*1000)/1000; }
    function qualityBands(){ return [
      {q:'EXCELENTE',ate:excellentThreshold(),mult:1.40,cor:'#ffd23a',bonus:true},
      {q:'BOM',ate:.30,mult:1.15,cor:'#7de89a',bonus:false},
      {q:'COMUM',ate:1,mult:1,cor:'#9ab0a2',bonus:false},
    ]; }
    function buildMealEffect(recipe,quality){
      const band=typeof quality==='string'?qualityBands().find(item=>item.q===quality):quality;
      const selected=band||qualityBands()[2];
      let result={};
      for(const [key,value] of Object.entries(recipe?.effect||{})) result[key]=scaleBonusValue(key,value,selected.mult);
      if(selected.bonus) result=mergeExcellent(result,EXCELLENT_BONUSES[recipe.id]);
      const mastery=1+.05*Math.min(3,nonNegativeInt(getMeta().gastro_maestria));
      if(mastery>1){
        const mastered={};
        for(const [key,value] of Object.entries(result)) mastered[key]=scaleBonusValue(key,value,mastery);
        result=mastered;
      }
      return result;
    }
    function setPreparedMeals(meals){ state.preparedMeals=JSON.parse(JSON.stringify(meals||[])).slice(0,mealLimit());save(); }
    function preparedMeals(){ return JSON.parse(JSON.stringify(state.preparedMeals)); }

    function fishWeight(rarity,base){
      const lv=Math.min(3,nonNegativeInt(getMeta().gastro_mares));
      const factors={comum:1-.08*lv,incomum:1+.10*lv,raro:1+.12*lv,épico:1+.08*lv,lendário:1};
      return Math.max(.01,(Number(base)||1)*(factors[rarity]||1));
    }
    function recordFishCatch(id,rawQuantity=1){
      if(!Object.hasOwn(FISH_NAMES,id))return false;
      const amount=Math.max(1,Math.min(2,nonNegativeInt(rawQuantity)||1));
      const inventory=getFish();inventory[id]=quantity(id)+amount;saveFish();return inventory[id];
    }
    function applyMealsToPlayer(player,meals,heal){
      if(!player)return player;
      const list=Array.isArray(meals)?meals:[],restore=heal||((pl,amount)=>{pl.hp=Math.min(pl.maxHp,pl.hp+amount);});
      const baseDamage=player.dmg,baseSpeed=player.speed;
      for(const meal of list){
        const effect=meal?.effect||{};
        if(effect.hp_restore)restore(player,effect.hp_restore);
        if(effect.dmg_mult)player.dmg*=effect.dmg_mult;
        if(effect.speed_mult)player.speed*=effect.speed_mult;
        if(effect.dodge_bonus)player._campFoodDodge=Math.min(.35,(player._campFoodDodge||0)+effect.dodge_bonus);
        if(effect.damage_reduction)player._campFoodDamageReduction=(player._campFoodDamageReduction||0)+effect.damage_reduction;
        if(effect.xp_mult)player.xpGainMult=(player.xpGainMult||1)*effect.xp_mult;
        if(effect.max_hp_flat){player.maxHp+=effect.max_hp_flat;player.hp+=effect.max_hp_flat;}
        if(effect.max_hp_mult){const extra=Math.round(player.maxHp*(effect.max_hp_mult-1));player.maxHp+=extra;player.hp+=extra;}
      }
      player.dmg=Math.min(player.dmg,baseDamage*LIMITES_DA_MESA.dano);
      player.speed=Math.min(player.speed,baseSpeed*LIMITES_DA_MESA.velocidade);
      player._campFoodSpeedMultiplier=player.speed/baseSpeed;
      return player;
    }
    function applyMealWaveRegen(player,meals,heal){
      if(!player)return 0;
      const ratio=Math.min(LIMITES_DA_MESA.regen,(Array.isArray(meals)?meals:[]).reduce((sum,meal)=>sum+(meal?.effect?.regen_per_wave||0),0));
      if(ratio)(heal||((pl,amount)=>{pl.hp=Math.min(pl.maxHp,pl.hp+amount);}))(player,player.maxHp*ratio);
      return ratio;
    }
    function applyMealKillEffects(player,target,meals,heal,at){
      if(!player)return 0;
      const restore=heal||((pl,amount)=>{pl.hp=Math.min(pl.maxHp,pl.hp+amount);}),now=Number(at)||agoraNaLuta();
      player._campMealTimers=player._campMealTimers||{};let healed=0;
      for(const meal of Array.isArray(meals)?meals:[]){
        const effect=meal?.effect||{},id=meal.id||'meal';
        if(effect.lifesteal&&now>=(player._campMealTimers[id+'-legacy']||0)){
          player._campMealTimers[id+'-legacy']=now+500;restore(player,effect.lifesteal);healed+=effect.lifesteal;
        }
        if(effect.kill_heal_flat&&now>=(player._campMealTimers[id]||0)){
          player._campMealTimers[id]=now+(effect.kill_heal_cd||1500);restore(player,effect.kill_heal_flat);healed+=effect.kill_heal_flat;
        }
        if(effect.elite_kill_heal_ratio&&isElite(target)&&now>=(player._campMealTimers[id+'-elite']||0)){
          player._campMealTimers[id+'-elite']=now+(effect.elite_kill_heal_cd||8000);
          const amount=player.maxHp*effect.elite_kill_heal_ratio;restore(player,amount);healed+=amount;
        }
      }
      return healed;
    }

    function awardCampaignArtifact(id,boss){
      const def=ARTIFACT_DEFS[id];
      if(!def||!boss||boss._campArtifactGranted||getIsBossRush()||getWave()!==def.wave) return false;
      boss._campArtifactGranted=true;
      state.artifacts[id]=quantity(id)+1;
      save();
      notify(`ARTEFATO OBTIDO · ${def.name}`);
      announce(boss.x,boss.y-62,`ARTEFATO OBTIDO · ${def.name}`);
      return true;
    }
    function hasNewDiscoveries(){
      return Object.keys(ARTIFACT_DEFS).some(id=>quantity(id)>0&&!state.seenArtifacts[id]);
    }
    function markDiscoveriesSeen(){
      for(const id of Object.keys(ARTIFACT_DEFS)) if(quantity(id)>0) state.seenArtifacts[id]=true;
      save();
    }

    function unlockEcho(id){
      const def=ECHO_DEFS.find(item=>item.id===id);
      if(!def||state.echoesUnlocked[id]||!canAfford(def.cost)) return false;
      if(!consume(def.cost)) return false;
      state.echoesUnlocked[id]=true;save();notify(`ECO DESPERTADO · ${def.name}`);return true;
    }
    function toggleEcho(id){
      if(!state.echoesUnlocked[id]) return {ok:false,reason:'locked'};
      const index=state.equippedEchoes.indexOf(id);
      if(index>=0){state.equippedEchoes.splice(index,1);save();return {ok:true,equipped:false};}
      const saiu=state.equippedEchoes.find(outro=>chefeDoEco(outro)===chefeDoEco(id))||null;
      state.equippedEchoes=state.equippedEchoes.filter(outro=>outro!==saiu).concat(id);
      save();return {ok:true,equipped:true,saiu};
    }
    function isEchoEquipped(player,id){ return Boolean(player?._campEchoes?.has(id)); }
    function beginRun(players){
      for(const player of players.filter(Boolean)){
        player._campEchoes=new Set(umPorChefe(state.equippedEchoes.filter(id=>state.echoesUnlocked[id])));
        player._campEchoState={lastDamageAt:agoraNaLuta(),eliteHealReadyAt:0,hungerUntil:0,
          furyUntil:0,furyReadyAt:0,bloodWaveUsed:null,eternalFlameReady:true,bossHealed:new WeakSet(),
          tideWaveUsed:null,shedWaveUsed:null,regenAt:0};
        let hpMult=1;
        if(isEchoEquipped(player,'rei_ossos')) hpMult*=1+F.rei_ossos;
        if(isEchoEquipped(player,'gelo_constituicao')) hpMult*=1+F.gelo_constituicao;
        if(hpMult!==1){player.maxHp=Math.round(player.maxHp*hpMult);player.hp=player.maxHp;}
      }
    }
    function endRun(players){
      for(const player of players.filter(Boolean)){delete player._campEchoes;delete player._campEchoState;}
    }
    function updatePlayer(player,now){
      const s=player?._campEchoState;if(!s)return;
      const time=Number(now)||agoraNaLuta();
      if(s.furyUntil&&time>=s.furyUntil)s.furyUntil=0;
      if(s.hungerUntil&&time>=s.hungerUntil)s.hungerUntil=0;
      if(isEchoEquipped(player,'hidra_cabeca')){
        const passo=Math.min(250,Math.max(0,time-(s.regenAt||time)));s.regenAt=time;
        s.regrowing=time-s.lastDamageAt>=6000&&player.hp>0&&player.hp<player.maxHp;
        if(s.regrowing)player.hp=Math.min(player.maxHp,player.hp+player.maxHp*F.hidra_cabeca*passo/1000);
      }
    }
    function onPlayerDamaged(player){
      const s=player?._campEchoState;if(!s)return;
      const now=agoraNaLuta();s.lastDamageAt=now;
      if(player.hp<=0)return;
      const ratio=player.maxHp>0?player.hp/player.maxHp:0;
      if(isEchoEquipped(player,'balrog_sangue')&&ratio<.35&&s.bloodWaveUsed!==getWave()){
        s.bloodWaveUsed=getWave();player.hp=Math.min(player.maxHp,player.hp+player.maxHp*F.balrog_sangue);
        announce(player.x,player.y-28,'SANGUE INFERNAL');
      }
      if(isEchoEquipped(player,'hidra_mare')&&ratio<.40&&s.tideWaveUsed!==getWave()){
        s.tideWaveUsed=getWave();onTide(player);announce(player.x,player.y-28,'MARÉ CHEIA');
      }
      if(isEchoEquipped(player,'medusa_pele')&&ratio<.50&&s.shedWaveUsed!==getWave()){
        s.shedWaveUsed=getWave();onShed(player);announce(player.x,player.y-28,'TROCA DE PELE');
      }
      if(isEchoEquipped(player,'balrog_furia')&&ratio<.25&&now>=s.furyReadyAt){
        s.furyUntil=now+6000;s.furyReadyAt=now+35000;announce(player.x,player.y-28,'FÚRIA DAS PROFUNDEZAS');
      }
    }
    function onWaveStarted(players,waveNumber){
      for(const player of players.filter(Boolean)) if(player._campEchoState) player._campEchoState.bloodWaveUsed=player._campEchoState.tideWaveUsed=player._campEchoState.shedWaveUsed=null;
      return waveNumber;
    }
    function onBossStarted(players,boss){
      for(const player of players.filter(Boolean)){
        const s=player._campEchoState;
        if(!s||!isEchoEquipped(player,'gelo_coracao')||s.bossHealed.has(boss))continue;
        s.bossHealed.add(boss);player.hp=Math.min(player.maxHp,player.hp+player.maxHp*F.gelo_coracao);
        announce(player.x,player.y-26,'CORAÇÃO DO INVERNO');
      }
    }
    function onEnemyKilled(player,target){
      const s=player?._campEchoState;if(!s||!isElite(target))return;
      const now=agoraNaLuta();
      if(isEchoEquipped(player,'rei_devorador')&&now>=s.eliteHealReadyAt){
        s.eliteHealReadyAt=now+8000;player.hp=Math.min(player.maxHp,player.hp+player.maxHp*F.rei_devorador);
      }
      if(isEchoEquipped(player,'verme_fome'))s.hungerUntil=now+8000;
    }
    function damageBonus(player,target){
      if(!player?._campEchoState)return 0;
      const s=player._campEchoState,now=agoraNaLuta();let bonus=Math.max(0,Number(player._trofeuVivo)||0)+(globalThis.MXAmuletos?.dano(player)||0);
      if(isEchoEquipped(player,'rei_carrasco')&&target?.maxHp>0&&target.hp/target.maxHp<.25)bonus+=F.rei_carrasco;
      if(isEchoEquipped(player,'aracne_instinto')&&now-s.lastDamageAt>=5000)bonus+=F.aracne_instinto;
      if(isEchoEquipped(player,'verme_predador')&&isElite(target))bonus+=F.verme_predador;
      if(isEchoEquipped(player,'verme_titas')&&isBoss(target))bonus+=F.verme_titas;
      if(isEchoEquipped(player,'balrog_furia')&&now<s.furyUntil)bonus+=F.balrog_furia;
      return bonus;
    }
    function movementMultiplier(player){
      if(!player?._campEchoState)return 1;
      const s=player._campEchoState,now=agoraNaLuta();let mult=1;
      if(isEchoEquipped(player,'aracne_passos'))mult+=F.aracne_passos;
      if(isEchoEquipped(player,'verme_fome')&&now<s.hungerUntil)mult+=F.verme_fome;
      if(isEchoEquipped(player,'balrog_furia')&&now<s.furyUntil)mult+=F.balrog_pressa;
      const foodMult=Math.max(1,Number(player._campFoodSpeedMultiplier)||1);
      return Math.max(1,Math.min(1.30,mult,1.65/foodMult));
    }
    function damageReduction(player){
      if(!player)return 0;let reduction=Math.max(0,Number(player._campFoodDamageReduction)||0);
      if(isEchoEquipped(player,'aracne_carapaca'))reduction+=F.aracne_carapaca;
      if(isEchoEquipped(player,'gelo_ultimo')&&player.maxHp>0&&player.hp/player.maxHp<.30)reduction+=F.gelo_ultimo;
      return Math.min(LIMITES_DA_MESA.reducao,reduction);
    }
    function shouldPreventFatalDamage(player){
      const s=player?._campEchoState;
      if(!s||!s.eternalFlameReady||!isEchoEquipped(player,'balrog_chama'))return false;
      s.eternalFlameReady=false;player.hp=1;player.inv=true;player.invT=Math.max(player.invT||0,2000);
      announce(player.x,player.y-34,'CHAMA ETERNA');return true;
    }

    function drawArtifact(c,x,y,t,kind,color,scale){
      const pulse=.76+.18*Math.sin(t*.004+x*.01),s=scale||1;
      c.save();c.translate(Math.round(x),Math.round(y));c.globalAlpha=pulse;c.fillStyle=color;c.strokeStyle='#18120c';c.lineWidth=2;
      if(kind==='crown'){
        c.fillRect(-8*s,-2*s,16*s,5*s);c.fillRect(-8*s,-8*s,3*s,7*s);c.fillRect(-2*s,-11*s,4*s,10*s);c.fillRect(5*s,-8*s,3*s,7*s);
      }else if(kind==='eye'){
        c.beginPath();c.moveTo(-10*s,0);c.quadraticCurveTo(0,-8*s,10*s,0);c.quadraticCurveTo(0,8*s,-10*s,0);c.fill();c.fillStyle='#f5e8ff';c.fillRect(-2*s,-2*s,4*s,4*s);
      }else if(kind==='ice'){
        c.beginPath();c.moveTo(0,-11*s);c.lineTo(9*s,-1*s);c.lineTo(5*s,9*s);c.lineTo(-5*s,9*s);c.lineTo(-9*s,-1*s);c.closePath();c.fill();
      }else if(kind==='fang'){
        c.beginPath();c.moveTo(-7*s,-9*s);c.quadraticCurveTo(9*s,-5*s,3*s,11*s);c.lineTo(-2*s,3*s);c.closePath();c.fill();
      }else if(kind==='perola'){
        // Concha aberta com a pérola dentro, em blocos.
        c.fillStyle='#1f6f6b';c.fillRect(-9*s,2*s,18*s,5*s);c.fillRect(-6*s,7*s,12*s,2*s);c.fillRect(-8*s,-8*s,16*s,5*s);c.fillRect(-5*s,-10*s,10*s,2*s);
        c.fillStyle=color;c.fillRect(-7*s,-7*s,14*s,2*s);c.fillRect(-7*s,3*s,14*s,2*s);
        c.fillStyle='#f3fffb';c.fillRect(-3*s,-4*s,6*s,7*s);c.fillRect(-4*s,-3*s,8*s,5*s);c.fillStyle='#ffffff';c.fillRect(-2*s,-3*s,2*s,2*s);
      }else if(kind==='escama'){
        // Escama em bico com o olho da Górgona no meio, em blocos.
        c.fillStyle='#4a1f78';c.fillRect(-7*s,-9*s,14*s,12*s);c.fillRect(-5*s,3*s,10*s,4*s);c.fillRect(-2*s,7*s,4*s,3*s);
        c.fillStyle=color;c.fillRect(-5*s,-7*s,10*s,9*s);c.fillRect(-3*s,2*s,6*s,3*s);
        c.fillStyle='#fff6e0';c.fillRect(-4*s,-4*s,8*s,4*s);c.fillStyle='#2a0f48';c.fillRect(-1*s,-5*s,2*s,6*s);
      }else{
        c.shadowColor=color;c.shadowBlur=12*s;c.beginPath();c.arc(0,0,8*s,0,Math.PI*2);c.fill();c.fillStyle='#ffd166';c.fillRect(-2*s,-3*s,4*s,6*s);
      }
      c.restore();
    }
    function drawArtifacts(c,x,y,t,camX=0,camY=0){
      const found=Object.values(ARTIFACT_DEFS).filter(def=>quantity(def.id)>0);if(!found.length)return;
      c.save();c.translate(-camX,-camY);
      const gap=found.length>3?25:31,start=x-gap*(found.length-1)/2;
      found.forEach((def,index)=>{
        const px=start+gap*index,py=y+40+Math.sin(t*.003+index)*3;
        c.fillStyle='#19150f';c.fillRect(px-10,py+10,20,4);c.fillStyle='#6b5530';c.fillRect(px-8,py+7,16,3);
        drawArtifact(c,px,py,t,def.pixelKind,def.color,.8);
      });
      if(hasNewDiscoveries()){c.fillStyle='#ffe45c';c.font='bold 18px Courier New';c.textAlign='center';c.fillText('!',x,y-44);}
      c.restore();
    }

    return Object.freeze({
      SAVE_KEY,ARTIFACT_DEFS,ECHO_DEFS,FISH_RECIPES,GASTRONOMY_UPGRADES,EXCELLENT_BONUSES,
      exportState,save,quantity,ingredientSource,ingredientName,ingredientPixelKind,canAfford,consume,giveBack,curse,setCurse,
      patron,setPatron,talismas,levaTalisma,talismaNivel,toggleTalisma,echoLimit,devolveQuartoEco,isEchoEquipped,
      recipeCost,recipeUnlocked,mealLimit,excellentThreshold,qualityBands,buildMealEffect,setPreparedMeals,preparedMeals,
      fishWeight,recordFishCatch,applyMealsToPlayer,applyMealWaveRegen,applyMealKillEffects,
      awardCampaignArtifact,hasNewDiscoveries,markDiscoveriesSeen,unlockEcho,toggleEcho,
      beginRun,endRun,updatePlayer,onPlayerDamaged,onWaveStarted,onBossStarted,onEnemyKilled,
      damageBonus,movementMultiplier,damageReduction,shouldPreventFatalDamage,drawArtifacts,isElite,isBoss,
    });
  }

  global.CampProgressionCore=Object.freeze({
    create,ARTIFACT_DEFS,ECHO_DEFS,FORCA_DO_ECO,FISH_RECIPES,GASTRONOMY_UPGRADES,EXCELLENT_BONUSES,
    scaleBonusValue,migrateState,defaultState,
  });
})(window);
