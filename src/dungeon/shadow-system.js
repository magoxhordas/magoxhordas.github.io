// ═══════════════════════════════════════════════════════
// SISTEMA DE SOMBRAS — Solo Leveling "Arise"
// ═══════════════════════════════════════════════════════
let shadowAllies = [];   // bosses ressuscitados como aliados
let shadowBindState = null; // { boss, progress, attempts, active }

const SHADOW_RARITY_COL = {
  common:'rgba(160,160,160,0.5)', rare:'rgba(40,100,255,0.6)',
  epic:'rgba(160,50,255,0.7)', legendary:'rgba(255,200,0,0.75)'
};

function tryInitShadowBind(boss){
  // FIX v10: o guard estava invertido (dead===true rejeitava o boss MORTO — e a
  // extração dispara exatamente na morte do boss). Correto é rejeitar boss ainda vivo.
  if(!boss || boss.dead===false) return;
  if(shadowAllies.length >= 3) { showInvNotif('⚫ Máximo de 3 sombras atingido'); return; }
  shadowBindState = { boss, progress:0, attempts:3, active:true, cd:0 };
  const hud = document.getElementById('shadow-bind-hud');
  const rar = boss.bossRarity || 'common';
  const rc = RARITY_COLORS[rar] || '#aaa';
  document.getElementById('sbd-boss-name').textContent = boss.bossRarityName || (boss.type || 'Boss');
  document.getElementById('sbd-boss-rar').textContent = (BOSS_RARITY_SCALE[rar]||BOSS_RARITY_SCALE.common).label;
  document.getElementById('sbd-boss-rar').style.color = rc;
  document.getElementById('sbd-fail-msg').textContent = '';
  updateShadowBindHUD();
  hud.classList.add('active');
}

function updateShadowBindHUD(){
  if(!shadowBindState) return;
  const bar = document.getElementById('sbd-progress');
  const att = document.getElementById('sbd-attempts');
  if(bar) bar.style.width = (shadowBindState.progress*100)+'%';
  if(att){
    const dots = '● '.repeat(shadowBindState.attempts) + '○ '.repeat(3-shadowBindState.attempts);
    att.textContent = 'Tentativas: ' + dots.trim();
  }
}

function pressShadowExtract(){
  if(!shadowBindState || !shadowBindState.active) return;
  // FIX: cooldown por timestamp — o campo cd nunca era decrementado (o loop pausa na loja/endwave)
  if(Date.now() < (shadowBindState.nextPress||0)) return;
  shadowBindState.nextPress = Date.now() + 400; // cooldown entre pressionamentos
  shadowBindState.progress = Math.min(1, shadowBindState.progress + (0.25 + Math.random()*0.2));
  // Chance de falha por pressionamento
  if(Math.random() < 0.18){
    shadowBindState.progress = Math.max(0, shadowBindState.progress - 0.3);
    shadowBindState.attempts--;
    document.getElementById('sbd-fail-msg').textContent = '⚠ Resistência da Sombra!';
    setTimeout(()=>{ const el=document.getElementById('sbd-fail-msg'); if(el) el.textContent=''; },900);
  }
  updateShadowBindHUD();
  if(shadowBindState.progress >= 1){ finalizeShadowExtraction(true); return; }
  if(shadowBindState.attempts <= 0){ finalizeShadowExtraction(false); return; }
}

function finalizeShadowExtraction(success){
  const hud = document.getElementById('shadow-bind-hud');
  hud.classList.remove('active');
  if(!shadowBindState) return;
  const boss = shadowBindState.boss;
  shadowBindState = null;
  if(success){
    // Cria aliado sombra
    const rar = boss.bossRarity || 'common';
    const shadowAlly = {
      x: boss.x, y: boss.y,
      hp: Math.round(boss.maxHp * 0.4),
      maxHp: Math.round(boss.maxHp * 0.4),
      dmg: Math.round((boss.damage || 20) * 0.5),
      speed: (boss.speed || 30) * 0.9,
      radius: boss.radius || 30,
      scale: (boss.scale || 2) * 0.7,
      rarity: rar,
      name: boss.bossRarityName || 'Sombra',
      type: boss.type,
      atkCd: 1200, atkTimer: 800,
      phase: Math.random()*Math.PI*2,
      dead: false,
    };
    shadowAllies.push(shadowAlly);
    spawnParts(boss.x, boss.y, RARITY_COLORS[rar]||'#aa66ff', 18, 70);
    spawnLevelUpNotice(W/2, H/2-30, `🌑 SOMBRA INVOCADA — ${(BOSS_RARITY_SCALE[rar]||{}).label||'COMUM'}!`, 0);
    updateShadowHUD();
    showInvNotif(`🌑 ${shadowAlly.name} ressuscitado como sombra!`);
  } else {
    showInvNotif('💀 Extração falhou — a sombra se dissipou.');
  }
}

function updateShadowAllies(dt){
  if(!player) return;
  for(let i=shadowAllies.length-1;i>=0;i--){
    const sa = shadowAllies[i];
    if(sa.dead){ shadowAllies.splice(i,1); updateShadowHUD(); continue; }
    sa.atkTimer -= dt*1000; // FIX: dt do loop da horda é em segundos; atkTimer/atkCd são em ms
    // Segue o jogador
    const distToPlayer = Math.hypot(sa.x-player.x, sa.y-player.y);
    if(distToPlayer > 90){
      const ang = Math.atan2(player.y-sa.y, player.x-sa.x);
      sa.x += Math.cos(ang)*sa.speed*dt;
      sa.y += Math.sin(ang)*sa.speed*dt;
    }
    // Ataca inimigos próximos
    if(sa.atkTimer <= 0){
      sa.atkTimer = sa.atkCd;
      let best=null, bd=200;
      for(const e of enemies){ if(!e.dead){ const d=Math.hypot(e.x-sa.x,e.y-sa.y); if(d<bd){bd=d;best=e;} } }
      if(bossMajor && !bossMajor.dead){ const d=Math.hypot(bossMajor.x-sa.x,bossMajor.y-sa.y); if(d<bd){bd=d;best=bossMajor;} }
      if(best){
        best.takeDmg(sa.dmg);
        spawnParts(best.x, best.y, RARITY_COLORS[sa.rarity]||'#aa66ff', 5, 40);
      }
    }
  }
}

function drawShadowAllies(){
  for(const sa of shadowAllies){
    if(sa.dead) continue;
    const rar = sa.rarity;
    // FIX: precisa de hex 6 dígitos (o código concatena alpha 'cc'); RARITY_COLORS.common é '#aaa'
    const col = (BOSS_RARITY_SCALE[rar]||{}).col || RARITY_COLORS[rar] || '#aa66ff';
    // Aura da raridade
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.08*Math.sin(Date.now()*0.004 + sa.phase);
    const g = ctx.createRadialGradient(sa.x,sa.y,0,sa.x,sa.y,sa.radius*sa.scale*1.3);
    g.addColorStop(0, col+'cc'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sa.x,sa.y,sa.radius*sa.scale*1.3,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // Corpo sombra (silhueta escura com contorno de raridade)
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#06030f';
    ctx.beginPath(); ctx.arc(sa.x,sa.y,sa.radius*sa.scale*0.7,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.7 + 0.2*Math.sin(Date.now()*0.006+sa.phase);
    ctx.stroke();
    // Olhos brilhantes
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = col;
    const ey = sa.y - 6; const ex1 = sa.x-6, ex2 = sa.x+6;
    ctx.beginPath(); ctx.arc(ex1,ey,3,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex2,ey,3,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // HP bar
    drawHPBar(sa.x, sa.y-sa.radius*sa.scale-18, sa.hp/sa.maxHp, 50);
    ctx.fillStyle=col; ctx.font='bold 7px Courier New'; ctx.textAlign='center';
    ctx.fillText('🌑 '+sa.name, sa.x, sa.y-sa.radius*sa.scale-22);
    ctx.textAlign='left';
  }
}

function updateShadowHUD(){
  const hud = document.getElementById('shadow-hud');
  if(!hud) return;
  hud.innerHTML = '';
  for(const sa of shadowAllies){
    const col = (BOSS_RARITY_SCALE[sa.rarity]||{}).col || RARITY_COLORS[sa.rarity] || '#aa66ff';
    const chip = document.createElement('div');
    chip.className = 'shadow-ally-chip';
    chip.style.borderColor = col+'88';
    chip.innerHTML = `<span class="shadow-chip-icon">🌑</span>
      <div>
        <div class="shadow-chip-name" style="color:${col}">${sa.name}</div>
        <div class="shadow-chip-rar" style="color:${col}">${(BOSS_RARITY_SCALE[sa.rarity]||{}).label||'COMUM'}</div>
        <div class="shadow-chip-hp">❤️ ${Math.ceil(sa.hp)}/${sa.maxHp}</div>
      </div>`;
    hud.appendChild(chip);
  }
}
