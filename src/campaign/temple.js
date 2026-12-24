// TEMPLO — evento de descanso entre as ondas.
// 10% base chance, +5% per wave completed (max 80%)
// Appears once per run at most
// A cena (fogueira, estátua, bênção) mora em src/campaign/temple-scene.js.
// ═══════════════════════════════════════════════════════
let templeUsed=false;
let templeEscolha=null;      // {tipo,desde,relogio} enquanto a animação da escolha toca

function templeChance(){
  return Math.min(0.80, 0.10+(wave-1)*0.05);
}

function rollTemple(){
  if(templeUsed) return false;
  return Math.random()<templeChance();
}

function templeGrupo(){
  const todos=[player,...(gameMode===2&&player2?[player2]:[])].filter(Boolean);
  const vivos=todos.filter(p=>!p.dead);
  return (vivos.length?vivos:todos.slice(0,1)).map(p=>({id:p.classId}));
}

function openTempleEvent(){
  clearTimeout(templeEscolha?.relogio);templeEscolha=null;
  state='temple';
  showScreen('temple-screen');
  const tela=document.getElementById('temple-screen');
  delete tela.dataset.escolha;
  document.getElementById('temple-sub').textContent=`Onda ${wave} vencida. O fogo ainda está aceso.`;
  drawTempleCampfire();
}

function drawTempleCampfire(){
  const cv=document.getElementById('temple-canvas');
  if(!cv||state!=='temple') return;
  MXTemplo.abrir(cv,{grupo:templeGrupo(),pet:currentPet?.petId,pet2:currentPet2?.petId,viva:()=>state==='temple'});
}

/* A primeira escolha vale; clicar de novo só adianta a animação.
   Os 500 ms iniciais ignoram o segundo toque de um clique duplo. */
function templeChoose(choice){
  if(state!=='temple') return;
  if(templeEscolha){
    if(performance.now()-templeEscolha.desde>500) templeConcluir();
    return;
  }
  templeUsed=true;
  const dura=MXTemplo.escolher(choice);
  document.getElementById('temple-screen').dataset.escolha=choice;
  templeEscolha={tipo:choice,desde:performance.now(),relogio:setTimeout(templeConcluir,dura)};
  if(choice==='bless') Audio.playDeityArrival();
  else if(choice==='rest') Audio.sfxLevelUp();
}

function templeConcluir(){
  const escolha=templeEscolha;
  if(!escolha) return;
  clearTimeout(escolha.relogio);templeEscolha=null;
  MXTemplo.fechar();
  if(state!=='temple') return;      // a partida foi encerrada no meio da cena
  const choice=escolha.tipo;
  if(choice==='rest'){
    // Full heal, skip shop → next wave
    if(!player.dead) player.hp=player.maxHp;   // na dupla, o descanso nao levanta quem caiu
    if(gameMode===2&&player2&&!player2.dead) player2.hp=player2.maxHp;
    spawnLevelUpNotice(W/2,H/2,'VIDA RESTAURADA',0);
    hideAllScreens();
    advWave(); waveAnnounce=1000; state='playing'; lastTs=null;
  } else if(choice==='bless'){
    // Bênção verdadeira: fortalece sem curar ou aumentar a vida.
    const blessed=[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
    for(const pl of blessed){
      pl.dmg*=1.12;
      pl.speed*=1.08;
      pl.atkCd*=0.90;
    }
    spawnLevelUpNotice(W/2,H/2,'BÊNÇÃO DA GUARDIÃ',0);
    hideAllScreens();
    advWave(); waveAnnounce=1000; state='playing'; lastTs=null;
  } else {
    // Go to shop normally
    hideAllScreens();
    openShop();
  }
}

(function(){
  const tela=typeof document!=='undefined'&&document.getElementById?.('temple-screen');
  if(!tela?.addEventListener) return;
  // Tocar no cenário durante a animação também adianta.
  tela.addEventListener('click',e=>{if(templeEscolha&&!e.target.closest('.temple-choice-btn'))templeChoose(templeEscolha.tipo);});
  // Setas passam de carta em carta; 1, 2 e 3 escolhem direto.
  addEventListener('keydown',e=>{
    if(state!=='temple'||e.repeat) return;
    const cartas=[...tela.querySelectorAll('.temple-choice-btn')];
    if(templeEscolha){if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();templeChoose(templeEscolha.tipo);}return;}
    if(['1','2','3'].includes(e.key)){e.preventDefault();cartas[e.key-1]?.click();return;}
    const lado={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(!lado) return;
    e.preventDefault();
    const i=cartas.indexOf(document.activeElement);
    cartas[i<0?(lado>0?0:cartas.length-1):(i+lado+cartas.length)%cartas.length]?.focus();
  });
})();
