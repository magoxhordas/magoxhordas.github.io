// ═══════════════════════════════════════════════════════
// SISTEMA DE EXTRAÇÃO — Vínculo de Sombra
// ═══════════════════════════════════════════════════════
let extractionState = null;
let craftingInv = {};

function startExtraction(entity, bossRar){
  extractionState = { entity, bossRar, progress:0, attempts:3, active:true, holding:false };
  const ov = document.getElementById('extraction-overlay');
  if(!ov) return;
  ov.classList.add('open');
  const col = bossRar.color;
  document.getElementById('ext-title').textContent = `👤 ${entity.name} — VÍNCULO DE SOMBRA`;
  document.getElementById('ext-title').style.color = col;
  document.getElementById('ext-sub').textContent = `${bossRar.name} — Segure ESPAÇO para extrair!`;
  document.getElementById('ext-sub').style.color = col;
  const bar = document.getElementById('ext-progress-bar');
  if(bar) bar.style.background=`linear-gradient(90deg,${col}88,${col},${col}cc)`;
  _updateExtractionAttempts();
}

function _updateExtractionAttempts(){
  if(!extractionState) return;
  const el = document.getElementById('ext-attempts');
  if(el) el.textContent = 'Tentativas: '+'●'.repeat(extractionState.attempts)+'○'.repeat(3-extractionState.attempts);
}

function finishExtraction(success){
  if(!extractionState) return;
  const {entity,bossRar} = extractionState;
  const ov = document.getElementById('extraction-overlay');
  if(success){
    ov?.classList.remove('open');
    extractionState=null;
    const shadow = new ShadowAlly(entity,bossRar);
    if(typeof shadowAllies!=='undefined') shadowAllies.push(shadow);
    entity._shadowBound=false; entity._extracted=true; entity.dead=true;
    updateShadowHUD();
    if(typeof DNG!=='undefined') DNG._msg(`👤 ${entity.name} ressuscitado como Sombra!`,3000);
    if(typeof DNG!=='undefined') DNG._parts(entity.x,entity.y,'#cc44ff',30,90);
  } else {
    extractionState.attempts--;
    extractionState.progress=0;
    const bar=document.getElementById('ext-progress-bar');
    if(bar){bar.style.background='#ff2200';setTimeout(()=>{if(extractionState)bar.style.background=`linear-gradient(90deg,${extractionState.bossRar.color}88,${extractionState.bossRar.color})`;},500);}
    _updateExtractionAttempts();
    if(extractionState.attempts<=0){
      ov?.classList.remove('open');
      extractionState=null;
      entity._shadowBound=false; entity.dead=true;
      if(typeof DNG!=='undefined'){DNG._msg('Extração falhou — a sombra se dissipou.',2500);setTimeout(()=>DNG._nextFloor(),1800);}
    }
  }
}

function tickExtraction(dt, px, py){
  if(!extractionState||!extractionState.active) return;
  const e = extractionState.entity;
  const dist = Math.hypot(e.x-px, e.y-py);
  const hint = document.getElementById('ext-hint');
  if(dist>65){
    if(extractionState.holding){ extractionState.holding=false; }
    if(hint) hint.textContent='⚠ Aproxime-se do boss!';
    if(hint) hint.style.color='#ff6644';
  } else {
    if(hint) hint.textContent='Segure ESPAÇO — mantenha até completar!';
    if(hint) hint.style.color='#aa88ff';
  }
  if(extractionState.holding && dist<=65){
    extractionState.progress += dt * 0.065;
    const bar = document.getElementById('ext-progress-bar');
    if(bar) bar.style.width = Math.min(100,extractionState.progress)+'%';
    if(extractionState.progress>=100) finishExtraction(true);
  }
}

// ── Shadow Allies for dungeon mode (separate from arena shadows) ──
// Uses the same shadowAllies[] array declared earlier at line ~6213
