// ═══════════════════════════════════════════════════════
// UI UPDATE
// ═══════════════════════════════════════════════════════
function txtSeMudou(el,valor){
  if(!el)return;
  const v=String(valor);
  if(el.textContent!==v)el.textContent=v;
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
    const resourceText=(key,capKey)=>snapshots.map(({player:pl,hud})=>`${gameMode===2?`P${pl.idx+1} `:''}${hud[key]}/${hud[capKey]}`).join(' · ');
    txtSeMudou(document.getElementById('necro-souls'),resourceText('souls','soulCap'));
    txtSeMudou(document.getElementById('necro-corpses'),resourceText('corpses','corpseCap'));
    txtSeMudou(document.getElementById('necro-army'),resourceText('permanent','permanentCap'));
    const armyTemp=document.getElementById('necro-army-temp');
    if(armyTemp){
      const temporary=snapshots.filter(({hud})=>Number(hud.temporary)>0).map(({player:pl,hud})=>`${gameMode===2?`P${pl.idx+1} `:''}+${Number(hud.temporary)||0}/${Number(hud.temporaryCap)||3} TEMP`).join(' · ');
      txtSeMudou(armyTemp,temporary);
    }
  }
}

// ═══════════════════════════════════════════════════════
// LEVEL-UP AUTO-BUFF — applies silently, no screen/state
// ═══════════════════════════════════════════════════════
