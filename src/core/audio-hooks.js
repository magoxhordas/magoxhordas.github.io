// Start on first interaction (browser requires it)
function _audioStart(){
  Audio.init();
  if(typeof GameSettings!=='undefined') GameSettings.applyAudio();
  if(Audio.activeMusicTheme==='none')Audio.playMenuMusic();
  document.removeEventListener('click',_audioStart);
  document.removeEventListener('keydown',_audioStart);
}
document.addEventListener('click',_audioStart);
document.addEventListener('keydown',_audioStart);

// A campanha chama este ponto diretamente após definir o mapa atual.
window.resumeCampaignMusic = function(){
  Audio.init();
  if(typeof GameSettings!=='undefined') GameSettings.applyAudio();
  Audio.playCombatMusic(typeof currentArena!=='undefined'?currentArena:'castle');
};

const _origEndGame = endGame;
window.endGame = function(){
  Audio.stopMusic(0.4);
  setTimeout(()=>{if(state==='dead'&&Audio.activeMusicTheme==='none')Audio.playDeathStinger()},300);
  setTimeout(()=>{if(state==='dead'&&Audio.activeMusicTheme==='none')Audio.playMenuMusic()},5000);
  _origEndGame.apply(this,arguments);
};

const _origEndWave = endWave;
window.endWave = function(){
  const cleared=_origEndWave.apply(this,arguments);
  if(cleared)Audio.sfxWaveClear();
  return cleared;
};

const _origOpenShop = openShop;
window.openShop = function(){
  Audio.reforged('forge');
  _origOpenShop.apply(this,arguments);
};

const _origGoToHub = goToHub;
window.goToHub = function(){
  Audio.playCampMusic();
  _origGoToHub.apply(this,arguments);
};

const _origShowScreen = showScreen;
window.showScreen = function(id){
  _origShowScreen.apply(this,arguments);
  if(id==='main-menu'&&typeof window.drawMenuHero==='function') window.drawMenuHero();
  if(typeof Audio!=='undefined'&&id==='main-menu')Audio.playMenuMusic();
};

// Patch weapon attacks
const _origSword = swordAttack;
window.swordAttack = function(){ if(DNG&&DNG.running) Audio.sfxSword(); return _origSword.apply(this,arguments); };
const _origBow = bowAttack;
window.bowAttack = function(){ Audio.sfxBow(); return _origBow.apply(this,arguments); };
const _origAxe = axeAttack;
window.axeAttack = function(){ if(DNG&&DNG.running) Audio.sfxAxe(); return _origAxe.apply(this,arguments); };

// Patch Player.takeDmg — add to prototype after class defined
const _OrigPlayer = Player;
const _origTakeDmg = Player.prototype.takeDmg;
Player.prototype.takeDmg = function(a,continuous){
  const wasAlive = !this.dead;
  const hpBefore=this.hp;
  _origTakeDmg.call(this,a,continuous);
  if(wasAlive&&!continuous&&this.hp<hpBefore) Audio.sfxPlayerHit();
};

// Patch gainXP for level up sound
const _origGainXP = Player.prototype.gainXP;
Player.prototype.gainXP = function(a){
  const lvBefore = this.level;
  _origGainXP.call(this,a);
  if(this.level > lvBefore) Audio.sfxLevelUp();
};

// Patch enemy takeDmg / death — add sound on kill
const _origEnemyDead = spawnCoin;
let _lastCoinSfxTime = 0;
window.spawnCoin = function(x,y,v){
  const now=Date.now();
  if(now-_lastCoinSfxTime>80){ Audio.sfxCoin(); _lastCoinSfxTime=now; }
  return _origEnemyDead.apply(this,arguments);
};

// Track wave changes; the boss theme now starts at the real spawn moment.
let _lastWave=0;
const _origLoop = loop;
window.loop = function(ts){
  if(typeof wave!=='undefined'&&wave!==_lastWave){
    _lastWave=wave;
  }
  return _origLoop.apply(this,arguments);
};

// Shop buy sound
const _origBuyMetaUpgrade = typeof buyMetaUpgrade!=='undefined'?buyMetaUpgrade:null;
if(_origBuyMetaUpgrade) window.buyMetaUpgrade = function(){ Audio.sfxShopBuy(); return _origBuyMetaUpgrade.apply(this,arguments); };

// Pet capture sound
const _origSavePetData = savePetData;
window.savePetData = function(){
  _origSavePetData.apply(this,arguments);
  Audio.sfxPetCapture();
};

// Boss death sound
// Detect boss defeat by monitoring bossMajor.dead transitions handled via existing drop loot
