// ═══════════════════════════════════════════════════════
// WAVE ANNOUNCE overlay
// ═══════════════════════════════════════════════════════
let waveAnnounce=0;
function drawWaveAnnounce(t){
  if(waveAnnounce<=0) return;
  waveAnnounce-=Math.min(50,globalThis.MXScene?.ms||16);
  const a=Math.min(1,waveAnnounce/500);
  if(bossWarning>0)return;
  ctx.save();ctx.globalAlpha=a;
  // k (vigil.js): no celular a faixa é desenhada em pixels da HUD, o dobro dos do jogo.
  const hk=globalThis.VigilCanvas?.k||1,LW=W/hk;if(hk!==1)ctx.scale(hk,hk);
  if(bossMajor&&innerHeight<=540)ctx.translate(0,22);
  // A breve faixa de entrada fica entre a HUD e o horizonte do capítulo.
  if(wave%5===1&&wave>1&&innerHeight>540)ctx.translate(0,-30);
  const span=wave%5===1&&wave>1||wave%5===0?147:69;
  ctx.translate(LW/2,88);
  if(!MXWorld.cfg.motion)ctx.translate(0,-7*(1-a));
  ctx.fillStyle='#081327ed';ctx.beginPath();ctx.moveTo(-span-11,-13);ctx.lineTo(span+11,-13);ctx.lineTo(span-6,11);ctx.lineTo(0,15);ctx.lineTo(-span+6,11);ctx.closePath();ctx.fill();
  ctx.fillStyle='#9ec5dd';ctx.fillRect(-span-10,-13,2*span+20,1);ctx.fillRect(-span+6,10,2*span-12,1);ctx.translate(-LW/2,-88);
  ctx.fillStyle='#ddefff';ctx.font=globalThis.VigilCanvas?.letra?.(ctx,11)||'11px monospace';ctx.textAlign='center';
  const bossLabels={5:'💀 ONDA 5 — REI CADÁVER!',10:'🕷 ONDA 10 — ARACNE ANCESTRAL!',15:'❄ ONDA 15 — GIGANTE DE GELO!',20:'🪱 ONDA 20 — VERME DEVORADOR!',25:'🔥 ONDA 25 — BALROG!',30:'🐉 ONDA 30 — HIDRA DOS AFOGADOS!',35:'🐍 ONDA 35 — MEDUSA!'};
  const bossColors={5:'#aabbff',10:'#888840',15:'#88ddff',20:'#c8a840',25:'#ff4400',30:'#6fe6dd',35:'#d79bff'};
  const isBossWave=wave%5===0&&wave>=5;
  const label=isBossWave?(bossLabels[wave]||`⚠ ONDA ${wave} — BOSS!`):
    wave>1&&wave%5===1&&wave<=31?`ONDA ${wave} — ${MXWorld.names[campaignArenaForWave(wave)].toUpperCase()}`:`⚔ ONDA ${wave} ⚔`;
  ctx.fillStyle=isBossWave?(bossColors[wave]||'#ff4400'):wave===6?'#ff98b3':wave===11?'#a8e9ff':wave===16?'#ffcf7b':wave===21?'#ff8858':wave===26?'#8ff0e6':wave===31?'#e6b8ff':'#ddefff';
  ctx.fillText(label.replace(/^[^A-Z]+/,'').replace(/ ⚔$/,''),LW/2,92,span*2-18);
  if(typeof LunarArt!=='undefined'){
    for(const px of [LW/2-span+1,LW/2+span-12])LunarArt.paint(ctx,isBossWave?'cranio':'wave',px,82,ctx.fillStyle);
  }
  ctx.restore();
  ctx.textAlign='left';
}

function drawBossWarning(t){
  if(bossWarning<=0)return;
  bossWarning-=Math.min(50,globalThis.MXScene?.ms||16);
  const a=Math.min(1,bossWarning/600);
  const bwTexts={5:'💀 REI CADÁVER SE APROXIMA!',10:'🕷 ARACNE ANCESTRAL SE APROXIMA!',15:'❄ GIGANTE DE GELO SE APROXIMA!',20:'🪱 VERME DEVORADOR EMERGE!',25:'🔥 BALROG, O ARAUTO DESPERTA!',30:'🐉 A HIDRA TOMA O NAVIO!',35:'🐍 A MEDUSA DESCE DO TRONO!'};
  const bwColors={5:'#aabbff',10:'#888840',15:'#88ddff',20:'#c8a840',25:'#ff4400',30:'#6fe6dd',35:'#d79bff'};
  // No Modo Chefão a onda fica em 1: o aviso vinha genérico para todo chefe. Usa o da fila.
  const brB=typeof bossRushMode!=='undefined'&&bossRushMode?bossRushQueue[bossRushCurrent-1]:null;
  const bwLabel=brB?`${brB.name.toUpperCase()} SE APROXIMA!`:(bwTexts[wave]||'O CHEFE SE APROXIMA');
  const bwColor=brB?(BOSS_RUSH_ART[brB.id]?.color||'#ff4400'):(bwColors[wave]||'#ff4400');
  ctx.save(); ctx.globalAlpha=a;
  const hk=globalThis.VigilCanvas?.k||1,LW=W/hk;if(hk!==1)ctx.scale(hk,hk);
  ctx.fillStyle='rgba(40,0,0,0.7)'; ctx.fillRect(LW/2-160,106,320,27);
  ctx.fillStyle=bwColor; ctx.font=globalThis.VigilCanvas?.letra?.(ctx,11)||'11px monospace'; ctx.textAlign='center';
  ctx.fillText(bwLabel.replace(/^[^A-Z]+/,''),LW/2,125,298);
  ctx.restore(); ctx.textAlign='left';
}

// ─── Blizzard snow particle overlay ───
const snowParticles = Array.from({length:42},(_,i)=>({
  x:Math.random()*W, y:Math.random()*H,
  speed:12+Math.random()*23,
  drift:3+Math.random()*9,
  size:i%11===0?2:1,
  phase:Math.random()*Math.PI*2,
}));
function drawBlizzard(t){
  ctx.save(); ctx.globalAlpha=.46;
  for(const p of snowParticles){
    p.y+=(p.speed*0.016);
    p.x+=(p.drift*0.016)+Math.sin(t*.0012+p.phase)*.22;
    if(p.y>H+4){ p.y=-4; p.x=Math.random()*W; }
    if(p.x>W+4) p.x=-4;
    ctx.fillStyle='rgba(225,245,255,.78)';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.restore();
}
// ═══════════════════════════════════════════════════════
