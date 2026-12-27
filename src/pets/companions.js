// SISTEMA DE COMPANHEIROS (PETS)
// ══════════════════════════════════════════════════════════

const PET_DEFS = {
  ignis: {
    id:'ignis', name:'Ignis', title:'Cão Infernal',
    icon:'🔥', role:'DANO FOCADO', color:'#ff6622',
    desc:'Morde a presa e a persegue com brasas que se separam e voltam a se juntar.',
    shortDesc:'Mordida e fogo teleguiado.',
    ability:'Três brasas',
    abilityDesc:'A cada 2 s, lança três brasas de 12 de dano. Se a presa cair, elas procuram outra perto.',
    shortAbility:'3 brasas de 12 de dano a cada 2 s.',
    bossHp:1550, bossName:'Cérbero Vulcânico',
    bossSpecial:'Uma cabeça de cada vez',
    passiveSpeedBonus:0,
    tick:2000,
  },
  zefiro: {
    id:'zefiro', name:'Zéfiro', title:'Águia da Tempestade',
    icon:'⚡', role:'ÁREA E MOBILIDADE', color:'#44aaff',
    desc:'Ataca de longe com uma rajada de vento. Aumenta sua velocidade em 5%.',
    shortDesc:'Rajadas, mobilidade e raios.',
    ability:'Arco da tempestade',
    abilityDesc:'A cada 4 s, uma descarga salta entre até três inimigos e causa 28 de dano em cada um.',
    shortAbility:'+5% de velocidade e raios em até 3 alvos.',
    bossHp:1350, bossName:'Roc da Tempestade',
    bossSpecial:'Varal de raios',
    passiveSpeedBonus:0.05,
    tick:4000,
  },
  aurora: {
    id:'aurora', name:'Aurora', title:'Raposa Glacial',
    icon:'❄️', role:'CONTROLE DE GRUPO', color:'#88ddff',
    desc:'Dispara lascas de gelo. As patas deixam um rastro que desacelera perseguidores.',
    shortDesc:'Lascas de gelo e rastro de geada.',
    ability:'Jardim de cristal',
    abilityDesc:'A cada 3,5 s, ergue cristais ao redor da presa. Causa 24 de dano em área e lentidão por 2,5 s.',
    shortAbility:'Cristais causam dano e lentidão em área.',
    bossHp:1450, bossName:'Loba do Inverno Eterno',
    bossSpecial:'Estátua!',
    passiveSpeedBonus:0,
    tick:3500,
  },
  umbra: {
    id:'umbra', name:'Umbra', title:'Gato das Sombras',
    icon:'🐈‍⬛', role:'EXECUÇÃO E DEFESA', color:'#aa66ff',
    desc:'Ataca com as garras e aumenta sua defesa em 8 pontos percentuais, até 50%.',
    shortDesc:'Garras, defesa e execução.',
    ability:'Rasgo do eclipse',
    abilityDesc:'A cada 3 s, salta até um alvo. Executa inimigos comuns abaixo de 30% de vida ou causa 25 de dano. Contra chefes, causa 43.',
    shortAbility:'Executa feridos ou causa 43 de dano em chefes.',
    bossHp:1250, bossName:'Pantera do Eclipse',
    bossSpecial:'Sombra atrasada',
    passiveSpeedBonus:0,
    tick:3000,
  },
  aegis: {
    id:'aegis', name:'Aegis', title:'Leão Dourado',
    icon:'🦁', role:'DEFESA E SOBREVIVÊNCIA', color:'#ffcc44',
    desc:'Protege o herói com patadas e ondas de luz que afastam a horda.',
    shortDesc:'Patada e proteção solar.',
    ability:'Guarda do sol',
    abilityDesc:'A cada 6 s, bloqueia um golpe por até 3,2 s. Ao ativar, causa 23 de dano ao redor do herói e repele inimigos comuns.',
    shortAbility:'Escudo de 1 golpe e onda de luz a cada 6 s.',
    bossHp:1750, bossName:'Leão Solar Blindado',
    bossSpecial:'Relógio de sol',
    passiveSpeedBonus:0,
    tick:6000,
  },
};

// Pet state
let capturedPets = {};      // id -> true if captured
let activePetId = null;     // which pet is selected for next run
let currentPet = null;      // active pet companion object during game
let activePet2Id = null;    // o segundo da dupla (só com os dois treinados até PET_DUPLA_NIVEL)
let currentPet2 = null, duplaDePets = null;
let petEncounterUsed = false;
let petEncounterPetId = null;
let petBoss = null;         // the wild pet boss entity

// Load/save
function savePetData(){
  SaveSystem.writeJSON('mvh_pets',{capturedPets,activePetId,activePet2Id});
  if(typeof GameSettings!=='undefined'&&typeof GameSettings.refreshSkinUnlocks==='function') GameSettings.refreshSkinUnlocks();
}
function loadPetData(){
  try {
    const d = SaveSystem.readJSON('mvh_pets',{});
    if(d.capturedPets) capturedPets = d.capturedPets;
    if(d.activePetId) activePetId = d.activePetId;
    if(d.activePet2Id) activePet2Id = d.activePet2Id;
  } catch(e){}
}

// ── Pet Levels & Training ──
let petLevels = {};   // id -> level (0 = base)
let petTrainProg = {}; // id -> xp toward next level
try{ const d=SaveSystem.readJSON('mvh_pet_levels',{}); petLevels=d.levels||{}; petTrainProg=d.prog||{}; }catch(e){}
function savePetLevels(){ SaveSystem.writeJSON('mvh_pet_levels',{levels:petLevels,prog:petTrainProg}); }

const PET_TRAIN_MAX_LEVEL = 5;
// Dupla: dois companheiros na mesma partida, cada um com 70% do dano.
const PET_DUPLA_NIVEL = 3, PET_DUPLA_FORCA = .7;
const petDuplaApto=id=>!!id&&!!capturedPets[id]&&!petMissions[id]&&(petLevels[id]||0)>=PET_DUPLA_NIVEL;
const petDuplaPronta=(a,b)=>a!==b&&petDuplaApto(a)&&petDuplaApto(b);
// Nome de quem já evoluiu.
const PET_EVOLUIDOS = {
  ignis:{title:'Senhor das Brasas',fala:'Cresceu, ganhou chifres e continua com medo de trovão.'},
  zefiro:{title:'Olho do Furacão',fala:'Agora faz sombra em casa inteira. E cobra por ela.'},
  aurora:{title:'Rainha da Geada',fala:'Três caudas, uma coroa de gelo e nenhuma humildade.'},
  umbra:{title:'Noite de Garras',fala:'Ficou maior que a almofada. A culpa é da almofada.'},
  aegis:{title:'Sol de Juba',fala:'Mandou fazer uma coroa. Ninguém teve coragem de dizer não.'},
};
const petTitulo=id=>MXFamiliars.evoluiu(id)?PET_EVOLUIDOS[id].title:PET_DEFS[id].title;
const PET_TRAIN_COSTS = [
  {trigo:3, time:0},   // level 0→1
  {trigo:6, time:0},   // level 1→2
  {trigo:10,time:0},   // level 2→3
  {trigo:16,time:0},   // level 3→4
  {trigo:24,time:0},   // level 4→5
];

// ── Pet Expeditions ──
let petMissions = {}; // id -> { ida } (número de partidas na saída) ou { startTime } nos salvamentos antigos
try{ const d=SaveSystem.readJSON('mvh_pet_missions',{}); petMissions=d||{}; }catch(e){}
function savePetMissions(){ SaveSystem.writeJSON('mvh_pet_missions',petMissions); }

const EXPEDITION_DURATION = 5 * 60 * 1000; // só para missões que já estavam em curso num salvamento antigo
// O pet volta quando você volta da próxima partida: como o resto da vila, só rende para quem luta.
const petMissionTrips=()=>window.CampBonds?.data?.trips||0;
const petMissionReady=m=>m.startTime?Date.now()-m.startTime>=EXPEDITION_DURATION:petMissionTrips()!==m.ida;

const EXPEDITION_REWARDS = {
  ignis:  { icon:'🌶️🍎', items:[['maca_fogo',2],['madeira',1]],           label:'Maçã do Fogo ×2, Madeira ×1' },
  zefiro: { icon:'⭐🪵',  items:[['fruta_estelar',2],['madeira',2]],       label:'Fruta Estelar ×2, Madeira ×2' },
  aurora: { icon:'🫐❄️',  items:[['amora',2],['pedra',1],['mineral_sombra',1]], label:'Amora ×2, Pedra ×1, Mineral Sombrio ×1' },
  umbra:  { icon:'🍄💎',  items:[['cogumelo',2],['mineral_sombra',2]],     label:'Cogumelo ×2, Mineral Sombrio ×2' },
  aegis:  { icon:'🍉🪨',  items:[['melancia',2],['pedra',3]],              label:'Melancia ×2, Pedra ×3' },
};

// ── Sanctuary Tab Management ──
let _activePetTab = 'roster';

function petSancTab(tab){
  _activePetTab = tab;
  ['roster','mission','train'].forEach(t=>{
    const el=document.getElementById('pet-tab-'+t);
    if(el) el.classList.toggle('active', t===tab);
  });
  _renderPetTabContent();
}

function openPetSanctuary(){
  document.getElementById('pet-sanctuary').classList.add('open');
  _activePetTab='roster';
  petSancTab('roster');
}
function closePetSanctuary(){
  clearTimeout(_missionRefreshTimer);
  document.getElementById('pet-sanctuary').classList.remove('open');
}

function renderPetSanctuary(){ _renderPetTabContent(); }

function _renderPetTabContent(){
  const cont = document.getElementById('pet-sanc-tab-content');
  if(!cont) return;
  if(_activePetTab==='roster')   _renderRosterTab(cont);
  if(_activePetTab==='mission')  _renderMissionTab(cont);
  if(_activePetTab==='train')    _renderTrainTab(cont);
}

// ── ROSTER TAB ──
function _renderRosterTab(cont){
  let html=_duplaHtml()+`<div class="pet-sanc-info" id="pet-sanc-info">
    <div class="pet-sanc-none">Selecione um companheiro para ver seus poderes</div>
  </div>
  <div class="pet-cards-row" id="pet-cards-row">`;
  for(const [id,def] of Object.entries(PET_DEFS)){
    const captured=!!capturedPets[id],evo=captured&&MXFamiliars.evoluiu(id);
    const par=activePet2Id===id,selected=activePetId===id||par;
    const lv=petLevels[id]||0;
    const onMission=!!petMissions[id];
    html+=`<div class="pet-card${!captured?' locked':''}${selected?' selected':''}" style="--pet-color:${def.color}" ${captured?`onclick="_selectPet('${id}')"`:''}>
      <div class="pet-form-label"${selected?' style="visibility:hidden"':''}>${evo?'FORMA EVOLUÍDA':'FORMA DOMADA'}</div>
      <div class="pet-card-icon"><span class="pet-pose${evo?' pet-pose-evo':''}" aria-hidden="true" style="background-image:url(assets/pets/reforged/${id}${evo?'-evo':''}.png)"></span></div>
      <div class="pet-card-name">${def.name}</div>
      <div class="pet-card-role">${def.role}</div>
      ${lv>0?`<div style="font-size:11px;color:#aa66dd;margin:2px 0;">Nv${lv} · +${lv*15}% dano</div>`:''}
      <div class="pet-card-desc">${captured?(def.shortDesc||def.desc):'??? Ainda não capturado'}</div>
      ${selected?`<div class="pet-selected-badge">${par?'✓ DUPLA':'✓ ATIVO'}</div>`:''}
      ${onMission?`<div class="pixel-inline" style="font-size:11px;color:#c8a84b;margin-top:4px;">${gamePixelIconHtml('map',15)} Em missão...</div>`:''}
      ${!captured?'<div class="pet-card-locked-msg">Encontre na arena</div>':''}
    </div>`;
  }
  html+='</div>';
  html+=`<div style="font-size:14px;color:#4a2a6a;margin-bottom:12px;text-align:center;">
    Derrote para capturar · Treine para fortalecer
  </div>`;
  cont.innerHTML=html;
  if(activePetId&&capturedPets[activePetId]) _updateRosterInfo(activePetId);
}

// Os dois lugares ao lado do herói. O segundo abre com dois pets no nível PET_DUPLA_NIVEL.
let _petLugar=1;
function _duplaHtml(){
  if(!Object.keys(capturedPets).length)return '';
  const aptos=Object.keys(PET_DEFS).filter(petDuplaApto),aberta=aptos.length>1;
  const lugar=(n,id,vazio)=>`<button type="button" class="pet-lugar${_petLugar===n?' alvo':''}${id?' cheio':''}" aria-pressed="${_petLugar===n}" ${n===2&&!aberta?'disabled':''} onclick="_petEscolheLugar(${n})">`+
    `${id?gamePetIconHtml(id,40):gamePixelIconHtml(n===2&&!aberta?'lock':'paw',28)}<span><small>${n===1?'AO SEU LADO':'DUPLA'}</small>${id?PET_DEFS[id].name:vazio}</span></button>`;
  const junto=petDuplaPronta(activePetId,activePet2Id);
  return `<div class="pet-dupla">${lugar(1,activePetId,'Escolha um pet')}${lugar(2,activePet2Id,aberta?'Toque e escolha o par':'Treine dois pets até o nível '+PET_DUPLA_NIVEL)}
    <p>${junto?`Golpe em dupla: <b>${MXFamiliars.nomeDaDupla(activePetId,activePet2Id)}</b>. Cada um bate com ${Math.round(PET_DUPLA_FORCA*100)}% da força.`:'Em dupla, os dois atacam juntos de tempos em tempos.'}</p></div>`;
}
function _petEscolheLugar(n){ _petLugar=n; _renderRosterTab(document.getElementById('pet-sanc-tab-content')); }
// Quem saiu da vaga principal deixa o par sozinho: ele assume.
function _petArruma(){
  if(!activePetId||petMissions[activePetId]){activePetId=activePet2Id;activePet2Id=null;}
  if(!petDuplaPronta(activePetId,activePet2Id))activePet2Id=null;
}

function _selectPet(id){
  if(!capturedPets[id]||petMissions[id])return;
  if(id===activePet2Id){
    if(_petLugar===1){activePet2Id=activePetId;activePetId=id;} // tocar no par com a vaga 1 aberta troca os dois de lugar
    else activePet2Id=null;
  }else if(id===activePetId)activePetId=null;
  else if(_petLugar===2&&activePetId){
    if(!petDuplaPronta(activePetId,id)){
      const fraco=petDuplaApto(id)?activePetId:id;
      showInvNotif(`${PET_DEFS[fraco].name} precisa chegar ao nível ${PET_DUPLA_NIVEL} para lutar em dupla`);return;
    }
    activePet2Id=id;
  }else activePetId=id;
  _petArruma();
  savePetData(); _renderRosterTab(document.getElementById('pet-sanc-tab-content'));
  if(activePetId) _updateRosterInfo(activePetId);
}

function _updateRosterInfo(id){
  const def=PET_DEFS[id]; if(!def) return;
  const lv=petLevels[id]||0;
  const dmgBonus=lv*15;
  const el=document.getElementById('pet-sanc-info');
  if(el) el.innerHTML=`
    <div class="pet-sanc-info-name pixel-inline">${gamePetIconHtml(id,28)} ${def.name}, ${petTitulo(id)} ${lv>0?`<span style="color:#aa66dd;font-size:15px;">• Nível ${lv}</span>`:''}</div>
    <div class="pet-sanc-info-ability" style="color:${def.color}">${def.ability}</div>
    <div class="pet-sanc-info-ability">${def.shortAbility||def.abilityDesc}</div>
    ${dmgBonus>0?`<div style="font-size:14px;color:#aa66dd;margin-top:4px;">Treino: +${dmgBonus}% dano</div>`:''}
  `;
}

// ── MISSION TAB ──
function _renderMissionTab(cont){
  const capturedList=Object.keys(PET_DEFS).filter(id=>capturedPets[id]);
  if(!capturedList.length){
    cont.innerHTML=`<div style="text-align:center;padding:24px;color:#5a2a7a;font-size:14px;letter-spacing:2px;line-height:2;">Nenhum pet capturado ainda.<br>Derrote pets selvagens na arena para capturá-los!</div>`;
    return;
  }
  let html=`<div style="font-size:14px;color:#a8d4b4;text-align:center;margin-bottom:12px;letter-spacing:1px;">
    Mande um pet buscar recursos. Ele volta quando você voltar da próxima partida.<br>
    <span class="pet-exped-aviso">Enquanto isso, ele não luta ao seu lado.</span>
  </div>
  <div class="pet-exped-grid">`;

  for(const id of capturedList){
    const def=PET_DEFS[id];
    const mission=petMissions[id];
    const rewards=EXPEDITION_REWARDS[id]||{icon:'📦',label:'Recursos variados',items:[['madeira',2]]};
    let cardClass='pet-exped-card', btnText=`${gamePixelIconHtml('map',16)} Enviar em Expedição`, btnClass='pet-exped-btn', statusHtml='', btnDisabled='';

    if(mission){
      if(!petMissionReady(mission)){
        cardClass+=' on-mission';
        statusHtml=`<div class="pet-exped-timer">Volta depois da próxima partida</div>`;
        btnText=`${gamePixelIconHtml('clock',16)} Em missão...`; btnDisabled='disabled'; btnClass+=' locked';
      } else {
        cardClass+=' can-collect';
        statusHtml=`<div class="pet-exped-timer pronta">Voltou! Pegue os recursos.</div>`;
        btnText=`${gamePixelIconHtml('chest',16)} Coletar Recursos`; btnClass+=' collect';
      }
    } else {
      statusHtml=`<div class="pet-exped-timer livre">Pronto para sair</div>`;
    }

    html+=`<div class="${cardClass}">
      <div class="pet-exped-header">
        <div class="pet-exped-icon">${gamePetIconHtml(id,36)}</div>
        <div>
          <div class="pet-exped-name">${def.name}</div>
          <div class="pet-exped-role">${def.role}</div>
        </div>
      </div>
      ${statusHtml}
      <div class="pet-exped-rewards pixel-inline">${gamePixelIconHtml('chest',18)} ${rewards.label}</div>
      <button class="${btnClass}" ${btnDisabled} onclick="petMissionAction('${id}')"><span class="pixel-btn-content">${btnText}</span></button>
    </div>`;
  }
  html+='</div>';
  cont.innerHTML=html;

  // Auto-refresh a cada 5s enquanto tiver missão ativa
  clearTimeout(_missionRefreshTimer);
  if(Object.keys(petMissions).length>0){
    _missionRefreshTimer=setTimeout(()=>{
      if(document.getElementById('pet-sanctuary')?.classList.contains('open')&&_activePetTab==='mission')
        _renderMissionTab(document.getElementById('pet-sanc-tab-content'));
    },5000);
  }
}

let _missionRefreshTimer=null;

function petMissionAction(id){
  if(!capturedPets[id]||!PET_DEFS[id])return;
  const mission=petMissions[id];
  if(!mission){
    // Enviar em expedição
    petMissions[id]={ida:petMissionTrips()};
    savePetMissions();
    // Se esse pet estava ativo, desativar
    if(activePetId===id||activePet2Id===id){
      if(activePet2Id===id)activePet2Id=null;
      _petArruma();savePetData();
    }
    showInvNotif(`🌿 ${PET_DEFS[id].name} foi em expedição!`);
  } else {
    // Coletar recompensa
    if(!petMissionReady(mission)){ showInvNotif('Ele volta depois da sua próxima partida!'); return; }
    const rewards=EXPEDITION_REWARDS[id];
    if(rewards){
      for(const [item,qty] of rewards.items){
        globalInventory[item]=(globalInventory[item]||0)+qty;
      }
    }
    delete petMissions[id];
    savePetMissions();
    savePersistentData(true);
    showInvNotif(`🎁 ${PET_DEFS[id].name} voltou com recursos!`);
  }
  _renderMissionTab(document.getElementById('pet-sanc-tab-content'));
}

// ── TRAINING TAB ──
function _renderTrainTab(cont){
  const capturedList=Object.keys(PET_DEFS).filter(id=>capturedPets[id]);
  if(!capturedList.length){
    cont.innerHTML=`<div style="text-align:center;padding:24px;color:#5a2a7a;font-size:14px;letter-spacing:2px;line-height:2;">Capture pets primeiro para treiná-los!</div>`;
    return;
  }
  const trigoCurrent=globalInventory.trigo||0;
  let html=`<div style="font-size:14px;color:#a8d4b4;text-align:center;margin-bottom:12px;letter-spacing:1px;">
    Gaste trigo para treinar seus pets e aumentar o dano da habilidade especial.<br>
    <span class="pixel-inline" style="color:#c8a84b;">Trigo disponível: ${gamePixelIconHtml('wheat',17)} ${trigoCurrent}</span>
  </div><div class="pet-train-grid">`;

  for(const id of capturedList){
    const def=PET_DEFS[id];
    const lv=petLevels[id]||0;
    const maxed=lv>=PET_TRAIN_MAX_LEVEL;
    const cost=PET_TRAIN_COSTS[lv]||null;
    const canAfford=cost&&(globalInventory.trigo||0)>=cost.trigo;
    const dmgBonus=lv*15;
    const nextBonus=(lv+1)*15;
    const progressPct=(lv/PET_TRAIN_MAX_LEVEL)*100;

    html+=`<div class="pet-train-card">
      <div class="pet-train-header">
        <div>${gamePetIconHtml(id,34)}</div>
        <div style="flex:1;">
          <div class="pet-exped-name">${def.name}</div>
          <div class="pet-exped-role">${def.role}</div>
        </div>
        <div class="pet-train-level">Nv ${lv}/${PET_TRAIN_MAX_LEVEL}</div>
      </div>
      <div class="pet-train-progress"><div class="pet-train-progress-fill" style="width:${progressPct}%"></div></div>
      <div class="pet-train-stats">
        ${gamePixelIconHtml('orb',15)} Habilidade: <b style="color:${def.color}">${def.ability}</b><br>
        ${gamePixelIconHtml('sword',15)} Bônus atual: <b>+${dmgBonus}% dano</b><br>
        ${!maxed?`${gamePixelIconHtml('spark',15)} Próximo nível: <b>+${nextBonus}% dano</b>`:`<b class="pixel-inline" style="color:#ffcc44;">${gamePixelIconHtml('spark',15)} NÍVEL MÁXIMO ATINGIDO</b>`}
      </div>
      ${!maxed&&cost?`<div class="pet-train-cost pixel-inline">Custo: ${gamePixelIconHtml('wheat',16)} ${cost.trigo} Trigo</div>`:''}
      <button class="pet-train-btn" ${maxed||!canAfford?'disabled':''} onclick="trainPet('${id}')">
        <span class="pixel-btn-content">${gamePixelIconHtml('training',17)} ${maxed?'Máximo':canAfford?`Treinar (${cost?.trigo} trigo)`:`Treinar (faltam ${(cost?.trigo||0)-(globalInventory.trigo||0)})`}</span>
      </button>
    </div>`;
  }
  html+='</div>';
  cont.innerHTML=html;
}

function trainPet(id){
  if(!capturedPets[id]||!PET_DEFS[id])return;
  const lv=petLevels[id]||0;
  if(lv>=PET_TRAIN_MAX_LEVEL){ showInvNotif('⭐ Nível máximo!'); return; }
  const cost=PET_TRAIN_COSTS[lv];
  if(!cost) return;
  if((globalInventory.trigo||0)<cost.trigo){ showInvNotif('🌾 Trigo insuficiente!'); return; }
  globalInventory.trigo-=cost.trigo;
  petLevels[id]=(lv+1);
  petTrainProg[id]=0;
  savePetLevels(); savePersistentData(true);
  showInvNotif(`⚗ ${PET_DEFS[id].name} — Nível ${petLevels[id]}! +${petLevels[id]*15}% dano`);
  _renderTrainTab(document.getElementById('pet-sanc-tab-content'));
  if(petLevels[id]===PET_TRAIN_MAX_LEVEL)petEvolui(id);
}

/* A evolução: o corpo antigo treme, vira silhueta, as duas formas se alternam cada vez mais
   depressa e a nova aparece com uma chuva de lascas. Um toque pula. */
function petEvolui(id){
  const def=PET_DEFS[id],novo=PET_EVOLUIDOS[id];
  document.getElementById('pet-evolucao')?.remove();
  const tela=document.createElement('div');tela.id='pet-evolucao';tela.className='pet-evolucao';tela.setAttribute('role','dialog');tela.setAttribute('aria-label',def.name+' evoluiu');
  tela.innerHTML=`<canvas width="160" height="120"></canvas><h3></h3><p></p><button type="button">Continuar</button>`;
  tela.style.setProperty('--pet-color',def.color);
  document.getElementById('pet-sanctuary').append(tela);
  const c=tela.querySelector('canvas').getContext('2d'),cor=document.createElement('canvas');cor.width=160;cor.height=120;const m=cor.getContext('2d');
  const titulo=tela.querySelector('h3'),texto=tela.querySelector('p'),botao=tela.querySelector('button');
  titulo.textContent=def.name+' está mudando...';botao.style.visibility='hidden';
  const parado=document.body.classList.contains('rv-still');let inicio=performance.now()-(parado?3300:0),pronto=false;
  const fecha=()=>{if(!tela.isConnected)return;tela.remove();_renderPetTabContent();};
  tela.onclick=()=>{if(pronto)fecha();else inicio=performance.now()-3300;};
  Audio.reforged('familiar',id);
  const corpo=(q,forma,t,linha=7)=>MXFamiliars.sprite(q,id,forma,80,100,false,linha,t/120);
  (function pinta(agora){
    if(!tela.isConnected)return;
    requestAnimationFrame(pinta);
    const t=agora-inicio;c.clearRect(0,0,160,120);
    if(t<900){c.save();c.translate(t>400?Math.round(Math.sin(t*.09)*2):0,0);corpo(c,false,t);c.restore();return;}
    if(t<3300){
      const ritmo=Math.max(70,420-(t-900)*.16),evo=Math.floor((t-900)/ritmo)%2;
      m.globalCompositeOperation='source-over';m.clearRect(0,0,160,120);corpo(m,evo&&'evo',t);
      m.globalCompositeOperation='source-in';m.fillStyle=t%160<80?'#ffffff':def.color;m.fillRect(0,0,160,120);c.drawImage(cor,0,0);
      for(let i=0;i<14;i++){const k=((t*.0011+i*.071)%1),a=i*2.4+t*.002,r=(1-k)*62;c.fillStyle=i%2?'#fffbe5':def.color;c.fillRect(Math.round(80+Math.cos(a)*r),Math.round(72+Math.sin(a)*r*.7),2+(i%2),2+(i%2));}
      return;
    }
    if(!pronto){pronto=true;titulo.textContent=def.name+', '+novo.title;texto.textContent=novo.fala;botao.style.visibility='';botao.focus({preventScroll:true});Audio.reforged('level');}
    const k=(t-3300)/1100;corpo(c,'evo',t,k<.6?3:7);
    if(k<1)for(let i=0;i<30;i++){const a=i*2.4,r=k*(30+(i%5)*11);c.globalAlpha=1-k;c.fillStyle=i%3?def.color:'#fffbe5';c.fillRect(Math.round(80+Math.cos(a)*r),Math.round(66+Math.sin(a)*r*.75+k*k*22),3,3);}
    c.globalAlpha=1;
  })(performance.now());
}

function updatePetInfo(id){ _updateRosterInfo(id); }

// ── Pet Encounter — rolls at end of wave ──
function rollPetEncounter(){
  if(petEncounterUsed) return false;
  if(Object.keys(capturedPets).length >= Object.keys(PET_DEFS).length) return false; // all captured
  return Math.random() < 0.10;
}

function showPetBossSplash(petId,def){
  let splash=document.getElementById('pet-boss-splash');
  if(!splash){
    splash=document.createElement('div');
    splash.id='pet-boss-splash';
    splash.innerHTML=`
      <div class="pet-boss-splash-lines"></div>
      <div class="pet-boss-splash-inner">
        <div class="pet-boss-splash-art"></div>
        <div class="pet-boss-splash-copy">
          <div class="pet-boss-splash-kicker">FORMA SELVAGEM</div>
          <div class="pet-boss-splash-name"></div>
          <div class="pet-boss-splash-special"></div>
        </div>
      </div>`;
    document.body.appendChild(splash);
  }
  const art=splash.querySelector('.pet-boss-splash-art');
  art.style.backgroundImage=`url('assets/pets/animated-v2/${petId}.png')`;
  art.style.backgroundPosition='0% 100%';
  splash.style.setProperty('--pet-splash-color',def.color);
  splash.querySelector('.pet-boss-splash-name').textContent=def.bossName;
  splash.querySelector('.pet-boss-splash-special').textContent=`ESPECIAL: ${def.bossSpecial}`;
  splash.classList.remove('active');
  void splash.offsetWidth;
  splash.classList.add('active');
  setTimeout(()=>splash.classList.remove('active'),1800);
}

function openPetEncounter(){
  petEncounterUsed = true;
  const uncaptured = Object.keys(PET_DEFS).filter(id => !capturedPets[id]);
  if(!uncaptured.length){ openShop(); return false; }
  petEncounterPetId = uncaptured[Math.floor(Math.random()*uncaptured.length)];
  const def = PET_DEFS[petEncounterPetId];

  // Save encounter flag — unlocks this pet in Boss Rush even if not captured
  SaveSystem.writeText('mvh_pet_met_'+petEncounterPetId,'1');

  // Show announcement banner for 2.5s then dismiss — game stays running
  const hud = document.getElementById('pet-encounter-hud');
  document.getElementById('pet-enc-banner-title').textContent = `⚠ ${def.bossName.toUpperCase()}!`;
  document.getElementById('pet-enc-banner-sub').textContent = `Dome-o para ganhar ${def.name} como companheiro!`;
  hud.classList.add('active');
  setTimeout(()=>{ hud.classList.remove('active'); }, 2500);

  // Show HP bar
  document.getElementById('pet-enc-hpbar-wrap').classList.add('visible');
  document.getElementById('pet-enc-hp-bar').style.width = '100%';
  document.getElementById('pet-enc-hp-text').textContent = `${def.bossName.toUpperCase()}: 100%`;
  document.getElementById('pet-enc-taming').style.display = 'none';
  if(!window.MXEncounters||window.MXLab)showPetBossSplash(petEncounterPetId,def);

  // Spawn wild pet boss IN THE MAIN GAME — state stays 'playing'
  state = 'playing';
  enemies = [];
  petBoss = new PetWildBoss(petEncounterPetId, wave);
  spawnLevelUpNotice(W/2, H/2-60, `⚠ ${def.bossName.toUpperCase()}!`, 0);
  spawnParts(W/2, H/2, def.color, 20, 100);
  bossWarning = 1800;
  return true;
}

// ── Wild Pet Boss entity ──
class PetWildBoss {
  constructor(petId, wave){
    this.petId = petId;
    this.def = PET_DEFS[petId];
    this.x = MXWorld.w/2; this.y = MXWorld.h/2-30;
    const campaignBossScale=(typeof bossRushMode!=='undefined'&&bossRushMode)?1:(DIFF[difficulty]?.bossHp||1)*(globalThis.MXDestino?.vida||1);
    this.hp = Math.round((this.def.bossHp + wave*110)*campaignBossScale);
    this.maxHp = this.hp;
    this.dead = false;
    this.tamed = false;
    this.tamingAnim = 0;    // counts up after hp=0
    this.phase = Math.random()*Math.PI*2;
    this.radius = 60;
    this.type = 'boss_pet';
    this.damage = 22;
    this.flashTimer = 0;
    this.speed = 64 + wave*2;
    this.contactCooldown = 0;
    this.introTimer = 1800;
    this.facingLeft = false;
    this.clock = this.motionAmount = 0;
  }
  update(dt, px, py){
    if(this.tamed){
      this.tamingAnim += dt*1000;
      // Walk toward player
      const dx=px-this.x,dy=py-this.y,d=Math.hypot(dx,dy);
      this.clock+=dt*1000;
      if(this.tamingAnim>1250&&d>30){this.x+=dx/d*72*dt;this.y+=dy/d*72*dt}
      if(this.tamingAnim > 2500){
        // Captured!
        capturedPets[this.petId] = true;
        savePetData();
        if(typeof AchievementSystem!=='undefined')AchievementSystem.notify('petCaptured',{
          captured:Object.values(capturedPets).filter(Boolean).length,
          total:Object.keys(PET_DEFS||{}).length
        });
        this.dead = true;
        state = 'endwave';
        globalThis.MXUlt?.caiu(this.petId);globalThis.MXUlt?.encerra();
        // Hide HP bar
        document.getElementById('pet-enc-hpbar-wrap').classList.remove('visible');
        showInvNotif(`🐾 ${this.def.name} capturado!`);
        spawnLevelUpNotice(MXWorld.w/2,MXWorld.h/2-40,`🐾 ${this.def.name} CAPTURADO!`,0);
        spawnParts(MXWorld.w/2,MXWorld.h/2,this.def.color,25,90);
        setTimeout(()=>{ if(state==='endwave'&&!petBoss)openShop(); },1200);
      }
      return;
    }
    if(this.hp<=0){
      this.hp=0;
      // In boss rush mode — defeat instead of taming
      if(this._bossRushMode){
        if(typeof RunStats!=='undefined')RunStats.recordBossEnd({id:`pet:${this.petId}`,name:this.def.bossName||this.def.name,victory:true,playerIndex:this._lastDamageOwner?.idx||0});
        this.dead=true;globalThis.MXUlt?.caiu(this.petId);
        document.getElementById('pet-enc-hpbar-wrap').classList.remove('visible');
        spawnParts(this.x,this.y,this.def.color,25,90);
        enemies=[];
        const fim=()=>{spawnLevelUpNotice(MXWorld.w/2,MXWorld.h/2-40,`⚔ ${this.def.name} DERROTADO!`,0);bossRushAgendarProximo(1200);};
        if(!MXDerrota.toca(this,fim,()=>petBoss===this))fim();
        return;
      }
      this.tamed=true;
      document.getElementById('pet-enc-taming').style.display='block';
      spawnParts(this.x,this.y,this.def.color,20,80);
      return;
    }
    // Update HP bar
    MXFamiliars.advance(this,dt,px,py);
  }
  takeDmg(a){
    if(this.tamed||this.dead||this.hp<=0||this.introTimer>0)return;
    a=MXFeras.dano(this,a);
    this.hp-=a;
    if(this.clock>(this._flinchUntil||0)+570)this._flinchUntil=this.clock+100;
    this.flashTimer=100;
    spawnParts(this.x,this.y,this.def.color,4,35);
  }
  draw(){MXFamiliars.wild(ctx,this)}
}

class PetCompanion extends MXFamiliars.Companion {}

function initPetForRun(){
  currentPet = currentPet2 = duplaDePets = null;
  if(activePetId && capturedPets[activePetId]){
    // Não usar pet que está em missão
    if(petMissions[activePetId]){
      showInvNotif(`🌿 ${PET_DEFS[activePetId]?.name} está em expedição!`);
      return;
    }
    // Em dupla, cada um bate com 70% da força; o golpe em dupla compensa a divisão da ração.
    const par=petDuplaPronta(activePetId,activePet2Id)?activePet2Id:null;
    currentPet = new PetCompanion(activePetId, player, -1, par?PET_DUPLA_FORCA:1);
    if(par){
      currentPet2 = new PetCompanion(par, player, 1, PET_DUPLA_FORCA);
      duplaDePets = new MXFamiliars.Dupla(currentPet,currentPet2);
    }
  }
}

function rollPetAndTemple(){
  // Priority: pet encounter > temple event > shop
  if(rollPetEncounter()){ openPetEncounter(); return; }
  if(rollTemple()){ openTempleEvent(); return; }
  openShop();
}

// ── Collisions: friendly pet projectiles hit enemies ──
function checkPetProjCollisions(){
  for(const p of projs){
    if(!p.isFriendly||p.dead) continue;
    const allE=[...enemies,...(bossMajor&&!bossMajor.dead?[bossMajor]:[])].filter(e=>!e.dead);
    for(const e of allE){
      if(Math.hypot(p.x-e.x,p.y-e.y)<p.radius+e.radius){ e.takeDmg(p.dmg); p.dead=true; spawnParts(e.x,e.y,'#ff6622',5,35); break; }
    }
  }
}

loadPetData();

// ══════════════════════════════════════════════════════════
