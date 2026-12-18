// ═══════════════════════════════════════════════════════
// HP BAR
// ═══════════════════════════════════════════════════════
/* Ligada enquanto um chefe COBERTO pelo painel do topo se desenha. Os
   desenhos sao sequenciais, entao basta liga-la em volta da chamada: nada
   mais roda no meio. Serve para o chefe nao repetir sobre a propria cabeca
   a vida, o escudo e o nome que o painel ja' mostra. */
let bossHudCobrindo=false;

/* Desenha um chefe silenciando o proprio rotulo dele quando o painel do
   topo ja' cuida disso. */
function desenharChefe(chefe,t){
  if(typeof BossModifierSystem!=='undefined'&&BossModifierSystem.chefeOculto(chefe))return;
  const cobre=(typeof BossHUD!=='undefined')&&BossHUD.cobre(chefe);
  if(cobre) bossHudCobrindo=true;
  try{ MXActors.boss(ctx,chefe,t); chefe.draw(t); } finally { bossHudCobrindo=false; }
  drawEnemyStatusFx(chefe,t);
}

function drawHPBar(x,y,pct,w){
  if(bossHudCobrindo) return;
  ctx.fillStyle='#0a0a0a';ctx.fillRect(x-w/2-1,y-1,w+2,7);
  ctx.fillStyle='#550000';ctx.fillRect(x-w/2,y,w,5);
  ctx.fillStyle=pct>0.5?'#e4935a':pct>0.25?'#e3724f':'#ff433b';
  ctx.fillRect(x-w/2,y,Math.floor(w*pct),5);
  ctx.fillStyle='rgba(255,255,255,0.14)';ctx.fillRect(x-w/2,y,Math.floor(w*pct),2);
}

// ═══════════════════════════════════════════════════════
