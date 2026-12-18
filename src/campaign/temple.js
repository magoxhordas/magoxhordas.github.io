// TEMPLO — evento de descanso entre as ondas.
// 10% base chance, +5% per wave completed (max 80%)
// Appears once per run at most
// ═══════════════════════════════════════════════════════
let templeUsed=false;
let templeRafId=null;

function templeChance(){
  return Math.min(0.80, 0.10+(wave-1)*0.05);
}

function rollTemple(){
  if(templeUsed) return false;
  return Math.random()<templeChance();
}

function openTempleEvent(){
  state='temple';
  showScreen('temple-screen');
  const pct=Math.round(templeChance()*100);
  const el=document.getElementById('temple-chance-label');
  if(el) el.textContent=`Chance desta onda: ${pct}% · A fortuna sorriu para você!`;
  // Start animated campfire scene
  if(templeRafId) cancelAnimationFrame(templeRafId);
  drawTempleCampfire();
}

function drawTempleCampfire(){
  const cv=document.getElementById('temple-canvas');
  if(!cv||state!=='temple') return;
  const c=cv.getContext('2d');
  const CW=cv.width, CH=cv.height;
  const now=Date.now();

  // Night sky
  c.fillStyle='#030208'; c.fillRect(0,0,CW,CH);
  // Stars — deterministic pattern
  c.fillStyle='#ffffff';
  for(let i=0;i<55;i++){
    const sx=((i*137+43)%CW), sy=((i*89+11)%(CH-50));
    const blink=0.25+0.75*((Math.sin(now*0.001+i)*0.5+0.5));
    c.globalAlpha=blink*0.8; c.fillRect(sx,sy,i%5===0?2:1,i%5===0?2:1);
  }
  c.globalAlpha=1;

  // Moon
  c.fillStyle='rgba(200,210,240,0.9)'; c.beginPath(); c.arc(CW-55,38,16,0,Math.PI*2); c.fill();
  c.fillStyle='#030208'; c.beginPath(); c.arc(CW-48,35,13,0,Math.PI*2); c.fill();

  // Ground — stone tiles
  for(let row=0;row<4;row++){
    for(let col=0;col<14;col++){
      const off=(row%2)*18;
      const bx=col*38-off-4, by=CH-90+row*24;
      const shade=['#3a3028','#423830','#2e2418','#3a3228'][col%4];
      c.fillStyle=shade; c.fillRect(bx+1,by+1,36,22);
      c.fillStyle='#22180e'; c.fillRect(bx,by,38,1); c.fillRect(bx,by,1,23);
    }
  }

  // Ruined pillars (silhouette)
  [[55,10],[165,20],[335,15],[435,8]].forEach(([px,h])=>{
    c.fillStyle='#1a1418';
    c.fillRect(px,h,18,CH-90-h);
    c.fillStyle='#221a1c';
    c.fillRect(px+2,h,12,CH-90-h);
    // Broken top
    c.fillStyle='#2a2028'; c.fillRect(px-3,h,24,8);
  });
  // Arch remnants
  c.fillStyle='#1a1418'; c.fillRect(50,8,390,10);
  c.fillStyle='#221a1c'; c.fillRect(52,8,386,4);

  // ── Campfire ──
  const cx=CW/2, cy=CH-85;
  // Log pile
  c.fillStyle='#4a2808'; c.fillRect(cx-20,cy+10,40,10);
  c.fillStyle='#5a3410'; c.fillRect(cx-14,cy+14,28,6);
  c.fillStyle='#3a1e06'; c.fillRect(cx-22,cy+8,12,8);
  c.fillStyle='#3a1e06'; c.fillRect(cx+10,cy+8,12,8);
  // Stones around fire
  [[cx-24,cy+18],[cx+20,cy+18],[cx-10,cy+24],[cx+6,cy+24]].forEach(([rx,ry])=>{
    c.fillStyle='#504038'; c.fillRect(rx-5,ry-3,10,6);
    c.fillStyle='#60504a'; c.fillRect(rx-4,ry-5,8,4);
  });

  // Fire glow radial
  const flicker=0.82+0.18*Math.sin(now*0.009);
  const glow=c.createRadialGradient(cx,cy,0,cx,cy,62*flicker);
  glow.addColorStop(0,'rgba(255,160,30,0.95)');
  glow.addColorStop(0.25,'rgba(255,70,0,0.55)');
  glow.addColorStop(0.6,'rgba(180,30,0,0.18)');
  glow.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=glow; c.fillRect(cx-70,cy-65,140,115);

  // Flame pixels (animated)
  const fr=Math.floor(now/90)%4;
  const fc=[['#ff8800','#ffbb00','#ffee44'],['#ff6600','#ff9900','#ffcc22'],
             ['#ff7700','#ffaa00','#ffdd33'],['#ff5500','#ff8800','#ffcc00']][fr];
  // Central flame
  c.fillStyle=fc[0]; c.fillRect(cx-11,cy-5,22,18);
  c.fillStyle=fc[1]; c.fillRect(cx-8,cy-16,16,14);
  c.fillStyle=fc[2]; c.fillRect(cx-5,cy-24,10,12);
  c.fillStyle='#fff5aa'; c.fillRect(cx-3,cy-30,6,9);
  // Side flames
  c.fillStyle=fc[0]; c.fillRect(cx-18,cy,8,12); c.fillRect(cx+10,cy,8,12);
  c.fillStyle=fc[1]; c.fillRect(cx-15,cy-10,6,10); c.fillRect(cx+9,cy-10,6,10);
  // Ember sparks
  for(let i=0;i<6;i++){
    const sx=cx+Math.sin((now*0.002+i*1.1)*2.3)*18;
    const sy=cy-18-((now*0.04+i*18)%55);
    const sa=Math.max(0,1-((now*0.04+i*18)%55)/55);
    c.globalAlpha=sa*0.8; c.fillStyle=i%2===0?'#ffcc44':'#ff8822';
    c.fillRect(sx,sy,2,2);
  }
  c.globalAlpha=1;

  // Silhouette figure sitting by fire (player resting)
  const figX=cx+52, figY=cy+8;
  c.fillStyle='#150f08';
  // Body sitting
  c.fillRect(figX-5,figY-18,10,18);
  // Head
  c.beginPath(); c.arc(figX,figY-22,7,0,Math.PI*2); c.fill();
  // Legs folded
  c.fillRect(figX-12,figY,14,6);
  c.fillRect(figX-16,figY+4,8,5);
  // Arm holding staff/weapon
  c.fillRect(figX-8,figY-14,4,14);

  // Bottom text bar
  c.fillStyle='rgba(0,0,0,0.6)'; c.fillRect(0,CH-26,CW,26);
  c.fillStyle='#f0c060'; c.font='bold 10px Courier New'; c.textAlign='center';
  c.fillText('✦ Onda '+wave+' concluída — um templo apareceu no caminho ✦', CW/2, CH-10);
  c.textAlign='left';

  templeRafId=requestAnimationFrame(()=>drawTempleCampfire());
}

function templeChoose(choice){
  if(templeRafId){cancelAnimationFrame(templeRafId);templeRafId=null;}
  templeUsed=true;
  if(choice==='rest'){
    // Full heal, skip shop → next wave
    if(!player.dead) player.hp=player.maxHp;   // na dupla, o descanso nao levanta quem caiu
    if(gameMode===2&&player2&&!player2.dead) player2.hp=player2.maxHp;
    spawnLevelUpNotice(W/2,H/2,'⛩ Vida restaurada!',0);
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
    spawnLevelUpNotice(W/2,H/2,'✦ BÊNÇÃO CELESTIAL! PODER, AGILIDADE E FOCO',0);
    hideAllScreens();
    advWave(); waveAnnounce=1000; state='playing'; lastTs=null;
  } else {
    // Go to shop normally
    hideAllScreens();
    openShop();
  }
}
