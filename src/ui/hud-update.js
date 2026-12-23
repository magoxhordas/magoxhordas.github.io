// ═══════════════════════════════════════════════════════
// UI UPDATE
// ═══════════════════════════════════════════════════════
// Mexe só nas letras do nó que já existe. Trocar o nó (textContent) faz o navegador reavaliar as
// regras body:has(...) e varrer a página inteira: na luta isso custava mais do que desenhar.
function txtSeMudou(el,valor){
  if(!el)return;
  const novo=String(valor??''),no=el.firstChild;
  if(no&&no===el.lastChild&&no.nodeType===3){ if(no.data!==novo)no.data=novo; }
  else if(el.textContent!==novo)el.textContent=novo;
}

// Cada Necromante tem a própria ficha, encostada no cartão dele. A primeira já está na página;
// a do segundo jogador é uma cópia dela.
function fichaNecro(hud,i){
  const fichas=hud.querySelectorAll?.('.necro-ficha');
  if(!fichas?.length)return null;
  if(fichas[i])return fichas[i];
  const nova=fichas[0].cloneNode(true);
  nova.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  fichas[fichas.length-1].after(nova);
  return nova;
}
function preencherFichaNecro(ficha,pl,hud){
  if(!ficha)return;
  const vaga=String(pl.idx||0),temporarias=Number(hud.temporary)||0;
  if(ficha.dataset.vaga!==vaga)ficha.dataset.vaga=vaga;
  const conta=(nome,valor)=>txtSeMudou(ficha.querySelector(`[data-necro="${nome}"]`),valor);
  conta('souls',`${hud.souls}/${hud.soulCap}`);
  conta('corpses',`${hud.corpses}/${hud.corpseCap}`);
  conta('permanent',`${hud.permanent}/${hud.permanentCap}`);
  conta('temporary',temporarias>0?`+${temporarias}`:'');
}

function updateUI(){
  const hpValue=document.getElementById('hpv');
  const hpNow=Math.max(0,Math.ceil(player.hp));
  const hpMax=Math.max(1,Math.ceil(player.maxHp));
  txtSeMudou(hpValue,hpNow);
  hpValue.dataset.max=hpMax;
  const healthFill=document.getElementById('campaign-health-fill');
  if(healthFill){
    const healthPct=Math.max(0,Math.min(100,player.hp/player.maxHp*100));
    healthFill.style.width=healthPct+'%';
    healthFill.classList.toggle('danger',healthPct<=25);
  }
  txtSeMudou(document.getElementById('wav'),bossRushMode?bossRushCurrent+'/'+bossRushQueue.length:wave);
  txtSeMudou(document.getElementById('kiv'),kills);
  txtSeMudou(document.getElementById('lev'),player.level);
  const campaignBossWave=!bossRushMode&&wave>=5&&wave%5===0;
  const s=Math.max(0,Math.ceil(waveTimer/1000));
  txtSeMudou(document.getElementById('tiv'),bossRushMode||campaignBossWave?'CHEFE':`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`);
  document.getElementById('xp-bar').style.width=(player.xp/player.xpToNext*100)+'%';
  txtSeMudou(document.getElementById('coin-display'),totalCoins);
  if(gameMode===2&&player2){
    const hpValue2=document.getElementById('hpv2');
    const hpNow2=Math.max(0,Math.ceil(player2.hp));
    const hpMax2=Math.max(1,Math.ceil(player2.maxHp));
    txtSeMudou(hpValue2,hpNow2);
    hpValue2.dataset.max=hpMax2;
    const healthFill2=document.getElementById('campaign-health-fill-p2');
    if(healthFill2){
      const healthPct2=Math.max(0,Math.min(100,player2.hp/player2.maxHp*100));
      healthFill2.style.width=healthPct2+'%';
      healthFill2.classList.toggle('danger',healthPct2<=25);
    }
    txtSeMudou(document.getElementById('lev2'),player2.level);
    document.getElementById('xp2-bar').style.width=(player2.xp/player2.xpToNext*100)+'%';
  }
  const necroHud=document.getElementById('necromancer-resource-hud');
  const necroPlayers=[player,...(gameMode===2&&player2?[player2]:[])].filter(pl=>pl?.classId==='necromancer');
  if(necroHud){
    // O HUD fica fora das telas modais para poder acompanhar o canvas. Por
    // isso ele precisa respeitar explicitamente o SceneManager: sem esta
    // guarda, os recursos da ultima run vazavam para derrota, menu e Codex.
    const gameplayVisible=typeof SceneManager==='undefined'||SceneManager.getCurrent()===null;
    necroHud.style.display=gameplayVisible&&necroPlayers.length?'flex':'none';
    const snapshots=necroPlayers.map(pl=>({player:pl,hud:NecromancerSystem.getHud(pl)})).filter(item=>item.hud);
    snapshots.forEach(({player:pl,hud},i)=>preencherFichaNecro(fichaNecro(necroHud,i),pl,hud));
    necroHud.querySelectorAll?.('.necro-ficha').forEach((ficha,i)=>{ if(i>=snapshots.length&&i>0)ficha.remove(); });
  }
}

// ═══════════════════════════════════════════════════════
// LEVEL-UP AUTO-BUFF — applies silently, no screen/state
// ═══════════════════════════════════════════════════════
