// ═══════════════════════════════════════════════════════
// WAVE COUNTDOWN — "3... 2... 1... LUTA!" overlay
// ═══════════════════════════════════════════════════════
let waveCountdown = 0;
let waveCountdownVal = 0;
const WAVE_COUNTDOWN_DUR = 2800;

function startWaveCountdown(cb){
  waveCountdown = WAVE_COUNTDOWN_DUR;
  waveCountdownVal = 3;
  const interval = setInterval(()=>{
    waveCountdownVal--;
    if(waveCountdownVal <= 0) clearInterval(interval);
  }, 900);
  setTimeout(()=>{ waveCountdown = 0; if(cb) cb(); }, WAVE_COUNTDOWN_DUR);
}

function drawWaveCountdown(t,dt){
  if(waveCountdown <= 0) return;
  waveCountdown -= Math.max(0,dt||0)*1000;
  const prog = waveCountdown / WAVE_COUNTDOWN_DUR;
  const val = waveCountdownVal;
  const label = val > 0 ? String(val) : '⚔ LUTA!';
  const col = val > 0 ? '#f0d080' : '#ff4422';
  const scale = val > 0 ? (1.2 - prog*0.4) : (2.0 - prog*1.2);
  ctx.save();
  ctx.globalAlpha = Math.min(1, prog*4) * Math.min(1, waveCountdown/300);
  ctx.font = `bold ${Math.round(72*scale)}px 'Courier New'`;
  ctx.textAlign = 'center';
  ctx.fillStyle = col;
  ctx.shadowBlur = 40; ctx.shadowColor = col;
  ctx.fillText(label, W/2, H/2 + 20);
  ctx.shadowBlur = 0;
  ctx.restore();
}
