// SISTEMA DE PESCA — Estilo Stardew Valley
// ═══════════════════════════════════════════════════════
const FISH_DEFS = [
  {id:'truta',      name:'Truta Arco-Íris', pixelIcon:'fish', rarity:'comum',    spd:1.1, sz:0.38, loc:'rio',      desc:'Peixe de rio comum usado na cozinha do acampamento.',      value:6,   use:'Truta com Ervas'},
  {id:'carpa',      name:'Carpa Dourada',   pixelIcon:'fish', rarity:'comum',    spd:0.8, sz:0.42, loc:'lago',     desc:'Peixe de lago de carne firme e dourada.',                  value:6,   use:'Carpa Dourada Assada'},
  {id:'perca',      name:'Perca Listrada',  pixelIcon:'fish', rarity:'comum',    spd:1.0, sz:0.40, loc:'qualquer', desc:'Ingrediente versátil encontrado em qualquer lago.',        value:5,   use:'Caldeirada de Perca'},
  {id:'enguia',     name:'Enguia Elétrica', pixelIcon:'fish', rarity:'incomum',  spd:1.9, sz:0.28, loc:'abismo',   desc:'Ainda estala depois de pescada. Ingrediente energizante.', value:14,  use:'Enguia Eletrificada'},
  {id:'bagre',      name:'Bagre-Sombra',    pixelIcon:'fish', rarity:'incomum',  spd:1.6, sz:0.33, loc:'noite',    desc:'Carne escura que absorve temperos e magia.',               value:16,  use:'Ensopado de Bagre-Sombra'},
  {id:'lampreia',   name:'Lampreia Antiga', pixelIcon:'fish', rarity:'incomum',  spd:2.0, sz:0.26, loc:'rio',      desc:'Ingrediente ancestral, rico e restaurador.',               value:20,  use:'Caldo de Lampreia Antiga'},
  {id:'lanterna',   name:'Peixe-Lanterna',  pixelIcon:'fish', rarity:'raro',     spd:2.3, sz:0.30, loc:'abismo',   desc:'Seu brilho permanece depois do preparo.',                  value:40,  use:'Peixe-Lanterna ao Molho Lunar'},
  {id:'fantasma',   name:'Peixe-Fantasma',  pixelIcon:'fish', rarity:'raro',     spd:2.6, sz:0.22, loc:'noite',    desc:'Ingrediente etéreo para receitas de grande mobilidade.',   value:45,  use:'Peixe-Fantasma Defumado'},
  {id:'dragao',     name:'Peixe-Dragão',    pixelIcon:'fish', rarity:'épico',    spd:2.9, sz:0.20, loc:'abismo',   desc:'Carne incandescente reservada a cozinheiros experientes.', value:90,  use:'Banquete do Peixe-Dragão'},
  {id:'celestial',  name:'Peixe Celestial', pixelIcon:'fish', rarity:'lendário', spd:3.0, sz:0.18, loc:'qualquer', desc:'Ingrediente lendário que concentra o poder das estrelas.', value:250, use:'Banquete Celestial'},
];

const FISH_RARITY_COL = {
  comum:'#aaaaaa', incomum:'#22dd66', raro:'#44aaff', épico:'#cc66ff', lendário:'#ffcc00'
};
const FISH_DIFFICULTY = {
  comum:    {label:'Fácil',         zone:0.85, speed:0.62, targetMin:700, targetMax:1150, gain:0.00130, loss:0.00024},
  incomum:  {label:'Moderado',      zone:0.72, speed:0.70, targetMin:520, targetMax:860,  gain:0.00112, loss:0.00036},
  raro:     {label:'Difícil',       zone:0.62, speed:0.78, targetMin:380, targetMax:680,  gain:0.00098, loss:0.00050},
  épico:    {label:'Muito difícil', zone:0.52, speed:0.84, targetMin:290, targetMax:520,  gain:0.00086, loss:0.00063},
  lendário: {label:'Lendário',      zone:0.44, speed:0.90, targetMin:235, targetMax:440,  gain:0.00078, loss:0.00074},
};
function _fishPixelPal(fish){
  return {B:FISH_RARITY_COL[fish?.rarity]||'#62bce8',W:'#e8f8ff'};
}
function _fishPixelHtml(fish,size=28){
  return gamePixelIconHtml(fish?.pixelIcon||'fish',size,_fishPixelPal(fish));
}
const FISH_LOC_INFO = {
  rio:    {pixelIcon:'river', label:'Rio',    fish:'Truta, Lampreia',  col:'#2255aa', bg:'rgba(10,30,80,0.92)'},
  lago:   {pixelIcon:'wave',  label:'Lago',   fish:'Carpa, Perca',     col:'#2288cc', bg:'rgba(5,25,60,0.92)'},
  abismo: {pixelIcon:'abyss', label:'Abismo', fish:'Lanterna, Dragão', col:'#5533aa', bg:'rgba(15,5,50,0.95)'},
  noite:  {pixelIcon:'moon',  label:'Noite',  fish:'Bagre, Fantasma',  col:'#443388', bg:'rgba(8,5,30,0.95)'},
};

let fishInventory = {};
try{ fishInventory=SaveSystem.readJSON('mvh_fish',{}); }catch(e){}
function saveFishInventory(){ SaveSystem.writeJSON('mvh_fish',fishInventory); }

let fishingState = null;

// ── CSS injection for fishing ──
(function injectFishCSS(){
  if(document.getElementById('fish-style')) return;
  const s = document.createElement('style');
  s.id = 'fish-style';
  s.textContent = `
  #fishing-overlay {
    position:fixed;top:0;left:0;right:0;bottom:0;z-index:200;
    background:rgba(0,0,0,0);transition:background .5s;
    display:flex;align-items:flex-end;justify-content:flex-end;padding-right:3vw;
    font-family:'Courier New',monospace;pointer-events:none;
  }
  #fishing-overlay.open { background:rgba(0,5,15,0.88);pointer-events:all; }
  /* Scene canvas — full screen */
  #fish-scene-canvas { position:absolute;top:0;left:0;right:0;bottom:0;width:100%;height:100%;image-rendering:pixelated; }
  /* Main fishing panel — bottom center */
  #fish-panel-wrap {
    --fish-panel-scale:1;
    position:relative;z-index:10;width:100%;max-width:680px;
    background:linear-gradient(180deg,rgba(4,12,28,0.0),rgba(4,12,28,0.97) 30%);
    padding:0 20px 18px;transform-origin:bottom center;
    transform:translateY(110%) scale(var(--fish-panel-scale));
    transition:transform .45s cubic-bezier(.22,.68,.4,1.1);
  }
  #fishing-overlay.open #fish-panel-wrap { transform:translateY(0) scale(var(--fish-panel-scale)); }
  /* Location selector */
  #fish-loc-grid {
    display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;
  }
  .fish-loc-btn {
    background:rgba(8,20,50,0.92);border:1px solid rgba(40,100,200,0.35);
    border-radius:6px;padding:12px 8px;cursor:pointer;text-align:center;
    font-family:'Courier New',monospace;transition:all .18s;position:relative;overflow:hidden;
  }
  .fish-loc-btn::before { content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent);transition:left .3s; }
  .fish-loc-btn:hover::before { left:100%; }
  .fish-loc-btn:hover { border-color:rgba(80,180,255,0.7);transform:translateY(-3px);box-shadow:0 6px 18px rgba(0,0,0,0.5); }
  .fish-loc-btn.active { border-color:rgba(80,200,255,0.8);box-shadow:0 0 14px rgba(40,160,255,0.25); }
  .flb-icon { min-height:30px;margin-bottom:5px;display:flex;align-items:center;justify-content:center; }
  .flb-label { font-size:17px;font-weight:bold;letter-spacing:1px;display:block;margin-bottom:2px; }
  .flb-fish { font-size:11.5px;letter-spacing:.5px;display:block;opacity:0.95; }
  /* Fish inventory row */
  #fish-inv-row { display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;min-height:32px;align-items:center; }
  .fish-chip {
    background:rgba(5,14,35,0.95);border:1px solid;border-radius:4px;
    padding:4px 9px;font-size:13px;cursor:default;
    display:flex;align-items:center;gap:5px;transition:transform .15s;
  }
  .fish-chip:hover { transform:translateY(-1px); }
  /* Status bar */
  #fish-status {
    height:44px;display:flex;align-items:center;justify-content:center;
    font-size:20px;letter-spacing:2px;color:#88ccff;margin-bottom:10px;
  }
  /* Minigame layout */
  #fish-mg-wrap { display:flex;align-items:center;gap:20px;justify-content:center; }
  #fish-mg-left { text-align:center; }
  #fish-mg-canvas { display:block;border-radius:6px;image-rendering:pixelated;cursor:none; }
  #fish-mg-info { text-align:left;max-width:200px; }
  /* Progress bar */
  #fish-prog-wrap {
    width:100%;height:12px;background:rgba(0,0,0,0.6);
    border:1px solid rgba(255,255,255,0.08);border-radius:6px;overflow:hidden;margin-top:10px;
  }
  #fish-prog-bar {
    height:100%;background:linear-gradient(90deg,#1a8830,#33dd66);
    border-radius:6px;width:0%;transition:none;
    box-shadow:0 0 8px rgba(40,200,80,0.5);
  }
  /* Touch button for mobile */
  #fish-touch-btn {
    width:100%;padding:16px;margin-top:10px;
    background:rgba(30,80,160,0.8);border:2px solid rgba(60,150,255,0.6);
    border-radius:6px;color:#88ddff;font-family:'Courier New',monospace;
    font-size:20px;letter-spacing:2px;cursor:pointer;
    display:none;text-transform:uppercase;
  }
  @media (hover:none) { #fish-touch-btn { display:block; } }
  @media (min-width:901px) {
    #fishing-overlay { align-items:flex-end;justify-content:flex-end;padding-right:0; }
    #fish-panel-wrap {
      --fish-panel-scale:1;
      transform-origin:bottom right;
      margin:0 2vw 2vh 0;
    }
  }
  @media (max-width:900px) {
    #fishing-overlay { justify-content:center;padding-right:0; }
  }
  @media (max-width:767px) {
    #fishing-overlay {
      justify-content:center;padding-right:0;
      padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0)
        env(safe-area-inset-bottom,0) env(safe-area-inset-left,0);
    }
    #fish-panel-wrap {
      width:100%;max-width:100%;max-height:calc(100dvh - env(safe-area-inset-top,0) - env(safe-area-inset-bottom,0));
      overflow-y:auto;overscroll-behavior:contain;
      padding:10px max(10px,env(safe-area-inset-right,0))
        max(10px,env(safe-area-inset-bottom,0)) max(10px,env(safe-area-inset-left,0));
      background:linear-gradient(180deg,rgba(4,12,28,0.82),rgba(4,12,28,0.98) 24%);
    }
    #fish-loc-grid { grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px; }
    .fish-loc-btn { min-width:0;min-height:44px;padding:8px 6px; }
    .flb-icon { font-size:22px;margin-bottom:2px; }
    .flb-label { font-size:14px; }
    .flb-fish { font-size:10px;overflow-wrap:anywhere; }
    #fish-inv-row { margin-bottom:7px;max-height:76px;overflow-y:auto; }
    .fish-chip { font-size:11px;padding:3px 6px; }
    #fish-status { min-height:40px;height:auto;font-size:clamp(14px,4.2vw,18px);margin-bottom:6px;text-align:center; }
    #fish-mg-wrap { flex-direction:column;gap:8px; }
    #fish-mg-left,#fish-mg-info { width:100%;max-width:100%;text-align:center; }
    #fish-mg-canvas { max-width:100%;height:auto;margin:0 auto; }
    #fish-touch-btn,#fish-close-btn { min-height:44px; }
  }
  @media (orientation:landscape) and (max-height:540px) and (max-width:1023px) {
    #fish-panel-wrap { max-width:min(780px,92vw);padding:6px 12px; }
    #fish-loc-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
    .fish-loc-btn { padding:5px 4px; }
    .flb-icon { font-size:18px; }
    #fish-inv-row { max-height:44px;margin-bottom:4px; }
    #fish-status { min-height:30px;font-size:14px;margin-bottom:3px; }
    #fish-mg-wrap { flex-direction:row; }
    #fish-mg-left,#fish-mg-info { width:auto;max-width:46%; }
    #fish-touch-btn { padding:8px;margin-top:5px;font-size:15px; }
  }

  @keyframes fishRipple {
    0%{transform:scale(1);opacity:0.8} 100%{transform:scale(3);opacity:0}
  }
  @keyframes fishCastAnim {
    0%{transform:rotate(-20deg) translateY(0)} 40%{transform:rotate(30deg) translateY(-12px)}
    70%{transform:rotate(-5deg) translateY(-4px)} 100%{transform:rotate(0deg) translateY(0)}
  }
  @keyframes fishReelIn {
    0%,100%{transform:rotate(0deg)} 25%{transform:rotate(20deg)} 75%{transform:rotate(-20deg)}
  }
  @keyframes fishCaught {
    0%{transform:scale(0) rotate(-20deg);opacity:0}
    60%{transform:scale(1.3) rotate(5deg);opacity:1}
    100%{transform:scale(1) rotate(0);opacity:1}
  }
  `;
  document.head.appendChild(s);
})();

// ── Build overlay DOM once ──
function _buildFishOverlay(){
  if(document.getElementById('fishing-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'fishing-overlay';
  ov.innerHTML = `
    <canvas id="fish-scene-canvas"></canvas>
    <div id="fish-panel-wrap">
      <div style="text-align:center;margin-bottom:8px;">
        <div style="font-size:22px;font-weight:bold;color:#88ccff;letter-spacing:5px;display:flex;align-items:center;justify-content:center;gap:10px;">${gamePixelIconHtml('fishing',30,{B:'#88ccff'})} PESCARIA</div>
        <div style="font-size:12px;color:#7fb0e0;letter-spacing:3px;margin-top:2px;">Escolha a água e acerte a faixa dourada</div>
      </div>
      <div id="fish-inv-row"></div>
      <div id="fish-loc-grid"></div>
      <div id="fish-status">Escolha um local para pescar</div>
      <div id="fish-mg-wrap" style="display:none;"></div>
      <div id="fish-touch-btn" style="display:none;"></div>
      <div style="text-align:center;margin-top:8px;">
        <button id="fish-close-btn" onclick="closeFishing()" style="background:rgba(5,14,35,0.9);border:1px solid rgba(40,80,140,0.5);border-radius:4px;padding:8px 28px;cursor:pointer;font-family:'Courier New',monospace;font-size:14px;color:#3a6090;letter-spacing:2px;text-transform:uppercase;transition:all .15s;"><span class="pixel-btn-content">${gamePixelIconHtml('cross',18,{R:'#4f79aa'})} Fechar Pescaria</span></button>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

// ── Scene canvas animation ──
let _fishSceneRaf = null;
function _fishCastPlayerX(){
  const vw=Math.max(320,window.innerWidth||320);
  if(vw<=900){
    const panelW=Math.min(680,vw);
    return Math.max(64,(vw-panelW)/2-92)/vw;
  }
  return 0.28;
}
function _fishStartPlayerX(){ return Math.max(40,_fishCastPlayerX()*window.innerWidth-82)/window.innerWidth; }
let _fishSceneState = { phase:'idle', playerX:0.12, rodAngle:0, lineX:0, lineY:0, bobberY:0, bobberActive:false, rippleAnim:0, catchAnim:0, catchFish:null, camShake:0 };

function _animFishScene(){
  _fishSceneRaf = requestAnimationFrame(_animFishScene);
  const cv = document.getElementById('fish-scene-canvas');
  if(!cv) return;
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  const c = cv.getContext('2d');
  const W2 = cv.width, H2 = cv.height;
  const now = Date.now();
  const fss = _fishSceneState;

  const bankY=ValleyFishing.scene(c,W2,H2,now,fss.region);

  // Fireflies
  for(let f=0;f<10;f++){
    const fx=50+((f*137+now*0.006*(f%2?1:-1))%(W2*0.4-50));
    const fy=bankY-10-((f*89+now*0.004*(f%3?1:-1))%50);
    const fa=0.3+0.7*Math.abs(Math.sin(now*0.002+f*0.9));
    const fgr=c.createRadialGradient(fx,fy,0,fx,fy,4);
    fgr.addColorStop(0,`rgba(180,255,120,${fa*0.9})`); fgr.addColorStop(1,'rgba(0,0,0,0)');
    c.globalAlpha=fa; c.fillStyle=fgr; c.fillRect(fx-4,fy-4,8,8);
    c.fillStyle='#ccff88'; c.fillRect(Math.round(fx),Math.round(fy),2,2);
    c.globalAlpha=1;
  }

  // Camera shake
  if(fss.camShake>0){ fss.camShake-=0.016; }
  const sk = fss.camShake>0 ? Math.sin(now*0.05)*(fss.camShake*6) : 0;
  c.save(); c.translate(sk,0);

  // ── Personagem: a MESMA arte do acampamento (nao mais a grade antiga) ──
  const px = W2*fss.playerX, py = bankY + 1;      // pe assentado na margem
  const walkBob = fss.phase==='walking' ? Math.sin(now*0.01)*3 : 0;
  c.fillStyle='rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(px,py,14,4,0,0,Math.PI*2); c.fill();

  const PX=W2>=1500?5:(W2>=900?4:3);
  // anda de lado avancando ate a margem e pesca de lado, virado para a agua
  const deLado=(fss.phase==='walking'||fss.phase==='casting'||fss.phase==='waiting'
              ||fss.phase==='bite'||fss.phase==='minigame'||fss.phase==='success');
  const classId=(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
  let alturaHeroi=0;

  const cjt=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[classId]:null;
  if(cjt && typeof heroImg==='function'){
    const esc=W2>=1500?2.3:(W2>=900?1.9:1.4), lw=Math.round(cjt.frame*esc);
    const ms=(typeof HERO_IMG_WALK_MS!=='undefined')?HERO_IMG_WALK_MS:110;
    let im=null, tremor=0, resp=0;
    if(fss.phase==='walking')
      im=heroImg(classId,'side',Math.floor(now/ms),'walkFrame');       // ciclo de caminhada
    else if(fss.phase==='casting'){                                     // o lance segue a vara
      const n=cjt.side.atk.length, pr=Math.max(0,Math.min(.999,(fss.rodAngle+1)/0.9));
      im=heroImg(classId,'side',Math.floor(pr*n),'atkFrame');
    }
    else if(fss.phase==='bite'){                                        // fisgou: sacode
      im=heroImg(classId,'side',1,'atkFrame'); tremor=Math.sin(now*0.05)*2.4;
    }
    else if(fss.phase==='minigame'){                                    // puxando a linha
      im=heroImg(classId,'side',1,'atkFrame'); tremor=Math.sin(now*0.03)*1.3;
    }
    else if(deLado){                                                    // esperando: respira
      im=heroImg(classId,'side',0,'idle'); resp=Math.sin(now*0.0016)*1.2;
    }
    else im=heroImg(classId,'down',0,'idle');
    if(im){
      const dx=Math.round(px-lw/2+tremor), dy=Math.round(py-cjt.feet*esc+walkBob+resp);
      c.save(); c.imageSmoothingEnabled=false;
      if(deLado){ c.translate(dx+lw,dy); c.scale(-1,1); c.drawImage(im,0,0,lw,lw); }
      else c.drawImage(im,dx,dy,lw,lw);
      c.restore();
      alturaHeroi=cjt.feet*esc;
    }
  }
  if(!alturaHeroi){                       // arte ainda nao carregou: grade antiga
    const fv=getHeroVisual(classId,deLado?'side':'down',deLado?1:0);
    const wiz=fv.sprite, pal=fv.pal, wizW=wiz[0].length*PX;
    c.save();
    if(deLado){ c.translate(Math.round(px*2),0); c.scale(-1,1); }
    for(let row=0;row<wiz.length;row++) for(let col=0;col<wiz[row].length;col++){
      const ch=wiz[row][col]; if(ch===' ') continue;
      const clr=pal[ch]; if(!clr) continue;
      c.fillStyle=clr;
      c.fillRect(Math.round(px-wizW/2+col*PX), Math.round(py-wiz.length*PX+row*PX+walkBob), PX, PX);
    }
    c.restore();
    alturaHeroi=wiz.length*PX;
  }

  // ── Vara + linha + boia (visual novo) ──
  if(fss.phase==='casting'||fss.phase==='waiting'||fss.phase==='bite'||fss.phase==='minigame'||fss.phase==='success'){
    const rodBase = {x:px+PX*3, y:py-Math.max(38,alturaHeroi*0.62)};
    const rodTip  = {x:rodBase.x+Math.cos(fss.rodAngle)*74, y:rodBase.y+Math.sin(fss.rodAngle)*74};
    // Vara com curva (verga sob tensão no minigame/bite)
    const tension = (fss.phase==='bite'||fss.phase==='minigame') ? Math.sin(now*0.02)*6 : 0;
    const midX=(rodBase.x+rodTip.x)/2, midY=(rodBase.y+rodTip.y)/2+tension;
    c.strokeStyle='#4a2808'; c.lineWidth=4; c.lineCap='round';
    c.beginPath(); c.moveTo(rodBase.x,rodBase.y); c.quadraticCurveTo(midX,midY,rodTip.x,rodTip.y+tension*0.8); c.stroke();
    c.strokeStyle='#9a5a20'; c.lineWidth=2;
    c.beginPath(); c.moveTo(rodBase.x,rodBase.y); c.quadraticCurveTo(midX,midY,rodTip.x,rodTip.y+tension*0.8); c.stroke();
    c.fillStyle='#c8a84b'; c.beginPath(); c.arc(rodTip.x,rodTip.y+tension*0.8,2.2,0,Math.PI*2); c.fill();

    if(fss.bobberActive){
      const bobberX = fss.lineX;
      const bobberY2 = fss.bobberY + (fss.phase==='bite'?Math.sin(now*0.015)*6:Math.sin(now*0.003)*2.5);
      // Linha com balanço
      const sway=Math.sin(now*0.0012)*8;
      c.strokeStyle='rgba(210,215,225,0.65)'; c.lineWidth=1;
      c.beginPath(); c.moveTo(rodTip.x,rodTip.y+tension*0.8);
      c.quadraticCurveTo((rodTip.x+bobberX)/2+sway,(rodTip.y+bobberY2)/2-24,bobberX,bobberY2-6);
      c.stroke();

      // Sombra de peixe rondando a boia (enquanto espera)
      if(fss.phase==='waiting'){
        const fAng=now*0.0012;
        const fshX=bobberX+Math.cos(fAng)*34, fshY=bobberY2+10+Math.sin(fAng)*9;
        c.save(); c.globalAlpha=0.30+0.10*Math.sin(now*0.004);
        c.fillStyle='#04121e';
        c.beginPath(); c.ellipse(fshX,fshY,13,4.5,Math.sin(fAng)*0.4,0,Math.PI*2); c.fill();
        c.beginPath(); c.moveTo(fshX+(Math.cos(fAng)>0?-13:13),fshY);
        c.lineTo(fshX+(Math.cos(fAng)>0?-20:20),fshY-4);
        c.lineTo(fshX+(Math.cos(fAng)>0?-20:20),fshY+4); c.closePath(); c.fill();
        c.restore();
      }

      // Ondulações contínuas em anel
      if(fss.phase==='waiting'||fss.phase==='bite'){
        for(let ri=0;ri<3;ri++){
          const rp=((now*0.0006)+ri*0.33)%1;
          c.strokeStyle=`rgba(120,190,255,${(1-rp)*0.30})`; c.lineWidth=1.4;
          c.beginPath(); c.ellipse(bobberX,bobberY2+3,6+rp*26,2.2+rp*9,0,0,Math.PI*2); c.stroke();
        }
      }

      // Boia nova: listrada com brilho
      const dunk = fss.phase==='bite' ? Math.abs(Math.sin(now*0.012))*9 : 0;
      const bY=bobberY2+dunk;
      c.fillStyle='#0d0a12'; c.beginPath(); c.ellipse(bobberX,bY,6.4,7.4,0,0,Math.PI*2); c.fill();
      c.fillStyle='#e8e8ee'; c.beginPath(); c.arc(bobberX,bY-2.4,5.4,Math.PI,0); c.fill();
      c.fillStyle=fss.phase==='bite'?'#ffd21a':'#e03024';
      c.beginPath(); c.arc(bobberX,bY+2.2,5.4,0,Math.PI); c.fill();
      c.fillStyle='rgba(255,255,255,0.85)'; c.fillRect(bobberX-2.4,bY-4.6,2,2);
      c.strokeStyle='#0d0a12'; c.lineWidth=1;
      c.beginPath(); c.moveTo(bobberX-5.4,bY); c.lineTo(bobberX+5.4,bY); c.stroke();
      c.fillStyle='#c8a84b'; c.fillRect(bobberX-1,bY-9.6,2,4);

      // FISGADA: splash de gotas + exclamacao
      if(fss.phase==='bite'){
        for(let d=0;d<7;d++){
          const dp=((now*0.003)+d*0.14)%1;
          const dx2=bobberX+(d%2?1:-1)*(4+d*2.4)*dp;
          const dy2=bY+2-Math.sin(dp*Math.PI)*(11+d*1.6);
          c.globalAlpha=(1-dp)*0.85;
          c.fillStyle=d%3===0?'#cfe8ff':'#7ab8e8';
          c.fillRect(dx2-1.2,dy2-1.2,2.4,2.4);
        }
        c.globalAlpha=1;
        const exY=bY-30-Math.abs(Math.sin(now*0.01))*5;
        c.font='bold 22px Courier New'; c.textAlign='center';
        c.fillStyle='#0d0a12'; c.fillText('!',bobberX+1.5,exY+1.5);
        c.fillStyle='#ffd21a'; c.fillText('!',bobberX,exY);
      }

      // Minigame: agua agitada
      if(fss.phase==='minigame'){
        for(let d=0;d<5;d++){
          const dp=((now*0.004)+d*0.2)%1;
          c.globalAlpha=(1-dp)*0.5;
          c.strokeStyle='#9ad0f2'; c.lineWidth=1.2;
          c.beginPath(); c.ellipse(bobberX,bY+3,4+dp*18,1.6+dp*6,0,0,Math.PI*2); c.stroke();
        }
        c.globalAlpha=1;
      }
    }
  }

  // ── Celebracao do peixe (arco com gotas + cartela) ──
  if(fss.phase==='success'&&fss.catchFish){
    const prog=Math.min(1,fss.catchAnim/800);
    const arcX=px+26+prog*46, arcY=py-34-Math.sin(prog*Math.PI)*72;
    // gotas d'agua seguindo o peixe
    for(let d=0;d<6;d++){
      const dp=Math.max(0,prog-d*0.09);
      if(dp<=0) continue;
      c.globalAlpha=(1-dp)*0.7;
      c.fillStyle='#8ac4ee';
      c.fillRect(px+26+dp*46-1, py-34-Math.sin(dp*Math.PI)*72+6, 2.4, 2.4);
    }
    c.globalAlpha=1;
    c.save();
    c.translate(arcX,arcY); c.rotate(Math.sin(prog*Math.PI*2)*0.35);
    drawGamePixelIconToCanvas(c,'fish',0,0,Math.round(30+prog*14),_fishPixelPal(fss.catchFish));
    c.restore();
    // brilhos
    for(let s2=0;s2<6;s2++){
      const sa=now*0.008+s2*Math.PI/3;
      const sr=(26+prog*22);
      c.globalAlpha=0.5+0.5*Math.sin(now*0.01+s2);
      const sx=Math.round(arcX+Math.cos(sa)*sr), sy=Math.round(arcY+Math.sin(sa)*sr*0.5);
      c.fillStyle='#e8f8ff';
      c.fillRect(sx-1,sy-4,2,8);
      c.fillRect(sx-4,sy-1,8,2);
    }
    c.globalAlpha=1;
  }

  c.restore();
}

function openFishing(){
  if(fishingState) return;
  _buildFishOverlay();
  fishingState = {phase:'idle'};
  _fishSceneState = {phase:'idle',playerX:_fishStartPlayerX(),rodAngle:-0.6,lineX:0,lineY:0,bobberY:0,bobberActive:false,rippleAnim:0,catchAnim:0,catchFish:null,camShake:0};

  // Start scene animation
  if(_fishSceneRaf) cancelAnimationFrame(_fishSceneRaf);
  _animFishScene();

  const ov = document.getElementById('fishing-overlay');
  ov.style.display='flex';
  requestAnimationFrame(()=>{ if(fishingState&&ov.isConnected)ov.classList.add('open'); });

  _renderFishLocGrid();
  _renderFishInventory();
  document.getElementById('fish-mg-wrap').style.display='none';
}

function _renderFishLocGrid(){
  const grid = document.getElementById('fish-loc-grid');
  if(!grid) return;
  grid.innerHTML='';
  Object.entries(FISH_LOC_INFO).forEach(([loc,info])=>{
    const btn=document.createElement('button');
    btn.className='fish-loc-btn';
    btn.style.cssText=`color:${info.col};`;
    btn.innerHTML=`<span class="flb-icon">${gamePixelIconHtml(info.pixelIcon,38,{B:info.col,P:info.col})}</span><span class="flb-label" style="color:${info.col}">${info.label}</span><span class="flb-fish" style="color:#a8ccec">${info.fish}</span>`;
    btn.onclick=()=>{ if(fishingState?.phase!=='idle')return;document.querySelectorAll('.fish-loc-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active');ValleyFishing.aim(loc); };
    grid.appendChild(btn);
  });
}

function _renderFishInventory(){
  const row = document.getElementById('fish-inv-row');
  if(!row) return;
  row.innerHTML='';
  let any=false;
  FISH_DEFS.forEach(f=>{
    const qty=fishInventory[f.id]||0;
    if(!qty) return;
    any=true;
    const chip=document.createElement('div');
    chip.className='fish-chip';
    const col=FISH_RARITY_COL[f.rarity];
    chip.style.borderColor=col+'55';
    chip.title=f.desc+'\nUso: '+f.use;
    chip.innerHTML=`${_fishPixelHtml(f,22)} <span style="color:${col};font-weight:bold">${f.name}</span> <span style="color:#88aacc">×${qty}</span>`;
    row.appendChild(chip);
  });
  if(!any) row.innerHTML='<div style="font-size:14px;color:#1a3a5a;letter-spacing:1px;font-style:italic;">Nenhum peixe ainda — lance sua linha!</div>';
}

function _setFishStatus(html){ const el=document.getElementById('fish-status'); if(el) el.innerHTML=html; }

function _startFishCast(location){
  if(fishingState?.phase!=='idle')return;
  const trip=fishingState;trip.phase='walking';
  _setFishStatus(`<span class="pixel-inline" style="color:#88ccff;letter-spacing:2px;">${gamePixelIconHtml('boots',20,{B:'#88ccff'})} Indo até a beira d'água...</span>`);
  document.getElementById('fish-mg-wrap').style.display='none';

  // Animate player walking to spot
  const info=FISH_LOC_INFO[location];
  _fishSceneState.phase='walking';
  const startX=_fishStartPlayerX();
  _fishSceneState.playerX=startX;
  const targetX=_fishCastPlayerX();
  const walkStart=Date.now();
  const walkDur=800;

  function walkStep(){
    if(trip!==fishingState)return;
    const t=Math.min(1,(Date.now()-walkStart)/walkDur);
    const ease=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    _fishSceneState.playerX=startX+ease*(targetX-startX);
    if(t<1){ requestAnimationFrame(walkStep); }
    else {
      _fishSceneState.phase='casting';
      _fishSceneState.playerX=targetX;
      _doCast(location, info);
    }
  }
  requestAnimationFrame(walkStep);
}

function _doCast(location, info){
  _setFishStatus(`<span class="pixel-inline" style="color:${info.col};letter-spacing:2px;">${gamePixelIconHtml('fishing',20,{B:info.col})} Lançando a linha...</span>`);

  // Animate cast
  const power=fishingState.power||.5;
  const waterX = innerWidth*(innerWidth<901?.55+power*.32:.39+power*.115);
  const waterY = innerHeight*(innerWidth<901?.33:.67);
  _fishSceneState.rodAngle = -1.0;

  const castStart=Date.now();
  const castDur=700;
  const trip=fishingState;trip.phase='casting';
  function castAnim(){
    if(trip!==fishingState)return;
    const t=Math.min(1,(Date.now()-castStart)/castDur);
    _fishSceneState.rodAngle = -1.0 + t*0.9;  // swing forward
    if(t<1){ requestAnimationFrame(castAnim); }
    else {
      // Line lands in water
      _fishSceneState.bobberActive=true;
      _fishSceneState.lineX=waterX;
      _fishSceneState.bobberY=waterY;
      _fishSceneState.camShake=0.4;
      _waitForBite(location, info);
    }
  }
  requestAnimationFrame(castAnim);
}

function _waitForBite(location, info){
  fishingState={phase:'waiting',location,power:fishingState.power};
  _fishSceneState.phase='waiting';
  // Vara de pesca nível 3 reduz espera 30%
  const varaLv = workshopUpgrades.vara_pesca||0;
  const waitReduction = varaLv>=3 ? 0.7 : 1.0;
  const waitTime = (1900+Math.random()*2200) * waitReduction*(1-.35*(fishingState.power||0));
  _setFishStatus(`<span class="pixel-inline" style="color:#3a6080;letter-spacing:2px;">${gamePixelIconHtml('fishing',20,{B:'#4f82b8'})} Aguardando... <span style="font-size:14px;">(${info.label}${varaLv>=3?' · Vara Máx.':''}</span>)</span>`);

  const biteTimeout = setTimeout(()=>{
    if(!fishingState||fishingState.phase!=='waiting') return;
    _triggerBite(location);
  }, waitTime);
  fishingState.biteTimeout=biteTimeout;
}

function _triggerBite(location){
  fishingState={phase:'bite',location,power:fishingState.power};
  Audio.reforged('level');
  _fishSceneState.phase='bite';
  _fishSceneState.camShake=0.3;

  _setFishStatus(`<div style="font-size:18px;color:#ffdd22;font-weight:bold;text-shadow:0 0 20px rgba(255,220,0,0.7);animation:fishReelIn .4s ease-in-out infinite;">Mordeu! Fisgue agora</div>`);

  const spaceH=e=>{ if(e.code==='Space'){e.preventDefault();document.removeEventListener('keydown',spaceH);clearTimeout(missTimeout);_startMinigame(location);} };
  document.addEventListener('keydown',spaceH);
  fishingState.off=()=>document.removeEventListener('keydown',spaceH);

  // Touch button
  const tb=document.getElementById('fish-touch-btn');
  if(tb){ tb.textContent='Fisgar · Espaço'; tb.style.display='block'; tb.style.background='rgba(180,140,0,0.9)'; tb.onclick=()=>{ clearTimeout(missTimeout);document.removeEventListener('keydown',spaceH);tb.style.display='none';_startMinigame(location); }; }

  const missTimeout=setTimeout(()=>{
    document.removeEventListener('keydown',spaceH);
    if(tb) tb.style.display='none';
    if(!fishingState||fishingState.phase!=='bite') return;
    fishingState={phase:'idle'};
    _fishSceneState.phase='idle'; _fishSceneState.bobberActive=false;
    _setFishStatus('<span style="color:#884422;">A fisgada demorou. O peixe escapou.</span>');
    const trip=fishingState;setTimeout(()=>{ if(fishingState!==trip||trip.phase!=='idle')return; _setFishStatus('Escolha um local para pescar'); document.querySelectorAll('.fish-loc-btn').forEach(b=>b.classList.remove('active')); }, 2000);
  }, 6500); // Janela de 6,5 segundos para fisgar no teclado e no toque.
  fishingState.missTimeout=missTimeout;
}

function _startMinigame(location){
  const tb=document.getElementById('fish-touch-btn');
  if(tb) tb.style.display='none';

  // Vara de pesca bônus
  const varaLv = workshopUpgrades.vara_pesca||0;
  const dblChance = varaLv>=3 ? 0.25 : 0; // nível 3: 25% de captura dupla

  // Pick fish
  const pool=FISH_DEFS.filter(f=>f.loc===location||f.loc==='qualquer');
  const weights={comum:50,incomum:25,raro:12,épico:4,lendário:1};
  const power=fishingState.power||.5;
  const fishWeight=f=>CampProgressionSystem.fishWeight(f.rarity,weights[f.rarity]||1)*
    (f.rarity!=='comum'&&power>=.8?1.5:1);
  let total=pool.reduce((a,f)=>a+fishWeight(f),0);
  let r=Math.random()*total; let fish=pool[0];
  for(const f of pool){ r-=fishWeight(f); if(r<=0){fish=f;break;} }
  const fishDifficulty=FISH_DIFFICULTY[fish.rarity]||FISH_DIFFICULTY.raro;
  // A barra começa pequena; cada melhoria da oficina a aproxima da antiga barra ampla.
  const zoneMult=fishDifficulty.zone*(1+varaLv*0.22)*(CampBonds.level('lago')===5?1.12:1);
  const spdMult=fishDifficulty.speed*(1-varaLv*0.08);

  fishingState={phase:'minigame',location,fish,dblChance,power};
  _fishSceneState.phase='minigame';

  const fishCol=FISH_RARITY_COL[fish.rarity];
  const MG_W=70, MG_H=280;

  const mgWrap=document.getElementById('fish-mg-wrap');
  mgWrap.style.display='flex';
  const varaHint = varaLv>=3 ? `<div class="pixel-inline" style="font-size:11px;color:#ddcc44;margin-top:3px;">${gamePixelIconHtml('fishing',16,{B:'#ddcc44'})} Vara Max — captura dupla possível!</div>` : '';
  mgWrap.innerHTML=`
    <div id="fish-mg-left">
      <canvas id="fish-mg-canvas" width="${MG_W}" height="${MG_H}" style="border:2px solid ${fishCol}66;border-radius:6px;box-shadow:0 0 16px ${fishCol}33;"></canvas>
      <div class="pixel-inline" style="font-size:14px;color:#3a6080;margin-top:6px;text-align:center;">${gamePixelIconHtml('keyboard',18,{G:'#4f82b8'})} SEGURE ESPAÇO</div>
    </div>
    <div id="fish-mg-info">
      <div style="margin-bottom:8px;animation:fishCaught .4s ease-out">${_fishPixelHtml(fish,44)}</div>
      <div style="font-size:21px;font-weight:bold;color:${fishCol};margin-bottom:2px;">${fish.name}</div>
      <div style="font-size:12px;color:${fishCol};letter-spacing:2px;margin-bottom:10px;text-transform:uppercase;">${fish.rarity}</div>
      <div style="font-size:12px;color:#88b8d8;letter-spacing:1px;margin:-5px 0 8px;">Dificuldade: ${fishDifficulty.label}</div>
      <div style="font-size:13px;color:#4a7a9a;line-height:1.7;margin-bottom:10px;">${fish.desc}</div>
      <div class="pixel-inline" style="font-size:14px;color:#3a7a5a;">${gamePixelIconHtml('spark',15,{Y:'#44cc88'})} Ingrediente: ${fish.use}</div>
      <div class="pixel-inline" style="font-size:14px;color:#aa8830;margin-top:4px;">${gamePixelIconHtml('coin',17)} ${fish.value} moedas</div>
      ${varaHint}
      <div id="fish-prog-wrap" style="margin-top:12px;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.08);border-radius:6px;height:12px;overflow:hidden;">
        <div id="fish-prog-bar" style="height:100%;background:linear-gradient(90deg,#1a8830,#33dd66);width:0%;border-radius:6px;"></div>
      </div>
      <div style="font-size:11px;color:#2a5a3a;margin-top:4px;letter-spacing:1px;">PROGRESSO DE CAPTURA</div>
    </div>`;

  const cv=document.getElementById('fish-mg-canvas');
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;

  const mg={
    fishY:MG_H*0.5, fishVY:0,
    barY:MG_H*0.5,velocity:0,elapsed:0,inside:0,
    barH:Math.max(34, Math.floor(MG_H*fish.sz*zoneMult)),
    progress:.32, pressing:false, active:true,
    fishSpd:fish.spd*spdMult, fishTarget:MG_H*0.5, targetTimer:fishDifficulty.targetMin,
    difficulty:fishDifficulty,
    raf:null,
  };

  // Input
  const kd=e=>{ if(e.code==='Space'){mg.pressing=true;e.preventDefault();} };
  const ku=e=>{ if(e.code==='Space') mg.pressing=false; };
  document.addEventListener('keydown',kd); document.addEventListener('keyup',ku);

  fishingState.meter=mg;
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);mg.pressing=true};
  cv.onpointerup=cv.onpointercancel=()=>mg.pressing=false;
  const blur=()=>mg.pressing=false;
  window.addEventListener('blur',blur);
  const tb2=document.getElementById('fish-touch-btn');
  if(tb2){ tb2.innerHTML=`<span class="pixel-btn-content">${gamePixelIconHtml('target',20,{B:'#88ddff'})} Segure para subir · Solte para descer</span>`; tb2.style.display='block'; tb2.style.background='rgba(20,70,150,0.9)';
    tb2.onpointerdown=e=>{tb2.setPointerCapture(e.pointerId);mg.pressing=true};
    tb2.onpointerup=tb2.onpointercancel=()=>mg.pressing=false;
    tb2.onclick=null;
  }

  fishingState.off=()=>{
    mg.active=false;cancelAnimationFrame(mg.raf);
    window.removeEventListener('blur',blur);
    cv.onpointerdown=cv.onpointerup=cv.onpointercancel=null;
    document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);
    if(tb2)tb2.onpointerdown=tb2.onpointerup=tb2.onpointercancel=null;
  };
  let last2=performance.now();
  function tick(now2){
    if(!mg.active) return;
    mg.raf=requestAnimationFrame(tick);
    const dt=Math.min(now2-last2,50); last2=now2;

    const catching=ValleyFishing.move(mg,fish,Math.max(0,dt),MG_H,varaLv);
    if(!mg.progress){ValleyFishing.escape();return}
    const pb=document.getElementById('fish-prog-bar');
    if(pb){ pb.style.width=(mg.progress*100)+'%'; pb.style.background=mg.progress>0.66?'linear-gradient(90deg,#11aa33,#44ffaa)':mg.progress>0.33?'linear-gradient(90deg,#1a8830,#33dd66)':'linear-gradient(90deg,#aa4411,#dd6633)'; }

    // ── Draw ──
    const now3=Date.now();
    c.fillStyle='#010a18'; c.fillRect(0,0,MG_W,MG_H);
    // Depth gradient
    const dg=c.createLinearGradient(0,0,0,MG_H);
    dg.addColorStop(0,'rgba(10,50,100,0.4)'); dg.addColorStop(1,'rgba(0,10,30,0.6)');
    c.fillStyle=dg; c.fillRect(0,0,MG_W,MG_H);
    // Wave lines
    for(let i=0;i<MG_H;i+=14){
      c.fillStyle=i%28===0?'rgba(20,70,140,0.2)':'rgba(10,50,110,0.1)';
      c.fillRect(0,i,MG_W,7);
    }
    // Bubbles
    for(let b=0;b<8;b++){
      const bx=8+((b*37+now3*0.018*(b%2?1:-1))%54);
      const by=MG_H-((b*47+now3*0.012*(b%3?1:-1))%(MG_H-10));
      c.globalAlpha=0.15+b%3*0.08; c.strokeStyle='#3080c0'; c.lineWidth=1;
      c.beginPath(); c.arc(bx,by,1.5+b%2,0,Math.PI*2); c.stroke();
    }
    c.globalAlpha=1;

    // Capture bar
    const bAlpha=catching?0.9:0.55;
    const barG=c.createLinearGradient(0,mg.barY-mg.barH/2,0,mg.barY+mg.barH/2);
    barG.addColorStop(0,`rgba(60,210,120,${bAlpha*0.5})`);
    barG.addColorStop(0.5,`rgba(40,180,100,${bAlpha})`);
    barG.addColorStop(1,`rgba(60,210,120,${bAlpha*0.5})`);
    c.fillStyle=barG;
    c.fillRect(5,mg.barY-mg.barH/2,MG_W-10,mg.barH);
    // Bar top shine
    c.fillStyle=`rgba(120,255,180,${bAlpha*0.4})`;
    c.fillRect(5,mg.barY-mg.barH/2,MG_W-10,3);

    // Peixe em pixel art, com a cor da raridade
    drawGamePixelIconToCanvas(c,'fish',MG_W/2,mg.fishY,catching?24:20,_fishPixelPal(fish));

    // Left bar — depth indicator
    const barPct=(mg.barY-mg.barH/2)/MG_H;
    const fishPct=mg.fishY/MG_H;
    c.fillStyle='rgba(20,60,120,0.6)'; c.fillRect(0,0,5,MG_H);
    c.fillStyle=catching?'rgba(60,220,120,0.9)':'rgba(220,100,60,0.9)';
    c.fillRect(0,mg.barY-mg.barH/2,5,mg.barH);
    c.fillStyle='rgba(255,230,60,0.9)'; c.fillRect(0,mg.fishY-2,5,4);

    // Progress glow when close
    if(mg.progress>0.6){
      c.fillStyle=`rgba(40,200,100,${(mg.progress-0.6)*0.3})`;
      c.fillRect(0,0,MG_W,MG_H);
    }

    if(mg.progress>=1){
      fishingState.off();
      if(tb2) tb2.style.display='none';
      _onFishCaught(fish);
    }
  }
  mg.raf=requestAnimationFrame(tick);
  _setFishStatus(`<span class="pixel-inline" style="color:${fishCol}88;font-size:15px;">${gamePixelIconHtml('fish',20,_fishPixelPal(fish))} Mantenha o peixe na faixa verde</span>`);
}

function _onFishCaught(fish){
  if(fishingState?.phase==='success'||!fishingState)return;
  const {meter,location,power}=fishingState;
  const dblChance = fishingState?.dblChance||0;
  fishingState={phase:'success',fish};
  _fishSceneState.phase='success';
  _fishSceneState.catchFish=fish;
  _fishSceneState.catchAnim=0;
  _fishSceneState.camShake=0.6;
  _fishSceneState.bobberActive=false;

  // Animate catchAnim counter
  const start=Date.now();
  const trip=fishingState;
  function animCatch(){if(trip!==fishingState)return; _fishSceneState.catchAnim=Date.now()-start; if(_fishSceneState.catchAnim<1200) requestAnimationFrame(animCatch); }
  requestAnimationFrame(animCatch);

  // Captura dupla (vara nível 3)
  const isDouble = dblChance>0 && Math.random()<dblChance;
  const qty = isDouble ? 2 : 1;

  CampProgressionSystem.recordFishCatch(fish.id,qty);
  if(typeof AchievementSystem!=='undefined')AchievementSystem.notify('fishCaught',{quantity:qty,fishId:fish.id});
  const trophy=CampBonds.catchFish(fish,qty,location,meter?meter.inside/Math.max(1,meter.elapsed):0,power||0);
  const earned=fish.value*qty+trophy.extra;
  Audio.reforged(trophy.quality?'bless':'select');
  campCoins+=earned;totalCoins=campCoins;savePersistentData(true);
  const cd=document.getElementById('coin-display'); if(cd) cd.innerHTML=`<span class="pixel-inline">${gamePixelIconHtml('coin',18)} ${totalCoins}</span>`;

  const fishCol=FISH_RARITY_COL[fish.rarity];
  document.getElementById('fish-mg-wrap').style.display='none';
  _setFishStatus(`
    <div style="animation:fishCaught .5s ease-out;text-align:center;">
      <div class="pixel-inline" style="margin-bottom:4px;justify-content:center;">${_fishPixelHtml(fish,40)}${isDouble?_fishPixelHtml(fish,40):''}</div>
      <div class="pixel-inline" style="font-size:24px;font-weight:bold;color:${fishCol};text-shadow:0 0 20px ${fishCol}88;letter-spacing:2px;justify-content:center;">${isDouble?gamePixelIconHtml('fishing',24,{B:fishCol}):''}${isDouble?'CAPTURA DUPLA!':'CAPTURADO!'}</div>
      <div class="pixel-inline" style="font-size:17px;color:#f0d080;margin-top:3px;justify-content:center;">${fish.name}${isDouble?' ×2':''} · ${gamePixelIconHtml('coin',17)} ${earned}</div>
      <div class="fish-quality">${['Comum','★ Prata','★★ Ouro'][trophy.quality]} · ${trophy.cm} cm ${trophy.record?' · Novo recorde!':''}</div>
      <div class="pixel-inline" style="font-size:14px;color:#44cc88;margin-top:2px;justify-content:center;">${gamePixelIconHtml('spark',15,{Y:'#44cc88'})} Guardado para: ${fish.use}</div>
    </div>`);
  _renderFishInventory();
  setTimeout(()=>{
    if(fishingState!==trip)return;
    _setFishStatus('Escolha um local para pescar');
    _fishSceneState.phase='idle'; fishingState={phase:'idle'};
    document.querySelectorAll('.fish-loc-btn').forEach(b=>b.classList.remove('active'));
  }, 2800);
}

function closeFishing(){
  fishingState?.off?.();
  if(_fishSceneRaf){ cancelAnimationFrame(_fishSceneRaf); _fishSceneRaf=null; }
  if(fishingState&&fishingState.biteTimeout) clearTimeout(fishingState.biteTimeout);
  if(fishingState&&fishingState.missTimeout) clearTimeout(fishingState.missTimeout);
  fishingState=null;
  _fishSceneState={phase:'idle',playerX:0.12,rodAngle:-0.6,lineX:0,lineY:0,bobberY:0,bobberActive:false,rippleAnim:0,catchAnim:0,catchFish:null,camShake:0};
  const ov=document.getElementById('fishing-overlay');
  if(ov){
    ov.classList.remove('open');
    setTimeout(()=>{
      if(fishingState)return;
      ov.style.display='none';
      // Remove so _buildFishOverlay can recreate it fresh next time
      ov.remove();
    },450);
  }
}
