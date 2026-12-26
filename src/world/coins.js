// ═══════════════════════════════════════════════════════
// COIN — serves as both currency AND XP (replaces old orbs)
// ═══════════════════════════════════════════════════════
/* O giro da moeda tem doze larguras. Cada uma é pintada uma vez, com o brilho, e guardada na
   escala da tela; o jogo só carimba. Antes cada moeda criava dois degradês por quadro. */
const MOEDA={LADO:28,GIROS:12,folha:null,escala:0};
function pintarMoeda(c,bx,by,spin){
  const wR=Math.max(0.18,spin)*7;
  const g=c.createRadialGradient(bx,by,0,bx,by,13);
  g.addColorStop(0,'rgba(255,214,40,0.55)'); g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g; c.fillRect(bx-13,by-13,26,26);
  // Borda escura + corpo em elipse
  c.fillStyle='#7a4e08';
  c.beginPath(); c.ellipse(bx,by,wR+1.4,8.2,0,0,Math.PI*2); c.fill();
  const face=c.createLinearGradient(bx,by-7,bx,by+7);
  face.addColorStop(0,'#ffe062'); face.addColorStop(0.5,'#f4c020'); face.addColorStop(1,'#c88a10');
  c.fillStyle=face;
  c.beginPath(); c.ellipse(bx,by,wR,7,0,0,Math.PI*2); c.fill();
  // Relevo interno + runa em pixel art (só de frente)
  if(spin>0.45){
    c.strokeStyle='rgba(122,78,8,0.75)'; c.lineWidth=1.1;
    c.beginPath(); c.ellipse(bx,by,wR*0.68,4.8,0,0,Math.PI*2); c.stroke();
    const runeW=Math.max(1,Math.min(2,Math.floor(wR*0.32)));
    const runeArm=Math.max(2,Math.min(5,Math.floor(wR*0.72)));
    c.fillStyle='#8a5a08';
    c.fillRect(Math.round(bx-runeW/2),Math.round(by-4),runeW,8);
    c.fillRect(Math.round(bx-runeArm),Math.round(by-runeW/2),runeArm*2,runeW);
  } else {
    // canto de brilho quando de lado (metal refletindo)
    c.fillStyle='rgba(255,246,190,0.9)';
    c.fillRect(bx-1,by-6,2,4);
  }
}
function folhaDeMoedas(escala){
  const {LADO,GIROS}=MOEDA;
  // O zoom de impacto mexe 1% na escala: não vale repintar por isso.
  if(MOEDA.folha&&Math.abs(MOEDA.escala-escala)<=escala*.03)return MOEDA.folha;
  const lado=Math.ceil(LADO*escala),el=document.createElement('canvas');
  el.width=lado*GIROS;el.height=lado;
  const c=el.getContext('2d');
  for(let i=0;i<GIROS;i++){
    c.setTransform(lado/LADO,0,0,lado/LADO,i*lado,0);
    pintarMoeda(c,LADO/2,LADO/2,i/(GIROS-1));
  }
  MOEDA.folha=el;MOEDA.escala=escala;
  return el;
}

class Coin {
  constructor(x,y,xpVal){
    this.x=x; this.y=y; this.xpVal=xpVal||1; this.radius=7;
    this.dead=false; this.phase=Math.random()*Math.PI*2;
    this.vy=-2.2-Math.random()*2; this.vx=(Math.random()-0.5)*2.5;
    this.settled=false; this.settleY=y;
  }
  update(){
    if(!this.settled){
      this.vy+=0.2; this.x+=this.vx; this.y+=this.vy;
      if(this.y>=this.settleY){ this.y=this.settleY; this.settled=true; }
    }
  }
  draw(t){
    const bob=this.settled?Math.sin(t*0.005+this.phase)*2.5:0;
    const bx=this.x, by=this.y+bob;
    // Moeda giratória: a largura oscila (efeito de rotação no eixo Y)
    const spin=Math.sin(t*0.006+this.phase);
    const escala=typeof document!=='undefined'&&ctx.getTransform?.().a;
    if(escala>0){
      const folha=folhaDeMoedas(escala),{LADO,GIROS}=MOEDA,lado=folha.height,liso=ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled=true;
      ctx.drawImage(folha,Math.round(Math.abs(spin)*(GIROS-1))*lado,0,lado,lado,bx-LADO/2,by-LADO/2,LADO,LADO);
      ctx.imageSmoothingEnabled=liso;
    } else pintarMoeda(ctx,bx,by,Math.abs(spin));
    // Faísca ocasional
    if(((t+this.phase*1000)%1400)<180){
      ctx.fillStyle='#fffbe0';
      ctx.fillRect(bx+4,by-7,2,2); ctx.fillRect(bx+5,by-6,1,1);
    }
  }
  // Called when player touches it — gives XP + triggers fly anim for currency
  collect(pl){
    if(this.dead) return;
    this.dead=true;
    globalThis.MXAmuletos?.moeda();
    // In coop: give XP to ALL living players equally (shared progression)
    const activePlayers=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
    for(const p of activePlayers){
      p.gainXP(this.xpVal);
    }
    // Fly animation to coin HUD
    const canvasEl=document.getElementById('canvas');
    const rect=canvasEl.getBoundingClientRect();
    const scaleX=rect.width/W;
    const scaleY=rect.height/H;
    const pt=MXCamera.screen(this);
    const screenX=rect.left+pt.x*scaleX,screenY=rect.top+pt.y*scaleY;
    spawnCoinFlyAnim(screenX, screenY);
    spawnParts(this.x,this.y,'#ffdd00',3,22);
  }
}

/* Quanto vale o XP em moeda nesta onda. A conta guarda a sobra: arredondar cada inimigo para
   cima fazia bichinho fraco render o dobro, e a loja do fim nunca acompanhava. */
let moedaSobra=0;
function valorEmMoedas(xp,mult=1){
  const d=(typeof DIFF!=='undefined'&&typeof difficulty!=='undefined')?(DIFF[difficulty]||DIFF.medium):null;
  const onda=typeof wave==='number'?Math.max(1,wave):1;
  const fator=Math.max(d?.coinFloor||0,(d?.coinFactor||.3)-(d?.coinWave||0)*(onda-1));
  return Math.max(0,xp||1)*fator*mult*(d?.coinMult||1)*(globalThis.MXDestino?.ouro||1);
}
function spawnCoin(x,y,xpVal){
  // Boss Rush has no currency economy. Keep the XP from defeated enemies/bosses,
  // but do not create coin pickups or add money to the run.
  if(typeof bossRushMode!=='undefined'&&bossRushMode){
    const xp=Math.max(1,xpVal||1);
    const activePlayers=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>p&&!p.dead);
    for(const p of activePlayers) p.gainXP(xp);
    return;
  }
  // Apply gold multiplier and difficulty coinMult
  const activePl = player;
  const mult = getCardGoldMult(activePl) * getCampaignShopGoldMult();
  // XP remains unchanged; currency uses its own, difficulty-aware economy curve.
  const exato=valorEmMoedas(xpVal||1,mult)+moedaSobra,coinVal=Math.floor(exato+1e-9);
  moedaSobra=exato-coinVal;
  const count = mult >= 2 ? 2 : 1;
  for(let i=0;i<count;i++){
    coins.push(new Coin(x+(Math.random()-0.5)*14, y, i===0?(xpVal||1):1));
  }
  totalCoins += coinVal;
  if(coinVal&&typeof RunStats!=='undefined')RunStats.recordCoins({playerIndex:0,amount:coinVal});
}
