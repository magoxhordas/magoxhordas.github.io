(function(global){
  'use strict';

  const SAVE_KEY='mago_x_hordas_achievements_v1';
  const VERSION=1;
  /* Um funil so': tudo — lista, contagem, porcentagem e desbloqueio —
     passa por aqui, entao filtrar neste ponto faz a conquista de recurso
     desligado sumir de toda a tela de uma vez, sem varrer a interface. */
  const recursoLigado=nome=>typeof global.recursoLigado!=='function'||global.recursoLigado(nome);
  const catalog=()=>{
    const todas=global.AchievementData?.ACHIEVEMENTS||[];
    const presas=global.AchievementData?.RECURSO_POR_ID||{};
    return todas.filter(item=>{const r=presas[item.id];return !r||recursoLigado(r);});
  };
  // O catálogo só muda quando um recurso liga ou desliga; antes ele era refeito a cada golpe.
  let mapa=null,mapaDe=null;
  const byId=()=>{
    const de=[global.AchievementData?.ACHIEVEMENTS,global.recursoLigado,...Object.values(global.RECURSOS||{})];
    if(!mapa||de.length!==mapaDe.length||de.some((v,i)=>v!==mapaDe[i])){mapaDe=de;mapa=new Map(catalog().map(item=>[item.id,item]));}
    return mapa;
  };
  /* Totais da partida. getSnapshot() copia a partida inteira, com um registro por ataque: chamado
     a cada golpe, pesava cada vez mais até o último chefe. */
  const totalDaPartida=nome=>number(global.RunStats?.total?global.RunStats.total(nome):global.RunStats?.getSnapshot?.()?.team?.[nome]);
  const clone=value=>JSON.parse(JSON.stringify(value));
  const number=value=>Number.isFinite(Number(value))?Number(value):0;
  const iso=()=>new Date().toISOString();
  function timestamp(value){if(value===null||value===undefined)return null;const date=new Date(value);return Number.isFinite(date.getTime())?date.toISOString():null;}
  let state=load();
  let session={unlocked:[],run:null};
  let toastQueue=[];
  let toastBusy=false;
  let toastWait=0;
  let toastGeneration=0;
  let persistTimer=null;

  function blank(){return{version:VERSION,achievements:{},counters:{victories:0,classKills:{mage:0,archer:0,viking:0,warrior:0,necromancer:0},bossKills:0,dungeonBossKills:0,fish:0,crops:0}};}
  function normalize(raw){
    const base=blank();if(!raw||typeof raw!=='object')return base;
    base.counters={...base.counters,...(raw.counters||{}),classKills:{...base.counters.classKills,...(raw.counters?.classKills||{})}};
    for(const def of catalog()){
      const saved=raw.achievements?.[def.id]||{};
      base.achievements[def.id]={unlocked:!!saved.unlocked,unlockedAt:timestamp(saved.unlockedAt),currentProgress:Math.max(0,number(saved.currentProgress)),totalProgress:Math.max(1,number(saved.totalProgress)||def.target||1)};
    }
    /* O que esta' FORA do catalogo (recurso desligado) e' copiado como
       estava. Sem isto, normalize() reconstruiria o estado so' com o que
       o catalogo conhece e o proximo save APAGARIA do arquivo a conquista
       que o jogador ja' tinha ganhado la' atras. */
    for(const [id,saved] of Object.entries(raw.achievements||{})){
      if(!base.achievements[id]&&saved&&typeof saved==='object'){
        base.achievements[id]={unlocked:!!saved.unlocked,unlockedAt:timestamp(saved.unlockedAt),
          currentProgress:Math.max(0,number(saved.currentProgress)),
          totalProgress:Math.max(1,number(saved.totalProgress)||1)};
      }
    }
    return base;
  }
  function load(){
    try{return normalize(global.SaveSystem?.readJSON?.(SAVE_KEY,blank(),{validate:value=>value&&typeof value==='object'})||blank());}
    catch(_){return normalize(blank());}
  }
  function writeState(){persistTimer=null;try{global.SaveSystem?.writeJSON?.(SAVE_KEY,state);}catch(error){console.warn('[AchievementSystem] Falha ao salvar',error);}}
  function persist(immediate=false){
    if(immediate||typeof global.setTimeout!=='function'){if(persistTimer&&typeof global.clearTimeout==='function')global.clearTimeout(persistTimer);writeState();return;}
    if(!persistTimer)persistTimer=global.setTimeout(writeState,1500);
  }
  function entry(id){const def=byId().get(id);if(!def)return null;if(!state.achievements[id])state.achievements[id]={unlocked:false,unlockedAt:null,currentProgress:0,totalProgress:def.target||1};return state.achievements[id];}
  function setProgress(id,value,options={}){
    const def=byId().get(id),saved=entry(id);if(!def||!saved||saved.unlocked)return false;
    const previousProgress=saved.currentProgress,previousTotal=saved.totalProgress;
    if(options.total!==undefined)saved.totalProgress=Math.max(1,number(options.total));
    saved.currentProgress=Math.max(saved.currentProgress,Math.min(saved.totalProgress,Math.max(0,number(value))));
    if(saved.currentProgress>=saved.totalProgress)return unlock(id,{silent:!!options.silent,postRun:!!options.postRun,source:options.source});
    if(saved.currentProgress===previousProgress&&saved.totalProgress===previousTotal)return false;
    persist();atualizarPainel();return false;
  }
  function increment(id,amount=1,options={}){const saved=entry(id);return saved?setProgress(id,saved.currentProgress+Math.max(0,number(amount)),options):false;}
  function unlock(id,options={}){
    const def=byId().get(id),saved=entry(id);if(!def||!saved||saved.unlocked)return false;
    saved.unlocked=true;saved.unlockedAt=options.at||iso();saved.currentProgress=saved.totalProgress;persist(true);
    const unlocked={...def,unlockedAt:saved.unlockedAt,currentProgress:saved.currentProgress,totalProgress:saved.totalProgress};session.unlocked.push(unlocked);
    if(!options.silent&&!options.postRun)queueToast(unlocked);atualizarPainel();return true;
  }
  function counter(name,delta=0){state.counters[name]=Math.max(0,number(state.counters[name])+number(delta));persist();return state.counters[name];}
  function classKill(classId,count){if(!Object.hasOwn(state.counters.classKills,classId))return;state.counters.classKills[classId]+=Math.max(0,number(count));setProgress(`${classId}_1000_kills`,state.counters.classKills[classId]);}

  function onRunStarted(event){
    session={unlocked:[],run:event.meta||null};
    for(const def of catalog())if(def.progressType==='run'){const saved=entry(def.id);if(saved&&!saved.unlocked)saved.currentProgress=0;}
    persist();atualizarPainel();
  }
  function onWaveCompleted(event){
    if(event.wave===1)unlock('first_steps');
    for(const [id,target] of [['warming_up',5],['no_turning_back',10],['halfway_there',15],['gates_of_inferno',20]])if(event.wave>=target)setProgress(id,event.wave);
    if(event.flawless)unlock('flawless_wave');if(event.flawlessStreak>=3)unlock('three_flawless_waves');
  }
  function onEnemyKilled(event){
    const kills=totalDaPartida('kills');classKill(event.classId,event.count||1);
    setProgress('100_kills_run',kills);setProgress('250_kills_run',kills);setProgress('500_kills_run',kills);
    if(event.elite)setProgress('elite_hunter',totalDaPartida('elites'));if(event.multiKill>=8)setProgress('multi_kill_attack',event.multiKill);
  }
  function onDamage(){setProgress('damage_100k',totalDaPartida('damageDealt'));}
  function onCritical(){const total=totalDaPartida('criticals');setProgress('25_crits_run',total);setProgress('100_crits_run',total);}
  const bossAchievement={skeleton_king:'defeat_skeleton_king',skeletonking:'defeat_skeleton_king',rei_cadaver:'defeat_skeleton_king',aracne:'defeat_arachne',arachne:'defeat_arachne',ice_giant:'defeat_ice_giant',frost:'defeat_ice_giant',frost_giant:'defeat_ice_giant',worm:'defeat_worm',sandworm:'defeat_worm',balrog:'defeat_balrog',white_wolf:'defeat_white_wolf',dune_breaker:'defeat_dune_breaker',borralho:'defeat_borralho',kraken:'defeat_kraken',hydra:'defeat_hydra',chimera:'defeat_chimera',medusa:'defeat_medusa',brute:'defeat_brutamontes',brutamontes:'defeat_brutamontes'};
  function onBossKilled(event){
    const id=String(event.id||event.bossId||'').toLowerCase();if(bossAchievement[id])unlock(bossAchievement[id]);
    const total=counter('bossKills',1);setProgress('50_boss_kills',total);
    if(event.durationMs>0&&event.durationMs<60000)unlock('boss_under_60');if(number(event.damageTaken)===0)unlock('flawless_boss');
    if(event.mode==='bossrush')unlock('boss_rush_first');
    const bosses=global.RunStats?.getSnapshot?.()?.campaignBosses||[];setProgress('all_campaign_bosses_run',new Set(bosses).size);
  }
  function onWeaponObtained(event){
    const weapons=event.weapons||[];const rarity=String(event.weapon?.rarity||'').toLowerCase();if(rarity==='legendary')unlock('first_legendary_weapon');
    setProgress('three_legendary_weapons',new Set(weapons.filter(item=>item.rarity==='legendary').map(item=>item.id)).size);
    setProgress('six_weapons_run',new Set(weapons.map(item=>item.id)).size);
    const rarities=new Set(weapons.map(item=>item.rarity));setProgress('all_weapon_rarities_run',['common','uncommon','rare','epic','legendary'].filter(item=>rarities.has(item)).length);
  }
  function onBlessingObtained(event){
    const normal=(event.blessings||[]).filter(item=>!item.ascension);unlock('first_blessing');setProgress('ten_blessings_run',normal.length);
    const gods=new Map();for(const item of normal)gods.set(item.deity,(gods.get(item.deity)||0)+1);
    setProgress('three_same_deity',Math.max(0,...gods.values()));setProgress('five_deities_run',gods.size);
  }
  function onRunFinished(event){
    const snapshot=event.snapshot||{};if(snapshot.result==='victory'){
      setProgress('veteran',counter('victories',1),{postRun:true});if(snapshot.coop)unlock('coop_victory',{postRun:true});
      if(snapshot.mode==='campaign'){
        unlock('end_of_the_horde',{postRun:true});if(snapshot.difficulty==='hard')unlock('nothing_normal',{postRun:true});
        for(const player of snapshot.players||[])if(['mage','archer','viking','warrior','necromancer'].includes(player.classId))unlock(`${player.classId}_master`,{postRun:true});
      }
    }
    global.RunStats?.attachAchievements?.(session.unlocked);if(session.unlocked.length)clearToasts();persist(true);
  }

  function notify(type,data={}){
    if(type==='petCaptured'){
      const total=Math.max(1,number(data.total));const captured=Math.max(0,number(data.captured));if(captured>0)unlock('first_pet');setProgress('all_pets',captured,{total});
    }else if(type==='fishCaught'){const total=counter('fish',Math.max(1,number(data.quantity)||1));setProgress('25_fish',total);}
    else if(type==='cropHarvested'){const total=counter('crops',Math.max(1,number(data.quantity)||1));setProgress('farm_15',total);}
    else if(type==='cookingResult'&&String(data.quality||'').toUpperCase()==='EXCELENTE')unlock('excellent_meal');
    else if(type==='dungeonEntered')unlock('enter_dungeon');
    else if(type==='dungeonBossKilled'){
      const total=Number.isFinite(Number(data.total))?Math.max(number(state.counters.dungeonBossKills),number(data.total)):counter('dungeonBossKills',1);state.counters.dungeonBossKills=total;persist();unlock('first_dungeon_boss');setProgress('20_dungeon_bosses',total);if(data.hyper)unlock('hyper_boss');
    }else if(type==='bossRushComplete')unlock('boss_rush_complete');
    else if(type==='nearDeathSurvived')unlock('near_death_survivor');
    else if(type==='combatPressure')unlock('combat_pressure');
  }
  function retroactive(){
    let pets={};try{pets=global.SaveSystem?.readJSON?.('mvh_pets',{})?.capturedPets||{};}catch(_){}
    // Quantos existem só quem sabe é a captura, que manda o total. Contar aqui os que o save tem dava "todos" com um só.
    if(Object.keys(pets).some(id=>pets[id]))unlock('first_pet',{silent:true});
    let progress=global.GameSettings?.getProgressSnapshot?.()||{};try{if(!Object.keys(progress).length)progress=global.SaveSystem?.readJSON?.('mago_x_hordas_skin_progress_v1',{})||{};}catch(_){}
    if(progress.bossRushComplete)unlock('boss_rush_complete',{silent:true});
    if(number(progress.dungeonBossKills)>0){state.counters.dungeonBossKills=Math.max(number(state.counters.dungeonBossKills),number(progress.dungeonBossKills));unlock('first_dungeon_boss',{silent:true});setProgress('20_dungeon_bosses',state.counters.dungeonBossKills,{silent:true});}
    if(progress.hyperBossDefeated)unlock('hyper_boss',{silent:true});persist(true);
  }
  // Conquista de chefe dá um instante para a cena da queda começar e só aparece depois dela.
  function esperaCena(ms){if(!toastWait)toastWait=setTimeout(()=>{toastWait=0;pumpToast()},ms);}
  function queueToast(item){toastQueue.push(item);if(item.category==='bosses'&&global.MXDerrota)esperaCena(420);else pumpToast();}
  // A mesma placa e a mesma fila servem ao contrato que fecha no meio da luta.
  function avisa(item){if(item?.name)queueToast(item);}
  function clearToasts(){toastGeneration++;toastQueue=[];toastBusy=false;if(typeof document!=='undefined')document.getElementById('achievement-toast-host')?.replaceChildren();}
  function pumpToast(){
    if(toastBusy||!toastQueue.length||typeof document==='undefined')return;
    // A cena da queda de um chefe não divide a tela com o aviso: ele espera ela acabar.
    if(toastWait)return;if(global.MXDerrota?.ativa?.()){esperaCena(260);return;}
    toastBusy=true;const item=toastQueue.shift(),generation=toastGeneration;
    let host=document.getElementById('achievement-toast-host');if(!host){host=document.createElement('div');host.id='achievement-toast-host';host.setAttribute('aria-live','polite');document.body.appendChild(host);}
    const toast=document.createElement('div');toast.className='achievement-toast';toast.innerHTML=`<span class="achievement-toast-icon">${global.LunarArt?.award(item)||item.icon}</span><span><small>${item.titulo||'CONQUISTA DESBLOQUEADA'}</small><strong>${item.name}</strong></span>`;host.appendChild(toast);
    requestAnimationFrame(()=>{if(generation===toastGeneration)toast.classList.add('show');});setTimeout(()=>{if(generation!==toastGeneration)return;toast.classList.remove('show');setTimeout(()=>{if(generation!==toastGeneration)return;toast.remove();toastBusy=false;pumpToast();},350);},4000);
  }
  function viewEntries(){return catalog().map(def=>({...def,...entry(def.id)}));}
  function summary(){const entries=viewEntries(),unlocked=entries.filter(item=>item.unlocked).length;return{unlocked,total:entries.length,percent:entries.length?Math.round(unlocked/entries.length*100):0};}
  function formatDate(value){if(!value)return'';try{return new Intl.DateTimeFormat('pt-BR').format(new Date(value));}catch(_){return'';}}
  function orderedEntries(){
    const items=viewEntries();
    const progress=item=>item.totalProgress?item.currentProgress/item.totalProgress:0;
    items.sort((a,b)=>{
      const rank=item=>item.unlocked?0:item.hidden?3:progress(item)>0?1:2;return rank(a)-rank(b)||(b.unlockedAt||'').localeCompare(a.unlockedAt||'')||progress(b)-progress(a)||a.order-b.order;
    });return items;
  }
  // O progresso muda a cada golpe. O painel fica fechado durante a luta e é refeito ao abrir a
  // aba; com ele aberto, uma atualização por vez basta.
  let painelMarcado=null;
  function atualizarPainel(){
    if(typeof document==='undefined'||painelMarcado)return;
    const refazer=()=>{painelMarcado=null;if(document.getElementById('settings-achievements-root')?.getClientRects?.().length)renderSettings();};
    if(typeof global.setTimeout!=='function')return refazer();
    painelMarcado=global.setTimeout(refazer,250);
  }
  function renderSettings(){
    if(typeof document==='undefined')return;const root=document.getElementById('settings-achievements-root');if(!root)return;const info=summary();
    root.innerHTML=`<header class="ach-head"><div><h2>CONQUISTAS</h2><p>Desafios de jornada, domínio e descoberta.</p></div><strong>${info.unlocked} / ${info.total}</strong><span>${info.percent}% CONCLUÍDO</span><div class="ach-completion"><i style="width:${info.percent}%"></i></div></header>
      <div class="ach-list">${orderedEntries().map(item=>{const secret=item.hidden&&!item.unlocked,name=secret?'Conquista Secreta':item.name,desc=secret?'Continue explorando para descobrir.':item.description,pct=Math.round(item.currentProgress/item.totalProgress*100);return`<article class="ach-row ${item.unlocked?'unlocked':'locked'} ${secret?'secret':''}"><span class="ach-icon" aria-hidden="true">${global.LunarArt?.award(item,secret)||(secret?'▣':item.icon)}</span><div class="ach-copy"><h3>${name}</h3><p>${desc}</p>${!item.unlocked&&item.totalProgress>1&&!secret?`<div class="ach-progress"><i style="width:${pct}%"></i></div><small>${Math.floor(item.currentProgress)} / ${Math.floor(item.totalProgress)}</small>`:''}</div><div class="ach-state">${item.unlocked?`<b>✓ DESBLOQUEADA</b><time>${formatDate(item.unlockedAt)}</time>`:'<b>▣ BLOQUEADA</b>'}</div></article>`;}).join('')||'<p class="ach-empty">Nenhuma conquista disponível.</p>'}</div>`;
  }
  function debugUnlock(id){return unlock(id);}
  function debugSetProgress(id,value){return setProgress(id,value);}
  function debugResetSession(){session={unlocked:[],run:null};clearToasts();return true;}
  function init(){
    state=normalize(state);retroactive();
    global.RunStats?.on?.('runStarted',onRunStarted);global.RunStats?.on?.('waveCompleted',onWaveCompleted);global.RunStats?.on?.('enemyKilled',onEnemyKilled);global.RunStats?.on?.('damage',onDamage);global.RunStats?.on?.('critical',onCritical);global.RunStats?.on?.('bossKilled',onBossKilled);global.RunStats?.on?.('weaponObtained',onWeaponObtained);global.RunStats?.on?.('blessingObtained',onBlessingObtained);global.RunStats?.on?.('nearDeathSurvived',event=>notify('nearDeathSurvived',event));global.RunStats?.on?.('combatPressure',event=>notify('combatPressure',event));global.RunStats?.on?.('runFinished',onRunFinished);renderSettings();
  }
  if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();}else init();

  global.AchievementSystem=Object.freeze({SAVE_KEY,VERSION,notify,avisa,unlock,setProgress,increment,getEntries:()=>clone(viewEntries()),getSummary:()=>clone(summary()),getSessionUnlocks:()=>clone(session.unlocked),renderSettings,debugUnlock,debugSetProgress,debugResetSession,_resetForTests(raw){state=normalize(raw||blank());session={unlocked:[],run:null};toastQueue=[];return clone(state);}});
})(typeof window!=='undefined'?window:globalThis);
