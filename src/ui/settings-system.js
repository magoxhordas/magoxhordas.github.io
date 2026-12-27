// ══════════════════════════════════════════════════════════════════
// CONFIGURAÇÕES — áudio, ataque, comandos e resolução
// ══════════════════════════════════════════════════════════════════
const GameSettings = (function(){
  const STORAGE_KEY='mago_x_hordas_settings_v1';
  const PROGRESS_KEY='mago_x_hordas_skin_progress_v1';
  const defaults={
    musicEnabled:true,
    musicVolume:0.48,
    sfxVolume:0.65,
    sfxEnabled:true,
    attackSoundEnabled:true,
    attackSoundVolume:0.65,
    autoAttack:true,
    skinId:'classic',
    renderScale:'auto',
    combatFxIntensity:'normal',
    combatFxShake:0.8,
    combatFxReduceMotion:false,
    combatFxReduceFlashes:false,
    itensNoCorpo:true,              // o que se compra na loja aparece vestido no herói
    /* Controles de toque. O padrao ja' foi escolhido para funcionar bem sem
       ninguem mexer; estas opcoes existem para polegar grande, mao pequena
       e quem nao quer vibracao. */
    mobile:{ joystick:'medio', dashAlto:false, vibrar:true },
    controls:{
      moveUp:'KeyW', moveDown:'KeyS', moveLeft:'KeyA', moveRight:'KeyD',
      dash:'ShiftLeft', inventory:'KeyI', map:'KeyM', crafting:'KeyT', pause:'Escape', ult:'KeyR', ult2:'ShiftRight'
    }
  };
  /* Mapa e Criacao so' existem dentro da Dungeon: com o recurso desligado
     eles saem da lista de teclas, senao o jogador ficaria configurando
     comando de um modo que nao pode abrir. O vinculo em si continua
     salvo — voltam intactos ao religar. */
  const soDungeon=new Set(['map','crafting']);
  const controlMeta=[
    ['moveUp','Mover para cima'],['moveDown','Mover para baixo'],
    ['moveLeft','Mover para esquerda'],['moveRight','Mover para direita'],
    ['dash','Esquiva / dash'],['ult','Ult do herói'],['ult2','Ult do Jogador 2'],['inventory','Inventário'],
    ['map','Mapa da Dungeon'],['crafting','Criação na Dungeon'],['pause','Pausar']
  ].filter(([id])=>!soDungeon.has(id)
    ||typeof window.recursoLigado!=='function'||window.recursoLigado('dungeon'));
  const resolutions=[
    ['auto','Automática','Ocupa o navegador todo'],
    ['1','640 × 480','Janela compacta'],
    ['2','960 × 720','Janela média'],
    ['3','1280 × 960','Janela grande']
  ];
  let data=load();
  let activeTab='audio';
  let listeningAction=null;
  let previousScreen='main-menu';
  const manualQueue={campaign:null,dungeon:null};
  const manualAim={campaign:null,dungeon:null};
  const progressDefaults={
    bossRushComplete:false,
    allPetsCaptured:false,
    dungeonBossKills:0,
    hyperBossDefeated:false,
    notified:{}
  };
  let skinProgress=loadSkinProgress();
  const skinRequirements={
    rune_warrior:'Conclua todo o Modo Chefão.',
    white_sage:'Conquiste todos os pets.',
    imperial_time:'Derrote 20 chefes na Dungeon.',
    urban_chrono:'Derrote o chefe marcado pelo pino laranja na Dungeon.'
  };

  function cloneDefaults(){ return JSON.parse(JSON.stringify(defaults)); }
  function load(){
    const base=cloneDefaults();
    try{
      const saved=SaveSystem.readJSON(STORAGE_KEY,{});
      const juntos={...base,...saved,controls:{...base.controls,...(saved.controls||{})}};
      // O espalhamento aceita QUALQUER coisa que esteja gravada. Os campos
      // numericos voltam ao padrao quando o que veio nao e' numero, senao um
      // save velho ou corrompido envenena o audio inteiro.
      for(const campo of ['musicVolume','attackSoundVolume','sfxVolume']){
        if(campo in juntos && !Number.isFinite(Number(juntos[campo]))) juntos[campo]=base[campo];
      }
      /* 'Janela grande' era a maior que existia. Agora a automática ocupa o navegador todo:
         quem estava na grande passa para ela, uma vez só. Depois vale a escolha do jogador. */
      if(!saved.telaCheia&&String(juntos.renderScale)==='3') juntos.renderScale='auto';
      juntos.telaCheia=true;
      // Quem já usava o R para outra coisa continua com ele: a ult procura uma tecla livre.
      for(const id of ['ult','ult2']){
        if(saved.controls?.[id])continue;
        const livre=tecla=>!Object.keys(juntos.controls).some(k=>k!==id&&juntos.controls[k]===tecla);
        juntos.controls[id]=[base.controls[id],'KeyR','KeyF','KeyQ','KeyX','KeyC'].find(livre)||base.controls[id];
      }
      return juntos;
    }catch(_){ return base; }
  }
  function loadSkinProgress(){
    try{
      const saved=SaveSystem.readJSON(PROGRESS_KEY,{});
      return {...progressDefaults,...saved,notified:{...(saved.notified||{})}};
    }catch(_){ return {...progressDefaults,notified:{}}; }
  }
  function saveSkinProgress(){
    SaveSystem.writeJSON(PROGRESS_KEY,skinProgress);
  }
  function save(){
    SaveSystem.writeJSON(STORAGE_KEY,data);
    flashSaved();
  }
  function flashSaved(){
    const el=document.getElementById('settings-save-status');
    if(!el) return;
    el.textContent='ALTERAÇÕES SALVAS';
    clearTimeout(flashSaved._timer);
    flashSaved._timer=setTimeout(()=>{ el.textContent='ALTERAÇÕES SALVAS AUTOMATICAMENTE'; },1100);
  }
  /* Math.max e Math.min PROPAGAM NaN: Math.max(0,Math.min(1,NaN)) da' NaN.
     Entao este clamp parecia proteger e nao protegia — um volume salvo como
     texto (ou um campo que sumiu numa versao antiga do save) atravessava
     inteiro e chegava no Audio, que estoura com "The provided float value is
     non-finite" e derruba applyAudio(). Reproduzido com 'alto' e undefined. */
  function clampVolume(value,padrao=0){
    const n=Number(value)/100;
    if(!Number.isFinite(n)) return padrao;
    return Math.max(0,Math.min(1,n));
  }
  function applyAudio(){
    if(typeof Audio==='undefined') return;
    Audio.setMusicVol(data.musicEnabled?data.musicVolume:0);
    Audio.setSfxVol(data.sfxEnabled?data.sfxVolume:0);
    Audio.setAttackVol(data.attackSoundVolume);
    Audio.setAttackEnabled(data.attackSoundEnabled);
  }
  function setMusicVolume(value){ data.musicVolume=clampVolume(value); applyAudio(); save(); renderAudio(); }
  function setAttackVolume(value){ data.attackSoundVolume=clampVolume(value); applyAudio(); save(); renderAudio(); }
  function toggleMusic(){
    data.musicEnabled=!data.musicEnabled;
    applyAudio(); save(); renderAudio();
    if(data.musicEnabled&&typeof Audio!=='undefined'&&Audio.activeMusicTheme==='none'){Audio.init(); Audio.playMenuMusic();}
  }
  function setSfxVolume(value){data.sfxVolume=clampVolume(value);applyAudio();save();renderAudio();}
  function toggleSfx(){data.sfxEnabled=!data.sfxEnabled;applyAudio();save();renderAudio();}
  function toggleAttackSound(){ data.attackSoundEnabled=!data.attackSoundEnabled; applyAudio(); save(); renderAudio(); }
  function toggleAutoAttack(){
    data.autoAttack=!data.autoAttack;
    manualQueue.campaign=null; manualQueue.dungeon=null;
    manualAim.campaign=null; manualAim.dungeon=null;
    save(); renderControls();
  }

  /* Vale na hora, até com a partida pausada: ligado, a folha do herói já sai costurada antes de voltar à luta. */
  function toggleItensNoCorpo(){
    data.itensNoCorpo=data.itensNoCorpo===false;
    save(); renderCombatFx();
    if(data.itensNoCorpo&&typeof campaignSharedPlayers==='function'&&typeof player!=='undefined'&&player) campaignSharedPlayers().forEach(p=>window.MXRoupa?.muda(p));
  }

  function setToggle(id,on,onText,offText){
    const button=document.getElementById(id); if(!button) return;
    button.classList.toggle('is-on',on);
    button.setAttribute('aria-pressed',String(on));
    const label=button.querySelector('b'); if(label) label.textContent=on?onText:offText;
  }

  function renderCombatFx(){
    document.body?.classList.toggle('rv-still',!!data.combatFxReduceMotion);
    if(typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('mx-motion'));
    const labels={baixa:'BAIXA',normal:'NORMAL',alta:'ALTA'};
    const intensity=document.getElementById('settings-fx-intensity');
    const intensityLabel=intensity?.querySelector('b');
    if(intensityLabel)intensityLabel.textContent=labels[data.combatFxIntensity||'normal'];
    const shake=document.getElementById('settings-fx-shake');
    if(shake)shake.value=Math.round((typeof data.combatFxShake==='number'?data.combatFxShake:0.8)*100);
    setToggle('settings-fx-motion',data.combatFxReduceMotion,'ATIVADO','DESATIVADO');
    setToggle('settings-fx-flash',data.combatFxReduceFlashes,'ATIVADO','DESATIVADO');
    setToggle('settings-itens-corpo',data.itensNoCorpo!==false,'ATIVADOS','DESATIVADOS');
    pintarBarras();
  }
  function renderAudio(){
    setToggle('settings-sfx-toggle',data.sfxEnabled,'ATIVADOS','DESATIVADOS');
    const sfx=document.getElementById('settings-sfx-volume'),so=document.getElementById('settings-sfx-output');
    if(sfx)sfx.value=Math.round(data.sfxVolume*100);
    if(so)so.textContent=Math.round(data.sfxVolume*100)+'%';
    setToggle('settings-music-toggle',data.musicEnabled,'ATIVADA','DESATIVADA');
    setToggle('settings-attack-sound-toggle',data.attackSoundEnabled,'ATIVADO','DESATIVADO');
    const music=document.getElementById('settings-music-volume');
    const attack=document.getElementById('settings-attack-volume');
    const musicPct=Math.round(data.musicVolume*100), attackPct=Math.round(data.attackSoundVolume*100);
    if(music) music.value=musicPct;
    if(attack) attack.value=attackPct;
    const mo=document.getElementById('settings-music-output'); if(mo) mo.textContent=musicPct+'%';
    const ao=document.getElementById('settings-attack-output'); if(ao) ao.textContent=attackPct+'%';
    pintarBarras();
  }
  function renderControls(){
    setToggle('settings-auto-attack-toggle',data.autoAttack,'ATIVADO','MANUAL');
    renderCombatFx();
    const hint=document.getElementById('settings-attack-hint');
    if(hint) hint.textContent=data.autoAttack
      ?'O herói ataca o inimigo mais próximo automaticamente.'
      :'Mova o mouse para mirar e clique com o botão esquerdo para atacar naquela direção.';
    const grid=document.getElementById('settings-key-grid'); if(!grid) return;
    grid.innerHTML=controlMeta.map(([action,label])=>
      `<div class="settings-key-row"><span>${label}</span><button class="settings-key ${listeningAction===action?'listening':''}" data-action="${action}" onclick="GameSettings.listenForKey('${action}')">${listeningAction===action?'PRESSIONE UMA TECLA':codeLabel(data.controls[action])}</button></div>`
    ).join('');
  }
  const TAMANHOS_JOYSTICK={pequeno:0.82,medio:1,grande:1.18};
  function renderMobile(){
    const raiz=document.getElementById('settings-mobile-card'); if(!raiz) return;
    const m=data.mobile||{};
    // Cada escolha numa linha: o nome à esquerda e as opções lado a lado. Antes eram
    // cartões grandes em duas colunas, e a terceira opção do joystick sobrava sozinha.
    const opcao=(campo,valor,rotulo)=>
      `<button class="settings-opcao" aria-pressed="${String(m[campo])===String(valor)}" `
      +`onclick="GameSettings.setMobileOption('${campo}',${typeof valor==='string'?`'${valor}'`:valor})">${rotulo}</button>`;
    const grupo=(titulo,botoes)=>`<div class="st-escolha"><h3>${titulo}</h3><div class="st-botoes">${botoes}</div></div>`;
    raiz.innerHTML=
      grupo('Tamanho do joystick',opcao('joystick','pequeno','Pequeno')+opcao('joystick','medio','Médio')+opcao('joystick','grande','Grande'))
      +grupo('Posição do Dash',opcao('dashAlto',false,'Normal')+opcao('dashAlto',true,'Mais alto'))
      +grupo('Vibração',opcao('vibrar',true,'Ligada')+opcao('vibrar',false,'Desligada'));
  }
  /* Aplica as escolhas no sensor e no CSS. Quem guarda a preferencia e' o
     GameSettings; quem sabe usar e' o input — por isso a ponte e' so' um
     valor, nao a regra inteira. */
  function aplicarMobile(){
    const m=data.mobile||{};
    try{ window.MobileTouchSensor?.definirEscala?.(TAMANHOS_JOYSTICK[m.joystick]||1); }catch(_){}
    document.documentElement.style.setProperty('--mobile-dash-extra',m.dashAlto?'72px':'0px');
    if(window.MobileTouchSensor) window.MobileTouchSensor.vibrarLigado=m.vibrar!==false;
  }
  function setMobileOption(campo,valor){
    data.mobile={...(data.mobile||{}),[campo]:valor};
    save(); renderMobile(); aplicarMobile();
  }

  function renderVideo(){
    const grid=document.getElementById('settings-resolution-grid'); if(!grid) return;
    grid.innerHTML=resolutions.map(([value,title,desc])=>
      `<button class="settings-resolution ${String(data.renderScale)===value?'selected':''}" aria-pressed="${String(data.renderScale)===value}" onclick="GameSettings.setResolution('${value}')"><span>${title}</span><small>${desc}</small></button>`
    ).join('');
  }
  /* Skins cuja unica tarefa acontece na Dungeon. Com o recurso desligado
     elas saem da vitrine: deixar "TAREFA: derrote 20 chefes na Dungeon"
     numa lista onde a Dungeon nao abre e' prometer o impossivel. O
     desbloqueio em si nao e' tocado — quem ja' ganhou continua com a skin
     equipada, e religar o recurso devolve as duas a lista. */
  const skinsSoDungeon=new Set(['imperial_time','urban_chrono']);
  function skinDisponivel(id){
    if(!skinsSoDungeon.has(id)) return true;
    return typeof window.recursoLigado!=='function'||window.recursoLigado('dungeon');
  }
  function renderSkins(){
    const grid=document.getElementById('settings-skin-grid'); if(!grid) return;
    if(!recursoLigado('skins')){ grid.innerHTML=''; return; }   // recurso desligado: nem desenha
    refreshSkinUnlocks(true);
    const skins=(Array.isArray(window.HERO_SKINS)?window.HERO_SKINS:[]).filter(sk=>skinDisponivel(sk.id));
    const classId=(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
    grid.innerHTML=skins.map(skin=>{
      const req=getSkinRequirementState(skin.id);
      const locked=!req.unlocked;
      const pct=req.max>0?Math.round(req.value/req.max*100):(req.unlocked?100:0);
      return `<button class="settings-skin-card ${data.skinId===skin.id?'selected':''} ${locked?'locked':''}" data-skin-id="${skin.id}" onclick="GameSettings.setSkin('${skin.id}')" style="--skin-accent:${skin.accent||'#6de895'}" ${locked?'aria-disabled="true"':''}>
        <canvas width="144" height="144" aria-hidden="true"></canvas>
        <span class="settings-skin-copy"><strong>${skin.name}</strong><em>${skin.subtitle||'Visual cosmético'}</em><small>${skin.description||''}</small>
          ${skin.id==='classic'?'<span class="settings-skin-task unlocked">DISPONÍVEL</span>':`<span class="settings-skin-task ${locked?'':'unlocked'}">${locked?'TAREFA':'DESBLOQUEADA'}: ${req.label}</span><span class="settings-skin-progress"><i style="width:${pct}%"></i><b>${req.progressText}</b></span>`}
        </span>
      </button>`;
    }).join('');
    if(typeof window.drawHeroOnCanvas==='function'){
      grid.querySelectorAll('.settings-skin-card').forEach(card=>{
        window.drawHeroOnCanvas(card.querySelector('canvas'),{
          classId,skinId:card.dataset.skinId,direction:'down',frameIndex:0,pixelSize:7
        });
      });
    }
  }
  function setSkin(id){
    const skins=Array.isArray(window.HERO_SKINS)?window.HERO_SKINS:[];
    if(!skins.some(skin=>skin.id===id)) return;
    const req=getSkinRequirementState(id);
    if(!req.unlocked){
      if(typeof showInvNotif==='function') showInvNotif(`🔒 ${req.label}`);
      return;
    }
    data.skinId=id;
    save();renderSkins();
    if(typeof window.drawMenuHero==='function') window.drawMenuHero();
    if(typeof DNG!=='undefined'&&typeof DNG._updateHUD==='function') DNG._updateHUD();
  }
  /* A barra de volume em pixel pinta a parte cheia com --pct (o Chrome não tem
     ::-moz-range-progress). Um ouvinte só, na tela, cobre todos os controles. */
  function pintarBarra(el){
    const min=Number(el.min)||0,max=Number(el.max)||100;
    el.style.setProperty('--pct',((Number(el.value)-min)/(max-min||1)*100)+'%');
  }
  function pintarBarras(){
    const tela=document.getElementById('settings-screen'); if(!tela) return;
    tela.querySelectorAll('input[type=range]').forEach(pintarBarra);
    if(!tela.dataset.barras){
      tela.dataset.barras='1';
      tela.addEventListener('input',e=>{ if(e.target?.type==='range') pintarBarra(e.target); });
    }
  }
  function render(){ renderAudio(); renderControls(); renderVideo(); renderSkins(); renderMobile(); aplicarMobile(); aplicarRecursos(); if(typeof AchievementSystem!=='undefined')AchievementSystem.renderSettings?.(); pintarBarras(); setTab(activeTab); }

  const recursoLigado=nome=>typeof window.recursoLigado!=='function'||window.recursoLigado(nome);

  /* Aba de recurso desligado some do topo e ninguem cai nela nem pelo
     estado salvo. Botao e painel continuam no HTML — ao religar voltam
     sozinhos, sem mexer em markup. Mesma tecnica da aba do Codex. */
  function aplicarRecursos(){
    const skins=recursoLigado('skins');
    document.querySelector('[data-settings-tab="skins"]')?.style.setProperty('display',skins?'':'none');
    if(!skins) document.querySelector('[data-settings-panel="skins"]')?.classList.remove('active');
    return {skins};
  }

  function setTab(tab){
    if(tab==='skins'&&!recursoLigado('skins')) tab='audio';
    activeTab=tab;
    document.querySelectorAll('[data-settings-tab]').forEach(el=>el.classList.toggle('active',el.dataset.settingsTab===tab));
    document.querySelectorAll('[data-settings-panel]').forEach(el=>el.classList.toggle('active',el.dataset.settingsPanel===tab));
    if(tab==='achievements'&&typeof AchievementSystem!=='undefined') AchievementSystem.renderSettings?.();
  }
  function open(){
    const visible=[...document.querySelectorAll('.screen')].find(el=>getComputedStyle(el).display!=='none'&&el.id!=='settings-screen');
    previousScreen=visible?.id||'main-menu';
    if(typeof showScreen==='function') showScreen('settings-screen');
    render();
  }
  function close(){
    listeningAction=null;
    if(typeof showScreen==='function') showScreen(previousScreen==='settings-screen'?'main-menu':previousScreen);
    if(typeof DNG!=='undefined'&&DNG.paused&&typeof DNG._renderPause==='function'&&!document.getElementById('dng-pause-overlay')) DNG._renderPause();
  }

  function codeLabel(code){
    const labels={ShiftLeft:'SHIFT',ShiftRight:'SHIFT DIREITO',Escape:'ESC',Space:'ESPAÇO',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'};
    if(labels[code]) return labels[code];
    if(/^Key[A-Z]$/.test(code)) return code.slice(3);
    if(/^Digit\d$/.test(code)) return code.slice(5);
    return String(code||'—').replace('Left','').replace('Right','').toUpperCase();
  }
  function listenForKey(action){ listeningAction=action; renderControls(); }
  function captureKey(e){
    const settingsVisible=(()=>{const el=document.getElementById('settings-screen');return !!el&&getComputedStyle(el).display!=='none';})();
    if(!listeningAction){
      if(settingsVisible&&(e.key==='Escape'||matchesAction('pause',e))){
        e.preventDefault();e.stopImmediatePropagation();close();
      }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    const action=listeningAction, code=e.code||e.key;
    const conflict=Object.keys(data.controls).find(key=>key!==action&&data.controls[key]===code);
    if(conflict) data.controls[conflict]=data.controls[action];
    data.controls[action]=code;
    listeningAction=null; save(); renderControls();
  }
  function resetControls(){ data.controls=cloneDefaults().controls; listeningAction=null; save(); renderControls(); }
  function matchesAction(action,e){
    const wanted=data.controls[action];
    return !!wanted&&(e.code===wanted||e.key===wanted||e.key?.toLowerCase()===wanted.toLowerCase());
  }
  function isActionDown(action,keyState){
    const code=data.controls[action];
    if(!code||!keyState) return false;
    const aliases=[code,code.toLowerCase()];
    if(/^Key[A-Z]$/.test(code)) aliases.push(code.slice(3).toLowerCase(),code.slice(3));
    if(code==='ShiftLeft'||code==='ShiftRight') aliases.push('Shift','shift');
    return aliases.some(key=>!!keyState[key]);
  }

  function setResolution(value){
    data.renderScale=value; save(); renderVideo();
    if(typeof sizeHordeCanvas==='function') sizeHordeCanvas();
    if(typeof DNG!=='undefined'&&DNG.running&&typeof DNG._resize==='function') DNG._resize();
  }
  // O modo automático ocupa o navegador inteiro (responsive-canvas.js). As janelas fixas são 4:3.
  const ocupaTudo=()=>data.renderScale==='auto';
  function getRenderScale(displayWidth){
    // Janela fixa: o buffer cobre os pixels que a tela mostra, inclusive com o Windows em 125% ou 150%.
    if(data.renderScale!=='auto')
      return Math.max(1,Math.min(2,Math.ceil((Number(displayWidth)||960)*(Number(window.devicePixelRatio)||1)/640-.08)));
    // Quanto a tela REALMENTE mostra: a largura exibida vezes a densidade,
    // sobre a largura logica de 640. A conta antiga olhava so' para a
    // densidade e pedia escala 2 em qualquer celular, desenhando 1280x960
    // para um canvas de 363 pixels de CSS. Em DPR 3 o resultado e' o mesmo;
    // em DPR 2 o buffer cai para 640x480, um quarto dos pixels por quadro.
    const density=Math.max(1,Number(window.devicePixelRatio)||1);
    const necessario=(Number(displayWidth)||960)*density/640;
    return Math.max(1,Math.min(2,Math.round(necessario)));
  }

  function getDisplaySize(maxWidth,maxHeight){
    const safeW=Math.max(160,Math.floor(Number(maxWidth)||640));
    const safeH=Math.max(120,Math.floor(Number(maxHeight)||480));
    let fitW=safeW, fitH=Math.floor(fitW*0.75);
    if(fitH>safeH){ fitH=safeH; fitW=Math.floor(fitH*(4/3)); }
    if(data.renderScale==='auto') return {width:fitW,height:fitH};
    const requested={1:640,2:960,3:1280}[Number(data.renderScale)]||960;
    const width=Math.max(160,Math.min(fitW,requested));
    return {width,height:Math.floor(width*0.75)};
  }

  function getCapturedPetCount(){
    try{
      const saved=SaveSystem.readJSON('mvh_pets',{});
      const ids=typeof PET_DEFS!=='undefined'?Object.keys(PET_DEFS):['ignis','zefiro','aurora','umbra','aegis'];
      return ids.filter(id=>saved.capturedPets&&saved.capturedPets[id]).length;
    }catch(_){ return 0; }
  }
  function notifySkinUnlock(id){
    if(skinProgress.notified[id]) return;
    skinProgress.notified[id]=true; saveSkinProgress();
    const skin=(Array.isArray(window.HERO_SKINS)?window.HERO_SKINS:[]).find(item=>item.id===id);
    if(typeof showInvNotif==='function'&&skin) showInvNotif(`✨ Skin desbloqueada: ${skin.name}!`);
  }
  function getSkinRequirementState(id){
    if(id==='classic') return {unlocked:true,label:'Skin inicial.',value:1,max:1,progressText:'DISPONÍVEL'};
    if(id==='rune_warrior') return {unlocked:!!skinProgress.bossRushComplete,label:skinRequirements[id],value:skinProgress.bossRushComplete?1:0,max:1,progressText:skinProgress.bossRushComplete?'CONCLUÍDO':'PENDENTE'};
    if(id==='white_sage'){
      const value=skinProgress.allPetsCaptured?5:getCapturedPetCount();
      return {unlocked:!!skinProgress.allPetsCaptured,label:skinRequirements[id],value,max:5,progressText:`${value}/5 PETS`};
    }
    if(id==='imperial_time'){
      const value=Math.min(20,Math.max(0,Number(skinProgress.dungeonBossKills)||0));
      return {unlocked:value>=20,label:skinRequirements[id],value,max:20,progressText:`${value}/20 CHEFES`};
    }
    if(id==='urban_chrono') return {unlocked:!!skinProgress.hyperBossDefeated,label:skinRequirements[id],value:skinProgress.hyperBossDefeated?1:0,max:1,progressText:skinProgress.hyperBossDefeated?'CONCLUÍDO':'PENDENTE'};
    return {unlocked:true,label:'',value:1,max:1,progressText:'DISPONÍVEL'};
  }
  function refreshSkinUnlocks(silent=false){
    if(!skinProgress.allPetsCaptured&&getCapturedPetCount()>=5){
      skinProgress.allPetsCaptured=true; saveSkinProgress();
      if(!silent) notifySkinUnlock('white_sage');
    }
    for(const id of ['rune_warrior','imperial_time','urban_chrono']){
      if(getSkinRequirementState(id).unlocked&&!silent) notifySkinUnlock(id);
    }
    if(!getSkinRequirementState(data.skinId).unlocked){ data.skinId='classic'; save(); }
  }
  function recordBossRushVictory(queue){
    const required=typeof BOSS_RUSH_LIST!=='undefined'?BOSS_RUSH_LIST:[];
    const completed=new Set((queue||[]).map(item=>item.id));
    if(required.length&&required.every(item=>completed.has(item.id))){
      skinProgress.bossRushComplete=true; saveSkinProgress(); notifySkinUnlock('rune_warrior'); renderSkins();
      return true;
    }
    return false;
  }
  function recordDungeonBoss(isHyper){
    skinProgress.dungeonBossKills=Math.max(0,Number(skinProgress.dungeonBossKills)||0)+1;
    if(isHyper) skinProgress.hyperBossDefeated=true;
    saveSkinProgress();
    if(skinProgress.dungeonBossKills>=20) notifySkinUnlock('imperial_time');
    if(isHyper) notifySkinUnlock('urban_chrono');
    renderSkins();
    return skinProgress.dungeonBossKills;
  }

  function queueManualAttack(mode,aim){
    if(data.autoAttack||!(mode in manualQueue)) return;
    if(aim) manualAim[mode]={x:Number(aim.x)||0,y:Number(aim.y)||0};
    if(manualAim[mode]) manualQueue[mode]={...manualAim[mode]};
  }
  function hasManualAttack(mode){ return !data.autoAttack&&!!manualQueue[mode]; }
  function clearManualAttack(mode){ if(mode in manualQueue) manualQueue[mode]=null; }
  function consumeManualAttack(mode){
    if(data.autoAttack||!manualQueue[mode]) return null;
    const aim=manualQueue[mode]; manualQueue[mode]=null; return aim;
  }
  function playAttackSound(type){
    if(!data.attackSoundEnabled||typeof Audio==='undefined') return;
    const value=String(type||'').toLowerCase();
    if(value.includes('bow')||value.includes('archer')||value.includes('arco')) Audio.sfxBow();
    else if(value.includes('axe')||value.includes('viking')||value.includes('machado')||value.includes('hammer')) Audio.sfxAxe();
    else Audio.sfxSword();
  }
  function currentPointerMode(e){
    if(data.autoAttack) return null;
    const canvas=document.getElementById('canvas');
    if(!canvas||e.target!==canvas) return null;
    if(typeof DNG!=='undefined'&&DNG.running) return 'dungeon';
    if(typeof state!=='undefined'&&state==='playing'&&typeof player!=='undefined'&&player&&!player.dead) return 'campaign';
    return null;
  }
  function handlePointer(e){
    if(e.button!==0||data.autoAttack) return;
    const mode=currentPointerMode(e);
    if(!mode) return;
    const directionalSignal=mode==='campaign'&&globalThis.MXCamera
      ?MXCamera.fromClient(e,e.target.getBoundingClientRect()):{x:0,y:0};
    manualAim[mode]=directionalSignal;
    queueManualAttack(mode,directionalSignal);
    e.preventDefault();
  }
  function init(){
    refreshSkinUnlocks(true); applyAudio(); render();
    document.addEventListener('keydown',captureKey,true);
    InputManager.onPointerAttack(handlePointer);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();

  return{
    open,close,setTab,render,applyAudio,
    toggleMusic,toggleSfx,setSfxVolume,toggleAttackSound,toggleAutoAttack,setMusicVolume,setAttackVolume,
    setSkin,
    listenForKey,resetControls,matchesAction,isActionDown,
    teclaDe:action=>codeLabel(data.controls[action]),
    setResolution,getRenderScale,getDisplaySize,ocupaTudo,
    queueManualAttack,hasManualAttack,clearManualAttack,consumeManualAttack,playAttackSound,
    recordBossRushVictory,recordDungeonBoss,refreshSkinUnlocks,getSkinRequirementState,
    getProgressSnapshot(){return JSON.parse(JSON.stringify(skinProgress));},
    /* Override de RUNTIME do mobile: no touch o gesto inteiro e' da
       locomocao, entao o ataque fica automatico mesmo com o jogador tendo
       escolhido manual. A preferencia SALVA nao e' tocada — antes o codigo
       chamava toggleAutoAttack() e reescrevia a escolha dele em silencio,
       que ficava assim tambem no desktop depois. */
    setMobileOption,
    aplicarMobile,
    toggleItensNoCorpo,
    get itensNoCorpo(){ return data.itensNoCorpo!==false; },
    get musicEnabled(){return data.musicEnabled&&data.musicVolume>0},
    get mobile(){ return {...(data.mobile||{})}; },
    mobileAutoAttackOverride:false,
    get autoAttack(){ return data.autoAttack||this.mobileAutoAttackOverride===true; },
    get skinId(){ return data.skinId; },
    get controls(){ return {...data.controls}; },
    getCombatFx(){
      return {
        intensidade:data.combatFxIntensity||'normal',
        shake:typeof data.combatFxShake==='number'?data.combatFxShake:0.8,
        reduzirMovimento:!!data.combatFxReduceMotion,
        reduzirFlashes:!!data.combatFxReduceFlashes,
      };
    },
    cycleCombatFxIntensity(){
      const levels=['baixa','normal','alta'];
      const index=levels.indexOf(data.combatFxIntensity||'normal');
      data.combatFxIntensity=levels[(index+1)%levels.length];
      save();renderCombatFx();
    },
    setCombatFxShake(value){
      data.combatFxShake=Math.max(0,Math.min(1,(Number(value)||0)/100));
      save();renderCombatFx();
    },
    toggleCombatFxMotion(){data.combatFxReduceMotion=!data.combatFxReduceMotion;save();renderCombatFx();},
    toggleCombatFxFlashes(){data.combatFxReduceFlashes=!data.combatFxReduceFlashes;save();renderCombatFx();},
    renderCombatFx,
    setCombatFx(partial){
      if(!partial||typeof partial!=='object')return;
      if(['baixa','normal','alta'].includes(partial.intensidade))data.combatFxIntensity=partial.intensidade;
      if(typeof partial.shake==='number'&&Number.isFinite(partial.shake))data.combatFxShake=Math.max(0,Math.min(1,partial.shake));
      if(typeof partial.reduzirMovimento==='boolean')data.combatFxReduceMotion=partial.reduzirMovimento;
      if(typeof partial.reduzirFlashes==='boolean')data.combatFxReduceFlashes=partial.reduzirFlashes;
      save();renderCombatFx();
    }
  };
})();

// Pelo mesmo motivo do Audio: quem lê `g.GameSettings` precisa achar.
globalThis.GameSettings=GameSettings;
function openSettings(){ GameSettings.open(); }
function closeSettings(){ GameSettings.close(); }
