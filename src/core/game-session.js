// ═══════════════════════════════════════════════════════
// START / END
// ═══════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════
// START / END
// ═══════════════════════════════════════════════════════
function beginGame(){
  globalThis.MXQueda?.limpa();
  MXEncounters.reset('new-run');
  // Sair pela pausa (Menu principal → Jogar novamente / Nova run) deixava a camada da
  // missão escondida na partida seguinte: painel, aviso e o botão INTERAGIR do celular.
  if(typeof setCampaignOverlaySuspended==='function')setCampaignOverlaySuspended(false);
  gameMode=_selMode; difficulty=_selDiff;
  // O Modo Chefão permanece idêntico; ameaça só existe na campanha.
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.iniciarRun(bossRushMode?0:_selThreat,difficulty);
  campaignCompletionPending=false;
  resetCampaignChapters();
  hideAllScreens();
  // Modos como a Dungeon ocultam a HUD com estilos inline. Limpe-os antes de
  // iniciar uma partida para que campanha e Boss Rush recuperem seus layouts CSS.
  const topHud=document.getElementById('ui-top');
  const bottomHud=document.getElementById('hud-bottom');
  if(topHud) topHud.style.removeProperty('display');
  if(bottomHud) bottomHud.style.removeProperty('display');
  document.body.classList.toggle('boss-rush-no-coins',!!bossRushMode);
  // Campanha e Boss Rush compartilham a HUD moderna. O modo Chefao apenas
  // remove o ouro por CSS, sem voltar para os cinco blocos antigos.
  document.body.classList.add('campaign-hud-active');
  // Show/hide P2 UI
  const is2p=gameMode===2;
  document.body.classList.toggle('campaign-coop-active',is2p&&!bossRushMode);
  document.getElementById('p2-hp-box').style.display=is2p?'':'none';
  document.getElementById('p2-lv-box').style.display=is2p?'':'none';
  document.getElementById('xp2-bar-wrap').style.display=is2p?'':'none';
  document.getElementById('p2-weapon-group').style.display=is2p?'flex':'none';
  // Init game state
  player=new Player(0);
  player2=is2p?new Player(1):null;
  if(typeof RunStats!=='undefined'){
    RunStats.start({mode:bossRushMode?'bossrush':'campaign',difficulty,threatLevel:bossRushMode?0:_selThreat,wave:1,players:[player,player2].filter(Boolean).map(pl=>({classId:pl.classId,skinId:typeof GameSettings!=='undefined'?GameSettings.skinId:'classic',level:pl.level})),pet:activePetId&&capturedPets[activePetId]?{id:activePetId,name:PET_DEFS[activePetId]?.name||activePetId}:null});
    if(activePetId&&capturedPets[activePetId])RunStats.recordPet({id:activePetId,name:PET_DEFS[activePetId]?.name||activePetId});
  }
  NecromancerSystem.resetRun([player,player2].filter(Boolean));
  runCookingBuffs=activeCookingBuffs.map(meal=>JSON.parse(JSON.stringify(meal)));
  applyMetaUpgrades(player);
  if(player2) applyMetaUpgrades(player2);
  CampProgressionSystem.beginRun([player,player2]);
  player._revivesLeft=Math.min(2,Number(metaUpgrades.destino_reviver||0));
  if(player2) player2._revivesLeft=Math.min(2,Number(metaUpgrades.destino_reviver||0));
  // Biome modifier — scale enemy HP/reward
  window._biomeHpMult = window._biomeModHp || 1;
  window._biomeRewardMult = window._biomeModReward || 1;
  window._biomeModHp = 1; window._biomeModDmg = 1; window._biomeModReward = 1;
  // Clear cooking buffs after applying (they last one run)
  activeCookingBuffs=[];
  CampProgressionSystem.setPreparedMeals([]);
  enemies=[]; projs=[]; coins=[]; parts=[]; meleeAnims=[]; firePatches=[]; structures=[];
  kills=0; wave=1; waveTimer=DIFF[difficulty].waveLen;
  if(typeof ComboSystem!=='undefined')ComboSystem.limpar();
  if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.limpar();
  CampProgressionSystem.onWaveStarted([player,player2],wave);
  const initSpawnInt=(DIFF[difficulty]||DIFF.medium).spawnBase;
  spawnInt=initSpawnInt; spawnTimer=800; lastTs=null;
  totalCoins=0; levelNotices=[];
  waveAnnounce=1000; bossOrc=null; bossSkel=null; bossSpider=null; bossMajor=null; bossWarning=0; bossSpawnedThisWave=false;
  templeUsed=false;
  petEncounterUsed=false; petBoss=null; currentPet=null;
  // Reset card blessings
  activeCardBlessings=[];
  if(typeof updateBlessingsHUD==='function') updateBlessingsHUD();
  if(typeof resetShopPurchases==='function') resetShopPurchases();
  webBlobs=[]; webPuddles=[];
  campaignObjectives.resetRun();
  campaignEvents.resetRun();
  const initialArena=bossRushMode?(bossRushQueue[0]?.arena||'crypt'):'crypt';
  MXRun.start();
  buildBG(initialArena);
  weaponSlots=[null,null,null]; weaponSlots2=[null,null,null];
  updateWeaponUI();
  state='playing';
  campaignObjectives.startWave(wave);
  if(bossRushMode&&typeof window.resumeCampaignMusic==='function') window.resumeCampaignMusic();
  else if(typeof Audio!=='undefined') Audio.init();
  // O companheiro também entra na travessia da primeira onda.
  initPetForRun();
  // A tela do primeiro capitulo precisa existir antes do primeiro frame do
  // combate. Abrir no loop deixava o canvas escuro aparecer por um instante.
  if(!bossRushMode) maybeStartCampaignChapter(wave);
  if(raf) cancelAnimationFrame(raf);
  raf=null;
  lastTs=null;
  raf=requestAnimationFrame(loop);
  // Boss rush: spawn first boss after a short delay (so loop is running)
  if(bossRushMode){
    bossRushCurrent=0;
    bossRushAgendarProximo(450);
  }
}

function endGame(){
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.limpar('run-end');
  if(typeof ComboSystem!=='undefined')ComboSystem.limpar();
  CampProgressionSystem.endRun([player,player2]);
  runCookingBuffs=[];
  cleanupCampaignRuntime('death');
  state='dead';
  document.body.classList.remove('campaign-coop-active');
  const wasBossRush=bossRushMode;
  // Reset boss rush
  if(wasBossRush){
    bossRushMode=false;
    document.body.classList.remove('boss-rush-no-coins');
    const hud=document.getElementById('br-hud');
    if(hud) hud.className='br-hud';
  }
  // Save max wave reached
  const prev=SaveSystem.readNumber('mvh_max_wave',0);
  if(wave>prev) SaveSystem.writeText('mvh_max_wave',wave);
  if(raf){cancelAnimationFrame(raf);raf=null;}
  _selMode=gameMode; _selDiff=difficulty;
  totalWavesSurvived += (wave-1);
  growFarm(wave-1);
  savePersistentData();
  if(typeof PostRunScreen!=='undefined')PostRunScreen.finishAndOpen('defeat',{wave,level:Math.max(player?.level||1,player2?.level||1),defeatedBy:bossMajor?.name||bossMajor?.constructor?.name||null});
  else showScreen('gameover');
}
