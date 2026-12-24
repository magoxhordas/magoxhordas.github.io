// Corte do Véu. O catálogo e o sorteio são definidos em src/blessings.
let activeCardBlessings=[],cardOfferOpen=false;
let pendingCardOffers = null;
let activeDeityPresentation = null;
let deityIntroTransitioning = false;
let deityIntroTimer = 0;

function continueDeityIntro(){
  const screen=document.getElementById('deity-intro-screen');
  if(!screen||!screen.classList.contains('open')||deityIntroTransitioning) return;
  deityIntroTransitioning=true;
  const button=screen.querySelector('.deity-dialogue-continue');
  if(button) button.disabled=true;
  screen.classList.add('leaving');
  const offers=pendingCardOffers;
  deityIntroTimer=setTimeout(()=>{
    screen.classList.remove('open','leaving');
    screen.setAttribute('aria-hidden','true');
    pendingCardOffers=null;
    activeDeityPresentation=null;
    deityIntroTransitioning=false;
    revealCardOffers(offers);
  },420);
}

document.addEventListener('keydown',event=>{
  const screen=document.getElementById('deity-intro-screen');
  if(!screen||!screen.classList.contains('open')||event.target.closest?.('.v-tour')) return;
  if(event.key==='Enter'||event.key===' '){
    event.preventDefault();
    continueDeityIntro();
  }
});

function skipCardOffer(){
  closeCardOffer();
}

function closeCardOffer(chosen=false){
  document.getElementById('card-screen').classList.remove('open');
  const intro=document.getElementById('deity-intro-screen');
  clearTimeout(deityIntroTimer);
  if(intro){
    intro.classList.remove('open','leaving');
    intro.setAttribute('aria-hidden','true');
  }
  pendingCardOffers=null;
  activeDeityPresentation=null;
  deityIntroTransitioning=false;
  cardOfferOpen = false;
  if(!window.VeilStage?.resume(chosen))openShop();
}

// ── Blessings HUD ──
function updateBlessingsHUD(){
  const hud = document.getElementById('blessings-hud');
  if(!hud) return;
  hud.innerHTML = '';
  activeCardBlessings.forEach((b, i)=>{
    const pip = document.createElement('div');
    pip.className = 'blessing-pip';
    pip.title = `${b.name} — ${b.desc}`;
    if(window.LunarArt)pip.innerHTML=LunarArt.blessing(b,18);else pip.textContent = b.icon;
    pip.style.animationDelay = `${i * 0.06}s`;
    // Color border by rarity
    const bc = {lendaria:'rgba(255,200,40,0.5)',epica:'rgba(190,50,255,0.4)',rara:'rgba(40,140,255,0.4)',incomum:'rgba(48,200,105,0.4)',comum:'rgba(150,148,165,0.3)'};
    pip.style.borderColor = bc[b.rarity] || bc.comum;
    hud.appendChild(pip);
  });
}

// ── Apply card effects in gameplay ──
// Crit — called when dealing damage
function applyCardCrit(player,baseDmg,target){
  baseDmg*=1+CampProgressionSystem.damageBonus(player,target);
  /* Critico INATO da classe + o que veio de cartas.
     Antes a base era zero para todo mundo, entao o "crítico 85" que a
     ficha do Arqueiro anuncia — o maior do jogo — nao existia em lugar
     nenhum do codigo: era so' um numero na tela de selecao. */
  const cc = (player.baseCrit||0) + (player.cardEffects?.critChance||0);
  if(cc>0 && Math.random()<cc){
    if(typeof RunStats!=='undefined')RunStats.recordCritical({playerIndex:player?.idx||0,attackEventId:player?._runAttackEventId||null});
    const mult = player.cardEffects?.critMult||2.5;
    spawnParts(player.x, player.y-10, '#ffcc44', 5, 40);
    return baseDmg*mult;
  }
  return baseDmg;
}

// Wave regen — called at end of wave
function applyCardWaveRegen(){
  const pls=[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
  for(const pl of pls){
    const regen=pl.cardEffects?.regenPerWave||0;
    if(regen>0){ const healed=healCampaignPlayer(pl,regen); spawnLevelUpNotice(pl.x,pl.y-30,`+${Math.round(healed)}💚`,0); }
  }
}

// Gold mult — applied when picking coins
function getCardGoldMult(player){ return player?.cardEffects?.goldMult||1; }

// Reset cards on new run
function resetCardBlessings(){
  activeCardBlessings=[];
  const pls=[player,player2].filter(Boolean);
  for(const pl of pls){ pl.cardEffects={}; }
  updateBlessingsHUD();
}

function applyMetaUpgrades(pl){
  window.CampBonds?.applyTraining(pl);
  if(metaUpgrades.vida_base)  { pl.maxHp += metaUpgrades.vida_base*META_BONUS.vida_base; pl.hp = pl.maxHp; }
  if(metaUpgrades.dano_base)  pl.dmg *= (1 + metaUpgrades.dano_base*META_BONUS.dano_base);
  if(metaUpgrades.velocidade) pl.speed *= (1 + metaUpgrades.velocidade*META_BONUS.velocidade);
  // Árvore de Expedição
  if(metaUpgrades.exp_resistencia) reforcaDefesa(pl,metaUpgrades.exp_resistencia*META_BONUS.exp_resistencia);
  // Workshop enchants
  // Só valem os talismãs que a pessoa escolheu levar (Oficina).
  const talisma=id=>Math.min(3,CampProgressionSystem.talismaNivel(id));
  const fogo=talisma('talismã_fogo'),sombra=talisma('talismã_sombra');
  if(fogo) pl.dmg *= 1 + fogo*META_BONUS.talisma_fogo;
  if(sombra) reforcaDefesa(pl,sombra*META_BONUS.talisma_sombra);
  pl.frostCharmLevel=talisma('talismã_gelo');
  // Cooking buffs
  applyCookingBuffs(pl);
}

// ══════════════════════════════════════════════
