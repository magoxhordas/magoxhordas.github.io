// HUB — Acampamento
// ══════════════════════════════════════════════
let hubRaf = null;
let hubPlayerX = 320, hubPlayerY = 200;
let hubPlayerDir = 'down', hubPlayerFrame = 0, hubPlayerTick = 0;

function goToHub(){
  if(raf){cancelAnimationFrame(raf);raf=null;}
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('camp');
  state = 'hub';
  hideAllScreens();
  document.getElementById('hub-screen').style.display = 'flex';
  const waveTxt = totalWavesSurvived>0?`${gamePixelIconHtml('sword',16)} ${totalWavesSurvived} ondas sobrevividas`:'Primeira expedição — boa sorte, herói!';
  const farmReady = farmCells.filter(c=>c.state==='ready').length;
  const buffTxt = activeCookingBuffs.length>0?` · ${gamePixelIconHtml('bowl',16)} ${activeCookingBuffs.length} bônus ativo(s)`:'';
  document.getElementById('hub-wave-info').innerHTML = `<span class="pixel-inline">${waveTxt}${farmReady>0?` · ${gamePixelIconHtml('wheat',16)} ${farmReady} pronta(s) para colher`:''}${buffTxt}</span>`;
  growFarm(0);
  hubPetLastNow=0;
  startHubLoop();
}

function startNewRun(){
  document.getElementById('hub-screen').style.display = 'none';
  if(hubRaf){cancelAnimationFrame(hubRaf);hubRaf=null;}
  openCampaignSetup();
}

function startHubLoop(){
  if(hubRaf) cancelAnimationFrame(hubRaf);
  const cv = document.getElementById('hub-canvas');
  if(!cv) return;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const CW=640, CH=280;

  function drawHub(ts){
    hubRaf = requestAnimationFrame(drawHub);
    if(state!=='hub') return;
    const now = Date.now();
    // Supersample dinâmico: casa a resolução interna com o tamanho exibido no monitor
    // (o código continua desenhando em 640×280 lógicos; nitidez sobe em telas grandes)
    const dispW = cv.clientWidth || CW;
    const factor = Math.max(1, Math.min(3, Math.round(dispW/CW)));
    if(cv.width !== CW*factor){ cv.width = CW*factor; cv.height = CH*factor; }
    c.setTransform(factor,0,0,factor,0,0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0,0,CW,CH);

    // ── Deep night sky ──
    const skyG=c.createLinearGradient(0,0,0,CH*0.58);
    skyG.addColorStop(0,'#0a0618'); skyG.addColorStop(0.45,'#150c2c'); skyG.addColorStop(0.8,'#1c1438'); skyG.addColorStop(1,'#14202e');
    c.fillStyle=skyG; c.fillRect(0,0,CW,CH*0.58);

    // ── Aurora bands ──
    const auroras=[[60,240,190,0],[150,90,255,1.4],[90,130,255,2.8]]; // HADES 2: teal + violeta
    for(const [r,g,b,phase] of auroras){
      const wy=Math.sin(now*0.0004+phase)*16;
      const y0=30+phase*18+wy;
      const ag=c.createLinearGradient(0,y0-16,0,y0+16);
      ag.addColorStop(0,'rgba(0,0,0,0)');
      ag.addColorStop(0.5,`rgba(${r},${g},${b},${0.07+0.03*Math.sin(now*0.0009+phase)})`);
      ag.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=ag;
      c.beginPath(); c.moveTo(0,y0);
      for(let x=0;x<=CW;x+=16){
        c.lineTo(x, y0+Math.sin(now*0.0005+x*0.02+phase)*7+Math.sin(now*0.0007+x*0.015)*5);
      }
      c.lineTo(CW,y0+30); c.lineTo(0,y0+30); c.closePath(); c.fill();
    }

    // ── Stars ──
    for(let i=0;i<70;i++){
      const sx=(i*173+71)%CW, sy=(i*97+13)%(CH*0.52);
      const blink=0.15+0.85*(Math.sin(now*0.0008+i*0.7)*0.5+0.5);
      c.globalAlpha=blink*(i%5===0?0.9:0.45);
      c.fillStyle=i%7===0?'#aaddff':i%5===0?'#ffeeaa':'#ffffff';
      const s=i%9===0?2:1; c.fillRect(Math.round(sx),Math.round(sy),s,s);
    }
    c.globalAlpha=1;

    // ── Shooting star ──
    const st=((now*0.00025)%1);
    if(st<0.15){
      const sx=CW*(0.1+((now*0.00001+0.3)%0.75)), sy=CH*0.04+st*CH*0.22;
      const len=50*(1-st/0.15);
      c.save(); c.globalAlpha=(1-st/0.15)*0.75;
      const sg=c.createLinearGradient(sx-len,sy-len*0.35,sx,sy);
      sg.addColorStop(0,'rgba(200,220,255,0)'); sg.addColorStop(1,'rgba(220,235,255,0.9)');
      c.strokeStyle=sg; c.lineWidth=1.5;
      c.beginPath(); c.moveTo(sx-len,sy-len*0.35); c.lineTo(sx,sy); c.stroke();
      c.restore();
    }

    // ── Lua crescente arcana ──
    const mx=540, my=52;
    const mg=c.createRadialGradient(mx,my,12,mx,my,55);
    mg.addColorStop(0,'rgba(255,230,150,0.20)'); mg.addColorStop(0.6,'rgba(180,160,255,0.08)'); mg.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=mg; c.fillRect(mx-56,my-56,112,112);
    // anéis rúnicos girando ao redor da lua
    c.save(); c.translate(mx,my); c.rotate(now*0.00012);
    c.strokeStyle='rgba(235,205,125,0.35)'; c.lineWidth=1; c.setLineDash([5,7]);
    c.beginPath(); c.arc(0,0,30,0,Math.PI*2); c.stroke();
    c.rotate(-now*0.00026); c.setLineDash([2,9]); c.strokeStyle='rgba(170,145,255,0.30)';
    c.beginPath(); c.arc(0,0,37,0,Math.PI*2); c.stroke();
    c.setLineDash([]); c.restore();
    // crescente dourado
    c.fillStyle='#ffe9b0'; c.beginPath(); c.arc(mx,my,20,0,Math.PI*2); c.fill();
    c.fillStyle='#0d0820'; c.beginPath(); c.arc(mx-8,my-3,17,0,Math.PI*2); c.fill();
    c.fillStyle='rgba(255,244,200,0.9)'; c.beginPath(); c.arc(mx+10,my+7,2.5,0,Math.PI*2); c.fill();
    // estrelinhas orbitando
    for(let k=0;k<3;k++){ const ka=now*0.0004+k*2.1, kr=45+k*4;
      const kx=mx+Math.cos(ka)*kr, ky=my+Math.sin(ka)*kr*0.6;
      c.globalAlpha=0.5+0.5*Math.sin(now*0.003+k); c.fillStyle='#ffe9b0';
      c.fillRect(Math.round(kx),Math.round(ky),2,2);
    }
    c.globalAlpha=1;

    // ── Distant mountains ──
    c.fillStyle='#130b26';
    const mpts=[[0,.52],[.07,.38],[.14,.44],[.21,.30],[.30,.40],[.38,.26],[.46,.36],[.54,.22],[.62,.34],[.70,.28],[.78,.40],[.86,.32],[.93,.42],[1,.52]];
    c.beginPath(); c.moveTo(0,CH*.52);
    for(const [mx2,my2] of mpts) c.lineTo(mx2*CW,my2*CH);
    c.lineTo(CW,CH*.52); c.closePath(); c.fill();

    // ── Closer hills ──
    c.fillStyle='#170e2b';
    c.beginPath(); c.moveTo(0,CH*.62);
    [[0,.62],[.12,.54],[.25,.58],[.38,.50],[.52,.56],[.65,.48],[.78,.55],[.9,.52],[1,.58]].forEach(([hx,hy])=>c.lineTo(hx*CW,hy*CH));
    c.lineTo(CW,CH); c.lineTo(0,CH); c.closePath(); c.fill();

    // ── Ground ──
    const gG=c.createLinearGradient(0,CH*.57,0,CH);
    gG.addColorStop(0,'#1d3028'); gG.addColorStop(0.3,'#15202c'); gG.addColorStop(1,'#0c0a1c');
    c.fillStyle=gG; c.fillRect(0,CH*.56,CW,CH);

    // ── Ground rim ──
    c.strokeStyle='#2f6a52'; c.lineWidth=2;
    c.beginPath();
    for(let x=0;x<=CW;x+=8) c.lineTo(x,CH*.57+Math.sin(x*0.08+now*0.0004)*2.5);
    c.stroke();

    // ── Stone path ──
    c.fillStyle='rgba(80,65,50,0.35)';
    c.beginPath(); c.ellipse(CW/2,CH*.76,200,22,0,0,Math.PI*2); c.fill();
    // Stone tiles on path
    for(let s=0;s<12;s++){
      const sx=140+s*30+(s%2?0:8), sy=Math.round(CH*.76)+(s%3-1)*5;
      c.fillStyle=['rgba(90,75,55,0.4)','rgba(70,58,42,0.35)','rgba(100,82,60,0.38)'][s%3];
      c.beginPath(); c.ellipse(sx,sy,11,5,0,0,Math.PI*2); c.fill();
    }

    // ── Círculo arcano da Encruzilhada (Hades 2) ──
    const ccx=CW/2, ccy=CH*0.76;
    c.save(); c.translate(ccx,ccy); c.scale(1,0.42);
    const spin=now*0.00025;
    c.rotate(spin);
    c.strokeStyle=`rgba(80,255,200,${0.20+0.08*Math.sin(now*0.002)})`; c.lineWidth=1.5;
    c.setLineDash([12,9]);
    c.beginPath(); c.arc(0,0,150,0,Math.PI*2); c.stroke();
    c.rotate(-spin*2.2); c.setLineDash([4,14]); c.strokeStyle='rgba(200,160,255,0.18)';
    c.beginPath(); c.arc(0,0,128,0,Math.PI*2); c.stroke();
    c.setLineDash([]);
    // glifos girando na borda
    c.rotate(spin*1.2);
    c.fillStyle='rgba(120,255,210,0.4)'; c.font='10px Courier New'; c.textAlign='center';
    const glyphs=['✦','◈','☾','✧','◇','☽','✦','◈'];
    for(let g2=0;g2<8;g2++){ const ga=g2*Math.PI/4;
      c.save(); c.translate(Math.cos(ga)*140,Math.sin(ga)*140); c.scale(1,1/0.42); c.fillText(glyphs[g2],0,3); c.restore();
    }
    c.restore(); c.textAlign='left';

    // ── Monólitos rúnicos nas bordas ──
    [[38,CH*0.66,16,36,0],[607,CH*0.70,13,30,1]].forEach(([sx2,sy2,w2,h2,mi])=>{
      c.fillStyle='rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(sx2,sy2+h2*0.5+3,w2*0.9,4,0,0,Math.PI*2); c.fill();
      c.fillStyle='#1a1430'; c.fillRect(sx2-w2/2-1,sy2-h2/2,w2+2,h2);
      c.fillStyle='#251c42'; c.fillRect(sx2-w2/2+1,sy2-h2/2+2,w2-2,h2-4);
      const rp=0.5+0.5*Math.sin(now*0.0018+mi*2.4);
      const rg=c.createRadialGradient(sx2,sy2,0,sx2,sy2,22);
      rg.addColorStop(0,`rgba(80,255,200,${0.12*rp})`); rg.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=rg; c.fillRect(sx2-22,sy2-22,44,44);
      c.fillStyle=`rgba(110,255,210,${0.35+0.45*rp})`; c.font='9px Courier New'; c.textAlign='center';
      c.fillText(mi?'ᛗ':'ᚱ', sx2, sy2-3); c.fillText(mi?'ᛟ':'ᚷ', sx2, sy2+8);
    });
    c.textAlign='left';

    // ── Campfire dynamic light affecting buildings ──
    const fireX=155, fireY=Math.round(CH*.73);
    const fireLight=c.createRadialGradient(fireX,fireY,0,fireX,fireY,120);
    fireLight.addColorStop(0,`rgba(70,255,200,${0.08+0.04*Math.sin(now*0.007)})`);
    fireLight.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=fireLight; c.fillRect(fireX-125,fireY-80,250,130);

    // ── Buildings ──
    drawHubTent(c, 75, Math.round(CH*.66));
    drawHubCampfire(c, 155, Math.round(CH*.73), now);
    drawHubFarmArea(c, 285, Math.round(CH*.68));
    drawHubKitchen(c, 400, Math.round(CH*.72), now);
    drawHubWorkshop(c, 480, Math.round(CH*.72), now);
    drawHubMerlin(c, 570, Math.round(CH*.66), now);
    drawHubArcher(c, 115, Math.round(CH*.70), now);
    drawHubSmith(c, 514, Math.round(CH*.72), now);
    for(let f=0;f<16;f++){
      const fx=60+((f*137+now*0.007*(f%2?1:-1))%(CW-100));
      const fy=CH*.60+18+((f*89+now*0.005*(f%3?1:-1))%90);
      const fa=0.25+0.75*Math.abs(Math.sin(now*0.003+f*0.9));
      c.globalAlpha=fa;
      const fg2=c.createRadialGradient(fx,fy,0,fx,fy,5);
      fg2.addColorStop(0,'rgba(180,255,120,0.9)'); fg2.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=fg2; c.fillRect(fx-5,fy-5,10,10);
      c.fillStyle='#ccff88'; c.fillRect(Math.round(fx),Math.round(fy),2,2);
    }
    c.globalAlpha=1;

    // ── Torches along path ──
    for(let t=0;t<4;t++){
      const tx=95+t*145, ty=Math.round(CH*.60)+4;
      const fl=0.7+0.3*Math.sin(now*0.009+t*1.9);
      const tg=c.createRadialGradient(tx,ty,0,tx,ty,15*fl);
      tg.addColorStop(0,`rgba(60,255,190,${fl*0.35})`); tg.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=tg; c.fillRect(tx-17,ty-17,34,34);
      c.fillStyle='#241a38'; c.fillRect(tx-2,ty-9,4,13);
      c.fillStyle=`rgba(30,${170+Math.floor(70*fl)},150,0.95)`; c.fillRect(tx-3,ty-15,6,7);
      c.fillStyle='rgba(170,255,225,0.9)'; c.fillRect(tx-2,ty-17,4,5);
    }

    // ── Animated grass ──
    for(let i=0;i<32;i++){
      const gx=(i*57+18)%610+12, gy=Math.round(CH*.57)+((i*19)%20);
      const sw=Math.sin(now*0.002+i*0.5)*1.5;
      c.strokeStyle=i%3===0?'#2a6048':'#1e4436'; c.lineWidth=1.5;
      c.beginPath(); c.moveTo(gx,gy+6); c.quadraticCurveTo(gx+sw,gy+2,gx+sw*1.5,gy-3); c.stroke();
      c.beginPath(); c.moveTo(gx+4,gy+5); c.quadraticCurveTo(gx+4+sw,gy+2,gx+4+sw*1.5,gy-2); c.stroke();
    }

    // ── Mist ──
    for(let m=0;m<4;m++){
      const mx3=((m*190+now*0.012*(m%2?1:-1)+m*50)%CW);
      c.globalAlpha=0.04+0.02*Math.sin(now*0.0006+m);
      const mg2=c.createRadialGradient(mx3,CH*.62,0,mx3,CH*.62,75);
      mg2.addColorStop(0,'rgba(160,130,230,0.5)'); mg2.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=mg2; c.fillRect(mx3-75,CH*.58,150,55);
    }
    c.globalAlpha=1;

    // ── Extras da cena (lago, lanternas, mural) — sempre visíveis ──
    drawHubExtras(c, now);
    // ── Active Pet ──
    if(activePetId && capturedPets[activePetId]){
      updateHubPet(now); drawHubPet(c, now);
    }
    // ── Player ──
    drawHubPlayer(c, hubPlayerX, hubPlayerY, now);
  }
  requestAnimationFrame(drawHub);
}

function drawHubTent(c, x, y){
  // Ground shadow
  c.fillStyle='rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x,y+22,36,8,0,0,Math.PI*2); c.fill();
  // Ropes
  c.strokeStyle='#7a5228'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x,y-22); c.lineTo(x-50,y+18); c.stroke();
  c.beginPath(); c.moveTo(x,y-22); c.lineTo(x+50,y+18); c.stroke();
  c.strokeStyle='#5a3a18'; c.lineWidth=1;
  c.beginPath(); c.moveTo(x,y-22); c.lineTo(x-50,y+18); c.stroke();
  // Tent back face (darker)
  c.fillStyle='#2e1a0a';
  c.beginPath(); c.moveTo(x-32,y+22); c.lineTo(x,y-22); c.lineTo(x+32,y+22); c.fill();
  // Main tent fabric — warm brown
  c.fillStyle='#5c3418'; c.beginPath(); c.moveTo(x-30,y+22); c.lineTo(x,y-20); c.lineTo(x+30,y+22); c.fill();
  // Weather-worn lighter stripe
  c.fillStyle='#7a4a22';
  c.beginPath(); c.moveTo(x-22,y+22); c.lineTo(x-6,y-12); c.lineTo(x+8,y-14); c.lineTo(x+24,y+22); c.fill();
  // Patched area
  c.fillStyle='#4a2a12'; c.beginPath(); c.moveTo(x+8,y+2); c.lineTo(x+20,y+0); c.lineTo(x+22,y+16); c.lineTo(x+10,y+18); c.fill();
  c.strokeStyle='#6a3c1c'; c.lineWidth=1;
  c.strokeRect(x+9,y+3,12,14);
  // Tent door — dark arch
  c.fillStyle='#1a0c06';
  c.beginPath(); c.moveTo(x-7,y+22); c.lineTo(x-7,y+8); c.arc(x,y+8,7,Math.PI,0); c.lineTo(x+7,y+22); c.fill();
  // Door frame rope
  c.strokeStyle='#8a5c28'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x-7,y+22); c.lineTo(x-7,y+8); c.arc(x,y+8,7,Math.PI,0); c.lineTo(x+7,y+22); c.stroke();
  // Tent peak pole tip
  c.fillStyle='#c8a060'; c.fillRect(x-1,y-25,2,6);
  // Stake pegs
  [[x-30,y+22],[x+30,y+22]].forEach(([sx,sy])=>{
    c.fillStyle='#5a3810'; c.fillRect(sx-1,sy,3,6);
    c.fillStyle='#8a5828'; c.fillRect(sx-1,sy,2,5);
  });
  // Label
  c.fillStyle='rgba(100,60,20,0.7)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('BARRACA',x,y+35); c.textAlign='left';
}

// ── NPC: Arqueiro treinando perto da barraca ──
function drawHubArcher(c, x, y, now){
  const bob=Math.sin(now*0.0025)*1.2;
  const cyc=(now%4200)/4200;                 // ciclo: mira -> dispara -> descansa
  const aiming=cyc<0.22, shooting=cyc>=0.22&&cyc<0.34;

  // Alvo de palha (a esquerda, na beira da cena)
  const tx2=36, ty2=Math.round(y+9);
  c.fillStyle='rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(tx2,ty2+13,10,3,0,0,Math.PI*2); c.fill();
  c.fillStyle='#4a3416'; c.fillRect(tx2-2,ty2+4,4,10);
  c.fillStyle='#c8a050'; c.beginPath(); c.arc(tx2,ty2,9,0,Math.PI*2); c.fill();
  c.fillStyle='#e8e0c8'; c.beginPath(); c.arc(tx2,ty2,6,0,Math.PI*2); c.fill();
  c.fillStyle='#a03024'; c.beginPath(); c.arc(tx2,ty2,3.5,0,Math.PI*2); c.fill();
  c.fillStyle='#f0e8d0'; c.beginPath(); c.arc(tx2,ty2,1.2,0,Math.PI*2); c.fill();
  // Flechas cravadas
  c.strokeStyle='#6a4a1c'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(tx2+2,ty2-2); c.lineTo(tx2+8,ty2-6); c.stroke();
  c.beginPath(); c.moveTo(tx2-1,ty2+3); c.lineTo(tx2+5,ty2+7); c.stroke();
  c.fillStyle='#3fae5a'; c.fillRect(tx2+7,ty2-8,3,3); c.fillRect(tx2+4,ty2+6,3,3);

  // Flecha voando
  if(shooting){
    const p=(cyc-0.22)/0.12;
    const ax=x-10+(tx2+6-(x-10))*p, ay=y+2+bob+(ty2-(y+2+bob))*p;
    c.strokeStyle='#8a6a2c'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(ax+7,ay+1); c.lineTo(ax,ay); c.stroke();
    c.fillStyle='#d8d8e0'; c.fillRect(ax-2,ay-1,3,2);
    if(p>0.88){ c.fillStyle='rgba(255,240,180,0.8)'; c.fillRect(tx2+3,ty2-2,4,4); }
  }

  // Sombra do arqueiro
  c.fillStyle='rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x,y+22,10,3.5,0,0,Math.PI*2); c.fill();
  // Botas + calca
  c.fillStyle='#2c1c0c'; c.fillRect(x-6,y+18+bob,5,5); c.fillRect(x+1,y+18+bob,5,5);
  c.fillStyle='#3e2a14'; c.fillRect(x-5,y+10+bob,4,9); c.fillRect(x+1,y+10+bob,4,9);
  // Tunica verde com contorno escuro
  c.fillStyle='#0d2c16'; c.fillRect(x-8,y-4+bob,16,16);
  c.fillStyle='#1d5c30'; c.fillRect(x-7,y-3+bob,14,14);
  c.fillStyle='#2e7a42'; c.fillRect(x-6,y-2+bob,8,12);
  // Cinto dourado
  c.fillStyle='#c8a04b'; c.fillRect(x-7,y+8+bob,14,2);
  // Aljava nas costas (penas verdes)
  c.fillStyle='#4a3014'; c.fillRect(x+5,y-8+bob,5,12);
  c.fillStyle='#3fae5a'; c.fillRect(x+6,y-11+bob,2,4); c.fillStyle='#2e8a46'; c.fillRect(x+8,y-10+bob,2,3);
  // Capuz verde — rosto sombreado com olhos claros
  c.fillStyle='#0d2c16'; c.beginPath(); c.arc(x-1,y-9+bob,8,0,Math.PI*2); c.fill();
  c.fillStyle='#1d5c30'; c.beginPath(); c.arc(x-1,y-10+bob,7,0,Math.PI*2); c.fill();
  c.fillStyle='#08140c'; c.beginPath(); c.arc(x-2,y-9+bob,5,0,Math.PI*2); c.fill();
  c.fillStyle='#bfe8c8'; c.fillRect(x-5,y-10+bob,2,2); c.fillRect(x-1,y-10+bob,2,2);
  // Ponta do capuz
  c.fillStyle='#1d5c30'; c.beginPath(); c.moveTo(x+3,y-15+bob); c.quadraticCurveTo(x+9,y-16+bob,x+10,y-11+bob); c.lineTo(x+5,y-11+bob); c.fill();

  // Arco (voltado pro alvo) + corda puxada quando mira
  const pull = aiming ? Math.min(1,cyc/0.18) : 0;
  c.strokeStyle='#6a4a1c'; c.lineWidth=2;
  c.beginPath(); c.arc(x-11,y-2+bob,9,Math.PI*0.55,Math.PI*1.45); c.stroke();
  c.strokeStyle='#d8d8c8'; c.lineWidth=0.8;
  const sx2=x-11+Math.cos(Math.PI*0.55)*9, sy2=y-2+bob+Math.sin(Math.PI*0.55)*9;
  const ex2=x-11+Math.cos(Math.PI*1.45)*9, ey2=y-2+bob+Math.sin(Math.PI*1.45)*9;
  c.beginPath(); c.moveTo(sx2,sy2); c.lineTo(x-11+pull*6,y-2+bob); c.lineTo(ex2,ey2); c.stroke();
  // Flecha encaixada durante a mira
  if(aiming&&pull>0.3){
    c.strokeStyle='#8a6a2c'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(x-11+pull*6,y-2+bob); c.lineTo(x-20,y-2+bob); c.stroke();
  }
  // Braco
  c.fillStyle='#1d5c30'; c.fillRect(x-8,y-1+bob,6,3);

}

// ── NPC: Ferreiro martelando perto da forja ──
function drawHubSmith(c, x, y, now){
  const sw=Math.sin(now*0.015);              // mesmo ritmo das faiscas da oficina
  const strike=Math.max(0,sw);               // 0=erguido, 1=golpe
  const hx=x-4, hy=y-8;                      // ombro (pivo do braco do martelo)

  // Sombra
  c.fillStyle='rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x,y+22,11,3.5,0,0,Math.PI*2); c.fill();
  // Metal incandescente sobre a bigorna (a bigorna fica a esquerda, na oficina)
  const heat=0.6+0.4*Math.sin(now*0.006);
  c.fillStyle='rgba(255,'+(120+Math.floor(80*heat))+',20,0.95)'; c.fillRect(x-32,y-13,10,3);
  const mg3=c.createRadialGradient(x-27,y-12,0,x-27,y-12,10);
  mg3.addColorStop(0,'rgba(255,160,40,'+(0.35*heat)+')'); mg3.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=mg3; c.fillRect(x-37,y-22,20,20);

  // Pernas + botas
  c.fillStyle='#2c1c0c'; c.fillRect(x-6,y+18,5,5); c.fillRect(x+1,y+18,5,5);
  c.fillStyle='#3a2a16'; c.fillRect(x-5,y+9,4,10); c.fillRect(x+1,y+9,4,10);
  // Corpo parrudo — camisa queimada + avental de couro
  c.fillStyle='#170e08'; c.fillRect(x-9,y-8,18,19);
  c.fillStyle='#6a3a20'; c.fillRect(x-8,y-7,16,17);
  c.fillStyle='#3a2414'; c.beginPath(); c.moveTo(x-6,y-6); c.lineTo(x+6,y-6); c.lineTo(x+8,y+10); c.lineTo(x-8,y+10); c.fill();
  c.fillStyle='#4a3020'; c.fillRect(x-6,y-5,12,4);
  // Fivela do avental
  c.fillStyle='#c8a04b'; c.fillRect(x-1,y-6,3,2);
  // Braco esquerdo segurando a peca (tenaz)
  c.fillStyle='#c08858'; c.fillRect(x-14,y-7,8,4);
  c.strokeStyle='#4a4a52'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x-14,y-5); c.lineTo(x-24,y-11); c.stroke();
  // Cabeca — careca com barba escura e bandana
  c.fillStyle='#c08858'; c.beginPath(); c.arc(x,y-14,7,0,Math.PI*2); c.fill();
  c.fillStyle='#a86a3c'; c.beginPath(); c.arc(x+2,y-15,5,0,Math.PI*2); c.fill();
  c.fillStyle='#2c1c10'; c.beginPath(); c.arc(x,y-11,5,0,Math.PI); c.fill();
  c.fillStyle='#7a2a1a'; c.fillRect(x-7,y-20,14,4);
  c.fillStyle='#9a3a24'; c.fillRect(x-7,y-20,14,2);
  // Olhos concentrados
  c.fillStyle='#ffe9b0'; c.fillRect(x-4,y-16,2,2); c.fillRect(x+1,y-16,2,2);

  // Braco do martelo — pivota do ombro: ergue e desce
  const ang=-2.2+strike*1.9;
  c.save(); c.translate(hx,hy); c.rotate(ang);
  c.fillStyle='#c08858'; c.fillRect(0,-2,13,4);
  c.fillStyle='#6a4a1c'; c.fillRect(12,-2,3,10);
  c.fillStyle='#2a2a32'; c.fillRect(9,6,9,6);
  c.fillStyle='#4a4a56'; c.fillRect(10,7,7,2);
  c.restore();
  // Impacto: clarao + faiscas extras no momento do golpe
  if(sw>0.82){
    c.fillStyle='rgba(255,230,150,0.85)'; c.fillRect(x-29,y-15,6,5);
    for(let sp2=0;sp2<3;sp2++){
      c.fillStyle=sp2%2?'#ffcc44':'#ff8822';
      c.fillRect(x-30+sp2*4, y-19-((now*0.05+sp2*7)%8), 2, 2);
    }
  }

}

function drawHubMerlin(c, x, y, now){
  // ── MERLIN v2: arquimago levitando sobre círculo arcano (Hades 2) ──
  const lev = Math.sin(now*0.0016)*3 - 5;          // levitação
  const pulse = 0.6+0.4*Math.sin(now*0.004);

  // Círculo arcano no chão
  c.save(); c.translate(x,y+26); c.scale(1,0.38);
  c.rotate(now*0.0008);
  c.strokeStyle=`rgba(80,255,200,${0.35+0.15*Math.sin(now*0.003)})`; c.lineWidth=1.5;
  c.setLineDash([8,6]); c.beginPath(); c.arc(0,0,26,0,Math.PI*2); c.stroke();
  c.rotate(-now*0.0017); c.setLineDash([3,9]); c.strokeStyle='rgba(200,160,255,0.3)';
  c.beginPath(); c.arc(0,0,19,0,Math.PI*2); c.stroke();
  c.setLineDash([]); c.restore();
  // Luz sob os pés
  const ug=c.createRadialGradient(x,y+24,0,x,y+24,24);
  ug.addColorStop(0,`rgba(90,255,210,${0.16*pulse})`); ug.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=ug; c.fillRect(x-24,y+8,48,28);

  const by = y + lev; // base do corpo levitando

  // Manto — índigo profundo com barra dourada
  c.fillStyle='#160c38';
  c.beginPath(); c.moveTo(x-13,by+20); c.quadraticCurveTo(x-16,by+2,x-13,by-8);
  c.lineTo(x+13,by-8); c.quadraticCurveTo(x+16,by+2,x+13,by+20);
  c.quadraticCurveTo(x+6,by+24,x,by+22); c.quadraticCurveTo(x-6,by+24,x-13,by+20); c.fill();
  c.fillStyle='#241458';
  c.beginPath(); c.moveTo(x-10,by+19); c.lineTo(x-9,by-6); c.lineTo(x+9,by-6); c.lineTo(x+10,by+19);
  c.quadraticCurveTo(x,by+22,x-10,by+19); c.fill();
  // Barra dourada do manto
  c.strokeStyle='rgba(240,208,128,0.75)'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x-12,by+18); c.quadraticCurveTo(x,by+22,x+12,by+18); c.stroke();
  // Estrelas cintilando no manto
  for(let st2=0;st2<3;st2++){
    c.globalAlpha=0.4+0.6*Math.abs(Math.sin(now*0.003+st2*1.7));
    c.fillStyle=st2%2?'#8fffd9':'#f0d080'; c.font='8px Arial'; c.textAlign='center';
    c.fillText('✦', x-6+st2*6, by+4+((st2*7)%12));
  }
  c.globalAlpha=1; c.textAlign='left';
  // Mangas largas — mão esquerda erguida com chama arcana
  c.fillStyle='#1c1048';
  c.beginPath(); c.moveTo(x-9,by-4); c.lineTo(x-20,by+4); c.lineTo(x-16,by+8); c.lineTo(x-7,by+2); c.fill();
  const hg=c.createRadialGradient(x-19,by+2,0,x-19,by+2,9);
  hg.addColorStop(0,`rgba(140,255,220,${0.85*pulse})`); hg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=hg; c.fillRect(x-28,by-7,18,18);
  c.fillStyle='#bfffe8'; c.beginPath(); c.arc(x-19,by+2,2.5,0,Math.PI*2); c.fill();

  // Barba longa em camadas, com leve balanço
  const sway=Math.sin(now*0.0022)*1.2;
  c.fillStyle='#ded8c4';
  c.beginPath(); c.moveTo(x-7,by-10); c.quadraticCurveTo(x-9+sway,by+2,x-4+sway,by+12);
  c.quadraticCurveTo(x+sway,by+15,x+4+sway,by+12); c.quadraticCurveTo(x+9+sway,by+2,x+7,by-10); c.fill();
  c.fillStyle='#f0ecdc';
  c.beginPath(); c.moveTo(x-5,by-8); c.quadraticCurveTo(x-6+sway,by+1,x-2+sway,by+9);
  c.quadraticCurveTo(x+1+sway,by+11,x+3+sway,by+8); c.quadraticCurveTo(x+6+sway,by,x+5,by-8); c.fill();
  // Bigode
  c.strokeStyle='#f0ecdc'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x-1,by-9); c.quadraticCurveTo(x-6,by-8,x-8,by-5); c.stroke();
  c.beginPath(); c.moveTo(x+1,by-9); c.quadraticCurveTo(x+6,by-8,x+8,by-5); c.stroke();

  // Rosto
  c.fillStyle='#c8a070'; c.beginPath(); c.arc(x,by-13,8,0,Math.PI*2); c.fill();
  // Olhos brilhando teal (sábio e arcano)
  c.fillStyle='#7dffd4'; c.fillRect(x-5,by-15,3,3); c.fillRect(x+2,by-15,3,3);
  c.fillStyle='#0a3a2c'; c.fillRect(x-4,by-14,2,2); c.fillRect(x+3,by-14,2,2);
  // Sobrancelhas fartas
  c.fillStyle='#e8e4d0'; c.fillRect(x-6,by-18,5,2); c.fillRect(x+2,by-18,5,2);

  // Chapéu alto com ponta curvada + faixa dourada + crescente
  c.fillStyle='#12083a';
  c.beginPath(); c.moveTo(x-12,by-19); c.quadraticCurveTo(x-4,by-38,x+2,by-44);
  c.quadraticCurveTo(x+12,by-50,x+14,by-42); c.quadraticCurveTo(x+8,by-42,x+6,by-36);
  c.quadraticCurveTo(x+10,by-28,x+12,by-19); c.fill();
  c.fillStyle='#1e1054'; c.beginPath(); c.ellipse(x,by-19,14,4,0,0,Math.PI*2); c.fill();
  c.fillStyle='rgba(240,208,128,0.9)'; c.fillRect(x-9,by-24,18,3);
  // Crescente dourado no chapéu
  c.fillStyle='#f0d080'; c.beginPath(); c.arc(x,by-30,4,0,Math.PI*2); c.fill();
  c.fillStyle='#12083a'; c.beginPath(); c.arc(x-2,by-31,3.4,0,Math.PI*2); c.fill();

  // Cajado lunar: haste torcida + crescente com orbe teal entre as pontas
  c.strokeStyle='#3a2a10'; c.lineWidth=3;
  c.beginPath(); c.moveTo(x+14,by-20); c.quadraticCurveTo(x+17,by,x+15,by+22); c.stroke();
  c.strokeStyle='#6a4a1c'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x+14,by-20); c.quadraticCurveTo(x+17,by,x+15,by+22); c.stroke();
  // Crescente do cajado
  c.strokeStyle='#f0d080'; c.lineWidth=2.5;
  c.beginPath(); c.arc(x+14,by-27,7,Math.PI*0.25,Math.PI*1.75); c.stroke();
  // Orbe entre os chifres
  const og=c.createRadialGradient(x+14,by-27,0,x+14,by-27,11);
  og.addColorStop(0,`rgba(120,255,215,${0.9*pulse})`);
  og.addColorStop(0.4,`rgba(40,200,160,${0.55*pulse})`);
  og.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=og; c.fillRect(x+3,by-38,22,22);
  c.fillStyle='#a8ffe0'; c.beginPath(); c.arc(x+14,by-27,4,0,Math.PI*2); c.fill();
  c.fillStyle='#eafff8'; c.beginPath(); c.arc(x+12.5,by-28.5,1.6,0,Math.PI*2); c.fill();

  // Grimório flutuante orbitando (páginas virando)
  const ga=now*0.0009; const gx=x-24+Math.cos(ga)*5, gy=by-2+Math.sin(ga*2)*4;
  c.fillStyle='#3a1c0c'; c.fillRect(gx-6,gy-4,12,9);
  c.fillStyle='#f0e8d0'; c.fillRect(gx-5,gy-3,10,7);
  c.strokeStyle='#b0a888'; c.lineWidth=0.7;
  c.beginPath(); c.moveTo(gx,gy-3); c.lineTo(gx,gy+4); c.stroke();
  if(Math.sin(now*0.006)>0.75){ c.fillStyle='rgba(140,255,220,0.5)'; c.fillRect(gx-5,gy-3,5,7); }

  // Partículas arcanas subindo
  for(let pp=0;pp<3;pp++){
    const pr=((now*0.0004)+pp*0.33)%1;
    c.globalAlpha=(1-pr)*0.7;
    c.fillStyle=pp%2?'#7dffd4':'#cfa8ff';
    c.fillRect(Math.round(x-10+pp*10+Math.sin(now*0.003+pp*2)*3), Math.round(by+14-pr*46), 2, 2);
  }
  c.globalAlpha=1;

  // Label
  c.fillStyle='rgba(120,230,190,0.8)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('MERLIN',x,y+38); c.textAlign='left';
  CampProgressionSystem.drawArtifacts(c,x,y,now);
}

function drawHubFarmArea(c, x, y){
  // Frame
  c.fillStyle='#2e1a06'; c.fillRect(x-64,y-4,128,68);
  c.fillStyle='#3e2410'; c.fillRect(x-62,y-2,124,64);
  // Soil cells
  for(let row=0;row<3;row++) for(let col=0;col<4;col++){
    const ci=['#4a2a14','#3e2210','#523018','#462814'][(row+col)%4];
    c.fillStyle=ci; c.fillRect(x-59+col*31,y+1+row*20,29,18);
    // Soil texture dots
    c.fillStyle='rgba(0,0,0,0.2)';
    for(let d=0;d<3;d++) c.fillRect(x-56+col*31+d*8,y+6+row*20,2,2);
  }
  // Fence posts
  [[x-63,y-3],[x+62,y-3]].forEach(([fx,fy])=>{
    c.fillStyle='#5a3810'; c.fillRect(fx,fy,4,70); c.fillStyle='#7a5020'; c.fillRect(fx+1,fy,2,68);
  });
  c.strokeStyle='#5a3810'; c.lineWidth=1.5;
  c.beginPath(); c.moveTo(x-63,y+20); c.lineTo(x+66,y+20); c.stroke();
  c.beginPath(); c.moveTo(x-63,y+45); c.lineTo(x+66,y+45); c.stroke();
  // Plants — show based on farm state
  const cells=farmCells.slice(0,12);
  cells.forEach((cell,i)=>{
    const col=i%4, row=Math.floor(i/4);
    const px=x-55+col*31, py=y+10+row*20;
    if(cell.state==='plowed'){
      // Furrows
      c.strokeStyle='#6a3a18'; c.lineWidth=1;
      for(let f=0;f<3;f++){ c.beginPath(); c.moveTo(px+f*8,py+4); c.lineTo(px+f*8,py+12); c.stroke(); }
    } else if(cell.state==='planted'){
      c.fillStyle='#4a8020'; c.fillRect(px+4,py+2,2,8);
      c.fillStyle='#5a9a28'; c.beginPath(); c.ellipse(px+5,py+1,3,3,0,0,Math.PI*2); c.fill();
    } else if(cell.state==='watered'){
      c.fillStyle='#3a7018'; c.fillRect(px+2,py+1,3,10);
      c.fillStyle='#60aa28'; c.beginPath(); c.ellipse(px+3,py,4,4,0,0,Math.PI*2); c.fill();
      c.fillStyle='#88cc40'; c.beginPath(); c.ellipse(px+6,py+3,3,3,0,0,Math.PI*2); c.fill();
    } else if(cell.state==='ready'){
      const icon = cell.seed==='semente_cogumelo_lua'?'🍄':cell.seed==='semente_raiz_sangue'?'🌺':'🌾';
      c.font='10px Arial'; c.textAlign='center'; c.fillText(icon,px+5,py+8); c.textAlign='left';
    }
  });
  // Label
  c.fillStyle='rgba(60,140,20,0.7)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('FAZENDINHA',x,y+72); c.textAlign='left';
}

function drawHubCampfire(c, x, y, now){
  const fr = Math.floor(now/80)%4;
  const fl = 0.6+0.4*Math.sin(now*0.007);
  // Dynamic light cast on ground
  const lg=c.createRadialGradient(x,y+5,0,x,y+5,55*fl);
  lg.addColorStop(0,`rgba(70,255,200,${0.18*fl})`);
  lg.addColorStop(0.4,`rgba(20,180,140,${0.08*fl})`);
  lg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=lg; c.fillRect(x-58,y-40,116,80);
  // Stones ring
  const stoneAngles=[0,0.6,1.1,1.6,2.1,2.7,3.3,3.8,4.4,5.0,5.6];
  stoneAngles.forEach(a=>{
    c.fillStyle=['#3a3030','#2e2828','#444040'][Math.floor(a*2)%3];
    c.beginPath(); c.ellipse(x+Math.cos(a)*13,y+8+Math.sin(a)*5,4,3,a,0,Math.PI*2); c.fill();
  });
  // Logs
  c.strokeStyle='#4a2808'; c.lineWidth=4;
  c.beginPath(); c.moveTo(x-10,y+6); c.lineTo(x+10,y+2); c.stroke();
  c.beginPath(); c.moveTo(x-8,y+8); c.lineTo(x+8,y-2); c.stroke();
  c.strokeStyle='#6a3a10'; c.lineWidth=3;
  c.beginPath(); c.moveTo(x-9,y+6); c.lineTo(x+9,y+2); c.stroke();
  // Embers
  c.fillStyle=`rgba(0,220,170,${0.7*fl})`; c.fillRect(x-6,y+2,3,3); c.fillRect(x+4,y+1,3,3);
  c.fillStyle=`rgba(150,255,220,${0.8*fl})`; c.fillRect(x-3,y+3,2,2); c.fillRect(x+2,y+2,2,2);
  // Flame layers
  const fw=[[14,14,fr*0.3,'#065a48'],[11,11,fr*0.25,'#0a8a68'],[9,9,fr*0.2,'#10b088'],[7,6,fr*0.15,'#2ad4a4'],[5,4,fr*0.1,'#7dffd4'],[3,3,fr*0.05,'#eafffa']];
  fw.forEach(([w,h,off,col])=>{
    const bk=Math.sin(now*0.009+off)*2;
    c.fillStyle=col; c.beginPath();
    c.moveTo(x-w/2,y+2); c.quadraticCurveTo(x+bk,y-h*0.5,x,y-h); c.quadraticCurveTo(x+bk+2,y-h*0.5,x+w/2,y+2); c.fill();
  });
  // Sparks
  for(let s=0;s<4;s++){
    const sp=(now*0.003+s*1.5)%1;
    const sx=x+(s-1.5)*6+Math.sin(now*0.01+s)*4;
    const sy=y-10-sp*30;
    c.globalAlpha=(1-sp)*0.9;
    c.fillStyle=sp<0.5?'#aaffe4':'#2ad4a4';
    c.fillRect(Math.round(sx),Math.round(sy),2,2);
  }
  c.globalAlpha=1;
  // Label
  c.fillStyle='rgba(90,230,190,0.85)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('FOGUEIRA',x,y+22); c.textAlign='left';
}

// New: Cozinha building
function drawHubKitchen(c, x, y, now){
  const smoke=Math.sin(now*0.004)*3;
  // Shadow
  c.fillStyle='rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x,y+25,30,6,0,0,Math.PI*2); c.fill();
  // Base platform
  c.fillStyle='#2a1804'; c.fillRect(x-28,y+12,56,14);
  c.fillStyle='#3a2408'; c.fillRect(x-26,y+10,52,10);
  // Pot/cauldron
  c.fillStyle='#1c1c1c'; c.beginPath(); c.ellipse(x,y+8,20,8,0,0,Math.PI*2); c.fill();
  c.fillStyle='#2a2a2a'; c.beginPath(); c.moveTo(x-18,y+4); c.lineTo(x-20,y+12); c.arc(x,y+12,20,Math.PI,0); c.lineTo(x+18,y+4); c.fill();
  c.fillStyle='#383838'; c.beginPath(); c.moveTo(x-16,y+4); c.lineTo(x-18,y+10); c.arc(x,y+10,18,Math.PI,0); c.lineTo(x+16,y+4); c.fill();
  // Bubbling potion inside
  const bc=`hsl(${(now*0.05)%360},70%,45%)`;
  c.fillStyle=bc; c.beginPath(); c.ellipse(x,y+4,15,5,0,0,Math.PI*2); c.fill();
  for(let b=0;b<3;b++){
    const bp=(now*0.003+b*1.2)%1;
    if(bp<0.5){ c.globalAlpha=0.8; c.fillStyle='#ffffff'; c.beginPath(); c.arc(x+(b-1)*7,y+3-bp*6,2,0,Math.PI*2); c.fill(); }
  }
  c.globalAlpha=1;
  // Cauldron handles
  c.strokeStyle='#444'; c.lineWidth=3;
  c.beginPath(); c.arc(x-17,y+6,4,Math.PI*0.8,Math.PI*1.8); c.stroke();
  c.beginPath(); c.arc(x+17,y+6,4,-Math.PI*0.8,-Math.PI*1.8); c.stroke();
  // Smoke puffs
  for(let s=0;s<3;s++){
    const sp=(now*0.002+s*0.8)%1;
    c.globalAlpha=(1-sp)*0.3;
    c.fillStyle='#aaaacc';
    c.beginPath(); c.arc(x+(s-1)*5+smoke,y-sp*18+smoke,3+sp*4,0,Math.PI*2); c.fill();
  }
  c.globalAlpha=1;
  // Fire under cauldron
  c.fillStyle='#ff4400'; c.fillRect(x-8,y+10,3,5); c.fillRect(x+5,y+10,3,5);
  c.fillStyle='#ffaa00'; c.fillRect(x-6,y+12,3,3); c.fillRect(x+3,y+12,3,3);
  // Label
  c.fillStyle='rgba(220,120,30,0.7)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('COZINHA',x,y+30); c.textAlign='left';
}

// New: Oficina building
function drawHubWorkshop(c, x, y, now){
  const spark=Math.sin(now*0.015);
  // Shadow
  c.fillStyle='rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x,y+28,34,7,0,0,Math.PI*2); c.fill();
  // Base stone
  c.fillStyle='#1a1624'; c.fillRect(x-30,y+10,60,18);
  c.fillStyle='#26203a'; c.fillRect(x-28,y+8,56,14);
  // Anvil body
  c.fillStyle='#1c1820'; c.fillRect(x-22,y-2,44,12);
  c.fillStyle='#2e2838'; c.fillRect(x-20,y-4,40,10);
  // Anvil horn
  c.fillStyle='#1c1820'; c.beginPath(); c.moveTo(x-22,y+2); c.lineTo(x-32,y+2); c.lineTo(x-28,y+8); c.lineTo(x-22,y+8); c.fill();
  // Anvil top
  c.fillStyle='#3a3448'; c.fillRect(x-20,y-6,40,6);
  c.fillStyle='#4a4460'; c.fillRect(x-18,y-6,36,3);
  // Hammer leaning against
  c.fillStyle='#5a3810'; c.save(); c.translate(x+18,y+2); c.rotate(-0.4);
  c.fillRect(-2,-20,4,28); c.restore();
  c.fillStyle='#2a2830'; c.save(); c.translate(x+18,y+2); c.rotate(-0.4);
  c.fillRect(-5,-22,10,8); c.restore();
  c.fillStyle='#3a3848'; c.save(); c.translate(x+18,y+2); c.rotate(-0.4);
  c.fillRect(-4,-21,8,6); c.restore();
  // Forge sparks
  if(spark>0.3){
    for(let s=0;s<4;s++){
      c.globalAlpha=spark*0.8; c.fillStyle=s%2?'#ffcc00':'#ff6600';
      c.fillRect(x-8+s*5,y-8+Math.sin(now*0.02+s)*4,2,2);
    }
  }
  c.globalAlpha=1;
  // Forge glow
  c.globalAlpha=0.15+0.1*Math.sin(now*0.006);
  const fg=c.createRadialGradient(x-20,y+5,0,x-20,y+5,30);
  fg.addColorStop(0,'rgba(255,120,0,0.6)'); fg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=fg; c.fillRect(x-50,y-15,60,40);
  c.globalAlpha=1;
  // Label
  c.fillStyle='rgba(140,100,220,0.7)'; c.font='bold 11px Courier New'; c.textAlign='center';
  c.fillText('OFICINA',x,y+32); c.textAlign='left';
}

function drawHubPlayer(c, x, y, now){
  // Shadow
  c.fillStyle='rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x,y+2,10,3,0,0,Math.PI*2); c.fill();
  const fi = Math.floor(now/350)%3;
  const classId=(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
  const visual=getHeroVisual(classId,'down',fi);
  const sprite=visual.sprite, pal=visual.pal;
  const PX2 = 2;
  for(let row=0;row<sprite.length;row++){
    const rowStr=sprite[row];
    for(let col=0;col<rowStr.length;col++){
      const ch=rowStr[col]; if(ch===' ') continue;
      const clr=pal[ch]; if(!clr) continue;
      c.fillStyle=clr; c.fillRect(x-14+col*PX2, y-30+row*PX2, PX2, PX2);
    }
  }
}


// ── Hub Pet Roaming ──
let hubPetLastNow = 0;

function updateHubPet(now){
  // Pet stays still — no update needed, position set in drawHubPet
  hubPetLastNow = now;
}

function drawHubPet(c, now){
  const id = activePetId;
  const def = PET_DEFS[id];

  // Pet stands right beside the player sprite
  // hubPlayerX/Y are set to 320,200 by default
  // The player is drawn at those exact coords in drawHubPlayer
  const px = hubPlayerX;
  const py = hubPlayerY;
  const x = Math.round(px + 28); // 28px to the right
  const y = Math.round(py);

  // Gentle idle bob
  const bob = Math.round(Math.sin(now*0.003)*2);

  // Shadow
  c.fillStyle='rgba(0,0,0,0.3)';
  c.beginPath(); c.ellipse(x, y+11, 9, 3, 0, 0, Math.PI*2); c.fill();

  // Glow
  c.save();
  c.globalAlpha=0.22+0.1*Math.sin(now*0.004);
  const pg=c.createRadialGradient(x,y+bob,0,x,y+bob,14);
  pg.addColorStop(0,def.color+'aa'); pg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=pg; c.fillRect(x-14,y-14+bob,28,28);
  c.globalAlpha=1;
  c.restore();

  // Draw sprite facing left (toward player)
  drawPetSprite(c, id, x, y+bob+((typeof PET_IMG_SETS!=='undefined'&&PET_IMG_SETS[id])
    ? (11-((typeof PET_FLIES!=='undefined'&&PET_FLIES[id])?PET_FLY_LIFT:0)) : 0), true, now);
}

// ════════════════════════════════════════════

// ── Extras do acampamento: aurora, estrela cadente, fumaça, lanternas, lago ──
function drawHubExtras(c, now){
  drawHubNewProps(c, now);
  // Aurora boreal suave no céu
  for(let b=0;b<3;b++){
    const ph=now*0.00012+b*2.1;
    c.save(); c.globalAlpha=0.05+0.03*Math.sin(now*0.001+b);
    const grad=c.createLinearGradient(0,10+b*16,640,40+b*20);
    grad.addColorStop(0,'rgba(80,255,180,0)');
    grad.addColorStop(0.5, b%2?'rgba(120,255,200,0.8)':'rgba(140,180,255,0.8)');
    grad.addColorStop(1,'rgba(80,255,180,0)');
    c.fillStyle=grad;
    c.beginPath();
    c.moveTo(0,26+b*14+Math.sin(ph)*6);
    for(let x=0;x<=640;x+=40) c.lineTo(x,26+b*14+Math.sin(ph+x*0.012)*8);
    for(let x=640;x>=0;x-=40) c.lineTo(x,44+b*14+Math.sin(ph+x*0.012+1)*8);
    c.closePath(); c.fill(); c.restore();
  }
  // Estrela cadente (a cada ~7s)
  const cyc=(now%7000)/7000;
  if(cyc<0.12){
    const sx=560-cyc*2600, sy=18+cyc*300;
    c.save(); c.globalAlpha=1-cyc/0.12;
    c.strokeStyle='#fffbe0'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(sx,sy); c.lineTo(sx+26,sy-9); c.stroke();
    c.fillStyle='#ffffff'; c.fillRect(sx-1,sy-1,3,3); c.restore();
  }
  // Fumaça da fogueira (sobe do centro-esquerda ~x300,y150)
  for(let p=0;p<5;p++){
    const pr=((now*0.00035)+p*0.2)%1;
    c.save(); c.globalAlpha=(1-pr)*0.16;
    c.fillStyle='#c8c8d0';
    c.beginPath(); c.arc(300+Math.sin(now*0.002+p*2)*7, 150-pr*66, 3+pr*7, 0, Math.PI*2); c.fill();
    c.restore();
  }
  // Lanternas nos cantos do caminho
  [[120,196],[520,196]].forEach(function(L,i){
    c.fillStyle='#3a2a10'; c.fillRect(L[0]-1,L[1]-22,3,22);
    const fl=0.75+0.25*Math.sin(now*0.008+i*3);
    const lg=c.createRadialGradient(L[0],L[1]-26,1,L[0],L[1]-26,15);
    lg.addColorStop(0,'rgba(255,190,80,'+(0.45*fl)+')'); lg.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=lg; c.fillRect(L[0]-15,L[1]-41,30,30);
    c.fillStyle='#ffcf6a'; c.fillRect(L[0]-3,L[1]-30,6,8);
    c.fillStyle='#7a4a14'; c.fillRect(L[0]-4,L[1]-32,8,2);
  });
  // Lago com pier (canto direito)
  c.save();
  const wob=Math.sin(now*0.0015)*1.5;
  const wg=c.createRadialGradient(575,246,4,575,246,52);
  wg.addColorStop(0,'#2a5a7a'); wg.addColorStop(0.8,'#1a3a54'); wg.addColorStop(1,'#12283c');
  c.fillStyle=wg;
  c.beginPath(); c.ellipse(575,246,58,22+wob*0.3,0,0,Math.PI*2); c.fill();
  // reflexo da lua na água
  c.globalAlpha=0.18+0.06*Math.sin(now*0.002);
  c.fillStyle='#e8f2c8';
  c.beginPath(); c.ellipse(585,242+wob*0.4,10,3,0,0,Math.PI*2); c.fill();
  c.globalAlpha=1;
  // ondinhas
  c.strokeStyle='rgba(140,200,230,0.25)'; c.lineWidth=1;
  for(let w=0;w<3;w++){
    c.beginPath(); c.ellipse(575,246,20+w*13+wob,7+w*5,0,0.2,Math.PI-0.2); c.stroke();
  }
  // pier de madeira
  c.fillStyle='#5a3a16'; c.fillRect(524,236,34,8);
  c.fillStyle='#6e4a1e'; c.fillRect(524,236,34,3);
  c.fillStyle='#3c2810'; c.fillRect(526,244,3,8); c.fillRect(551,244,3,8);
  c.restore();
}

// ═══ NOVAS FUNÇÕES DO ACAMPAMENTO ═══
// ── Mural de Recordes ──
function openRecordsPanel(){
  let el=document.getElementById('records-panel');
  if(el){ el.remove(); return; }
  const maxWave=SaveSystem.readText('mvh_max_wave','0');
  let kills=0; try{ const d=SaveSystem.readJSON('mvh_enemies',{}); for(const k in d) kills+=d[k]; }catch(e){}
  const pets=Object.keys(capturedPets||{}).filter(k=>capturedPets[k]).length;
  const lvls=(typeof petLevels!=='undefined')?Object.values(petLevels).reduce((a,b)=>a+(b||0),0):0;
  el=document.createElement('div');
  el.id='records-panel';
  el.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:120;'+
    'background:rgba(8,5,2,0.97);border:2px solid rgba(200,168,75,0.6);border-radius:8px;'+
    'padding:clamp(16px,4vw,26px) clamp(14px,6vw,40px);font-family:Courier New,monospace;text-align:center;'+
    'box-shadow:0 0 50px rgba(0,0,0,0.9), 0 0 24px rgba(200,168,75,0.15);'+
    'box-sizing:border-box;min-width:0;width:min(430px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow-y:auto;';
  el.innerHTML=`
    <div style="font-size:26px;color:#f0d080;letter-spacing:4px;font-weight:900;margin-bottom:2px;">🏆 MURAL DE RECORDES</div>
    <div style="font-size:12px;color:#6a5226;letter-spacing:3px;margin-bottom:18px;">— ✦ Feitos da Fortaleza ✦ —</div>
    ${[['⚔ Maior Onda',maxWave],['💀 Abates Totais',kills],['🪙 Moedas Atuais',totalCoins],['🐾 Pets Capturados',pets+' / 5'],['📈 Níveis de Pets',lvls]].map(([l,v])=>
      `<div style="display:flex;justify-content:space-between;gap:30px;padding:7px 0;border-bottom:1px solid rgba(200,168,75,0.12);">
        <span style="font-size:16px;color:#a08850;">${l}</span>
        <span style="font-size:18px;color:#f0d080;font-weight:bold;">${v}</span>
      </div>`).join('')}
    <button onclick="this.parentElement.remove()" style="margin-top:18px;background:rgba(30,20,6,0.95);border:1px solid rgba(200,168,75,0.5);border-radius:4px;padding:9px 30px;cursor:pointer;font-family:Courier New,monospace;font-size:14px;color:#c8a84b;letter-spacing:2px;">✖ FECHAR</button>`;
  document.body.appendChild(el);
}

// ── Props extras da cena (mural de recordes removido a pedido) ──
function drawHubNewProps(c, now){}
