// BACKGROUND
// ═══════════════════════════════════════════════════════
let currentArena = 'castle'; // 'crypt' | 'castle' | 'snow' | 'forest' | 'desert' | 'volcano'
// Combat landscapes use the world-sized pixel grid, including Boss Rush.
function buildBG(arenaType){
  currentArena=arenaType||'castle';
  if(currentArena!=='castle'){
    if(player)MXRun.enter(currentArena);
    if(typeof bossRushMode==='undefined'||!bossRushMode)globalThis.InimigosNormais?.aquecer?.(currentArena);
    return;
  }
  // Bootstrap only. This canvas is never stretched or tiled into a chapter.
  bgCanvas=document.createElement('canvas');bgCanvas.width=W;bgCanvas.height=H;
  const bc=bgCanvas.getContext('2d');bc.imageSmoothingEnabled=false;
  buildCastleBG(bc);
}

function buildDesertBG(bc){
  // Céu de crepúsculo quente
  const sky=bc.createLinearGradient(0,0,0,208);
  sky.addColorStop(0,'#2a1024'); sky.addColorStop(0.45,'#6a2a24'); sky.addColorStop(0.8,'#b8622a'); sky.addColorStop(1,'#d8883a');
  bc.fillStyle=sky; bc.fillRect(0,0,W,208);
  // Estrelas fracas no alto
  for(let i=0;i<28;i++){
    const sx=(i*103+23)%W, sy=(i*41)%70;
    bc.globalAlpha=0.25+((i*7)%8)/20;
    bc.fillStyle='#f2d8c0'; bc.fillRect(sx,sy,1,1);
  }
  bc.globalAlpha=1;
  // Sol poente enorme
  const sg=bc.createRadialGradient(150,160,8,150,160,80);
  sg.addColorStop(0,'rgba(255,190,90,0.7)'); sg.addColorStop(1,'rgba(0,0,0,0)');
  bc.fillStyle=sg; bc.fillRect(60,80,180,170);
  bc.fillStyle='#ffcc70'; bc.beginPath(); bc.arc(150,162,26,Math.PI,0); bc.fill();
  bc.fillStyle='#ffe0a0'; bc.beginPath(); bc.arc(150,162,18,Math.PI,0); bc.fill();
  // Pirâmides ao longe
  [[430,120,64],[520,90,90],[600,130,50]].forEach(([px2,ph,pw])=>{
    bc.fillStyle='#4a2418';
    bc.beginPath(); bc.moveTo(px2,208-ph); bc.lineTo(px2-pw,208); bc.lineTo(px2+pw,208); bc.closePath(); bc.fill();
    bc.fillStyle='#6a3a22';
    bc.beginPath(); bc.moveTo(px2,208-ph); bc.lineTo(px2+pw*0.55,208); bc.lineTo(px2+pw,208); bc.closePath(); bc.fill();
    bc.fillStyle='#8a542e'; bc.beginPath(); bc.moveTo(px2,208-ph); bc.lineTo(px2-6,208-ph+12); bc.lineTo(px2+6,208-ph+12); bc.closePath(); bc.fill();
  });
  // Dunas em camadas
  function dunes(color, baseY, amp, seed){
    bc.fillStyle=color;
    bc.beginPath(); bc.moveTo(0,baseY);
    for(let dx=0;dx<=W;dx+=26) bc.lineTo(dx,baseY - Math.abs(Math.sin(dx*0.011+seed))*amp);
    bc.lineTo(W,208); bc.lineTo(0,208); bc.closePath(); bc.fill();
  }
  dunes('#7a3c20',196,30,1.3);
  dunes('#9a5426',202,22,3.9);
  dunes('#b86e30',208,14,6.1);
  // Poeira/calor no horizonte
  const heat=bc.createLinearGradient(0,160,0,210);
  heat.addColorStop(0,'rgba(255,200,120,0)'); heat.addColorStop(1,'rgba(255,200,120,0.14)');
  bc.fillStyle=heat; bc.fillRect(0,160,W,50);
  // Chão de areia com padrão de placas suaves
  const gnd=bc.createLinearGradient(0,208,0,H);
  gnd.addColorStop(0,'#c88b42'); gnd.addColorStop(0.4,'#b87936'); gnd.addColorStop(1,'#98602a');
  bc.fillStyle=gnd; bc.fillRect(0,208,W,H-208);
  for(let ry=212; ry<H; ry+=22){
    const off=(ry/22)%2 ? 22 : 0;
    for(let rx=-22+off; rx<W; rx+=44){
      const j1=((rx*13+ry*7)%9), j2=((rx*5+ry*11)%7);
      const shade=((rx*17+ry*13)%4);
      bc.fillStyle=['#c68a40','#ba7c38','#b07434','#c2843c'][shade];
      bc.beginPath();
      if(bc.roundRect) bc.roundRect(rx+j2*0.5, ry+j1*0.4, 40-j2, 18-j1*0.5, 6); else bc.rect(rx+j2*0.5, ry+j1*0.4, 40-j2, 18-j1*0.5);
      bc.fill();
      bc.fillStyle='rgba(255,230,170,0.12)';
      bc.fillRect(rx+3, ry+1, 32-j2, 3);
    }
  }
  // Ondulações de areia
  bc.strokeStyle='rgba(120,70,30,0.3)'; bc.lineWidth=1.5;
  for(let i=0;i<10;i++){
    const wx=(i*83+30)%(W-60), wy=228+((i*57)%(H-268));
    bc.beginPath(); bc.moveTo(wx,wy);
    bc.quadraticCurveTo(wx+20,wy-4,wx+40,wy); bc.stroke();
  }
  // Ossadas e cactos
  for(let i=0;i<4;i++){
    const bx2=(i*151+70)%(W-60)+30, by2=250+((i*91)%(H-300));
    bc.strokeStyle='#e8d8b8'; bc.lineWidth=2.5;
    bc.beginPath(); bc.arc(bx2,by2,9,Math.PI*0.15,Math.PI*0.85); bc.stroke();
    bc.beginPath(); bc.arc(bx2,by2,6,Math.PI*0.2,Math.PI*0.8); bc.stroke();
  }
  for(let i=0;i<3;i++){
    const cx2=(i*191+120)%(W-50)+25, cy2=245+((i*113)%(H-300));
    bc.fillStyle='#3a5a20'; bc.fillRect(cx2-2,cy2-14,5,16);
    bc.fillRect(cx2-8,cy2-9,6,3); bc.fillRect(cx2-8,cy2-12,3,5);
    bc.fillRect(cx2+3,cy2-6,6,3); bc.fillRect(cx2+6,cy2-10,3,6);
    bc.fillStyle='#5a7a34'; bc.fillRect(cx2-1,cy2-13,2,14);
  }
  // Vinheta quente
  const vg=bc.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*0.85);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(30,5,0,0.36)');
  bc.fillStyle=vg; bc.fillRect(0,0,W,H);
}

// Desert obstacle: cracked bones/rocks
class DesertRock {
  constructor(x,y){ this.x=x; this.y=y; this.type='obstacle'; this.radius=14; this.dead=false; this.phase=Math.random()*Math.PI*2; }
  update(){}
  draw(t){
    // sprite pixel-art compartilhado com o modo dungeon (paleta arenosa do deserto)
    ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(this.x,this.y+7,14,4.5,0,0,Math.PI*2); ctx.fill();
    if(window.drawNodeSprite) window.drawNodeSprite(ctx,'rock','normal',this.x,this.y+9,2,
      {'D':'#4a2c10','M':'#7a4818','L':'#a06428','V':'#b89a4a','v':'#8a6a2a','X':'#331d08'});
  }
}

function buildForestBG(bc){
  // ── Céu noturno em camadas ──
  const sky=bc.createLinearGradient(0,0,0,208);
  sky.addColorStop(0,'#03140a'); sky.addColorStop(0.5,'#0a2412'); sky.addColorStop(1,'#123018');
  bc.fillStyle=sky; bc.fillRect(0,0,W,208);
  // Estrelas
  for(let i=0;i<70;i++){
    const sx=(i*97+31)%W, sy=(i*53)%130;
    bc.globalAlpha=0.25+((i*7)%10)/14;
    bc.fillStyle=i%6?'#cfe8d0':'#fffbe0';
    bc.fillRect(sx,sy,i%9===0?2:1,i%9===0?2:1);
  }
  bc.globalAlpha=1;
  // Lua com halo
  const mg=bc.createRadialGradient(560,52,4,560,52,60);
  mg.addColorStop(0,'rgba(220,245,200,0.5)'); mg.addColorStop(1,'rgba(0,0,0,0)');
  bc.fillStyle=mg; bc.fillRect(500,0,130,120);
  bc.fillStyle='#e8f2c8'; bc.beginPath(); bc.arc(560,52,16,0,Math.PI*2); bc.fill();
  bc.fillStyle='#0a2412'; bc.beginPath(); bc.arc(566,46,13,0,Math.PI*2); bc.fill();
  // ── Três camadas de árvores (profundidade) ──
  function treeLayer(color, baseY, hMin, hVar, wMin, step, seed){
    bc.fillStyle=color;
    for(let tx=-20; tx<W+30; tx+=step){
      const j=((tx*7+seed)%23), th=hMin+((tx*13+seed)%hVar), tw=wMin+j;
      const cx=tx+j;
      // pinheiro em 3 tiers
      for(let tier=0;tier<3;tier++){
        const ty=baseY-th+tier*th*0.3, tww=tw*(0.55+tier*0.28);
        bc.beginPath();
        bc.moveTo(cx,ty); bc.lineTo(cx-tww,ty+th*0.42); bc.lineTo(cx+tww,ty+th*0.42);
        bc.closePath(); bc.fill();
      }
      bc.fillRect(cx-2,baseY-8,4,10);
    }
  }
  treeLayer('#0c2c14',186,90,40,20,64,5);   // fundo — quase silhueta
  treeLayer('#123c1c',198,110,50,24,80,41);  // meio
  treeLayer('#1a4c24',210,130,45,28,100,17); // frente — mais claro
  // Névoa baixa entre as árvores
  const fog=bc.createLinearGradient(0,140,0,210);
  fog.addColorStop(0,'rgba(120,180,130,0)'); fog.addColorStop(1,'rgba(120,180,130,0.14)');
  bc.fillStyle=fog; bc.fillRect(0,140,W,70);
  // Vaga-lumes
  for(let i=0;i<26;i++){
    const fx=(i*61+13)%W, fy=140+((i*37)%64);
    bc.globalAlpha=0.35+((i*3)%6)/12;
    bc.fillStyle=i%3?'#d8ff70':'#a0ff90';
    bc.fillRect(fx,fy,2,2);
  }
  bc.globalAlpha=1;
  // ── Chão: musgo com textura orgânica (mantém a ideia dos "tijolos" como pedras) ──
  const gnd=bc.createLinearGradient(0,208,0,H);
  gnd.addColorStop(0,'#2a5424'); gnd.addColorStop(0.4,'#24481e'); gnd.addColorStop(1,'#1a3616');
  bc.fillStyle=gnd; bc.fillRect(0,208,W,H-208);
  // Pedras de musgo irregulares (grid orgânico)
  for(let ry=212; ry<H; ry+=22){
    const off=(ry/22)%2 ? 22 : 0;
    for(let rx=-22+off; rx<W; rx+=44){
      const j1=((rx*13+ry*7)%9), j2=((rx*5+ry*11)%7);
      const shade=((rx*17+ry*13)%5);
      bc.fillStyle=['#2e5a28','#2a5424','#264e20','#2f5f29','#28511f'][shade];
      bc.beginPath();
      if(bc.roundRect) bc.roundRect(rx+j2*0.5, ry+j1*0.4, 40-j2, 18-j1*0.5, 5);
      else bc.rect(rx+j2*0.5, ry+j1*0.4, 40-j2, 18-j1*0.5);
      bc.fill();
      // brilho superior sutil
      bc.fillStyle='rgba(160,220,140,0.07)';
      bc.fillRect(rx+3, ry+1, 32-j2, 3);
    }
  }
  // Tufos de grama e flores
  for(let i=0;i<90;i++){
    const gx=(i*71+9)%W, gy=220+((i*43)%(H-236));
    if(i%7===0){ bc.fillStyle=i%14?'#e05a4a':'#e8c860'; bc.fillRect(gx,gy,3,3); bc.fillStyle='#3a7030'; bc.fillRect(gx+1,gy+3,1,3); }
    else { bc.fillStyle=i%2?'#3f7a34':'#4a8c3c'; bc.fillRect(gx,gy,2,4); bc.fillRect(gx+3,gy+1,2,3); }
  }
  // Cogumelos decorativos
  for(let i=0;i<7;i++){
    const mx=(i*113+57)%(W-40)+20, my=236+((i*67)%(H-268));
    bc.fillStyle='#e8ddc8'; bc.fillRect(mx-1,my,3,5);
    bc.fillStyle='#c03828'; bc.beginPath(); bc.arc(mx,my,5,Math.PI,0); bc.fill();
    bc.fillStyle='#ffd8c8'; bc.fillRect(mx-2,my-3,2,2);
  }
  // Vinheta suave
  const vg=bc.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*0.85);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.34)');
  bc.fillStyle=vg; bc.fillRect(0,0,W,H);
}

function buildVolcanoBG(bc){
  // Céu infernal
  const sky=bc.createLinearGradient(0,0,0,208);
  sky.addColorStop(0,'#0c0304'); sky.addColorStop(0.5,'#2a0806'); sky.addColorStop(0.85,'#58140a'); sky.addColorStop(1,'#7a2410');
  bc.fillStyle=sky; bc.fillRect(0,0,W,208);
  // Nuvens de cinza iluminadas por baixo
  for(let i=0;i<7;i++){
    const nx=(i*109+40)%W, ny=24+((i*43)%70);
    bc.globalAlpha=0.20;
    bc.fillStyle=i%2?'#3a1210':'#2a0c0a';
    bc.beginPath(); bc.ellipse(nx,ny,52,13,0,0,Math.PI*2); bc.fill();
    bc.globalAlpha=0.10; bc.fillStyle='#ff6a20';
    bc.beginPath(); bc.ellipse(nx,ny+9,42,6,0,0,Math.PI*2); bc.fill();
  }
  bc.globalAlpha=1;
  // Vulcão central ao fundo com lava escorrendo
  bc.fillStyle='#1c0a08';
  bc.beginPath(); bc.moveTo(320,54); bc.lineTo(140,208); bc.lineTo(500,208); bc.closePath(); bc.fill();
  bc.fillStyle='#2a100c';
  bc.beginPath(); bc.moveTo(320,54); bc.lineTo(390,208); bc.lineTo(500,208); bc.closePath(); bc.fill();
  // Brilho da cratera
  const cg=bc.createRadialGradient(320,58,4,320,58,46);
  cg.addColorStop(0,'rgba(255,160,40,0.9)'); cg.addColorStop(1,'rgba(0,0,0,0)');
  bc.fillStyle=cg; bc.fillRect(274,14,92,90);
  bc.fillStyle='#ff9a30'; bc.beginPath(); bc.ellipse(320,58,18,6,0,0,Math.PI*2); bc.fill();
  // Rios de lava descendo o cone
  [[318,60,286,208],[324,62,352,208],[320,64,320,208]].forEach(([x1,y1,x2,y2],i)=>{
    const lw=3-i*0.5;
    bc.strokeStyle='#ff7a1a'; bc.lineWidth=lw+1.5;
    bc.beginPath(); bc.moveTo(x1,y1);
    bc.quadraticCurveTo((x1+x2)/2+(i-1)*24, (y1+y2)/2, x2, y2); bc.stroke();
    bc.strokeStyle='#ffd060'; bc.lineWidth=lw*0.5;
    bc.beginPath(); bc.moveTo(x1,y1);
    bc.quadraticCurveTo((x1+x2)/2+(i-1)*24, (y1+y2)/2, x2, y2); bc.stroke();
  });
  // Montes menores nas laterais
  [[60,120],[590,140]].forEach(([mx,mh])=>{
    bc.fillStyle='#160806';
    bc.beginPath(); bc.moveTo(mx,208-mh); bc.lineTo(mx-110,208); bc.lineTo(mx+110,208); bc.closePath(); bc.fill();
  });
  // Fulgor no horizonte
  const hg=bc.createLinearGradient(0,150,0,208);
  hg.addColorStop(0,'rgba(255,90,20,0)'); hg.addColorStop(1,'rgba(255,90,20,0.22)');
  bc.fillStyle=hg; bc.fillRect(0,150,W,58);
  // Chão de basalto com veias de lava
  const gnd=bc.createLinearGradient(0,208,0,H);
  gnd.addColorStop(0,'#3a1e16'); gnd.addColorStop(0.4,'#2e1610'); gnd.addColorStop(1,'#20100a');
  bc.fillStyle=gnd; bc.fillRect(0,208,W,H-208);
  for(let ry=212; ry<H; ry+=24){
    const off=(ry/24)%2 ? 24 : 0;
    for(let rx=-24+off; rx<W; rx+=48){
      const j1=((rx*13+ry*7)%9), j2=((rx*5+ry*11)%7);
      const shade=((rx*17+ry*13)%4);
      bc.fillStyle=['#42221a','#381c14','#301810','#3c2016'][shade];
      bc.beginPath();
      if(bc.roundRect) bc.roundRect(rx+j2*0.5, ry+j1*0.4, 44-j2, 20-j1*0.5, 4); else bc.rect(rx+j2*0.5, ry+j1*0.4, 44-j2, 20-j1*0.5);
      bc.fill();
      bc.fillStyle='rgba(255,140,60,0.06)';
      bc.fillRect(rx+3, ry+1, 36-j2, 3);
    }
  }
  // Veias de lava brilhando entre as placas
  for(let i=0;i<9;i++){
    const vx=(i*89+34)%(W-60), vy=222+((i*61)%(H-262));
    const vgrad=bc.createLinearGradient(vx,vy,vx+44,vy+8);
    vgrad.addColorStop(0,'rgba(255,120,20,0.0)');
    vgrad.addColorStop(0.5,'rgba(255,150,40,0.75)');
    vgrad.addColorStop(1,'rgba(255,120,20,0.0)');
    bc.strokeStyle=vgrad; bc.lineWidth=2.2;
    bc.beginPath(); bc.moveTo(vx,vy);
    bc.lineTo(vx+14,vy+6); bc.lineTo(vx+30,vy+2); bc.lineTo(vx+44,vy+8); bc.stroke();
  }
  // Pedras vulcânicas com brasa
  for(let i=0;i<5;i++){
    const px2=(i*137+80)%(W-40)+20, py2=248+((i*83)%(H-296));
    bc.fillStyle='#180a06'; bc.beginPath(); bc.ellipse(px2,py2,10,6,0,0,Math.PI*2); bc.fill();
    bc.fillStyle='#2c1208'; bc.beginPath(); bc.ellipse(px2-2,py2-2,7,4,0,0,Math.PI*2); bc.fill();
    bc.fillStyle='rgba(255,120,30,0.55)'; bc.fillRect(px2-1,py2,3,2);
  }
  // Vinheta
  const vg=bc.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*0.85);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.4)');
  bc.fillStyle=vg; bc.fillRect(0,0,W,H);
}

function buildCastleBG(bc) {
  // Sky gradient
  const sky=bc.createLinearGradient(0,0,0,195);
  sky.addColorStop(0,'#1a2535'); sky.addColorStop(0.7,'#2a3a55'); sky.addColorStop(1,'#3a4a68');
  bc.fillStyle=sky; bc.fillRect(0,0,W,195);

  // Cloud puffs
  bc.fillStyle='rgba(80,100,130,0.35)';
  [[55,16,80,16],[70,10,48,10],[345,22,95,15],[360,16,65,10],[495,12,88,15],[508,6,56,10]].forEach(([x,y,w,h])=>bc.fillRect(x,y,w,h));

  // Towers
  drawBGTower(bc, 0, 0, 128, 290);
  drawBGTower(bc, W-128, 0, 128, 290);

  // Back wall
  drawBGWall(bc);

  // Ground
  drawBGGround(bc);
}

function buildSnowBG(bc) {
  // Céu polar
  const sky=bc.createLinearGradient(0,0,0,208);
  sky.addColorStop(0,'#060d1c'); sky.addColorStop(0.55,'#102036'); sky.addColorStop(1,'#1c3048');
  bc.fillStyle=sky; bc.fillRect(0,0,W,208);
  // Estrelas geladas
  for(let i=0;i<60;i++){
    const sx=(i*89+17)%W, sy=(i*47)%120;
    bc.globalAlpha=0.3+((i*5)%9)/13;
    bc.fillStyle=i%5?'#cfe0f2':'#ffffff';
    bc.fillRect(sx,sy,i%8===0?2:1,i%8===0?2:1);
  }
  bc.globalAlpha=1;
  // Aurora boreal
  for(let b=0;b<3;b++){
    bc.globalAlpha=0.10+b*0.02;
    const ag=bc.createLinearGradient(0,20+b*18,W,60+b*22);
    ag.addColorStop(0,'rgba(60,255,180,0)');
    ag.addColorStop(0.5,b%2?'rgba(90,255,190,0.7)':'rgba(120,160,255,0.7)');
    ag.addColorStop(1,'rgba(60,255,180,0)');
    bc.fillStyle=ag;
    bc.beginPath(); bc.moveTo(0,30+b*16);
    for(let px2=0;px2<=W;px2+=32) bc.lineTo(px2,30+b*16+Math.sin(px2*0.014+b*2)*10);
    for(let px2=W;px2>=0;px2-=32) bc.lineTo(px2,52+b*16+Math.sin(px2*0.014+b*2+1)*10);
    bc.closePath(); bc.fill();
  }
  bc.globalAlpha=1;
  // Montanhas nevadas em 2 camadas
  function peaks(color, snowCol, baseY, hMin, hVar, step, seed){
    for(let mx=-30; mx<W+40; mx+=step){
      const j=((mx*11+seed)%29), mh=hMin+((mx*7+seed)%hVar), mw=step*0.75+j;
      bc.fillStyle=color;
      bc.beginPath(); bc.moveTo(mx+j,baseY-mh); bc.lineTo(mx+j-mw,baseY); bc.lineTo(mx+j+mw,baseY); bc.closePath(); bc.fill();
      bc.fillStyle=snowCol;
      bc.beginPath(); bc.moveTo(mx+j,baseY-mh); bc.lineTo(mx+j-mw*0.32,baseY-mh*0.58); bc.lineTo(mx+j+mw*0.32,baseY-mh*0.58); bc.closePath(); bc.fill();
    }
  }
  peaks('#1e3048','#5a7a9a',206,110,50,150,7);
  peaks('#2a4460','#a8c8e0',210,80,45,110,53);
  // Pinheiros nevados na frente
  bc.fillStyle='#16283e';
  for(let tx=-10;tx<W+20;tx+=92){
    const j=((tx*13)%21), th=54+((tx*7)%26);
    for(let tier=0;tier<3;tier++){
      const ty=208-th+tier*th*0.3, tw=(12+j*0.4)*(0.55+tier*0.3);
      bc.beginPath(); bc.moveTo(tx+j,ty); bc.lineTo(tx+j-tw,ty+th*0.42); bc.lineTo(tx+j+tw,ty+th*0.42); bc.closePath(); bc.fill();
      bc.fillStyle='#c8dcee';
      bc.beginPath(); bc.moveTo(tx+j,ty); bc.lineTo(tx+j-tw*0.5,ty+th*0.2); bc.lineTo(tx+j+tw*0.5,ty+th*0.2); bc.closePath(); bc.fill();
      bc.fillStyle='#16283e';
    }
  }
  // Névoa gelada no horizonte
  const fog=bc.createLinearGradient(0,150,0,210);
  fog.addColorStop(0,'rgba(180,210,240,0)'); fog.addColorStop(1,'rgba(180,210,240,0.16)');
  bc.fillStyle=fog; bc.fillRect(0,150,W,60);
  // Chão: placas de gelo
  const gnd=bc.createLinearGradient(0,208,0,H);
  gnd.addColorStop(0,'#9ab8d0'); gnd.addColorStop(0.4,'#84a4c0'); gnd.addColorStop(1,'#6a8aa8');
  bc.fillStyle=gnd; bc.fillRect(0,208,W,H-208);
  for(let ry=212; ry<H; ry+=24){
    const off=(ry/24)%2 ? 24 : 0;
    for(let rx=-24+off; rx<W; rx+=48){
      const j1=((rx*13+ry*7)%9), j2=((rx*5+ry*11)%7);
      const shade=((rx*17+ry*13)%4);
      bc.fillStyle=['#a4c2da','#94b2cc','#8caac6','#9cbad4'][shade];
      bc.beginPath();
      if(bc.roundRect) bc.roundRect(rx+j2*0.5, ry+j1*0.4, 44-j2, 20-j1*0.5, 5); else bc.rect(rx+j2*0.5, ry+j1*0.4, 44-j2, 20-j1*0.5);
      bc.fill();
      bc.fillStyle='rgba(255,255,255,0.25)';
      bc.fillRect(rx+3, ry+1, 36-j2, 3);
    }
  }
  // Rachaduras no gelo
  bc.strokeStyle='rgba(40,70,110,0.35)'; bc.lineWidth=1.5;
  for(let i=0;i<8;i++){
    const cx2=(i*97+40)%W, cy2=230+((i*67)%(H-260));
    bc.beginPath(); bc.moveTo(cx2,cy2); bc.lineTo(cx2+18,cy2+9); bc.lineTo(cx2+30,cy2+4); bc.stroke();
  }
  // Cristais de gelo decorativos
  for(let i=0;i<6;i++){
    const kx=(i*127+61)%(W-40)+20, ky=240+((i*79)%(H-280));
    bc.fillStyle='#3a6a9a'; bc.beginPath(); bc.moveTo(kx,ky); bc.lineTo(kx-5,ky+12); bc.lineTo(kx+5,ky+12); bc.closePath(); bc.fill();
    bc.fillStyle='#9ad0f2'; bc.beginPath(); bc.moveTo(kx,ky+2); bc.lineTo(kx-3,ky+11); bc.lineTo(kx+3,ky+11); bc.closePath(); bc.fill();
  }
  // Vinheta
  const vg=bc.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*0.85);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,10,30,0.32)');
  bc.fillStyle=vg; bc.fillRect(0,0,W,H);
}

function drawBGTower(bc,tx,ty,tw,th) {
  bc.fillStyle='#52525e'; bc.fillRect(tx,ty,tw,th);
  // Stone rows
  for(let row=0;row<Math.ceil(th/16);row++){
    for(let col=0;col<=Math.ceil(tw/26);col++){
      const off=(row%2)*13;
      const px2=tx+col*26-off, py=ty+row*16;
      if(px2+26<tx||px2>tx+tw||py>ty+th) continue;
      const ci=(row*5+col*7)%4;
      bc.fillStyle=['#575762','#4c4c58','#606072','#484850'][ci];
      const cx2=Math.max(tx,px2+1),cy=Math.max(ty,py+1);
      const cw=Math.min(tx+tw,px2+25)-cx2,ch=Math.min(ty+th,py+15)-cy;
      if(cw>0&&ch>0) bc.fillRect(cx2,cy,cw,ch);
      bc.fillStyle='#2e2e3a';
      if(py>=ty) bc.fillRect(Math.max(tx,px2),py,Math.min(tw,26),1);
      bc.fillRect(Math.max(tx,px2),Math.max(ty,py),1,Math.min(th,16));
    }
  }
  // Merlons
  for(let mx=tx+6;mx+17<=tx+tw-4;mx+=26){
    bc.fillStyle='#575762'; bc.fillRect(mx,ty,17,20);
    bc.fillStyle='#3a3a46'; bc.fillRect(mx,ty,17,1); bc.fillRect(mx,ty,1,20);
    bc.fillStyle='#484858'; bc.fillRect(mx+2,ty+2,13,16);
  }
  // Window
  const wx=tx+tw/2-6,wy=ty+th*0.35;
  bc.fillStyle='#0e0e18'; bc.fillRect(wx,wy,13,22);
  bc.beginPath(); bc.arc(tx+tw/2,wy,6,Math.PI,0); bc.fill();
  bc.strokeStyle='#7a7a88'; bc.lineWidth=2; bc.strokeRect(wx,wy,13,22);
  // Shadow edge
  const side=tx===0?'right':'left';
  const sg=bc.createLinearGradient(side==='right'?tx+tw-22:tx,0,side==='right'?tx+tw:tx+22,0);
  sg.addColorStop(0,'rgba(0,0,0,0)'); sg.addColorStop(1,'rgba(0,0,0,0.38)');
  bc.fillStyle=sg; bc.fillRect(side==='right'?tx+tw-22:tx,ty,22,th);
  // Static torches
  drawBGTorch(bc,tx+tw*0.3,ty+th*0.62);
  drawBGTorch(bc,tx+tw*0.7,ty+th*0.62);
}

function drawBGWall(bc) {
  const wT=38,wH=152,wL=126,wR=W-126;
  bc.fillStyle='#565664'; bc.fillRect(wL,wT,wR-wL,wH);
  for(let row=0;row<Math.ceil(wH/17);row++){
    for(let col=0;col<=Math.ceil((wR-wL)/30);col++){
      const off=(row%2)*15;
      const px2=wL+col*30-off,py=wT+row*17;
      if(px2+30<wL||px2>wR||py>wT+wH) continue;
      const ci=(row*6+col*4)%3;
      bc.fillStyle=['#5c5c6a','#525260','#646474'][ci];
      const cx2=Math.max(wL,px2+1),cy=Math.max(wT,py+1);
      const cw2=Math.min(wR,px2+29)-cx2,ch=Math.min(wT+wH,py+16)-cy;
      if(cw2>0&&ch>0) bc.fillRect(cx2,cy,cw2,ch);
      bc.fillStyle='#32323e';
      if(py>=wT){ bc.fillRect(Math.max(wL,px2),py,Math.min(wR-wL,30),1); bc.fillRect(Math.max(wL,px2),py,1,Math.min(wH,17)); }
    }
  }
  // Merlons
  for(let mx=wL+8;mx+21<=wR-6;mx+=32){
    bc.fillStyle='#565664'; bc.fillRect(mx,wT-22,21,22);
    bc.fillStyle='#32323e'; bc.fillRect(mx,wT-22,21,1); bc.fillRect(mx,wT-22,1,22);
    bc.fillStyle='#484858'; bc.fillRect(mx+2,wT-20,17,18);
  }
  // Gate
  const gW=90,gH=86,gX=W/2-gW/2,gY=wT+wH-gH+2;
  bc.fillStyle='#14101a';
  bc.beginPath(); bc.arc(W/2,gY+36,gW/2-2,Math.PI,0,false);
  bc.rect(gX+2,gY+36,gW-4,gH-36); bc.fill();
  const pW2=Math.floor((gW-8)/2);
  for(let si=0;si<2;si++){
    const bx=gX+4+si*(pW2+2);
    bc.fillStyle=si===0?'#5a3a12':'#4a3008'; bc.fillRect(bx,gY+36,pW2,gH-37);
    bc.fillStyle='#2a1804';
    for(let j=0;j<4;j++) bc.fillRect(bx,gY+40+j*12,pW2,2);
    bc.fillRect(bx+pW2/2,gY+36,2,gH-37);
  }
  bc.fillStyle='#2a1804'; bc.fillRect(W/2-1,gY+36,3,gH-36);
  bc.strokeStyle='#9a8860'; bc.lineWidth=5;
  bc.beginPath(); bc.arc(W/2,gY+36,gW/2+1,Math.PI,0,false); bc.stroke();
  bc.strokeStyle='#7a6840'; bc.lineWidth=3; bc.strokeRect(gX+2,gY+36,gW-4,gH-36);
  // Side stones
  for(let i=0;i<4;i++){
    bc.fillStyle=i%2?'#6a6a78':'#585866';
    bc.fillRect(gX-14,wT+42+i*18,14,17); bc.fillRect(gX+gW,wT+42+i*18,14,17);
  }
  drawBGTorch(bc,W/2-54,wT+wH-28); drawBGTorch(bc,W/2+44,wT+wH-28);
}

function drawBGTorch(bc,x,y){
  bc.fillStyle='#6a4a20'; bc.fillRect(x-2,y,5,14);
  bc.fillStyle='#505060'; bc.fillRect(x-5,y-4,11,6);
  bc.fillStyle='#992200'; bc.fillRect(x-4,y-12,9,8);
  bc.fillStyle='#cc4400'; bc.fillRect(x-3,y-14,7,6);
  bc.fillStyle='#ff7700'; bc.fillRect(x-2,y-16,5,5);
  bc.fillStyle='#ffaa00'; bc.fillRect(x-1,y-17,3,4);
}

function drawBGGround(bc){
  bc.fillStyle='#8a7050'; bc.fillRect(0,195,W,H-195);
  const tW=38,tH=19;
  for(let row=0;row*tH<H-195+tH;row++){
    for(let col=0;col*tW<W+tW;col++){
      const off=(row%2)*19;
      const x=col*tW-off,y=195+row*tH;
      if(y>H) continue;
      const ci=(row*7+col*3)%5;
      bc.fillStyle=['#8a7050','#927858','#7a6040','#8a7a52','#968862'][ci];
      bc.fillRect(x+1,y+1,tW-2,tH-2);
      bc.fillStyle='#5a4a2a';
      bc.fillRect(x,y,tW,1); bc.fillRect(x,y,1,tH);
    }
  }
  bc.fillStyle='#3a3028'; bc.fillRect(126,191,W-252,6);
  bc.fillStyle='#4a3a28'; bc.fillRect(128,192,W-256,4);
}

function drawCryptFlame(x,y,t,{color='amber',scale=1,phase=0}={}){
  const green=color==='green';
  const sway=(Math.sin(t*0.011+phase)+Math.sin(t*0.019+phase*1.7)*0.45)*2.2*scale;
  const pulse=0.88+Math.sin(t*0.008+phase)*0.08+Math.sin(t*0.021+phase)*0.04;
  const outer=green?'rgba(29,255,92,.46)':'rgba(255,91,8,.48)';
  const middle=green?'rgba(72,255,119,.84)':'rgba(255,153,20,.88)';
  const core=green?'rgba(205,255,185,.95)':'rgba(255,239,148,.96)';

  ctx.save();
  ctx.globalCompositeOperation='screen';
  const radius=(green?31:27)*scale*pulse;
  const glow=ctx.createRadialGradient(x,y,1,x,y,radius);
  glow.addColorStop(0,green?'rgba(63,255,104,.42)':'rgba(255,177,54,.45)');
  glow.addColorStop(.42,green?'rgba(9,198,70,.18)':'rgba(240,83,5,.16)');
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);

  ctx.fillStyle=outer;
  ctx.beginPath();
  ctx.moveTo(x-5*scale,y+6*scale);
  ctx.bezierCurveTo(x-7*scale,y-scale,x+sway-2*scale,y-9*scale,x+sway*.8,y-16*scale);
  ctx.bezierCurveTo(x+sway+5*scale,y-7*scale,x+7*scale,y-2*scale,x+5*scale,y+6*scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle=middle;
  ctx.beginPath();
  ctx.moveTo(x-3.2*scale,y+5*scale);
  ctx.quadraticCurveTo(x+sway*.55-2*scale,y-4*scale,x+sway*.62,y-11*scale);
  ctx.quadraticCurveTo(x+sway*.9+4*scale,y-3*scale,x+3.2*scale,y+5*scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle=core;
  ctx.beginPath();
  ctx.moveTo(x-1.7*scale,y+4*scale);
  ctx.quadraticCurveTo(x+sway*.25,y-2*scale,x+sway*.34,y-6.5*scale);
  ctx.quadraticCurveTo(x+2.4*scale,y-scale,x+1.7*scale,y+4*scale);
  ctx.closePath();
  ctx.fill();

  for(let i=0;i<3;i++){
    const age=(t*0.00028+phase*.17+i*.31)%1;
    const sparkX=x+Math.sin(age*8+phase+i)*5*scale+sway*.2;
    const sparkY=y-8*scale-age*18*scale;
    ctx.globalAlpha=Math.sin(age*Math.PI)*.58;
    ctx.fillStyle=green?'#79ff9c':'#ffd65b';
    ctx.fillRect(Math.round(sparkX),Math.round(sparkY),Math.max(1,scale*1.5),Math.max(1,scale*1.5));
  }
  ctx.restore();
}

function drawCryptAmbience(t){
  [
    // Coordenadas medidas diretamente na arte 1448×1086; cada base coincide com o suporte.
    [W*.354,H*.126,'amber',.38,1.1],
    [W*.653,H*.126,'amber',.38,2.9],
    [W*.327,H*.271,'amber',.66,.2],
    [W*.684,H*.270,'amber',.66,2.1],
    [W*.199,H*.322,'green',.72,.8],
    [W*.806,H*.323,'green',.72,2.8],
    [W*.434,H*.385,'green',.5,1.5],
    [W*.579,H*.387,'green',.5,3.5]
  ].forEach(([x,y,color,scale,phase])=>drawCryptFlame(x,y,t,{color,scale,phase}));

  // Névoa sobrenatural respirando no portão central da cripta.
  ctx.save();
  ctx.globalCompositeOperation='screen';
  const pulse=.82+.18*Math.sin(t*.0026);
  ctx.translate(W*.5,H*.414);
  ctx.scale(1.45,.62);
  const gateGlow=ctx.createRadialGradient(0,0,2,0,0,42*pulse);
  gateGlow.addColorStop(0,`rgba(32,255,92,${.24*pulse})`);
  gateGlow.addColorStop(.45,`rgba(4,176,65,${.13*pulse})`);
  gateGlow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=gateGlow;
  ctx.fillRect(-50,-50,100,100);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){
    const age=(t*.00013+i*.143)%1;
    const x=W*.5+Math.sin(age*7+i*1.8)*18*(1-age*.35);
    const y=H*.43-age*48;
    ctx.globalAlpha=Math.sin(age*Math.PI)*.22;
    ctx.fillStyle=i%2?'#38f179':'#0cad55';
    ctx.beginPath();ctx.arc(x,y,1.2+age*2.2,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function hauntedEyeVisibility(t,period,phase=0,brief=false){
  const p=((t+phase)%period)/period;
  if(brief){
    if(p<.58||p>.83) return 0;
    if((p>.66&&p<.69)||(p>.75&&p<.78)) return .08;
    return .92;
  }
  if(p>.7) return 0;
  if((p>.46&&p<.49)||(p>.57&&p<.605)) return .05;
  return .88;
}

function drawHauntedEyePair(x,y,t,{period=7600,phase=0,tree=false,scale=1}={}){
  const visibility=hauntedEyeVisibility(t,period,phase,tree);
  const gap=(tree?3.2:3.8)*scale;
  const eyeW=(tree?2.4:2.8)*scale;
  const eyeH=(tree?1.15:1.3)*scale;

  // Apaga os olhos pintados na arte durante o período oculto.
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=tree?'rgba(7,3,10,.92)':'rgba(0,0,2,.96)';
  ctx.beginPath();ctx.ellipse(x,y,(gap+eyeW+2)*scale,(eyeH+2.2)*scale,0,0,Math.PI*2);ctx.fill();
  if(visibility>.1){
    ctx.globalCompositeOperation='screen';
    const glow=ctx.createRadialGradient(x,y,0,x,y,12*scale);
    glow.addColorStop(0,`rgba(255,37,36,${.44*visibility})`);
    glow.addColorStop(.35,`rgba(185,0,38,${.22*visibility})`);
    glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-14*scale,y-10*scale,28*scale,20*scale);
    ctx.fillStyle=`rgba(255,46,42,${visibility})`;
    ctx.beginPath();ctx.ellipse(x-gap,y,eyeW,eyeH,-.18,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(x+gap,y,eyeW,eyeH,.18,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=`rgba(255,190,105,${visibility*.72})`;
    ctx.fillRect(Math.round(x-gap),Math.round(y),1,1);
    ctx.fillRect(Math.round(x+gap),Math.round(y),1,1);
  }
  ctx.restore();
}

function drawHauntedLantern(x,y,t,phase){
  const level=Math.floor((t/720+phase)%3);
  const levels=[.38,.62,.88];
  const strength=levels[level]*(.96+.04*Math.sin(t*.017+phase));
  ctx.save();
  ctx.globalCompositeOperation='screen';
  const radius=20+level*3;
  const glow=ctx.createRadialGradient(x,y,1,x,y,radius);
  glow.addColorStop(0,`rgba(255,75,48,${.58*strength})`);
  glow.addColorStop(.3,`rgba(223,7,35,${.32*strength})`);
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  ctx.fillStyle=`rgba(255,54,43,${.25+.45*strength})`;
  ctx.fillRect(Math.round(x-3),Math.round(y-5),6,10);
  ctx.fillStyle=`rgba(255,200,123,${.25+.55*strength})`;
  ctx.fillRect(Math.round(x-1),Math.round(y-3),2,5);
  ctx.restore();
}

function drawHauntedMushroomPulse(x,y,t,phase,scale=1){
  const pulse=.45+.35*(.5+.5*Math.sin(t*.0023+phase));
  ctx.save();
  ctx.globalCompositeOperation='screen';
  const radius=(7+5*pulse)*scale;
  const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
  glow.addColorStop(0,`rgba(255,38,54,${.2*pulse})`);
  glow.addColorStop(.5,`rgba(170,0,46,${.12*pulse})`);
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  ctx.globalAlpha=.18+.3*pulse;
  ctx.fillStyle='#ff4b55';
  ctx.beginPath();ctx.ellipse(x,y-1.6*scale,3.7*scale,1.8*scale,0,Math.PI,Math.PI*2);ctx.fill();
  ctx.restore();
}

function drawHauntedForestAmbience(t){
  // Sombras quase imperceptíveis atravessam a entrada da caverna.
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='rgba(0,0,4,.2)';
  for(let i=0;i<3;i++){
    const drift=Math.sin(t*.00018+i*2.3)*13;
    ctx.beginPath();
    ctx.ellipse(W*.5+drift+i*4-5,H*.365+i*6,24-i*3,49+i*5,.08*Math.sin(t*.00012+i),0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();

  [[W*.078,H*.254,0],[W*.328,H*.259,1.1],[W*.842,H*.291,2.2]]
    .forEach(([x,y,phase])=>drawHauntedLantern(x,y,t,phase));

  // Três grupos independentes dentro da caverna e dois rostos nas árvores.
  drawHauntedEyePair(W*.510,H*.326,t,{period:8200,phase:0,scale:.9});
  drawHauntedEyePair(W*.484,H*.359,t,{period:10300,phase:1800,scale:.68});
  drawHauntedEyePair(W*.534,H*.372,t,{period:9100,phase:3900,scale:.68});
  drawHauntedEyePair(W*.181,H*.322,t,{period:11700,phase:2100,tree:true,scale:1.05});
  drawHauntedEyePair(W*.899,H*.324,t,{period:13200,phase:6400,tree:true,scale:1.05});

  [
    [W*.231,H*.475,.2,.8],[W*.830,H*.586,1.7,1],
    [W*.079,H*.727,2.8,1.05],[W*.484,H*.752,4.1,.9],
    [W*.947,H*.658,5.4,.62],[W*.903,H*.533,3.2,.56]
  ].forEach(([x,y,phase,scale])=>drawHauntedMushroomPulse(x,y,t,phase,scale));

  // Partículas roxas e vermelhas orbitam a boca da caverna sem poluir a arena.
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<14;i++){
    const age=(t*.000055+i*.071)%1;
    const angle=i*2.399+t*.00012*(i%2?1:-1);
    const radius=16+age*52+(i%3)*5;
    const x=W*.5+Math.cos(angle)*radius;
    const y=H*.36+Math.sin(angle)*radius*.45-age*18;
    const alpha=Math.sin(age*Math.PI)*(.16+(i%4)*.025);
    ctx.globalAlpha=alpha;
    ctx.fillStyle=i%3===0?'#ff354d':'#b341d8';
    ctx.beginPath();ctx.arc(x,y,1+(i%3)*.45,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

const hauntedForestMotes=Array.from({length:16},(_,i)=>(
  {x:W*(.38+Math.random()*.24),y:H*(.26+Math.random()*.22),phase:i*.73+Math.random(),speed:.5+Math.random()*.8}
));

function drawHauntedForestMotes(t){
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<hauntedForestMotes.length;i++){
    const p=hauntedForestMotes[i];
    p.y-=p.speed*.016;
    p.x+=Math.sin(t*.0008+p.phase)*.045;
    if(p.y<H*.24){p.y=H*(.43+Math.random()*.06);p.x=W*(.38+Math.random()*.24);}
    ctx.globalAlpha=.12+.12*(.5+.5*Math.sin(t*.0016+p.phase));
    ctx.fillStyle=i%3===0?'#ff3349':'#b447d8';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),i%7===0?2:1,i%7===0?2:1);
  }
  ctx.restore();
}

function drawFrozenFlame(x,y,t,phase=0,scale=1){
  const sway=(Math.sin(t*.010+phase)+Math.sin(t*.023+phase*1.7)*.38)*2.1*scale;
  const pulse=.9+.07*Math.sin(t*.006+phase)+.03*Math.sin(t*.019+phase);
  ctx.save();
  ctx.globalCompositeOperation='screen';
  const radius=29*scale*pulse;
  const glow=ctx.createRadialGradient(x,y,1,x,y,radius);
  glow.addColorStop(0,'rgba(177,246,255,.56)');
  glow.addColorStop(.3,'rgba(34,184,255,.33)');
  glow.addColorStop(1,'rgba(0,35,96,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  ctx.fillStyle='rgba(23,148,255,.75)';
  ctx.beginPath();ctx.moveTo(x-5*scale,y+5*scale);
  ctx.bezierCurveTo(x-7*scale,y-scale,x+sway-2*scale,y-9*scale,x+sway*.8,y-17*scale);
  ctx.bezierCurveTo(x+sway+5*scale,y-7*scale,x+7*scale,y-2*scale,x+5*scale,y+5*scale);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(117,238,255,.9)';
  ctx.beginPath();ctx.moveTo(x-3*scale,y+4*scale);
  ctx.quadraticCurveTo(x+sway*.55-2*scale,y-4*scale,x+sway*.65,y-12*scale);
  ctx.quadraticCurveTo(x+sway+4*scale,y-2*scale,x+3*scale,y+4*scale);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(235,255,255,.96)';
  ctx.beginPath();ctx.moveTo(x-1.5*scale,y+3*scale);
  ctx.quadraticCurveTo(x+sway*.25,y-2*scale,x+sway*.3,y-7*scale);
  ctx.quadraticCurveTo(x+2*scale,y-scale,x+1.5*scale,y+3*scale);
  ctx.closePath();ctx.fill();
  for(let i=0;i<2;i++){
    const age=(t*.00022+phase*.13+i*.47)%1;
    ctx.globalAlpha=Math.sin(age*Math.PI)*.5;
    ctx.fillStyle='#aaf5ff';
    ctx.fillRect(Math.round(x+Math.sin(age*8+phase+i)*4*scale),Math.round(y-8*scale-age*16*scale),1.5*scale,1.5*scale);
  }
  ctx.restore();
}

function drawFrozenCastleAmbience(t){
  // As duas chamas coincidem com os suportes centrais da arte 2896x2172.
  drawFrozenFlame(W*.366,H*.325,t,.3,.9);
  drawFrozenFlame(W*.634,H*.320,t,2.4,.9);

  // Pulso muito discreto nos grandes conjuntos de cristais da fortaleza.
  ctx.save();ctx.globalCompositeOperation='screen';
  [
    [W*.070,H*.338,40,0],[W*.074,H*.462,29,1.2],[W*.147,H*.445,23,2.5],
    [W*.316,H*.371,20,3.1],[W*.365,H*.325,25,.7],[W*.634,H*.320,25,2.1],
    [W*.884,H*.464,31,4.2],[W*.952,H*.414,22,5.1]
  ].forEach(([x,y,radius,phase])=>{
    const pulse=.42+.18*(.5+.5*Math.sin(t*.0017+phase));
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,`rgba(117,235,255,${pulse*.36})`);
    glow.addColorStop(.45,`rgba(31,145,255,${pulse*.17})`);
    glow.addColorStop(1,'rgba(0,20,90,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  });

  // Reflexos da lua deslizam lentamente nas rachaduras do rio congelado.
  const drift=(Math.sin(t*.00024)+1)*.5;
  [
    [.10,.57,.29,.55,0],[.33,.63,.52,.61,1.4],[.57,.56,.78,.59,2.3],
    [.16,.75,.39,.72,3.2],[.50,.78,.70,.74,4.1],[.72,.88,.91,.84,5.2]
  ].forEach(([x1,y1,x2,y2,phase],i)=>{
    const alpha=.035+.04*(.5+.5*Math.sin(t*.0007+phase));
    const slide=(drift-.5)*(9+i%2*5);
    const g=ctx.createLinearGradient(W*x1+slide,H*y1,W*x2+slide,H*y2);
    g.addColorStop(0,'rgba(128,222,255,0)');
    g.addColorStop(.48,`rgba(184,239,255,${alpha})`);
    g.addColorStop(1,'rgba(128,222,255,0)');
    ctx.strokeStyle=g;ctx.lineWidth=i%3===0?2:1.2;
    ctx.beginPath();ctx.moveTo(W*x1+slide,H*y1);
    ctx.quadraticCurveTo(W*(x1+x2)*.5+slide,H*((y1+y2)*.5-.018),W*x2+slide,H*y2);ctx.stroke();
  });
  ctx.restore();
}

function drawVolcanicAbyssAmbience(t){
  ctx.save();

  // Miragem mínima entre o horizonte e o chão, redesenhada antes das entidades.
  if(bgCanvas){
    ctx.save();
    ctx.beginPath();ctx.rect(0,H*.16,W,H*.36);ctx.clip();
    ctx.globalAlpha=.075;
    for(let y=Math.round(H*.17);y<H*.52;y+=5){
      const offset=Math.sin(t*.00115+y*.19)*(.65+(y/H)*1.25);
      ctx.drawImage(bgCanvas,0,y,W,4,offset,y,W,4);
    }
    ctx.restore();
  }

  // Lava nas laterais: fluxos lentos e independentes seguem as bordas da arena.
  for(const side of [-1,1]){
    const edgeX=side<0?0:W;
    const dir=side<0?1:-1;
    ctx.save();
    ctx.beginPath();ctx.rect(side<0?0:W*.92,H*.37,W*.08,H*.3);ctx.clip();
    for(let lane=0;lane<3;lane++){
      const pulse=.24+.12*Math.sin(t*(.00072+lane*.00008)+lane*1.8+(side>0?1.1:0));
      const wave=Math.sin(t*.0011+lane*2.2)*2.4;
      ctx.strokeStyle=`rgba(255,${62+lane*24},8,${pulse})`;
      ctx.lineWidth=1+lane*.55;
      ctx.shadowColor='#ff2a00';ctx.shadowBlur=3+lane;
      ctx.beginPath();
      ctx.moveTo(edgeX+dir*2,H*(.42+lane*.035));
      ctx.bezierCurveTo(edgeX+dir*(18+wave),H*(.47+lane*.02),edgeX+dir*(34-wave),H*(.53+lane*.022),edgeX+dir*3,H*(.59+lane*.03));
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.shadowBlur=0;

  // Cristais rubros respiram em ciclos diferentes, sem piscar em sincronia.
  [
    [W*.165,H*.31,47,0,.00078],[W*.82,H*.33,45,2.1,.00063],[W*.055,H*.64,27,4.3,.00091]
  ].forEach(([x,y,r,phase,speed],index)=>{
    const pulse=.12+.11*(.5+.5*Math.sin(t*speed+phase));
    const flash=Math.max(0,Math.sin(t*.00019+phase*2.7)-.955)*(index===1?1.3:1.05);
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,`rgba(255,132,172,${pulse+flash})`);
    glow.addColorStop(.32,`rgba(255,24,92,${pulse*.72})`);
    glow.addColorStop(1,'rgba(255,0,40,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
  });

  // Fumaça lenta em várias profundidades ao redor do vulcão.
  [
    [.17,.36,60,1.1,.035],[.29,.29,52,2.6,.028],[.69,.31,58,4.2,.03],[.86,.37,66,5.4,.032]
  ].forEach(([nx,ny,r,phase,alpha])=>{
    const rise=(t*.0028+phase*19)%42;
    const x=W*nx+Math.sin(t*.00018+phase)*10;
    const y=H*ny-rise*.42;
    const smoke=ctx.createRadialGradient(x,y,2,x,y,r);
    smoke.addColorStop(0,`rgba(38,7,8,${alpha+.018})`);
    smoke.addColorStop(.55,`rgba(12,5,8,${alpha})`);
    smoke.addColorStop(1,'rgba(8,2,3,0)');
    ctx.fillStyle=smoke;ctx.fillRect(x-r,y-r*.65,r*2,r*1.3);
  });

  // A cratera permanece viva; uma erupção maior surge raramente e só no fundo.
  const eruptionCycle=(t%28600)/28600;
  const rareEruption=eruptionCycle<.052?Math.sin((eruptionCycle/.052)*Math.PI):0;
  const craterPulse=.14+.08*Math.sin(t*.00135);
  const craterX=W*.505,craterY=H*.155;
  const craterGlow=ctx.createRadialGradient(craterX,craterY,1,craterX,craterY,48+rareEruption*24);
  craterGlow.addColorStop(0,`rgba(255,224,80,${craterPulse+rareEruption*.21})`);
  craterGlow.addColorStop(.28,`rgba(255,62,5,${craterPulse*.8+rareEruption*.12})`);
  craterGlow.addColorStop(1,'rgba(120,0,0,0)');
  ctx.fillStyle=craterGlow;ctx.fillRect(craterX-76,craterY-74,152,126);
  if(rareEruption>0){
    ctx.globalAlpha=rareEruption*.45;
    for(let i=0;i<8;i++){
      const spread=(i-3.5)*6+Math.sin(t*.002+i)*4;
      const rise=14+(i%4)*7+rareEruption*22;
      ctx.fillStyle=i%3===0?'#ffd15c':'#ff4a12';
      ctx.fillRect(Math.round(craterX+spread),Math.round(craterY-rise),i%4===0?3:2,i%3===0?3:2);
    }
  }
  ctx.restore();
}

function drawAnimTorches(t){
  if(currentArena==='crypt'){ drawCryptAmbience(t); return; }
  if(currentArena==='forest'){ drawHauntedForestAmbience(t); return; }
  // A floresta já possui iluminação natural; tochas pertencem aos outros mapas.
  if(currentArena==='volcano'){ drawVolcanicAbyssAmbience(t); return; }
  if(currentArena==='desert') return;
  if(currentArena==='snow'){
    drawFrozenCastleAmbience(t);
    return;
  }
  const f1=0.8+0.2*Math.sin(t*0.008);
  const f2=0.8+0.2*Math.sin(t*0.011+1.5);
  [[W/2-54,154,f1],[W/2+44,154,f2],[128*0.3,290*0.62,0.6+0.12*Math.sin(t*0.009)],[128*0.7,290*0.62,0.6+0.12*Math.sin(t*0.013)],[W-128*0.7,290*0.62,0.6+0.12*Math.sin(t*0.01+1)],[W-128*0.3,290*0.62,0.6+0.12*Math.sin(t*0.012+2)]].forEach(([x,y,f])=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,30*f);
    g.addColorStop(0,`rgba(255,140,30,${0.62*f})`); g.addColorStop(0.4,`rgba(200,70,10,${0.22*f})`); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(x-32,y-32,64,64);
    const fr=Math.floor(t/85)%3;
    ctx.fillStyle='#cc3300'; ctx.fillRect(x-4,y-10-fr,9,7);
    ctx.fillStyle='#ff6600'; ctx.fillRect(x-3,y-13+(fr>>1),7,6);
    ctx.fillStyle='#ffaa00'; ctx.fillRect(x-2,y-16+fr%2,5,5);
    ctx.fillStyle='#ffdd44'; ctx.fillRect(x-1,y-18+fr,3,4);
  });
}

// ═══════════════════════════════════════════════════════
