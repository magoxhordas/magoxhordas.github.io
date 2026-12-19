// SUBIDA DE NÍVEL — bônus rotativos e avisos no canvas.
// Rotating buff pool — cycles through each level
const LEVEL_BUFFS = [
  p=>{ p.dmg   *= 1.12; },   // +12% dano
  p=>{ p.maxHp += 15; p.hp = Math.min(p.hp+15, p.maxHp); }, // +15 vida
  p=>{ p.speed *= 1.06; },   // +6% velocidade
  p=>{ p.atkCd *= 0.92; },   // -8% cooldown
  p=>{ p.range *= 1.08; },   // +8% alcance
  p=>{ p.dmg   *= 1.10; p.atkCd *= 0.95; }, // +10% dano, -5% cd
  p=>{ p.maxHp += 20; p.hp = Math.min(p.hp+20, p.maxHp); }, // +20 vida
  p=>{ p.speed *= 1.08; p.range *= 1.06; },  // velocidade + alcance
];

function applyLevelUpBuff(pl){
  const idx = (pl.level - 2) % LEVEL_BUFFS.length; // level starts at 1, first up = level 2
  LEVEL_BUFFS[Math.max(0, idx)](pl);
}

// Floating level-up text on canvas
let levelNotices = [];
function spawnLevelUpNotice(x, y, level, pidx){
  // Avisos gerais chegam no meio da tela, da arena antiga (320) ou do mapa: todos vão para o alto da tela.
  if((x===W/2&&y<=H/2+5)||(x===320&&y<=245)||(x===MXWorld.w/2&&y<=MXWorld.h/2)){const p=MXCamera.point(W/2,H*.383);x=p.x;y=p.y;}
  // Avisos no mesmo ponto se empilham em vez de se sobrepor.
  const near=levelNotices.filter(n=>n.life>0.35&&Math.abs(n.x-x)<90&&Math.abs(n.y-y)<16);
  if(near.length) y=Math.min(...near.map(n=>n.y))-16;
  levelNotices.push({ x, y, level, pidx, life:1.0, vy:-1.2 });
}
let _levelNoticeClock=0;
function drawLevelNotices(){
  // Passo em quadros de 60 Hz: a mesma duração com qualquer limite de FPS.
  const now=performance.now(),step=_levelNoticeClock?Math.min(3,(now-_levelNoticeClock)/16.667):1;
  _levelNoticeClock=now;
  for(const n of levelNotices){
    n.y += n.vy*step; n.vy *= Math.pow(0.97,step); n.life -= 0.018*step;
    if(n.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, n.life * 2);
    ctx.font = 'bold 13px Courier New';
    ctx.textAlign = 'center';
    const col = n.pidx === 0 ? '#ffdd44' : '#44ccff';
    ctx.fillStyle = col;
    ctx.shadowBlur = 10; ctx.shadowColor = col;
    // level can be a number (level up) or a custom string (ability notice)
    const label = typeof n.level === 'string' ? `✦ ${n.level}` : `✦ NÍVEL ${n.level}!`;
    ctx.fillText(label, n.x, n.y);
    ctx.restore();
  }
  levelNotices = levelNotices.filter(n => n.life > 0);
}

// ═══════════════════════════════════════════════════════
