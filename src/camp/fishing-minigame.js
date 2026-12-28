// SISTEMA DE PESCA
// As regras e o andamento ficam aqui; a água e os peixes são pintados por
// fishing-view.js e fish-art.js, e a mira e o movimento por fishing.js.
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
const FISH_LOC_INFO = {
  rio:    {pixelIcon:'river', label:'Rio',    col:'#4fb0c8'},
  lago:   {pixelIcon:'wave',  label:'Lago',   col:'#4793cf'},
  abismo: {pixelIcon:'abyss', label:'Abismo', col:'#9a6bd0'},
  noite:  {pixelIcon:'moon',  label:'Noite',  col:'#7d9be0'},
};
const FISH_RARITY_RANK = ['comum','incomum','raro','épico','lendário'];

let fishInventory = {};
try{ fishInventory=SaveSystem.readJSON('mvh_fish',{}); }catch(e){}
function saveFishInventory(){ SaveSystem.writeJSON('mvh_fish',fishInventory); }

let fishingState = null;

// Quem mora em cada água, na ordem da tabela. Já visto = há registro de tamanho ou um no cesto.
const _fishPool = loc=>FISH_DEFS.filter(f=>f.loc===loc||f.loc==='qualquer');
const _fishSeen = id=>!!(CampBonds.data.records[id]||fishInventory[id]);

// ── A tela é montada uma vez por visita ──
function _buildFishOverlay(){
  if(document.getElementById('fishing-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'fishing-overlay';
  ov.dataset.fase = 'idle';
  ov.innerHTML = `
    <canvas id="fish-scene-canvas"></canvas>
    <section id="fish-panel-wrap" class="vk-panel" role="dialog" aria-label="Pescaria">
      <header class="fp-topo">${gamePixelIconHtml('fishing',48)}<h2>Pescaria</h2><span id="fish-where"></span>
        <button id="fish-close-btn" type="button" aria-label="Fechar pescaria" title="Fechar (Esc)">${gamePixelIconHtml('cross',24)}</button></header>
      <ol class="fp-passos"><li>Lançar</li><li>Fisgar</li><li>Puxar</li></ol>
      <div id="fish-status" role="status" aria-live="polite"></div>
      <div id="fish-loc-grid"></div>
      <button id="fish-aquario" class="fp-btn" type="button"></button>
      <div id="fish-mg-wrap"></div>
      <button id="fish-touch-btn" type="button"></button>
      <div id="fish-inv-row"></div>
    </section>`;
  document.body.appendChild(ov);
  document.getElementById('fish-close-btn').onclick=closeFishing;
  document.getElementById('fish-aquario').onclick=()=>CampAquario.abre();
}

// Cada fase mostra só as suas peças (ver fishing.css) e acende um dos três passos.
const _FISH_STEP = {idle:0,aquario:0,aim:0,walking:0,casting:0,waiting:1,bite:1,minigame:2,duelo:2,success:3};
function _setFishPhase(fase){
  const ov=document.getElementById('fishing-overlay'); if(!ov) return;
  ov.dataset.fase=fase;
  ov.querySelectorAll('.fp-passos li').forEach((li,i)=>{
    li.className=i<_FISH_STEP[fase]?'feito':i===_FISH_STEP[fase]?'agora':'';
  });
  const loc=fishingState&&(fishingState.location||_fishSceneState.region);
  document.getElementById('fish-where').textContent=fase==='idle'||!loc?'':FISH_LOC_INFO[loc].label;
  document.getElementById('fish-aquario').textContent='Aquário · '+FISH_DEFS.filter(f=>_fishSeen(f.id)).length+' de '+FISH_DEFS.length;
  document.getElementById('fish-touch-btn').style.display=fase==='bite'||fase==='minigame'||fase==='duelo'?'':'none';
}
function _setFishStatus(html){ const el=document.getElementById('fish-status'); if(el) el.innerHTML=html; }
const _fishSemIsca='As iscas acabaram. Iara separa mais depois da próxima expedição.';
function _fishIdle(msg){
  fishingState={phase:'idle'};
  _fishSceneState.phase='idle'; _fishSceneState.bobberActive=false; _fishSceneState.catchFish=null;
  _setFishPhase('idle');
  _setFishStatus((msg?msg+' ':CampBonds.iscas()?'Escolha uma água para pescar. ':'')+(CampBonds.iscas()?'Iscas: '+CampBonds.iscas():_fishSemIsca));
  _renderFishLocGrid(); _renderFishInventory();
}

// ── Cena do píer ──
let _fishSceneRaf = null;
function _fishCastPlayerX(){ return ValleyFishing.cais(innerWidth,innerHeight)-.055; }
function _fishStartPlayerX(){ return Math.max(40,_fishCastPlayerX()*innerWidth-82)/innerWidth; }
let _fishSceneState = { phase:'idle', playerX:0.12, rodAngle:0, lineX:0, lineY:0, bobberY:0, bobberActive:false, catchAnim:0, catchFish:null, camShake:0 };

function _animFishScene(){
  _fishSceneRaf = requestAnimationFrame(_animFishScene);
  const cv = document.getElementById('fish-scene-canvas');
  if(!cv) return;
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  const c = cv.getContext('2d');
  const W2 = cv.width, H2 = cv.height;
  const now = Date.now();
  const fss = _fishSceneState, V = FishingView;
  if(fishingState?.phase==='aquario'){ CampAquario.desenha(c,W2,H2,now); return; }

  const bankY=ValleyFishing.scene(c,W2,H2,now,fss.region);
  if(fishingState?.phase==='idle') _animFishCards(now);

  // Vaga-lumes
  for(let f=0;f<10;f++){
    const fx=50+((f*137+now*0.006*(f%2?1:-1))%(W2*0.4-50));
    const fy=bankY-10-((f*89+now*0.004*(f%3?1:-1))%50);
    const fa=Math.abs(Math.sin(now*0.002+f*0.9));
    c.globalAlpha=.35+.65*fa; V.ponto(c,fx,fy,'#e6ff9a');
    if(fa>.7){c.globalAlpha=.35; V.ponto(c,fx-2,fy,'#b4ff78',3,1); V.ponto(c,fx,fy-2,'#b4ff78',1,3);}
    c.globalAlpha=1;
  }

  // Tremor da câmera
  if(fss.camShake>0){ fss.camShake-=0.016; }
  const sk = fss.camShake>0 ? Math.round(Math.sin(now*0.05)*(fss.camShake*6)) : 0;
  c.save(); c.translate(sk,0);

  // ── Personagem: a mesma arte do acampamento ──
  const solo = bankY + 1;                         // pé assentado na margem
  const px = W2*fss.playerX-(fss.tranco||0)*34, py = solo-(fss.pulo||0);
  const walkBob = fss.phase==='walking' ? Math.sin(now*0.01)*3 : 0;
  for(let j=-2;j<=2;j++){const l=14-Math.abs(j)*4;c.fillStyle='#0007';c.fillRect(Math.round(px)-l,Math.round(solo)+j*2,l*2,2)}

  const PX=W2>=1500?5:(W2>=900?4:3);
  // anda de lado avançando até a margem e pesca de lado, virado para a água
  const deLado=fss.phase!=='idle'&&fss.phase!=='aim';
  const classId=(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
  let alturaHeroi=0, punho=null;

  const cjt=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[classId]:null;
  if(cjt && typeof heroImg==='function'){
    const esc=W2>=1500?2.3:(W2>=900?1.9:1.4), lw=Math.round(cjt.frame*esc);
    const ms=(typeof HERO_IMG_WALK_MS!=='undefined')?HERO_IMG_WALK_MS:110;
    let im=null, tremor=0, resp=0;
    // Lançar, esperar e puxar têm pose própria, com as duas mãos na vara.
    const pose={casting:Math.max(0,Math.min(2,Math.floor((fss.rodAngle+1)/.3))),waiting:3+Math.floor(now/900)%2,
      bite:5+Math.floor(now/90)%2,minigame:5+Math.floor(now/260)%2,duelo:MXLendario.pose<0?5+Math.floor(now/260)%2:MXLendario.pose}[fss.phase];
    if(pose>=0)punho=globalThis.MXAnimation?.pesca?.(c,classId,pose,px,py,esc);
    if(punho)alturaHeroi=cjt.feet*esc;
    else if(fss.phase==='walking')
      im=heroImg(classId,'side',Math.floor(now/ms),'walkFrame');       // ciclo de caminhada
    else if(fss.phase==='casting'){                                     // o lance segue a vara
      const n=cjt.side.atk.length, pr=Math.max(0,Math.min(.999,(fss.rodAngle+1)/0.9));
      im=heroImg(classId,'side',Math.floor(pr*n),'atkFrame');
    }
    else if(fss.phase==='bite'){                                        // fisgou: sacode
      im=heroImg(classId,'side',1,'atkFrame'); tremor=Math.sin(now*0.05)*2.4;
    }
    else if(fss.phase==='minigame'||fss.phase==='duelo'){               // puxando a linha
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
  if(!alturaHeroi){                       // arte ainda não carregou: grade antiga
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

  // ── Vara, linha e boia ──
  const maos=punho||{x:px+PX*3, y:py-Math.max(38,alturaHeroi*0.62)};
  let ponta=null;
  if(['casting','waiting','bite','minigame','duelo'].includes(fss.phase)){
    const puxa=fss.phase==='bite'||fss.phase==='minigame'||fss.phase==='duelo';
    ponta=V.vara(c,maos,{x:maos.x+Math.cos(fss.rodAngle)*76,y:maos.y+Math.sin(fss.rodAngle)*76},puxa?10+Math.sin(now*0.02)*5:0);
    if(fss.bobberActive){
      const bx=fss.lineX, by=fss.bobberY+Math.sin(now*0.003)*2.5;
      const afunda=fss.phase==='bite'?Math.abs(Math.sin(now*0.012))*9:fss.phase==='minigame'?12:0;
      if(fss.phase==='waiting'&&fishingState?.fish) V.sombra(c,fishingState.fish.id,bx,by,now);
      V.ondas(c,bx,by+3,now,puxa?3:2,puxa?2.2:1);
      V.fio(c,ponta,{x:bx,y:by-14+afunda},puxa?2:24+Math.sin(now*0.0012)*6);
      V.boia(c,bx,by,afunda);
      if(puxa) V.respingo(c,bx,by,now,fss.phase==='bite'?10:6);
      if(fss.phase==='bite') V.aviso(c,bx,by-54-Math.abs(Math.sin(now*0.01))*6);
    }
  }
  if(fss.phase==='duelo') MXLendario.desenha(c,{px,py,solo,ponta,alturaHeroi,W2,H2,now});
  // ── O peixe salta da água até as mãos ──
  if(fss.phase==='success'&&fss.catchFish)
    V.salto(c,fss.catchFish.id,{x:fss.lineX,y:fss.bobberY},{x:px+34,y:py-alturaHeroi-34},Math.min(1,fss.catchAnim/760),now);

  c.restore();
}

function openFishing(){
  if(fishingState) return;
  document.getElementById('fishing-overlay')?.remove();   // uma saída ainda sumindo não pode levar a visita nova
  _buildFishOverlay();
  fishingState = {phase:'idle'};
  _fishSceneState = {phase:'idle',playerX:_fishStartPlayerX(),rodAngle:-0.6,lineX:0,lineY:0,bobberY:0,bobberActive:false,catchAnim:0,catchFish:null,camShake:0};

  if(_fishSceneRaf) cancelAnimationFrame(_fishSceneRaf);
  _animFishScene();

  const ov = document.getElementById('fishing-overlay');
  requestAnimationFrame(()=>{ if(fishingState&&ov.isConnected)ov.classList.add('open'); });
  _fishIdle();
}

// ── Cartões das quatro águas ──
function _renderFishLocGrid(){
  const grid = document.getElementById('fish-loc-grid');
  if(!grid) return;
  grid.innerHTML='';
  Object.entries(FISH_LOC_INFO).forEach(([loc,info])=>{
    const especies=_fishPool(loc), vistos=especies.filter(f=>_fishSeen(f.id));
    const btn=document.createElement('button');
    btn.type='button'; btn.className='fish-loc-btn'; btn.dataset.loc=loc;
    btn.title=especies.map(f=>_fishSeen(f.id)?f.name:'???').join(' · ');
    btn.innerHTML=`<canvas aria-hidden="true"></canvas><span class="flb-label">${info.label}</span><span class="flb-fish" title="Peixes já vistos aqui">${vistos.length} de ${especies.length}</span>`;
    btn.disabled=!CampBonds.iscas();
    btn.onclick=()=>{ if(fishingState?.phase==='idle'&&CampBonds.iscas())ValleyFishing.aim(loc); };
    grid.appendChild(btn);
  });
}
const _fishUnit = ()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--um'))||2;
function _animFishCards(now){
  const um=_fishUnit();
  for(const btn of document.querySelectorAll('.fish-loc-btn')){
    const cv=btn.firstElementChild, w=Math.round(cv.clientWidth/um), h=Math.round(cv.clientHeight/um);
    if(!w||!h) continue;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    FishingView.cartao(cv,btn.dataset.loc,_fishPool(btn.dataset.loc).map(f=>({id:f.id,visto:_fishSeen(f.id)})),now);
  }
}

// ── Cesto: as dez espécies, com as que faltam em sombra ──
function _renderFishInventory(){
  const row = document.getElementById('fish-inv-row');
  if(!row) return;
  row.innerHTML=FISH_DEFS.map(f=>{
    const qty=fishInventory[f.id]||0, visto=_fishSeen(f.id);
    return `<div class="fish-chip${visto?'':' falta'}" style="--cor:${FISH_RARITY_COL[f.rarity]}" title="${visto?f.name+' · usado em '+f.use:'Ainda não pescado'}">${CampFishArt.html(f.id,{sombra:visto?'':'#22314f'})}<b>${qty?'×'+qty:visto?'0':'?'}</b></div>`;
  }).join('');
}

function _startFishCast(location){
  if(fishingState?.phase!=='idle'||!CampBonds.usarIsca())return;
  const trip=fishingState;trip.phase='walking';trip.location=location;
  _fishSceneState.phase='walking';
  _setFishPhase('walking');
  _setFishStatus("Indo até a beira d'água...");

  const startX=_fishStartPlayerX(), targetX=_fishCastPlayerX();
  _fishSceneState.playerX=startX;
  const walkStart=Date.now(), walkDur=800;

  function walkStep(){
    if(trip!==fishingState)return;
    const t=Math.min(1,(Date.now()-walkStart)/walkDur);
    const ease=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    _fishSceneState.playerX=startX+ease*(targetX-startX);
    if(t<1){ requestAnimationFrame(walkStep); }
    else {
      _fishSceneState.phase='casting';
      _fishSceneState.playerX=targetX;
      _doCast(location);
    }
  }
  requestAnimationFrame(walkStep);
}

function _doCast(location){
  const trip=fishingState;trip.phase='casting';
  _setFishPhase('casting');
  _setFishStatus('Lançando a linha...');

  const alvo=ValleyFishing.alvo(trip.power||.5);
  _fishSceneState.rodAngle = -1.0;
  const castStart=Date.now(), castDur=700;
  function castAnim(){
    if(trip!==fishingState)return;
    const t=Math.min(1,(Date.now()-castStart)/castDur);
    _fishSceneState.rodAngle = -1.0 + t*0.9;
    if(t<1){ requestAnimationFrame(castAnim); }
    else {
      _fishSceneState.bobberActive=true;
      _fishSceneState.lineX=alvo.x;
      _fishSceneState.bobberY=alvo.y;
      _fishSceneState.camShake=0.4;
      _waitForBite(location);
    }
  }
  requestAnimationFrame(castAnim);
}

// O peixe é sorteado quando a boia cai: a sombra que ronda a linha é dele.
function _pickFish(location,power){
  const pool=_fishPool(location);
  // Cada lançamento sem ver o lendário deixa ele mais curioso com a sua isca.
  const weights={comum:50,incomum:25,raro:12,épico:4,lendário:1+CampBonds.curiosidade()};
  const fishWeight=f=>CampProgressionSystem.fishWeight(f.rarity,weights[f.rarity]||1)*
    (f.rarity!=='comum'&&power>=.8?1.5:1);
  let r=Math.random()*pool.reduce((a,f)=>a+fishWeight(f),0);
  for(const f of pool){ r-=fishWeight(f); if(r<=0)return f; }
  return pool[0];
}

// A espera, a barra e a fuga usam o mesmo tempo de jogo.
function _contarTempoDaPesca(trip, duration, finish, bar){
  const clock=new FrameClock(50);
  let remaining=duration;
  let frame=requestAnimationFrame(tick);

  function tick(now){
    if(fishingState!==trip)return;
    if(window.VigilLayout?.activityBlocked()){
      clock.reset();
    }else{
      remaining=Math.max(0,remaining-clock.step(now).milliseconds);
      if(bar)bar.style.transform=`scaleX(${remaining/duration})`;
      if(!remaining){
        finish();
        return;
      }
    }
    frame=requestAnimationFrame(tick);
  }

  return ()=>cancelAnimationFrame(frame);
}

function _waitForBite(location){
  const power=fishingState.power||.5;
  const trip=fishingState={phase:'waiting',location,power,fish:_pickFish(location,power)};
  CampBonds.lancou(trip.fish.rarity==='lendário');
  _fishSceneState.phase='waiting';
  // Vara de pesca nível 3 reduz a espera em 30%
  const varaLv = workshopUpgrades.vara_pesca||0;
  const waitTime = (1900+Math.random()*2200) * (varaLv>=3?0.7:1)*(1-.35*power);
  _setFishPhase('waiting');
  _setFishStatus('Silêncio... tem uma sombra rondando a boia.');
  trip.off=_contarTempoDaPesca(trip,waitTime,()=>_triggerBite(location));
}

const _FISH_HOOK_MS = 6500; // Janela para fisgar no teclado e no toque.
function _triggerBite(location){
  const trip=fishingState={phase:'bite',location,power:fishingState.power,fish:fishingState.fish};
  Audio.reforged('level');
  _fishSceneState.phase='bite';
  _fishSceneState.camShake=0.3;

  const tb=document.getElementById('fish-touch-btn');
  const fisga=()=>{
    if(trip!==fishingState||window.VigilLayout?.activityBlocked())return;
    trip.off();
    _startMinigame(location);
  };
  const tecla=e=>{ if(e.code==='Space'){ e.preventDefault(); fisga(); } };
  document.addEventListener('keydown',tecla);
  tb.onclick=fisga;
  tb.innerHTML='<span>Fisgar!</span><kbd>Espaço</kbd>';
  _setFishPhase('bite');
  _setFishStatus('<strong class="fp-mordeu">Mordeu!</strong><span class="fp-prazo"><i></i></span>');
  const bar=document.querySelector('#fish-status .fp-prazo i');
  const cancelTimer=_contarTempoDaPesca(trip,_FISH_HOOK_MS,()=>{
    trip.off();
    _fishIdle('Demorou para fisgar. O peixe escapou.');
  },bar);
  trip.off=()=>{
    cancelTimer();
    document.removeEventListener('keydown',tecla);
    tb.onclick=null;
  };
}

// Cinco pedras de raridade, acesas até o nível do peixe.
function _fishRarityHtml(fish){
  const n=FISH_RARITY_RANK.indexOf(fish.rarity);
  return `<span class="fp-raro" style="--cor:${FISH_RARITY_COL[fish.rarity]}">${FISH_RARITY_RANK.map((_,i)=>`<i${i<=n?' class="on"':''}></i>`).join('')}<em>${fish.rarity}</em></span>`;
}

function _startMinigame(location){
  const varaLv = workshopUpgrades.vara_pesca||0;
  const dblChance = varaLv>=3 ? 0.25 : 0; // nível 3: 25% de captura dupla
  const power=fishingState.power||.5;
  const fish=fishingState.fish||_pickFish(location,power);
  if(fish.rarity==='lendário')return _startLendario(location,fish);
  const fishDifficulty=FISH_DIFFICULTY[fish.rarity]||FISH_DIFFICULTY.raro;
  // A barra começa pequena; cada melhoria da oficina a aproxima da antiga barra ampla.
  const zoneMult=fishDifficulty.zone*(1+varaLv*0.22)*(CampBonds.level('lago')===5?1.12:1);
  const spdMult=fishDifficulty.speed*(1-varaLv*0.08);

  const trip=fishingState={phase:'minigame',location,fish,dblChance,power};
  _fishSceneState.phase='minigame';

  // As regras usam uma régua de 280; a coluna desenhada cresce ou encolhe com a tela.
  const MG_H=280, um=_fishUnit();
  const altura=Math.max(96,Math.min(150,Math.floor((innerHeight-(innerHeight<520?192:330))/um)));
  const mgWrap=document.getElementById('fish-mg-wrap');
  mgWrap.innerHTML=`
    <canvas id="fish-mg-canvas" width="${FishingView.COL.w}" height="${altura}" style="width:${FishingView.COL.w*um}px;height:${altura*um}px" aria-label="Coluna de captura"></canvas>
    <div id="fish-mg-info">
      <div class="fp-prato fp-${location}">${CampFishArt.html(fish.id)}</div>
      <h3>${fish.name}</h3>
      ${_fishRarityHtml(fish)}
      <p class="fp-desc">${fish.desc}</p>
      <dl><dt>Luta</dt><dd>${fishDifficulty.label}</dd><dt>Vale</dt><dd class="fp-moeda">${gamePixelIconHtml('coin',24)}${fish.value}</dd><dt class="fp-uso">Prato</dt><dd class="fp-uso">${fish.use}</dd></dl>
      ${dblChance?'<p class="fp-dupla">Vara máxima: pode vir em dobro!</p>':''}
    </div>`;
  const tb=document.getElementById('fish-touch-btn');
  tb.innerHTML='<span>Segure para subir</span><kbd>Espaço</kbd>';
  _setFishPhase('minigame');
  _setFishStatus('Mantenha o peixe dentro da faixa');

  const cv=document.getElementById('fish-mg-canvas');
  const mg={
    fishY:MG_H*0.5, fishVY:0,
    barY:MG_H*0.5,velocity:0,elapsed:0,inside:0,
    barH:Math.max(34, Math.floor(MG_H*fish.sz*zoneMult)),
    progress:.32, pressing:false, active:true,
    fishSpd:fish.spd*spdMult, fishTarget:MG_H*0.5, targetTimer:fishDifficulty.targetMin,
    difficulty:fishDifficulty,
    raf:null,
  };
  trip.meter=mg;

  const kd=e=>{ if(e.code==='Space'){mg.pressing=true;e.preventDefault();} };
  const solta=()=>{ mg.pressing=false; };
  const ku=e=>{ if(e.code==='Space') solta(); };
  document.addEventListener('keydown',kd); document.addEventListener('keyup',ku);
  window.addEventListener('blur',solta);
  for(const el of [cv,tb]){
    el.onclick=null;
    el.onpointerdown=e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}mg.pressing=true};
    el.onpointerup=el.onpointercancel=solta;
  }
  trip.off=()=>{
    mg.active=false;cancelAnimationFrame(mg.raf);
    window.removeEventListener('blur',solta);
    document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);
    for(const el of [cv,tb])el.onpointerdown=el.onpointerup=el.onpointercancel=null;
    tb.classList.remove('apertado');
  };

  let antes=performance.now();
  function tick(agora){
    if(!mg.active) return;
    mg.raf=requestAnimationFrame(tick);
    const dt=Math.min(agora-antes,50); antes=agora;
    if(window.VigilLayout?.activityBlocked()){
      solta();
      tb.classList.remove('apertado');
      return;
    }
    const dentro=ValleyFishing.move(mg,fish,Math.max(0,dt),MG_H,varaLv);
    if(!mg.progress){ValleyFishing.escape();return}
    tb.classList.toggle('apertado',mg.pressing);
    FishingView.coluna(cv,mg,fish,dentro,agora,location,MG_H);
    if(mg.progress>=1){
      trip.off();
      _onFishCaught(fish);
    }
  }
  mg.raf=requestAnimationFrame(tick);
}

// O lendário não entra na coluna: ele sai da água e briga (peixe-lendario.js).
function _startLendario(location,fish){
  const trip=fishingState={phase:'duelo',location,fish,dblChance:0,power:.9};
  MXLendario.comeca(trip,linha=>{
    if(trip!==fishingState)return;
    trip.meter={inside:[.5,.5,.75,1][linha],elapsed:1};
    _onFishCaught(fish);
  },msg=>{ if(trip===fishingState){ CampBonds.lancou(false,20); _fishIdle(msg); Audio.reforged('back'); } });
}

function _onFishCaught(fish){
  if(fishingState?.phase==='success'||!fishingState)return;
  const {meter,location,power}=fishingState;
  const dblChance = fishingState?.dblChance||0;
  const trip=fishingState={phase:'success',fish,location};
  Object.assign(_fishSceneState,{phase:'success',catchFish:fish,catchAnim:0,camShake:0.6,bobberActive:false});

  const start=Date.now();
  function animCatch(){if(trip!==fishingState)return; _fishSceneState.catchAnim=Date.now()-start; if(_fishSceneState.catchAnim<1200) requestAnimationFrame(animCatch); }
  requestAnimationFrame(animCatch);

  // Captura dupla (vara nível 3)
  const isDouble = dblChance>0 && Math.random()<dblChance;
  const qty = isDouble ? 2 : 1;
  const primeira = !_fishSeen(fish.id);

  CampProgressionSystem.recordFishCatch(fish.id,qty);
  if(typeof AchievementSystem!=='undefined')AchievementSystem.notify('fishCaught',{quantity:qty,fishId:fish.id});
  const trophy=CampBonds.catchFish(fish,qty,location,meter?meter.inside/Math.max(1,meter.elapsed):0,power||0);
  const earned=fish.value*qty+trophy.extra;
  Audio.reforged(trophy.quality?'bless':'select');
  campCoins+=earned;totalCoins=campCoins;savePersistentData(true);
  const cd=document.getElementById('coin-display'); if(cd) cd.innerHTML=`<span class="pixel-inline">${gamePixelIconHtml('coin',18)} ${totalCoins}</span>`;

  const selo=primeira?'Espécie nova!':trophy.record?'Novo recorde!':'';
  document.getElementById('fish-mg-wrap').innerHTML=`
    <div class="fp-carta" style="--cor:${FISH_RARITY_COL[fish.rarity]}">
      <div class="fp-prato fp-${location}">${CampFishArt.html(fish.id)}${isDouble?CampFishArt.html(fish.id):''}</div>
      <div class="fp-ficha">
        <h3>${fish.name}${isDouble?' ×2':''}</h3>
        ${_fishRarityHtml(fish)}
        <div class="fp-estrelas" role="img" aria-label="Qualidade ${['comum','prata','ouro'][trophy.quality]}">${[0,1,2].map(i=>`<span${i<=trophy.quality?' class="on"':''}>${gamePixelIconHtml('star',24)}</span>`).join('')}</div>
        <dl><dt>Tamanho</dt><dd>${trophy.cm} cm</dd><dt>Ganhou</dt><dd class="fp-moeda">${gamePixelIconHtml('coin',24)}${earned}</dd><dt class="fp-uso">Prato</dt><dd class="fp-uso">${fish.use}</dd></dl>
      </div>
      ${selo?`<strong class="fp-selo">${selo}</strong>`:''}
      <div class="fp-acoes"><button type="button" class="fp-btn ouro" data-de-novo><span>Pescar de novo</span><kbd>Espaço</kbd></button><button type="button" class="fp-btn" data-trocar>Trocar de água</button></div>
    </div>`;
  _setFishPhase('success');
  _setFishStatus(isDouble?'Captura dupla!':'Captura!');

  const volta=denovo=>{ if(trip!==fishingState)return; trip.off(); _fishIdle(); if(denovo&&CampBonds.iscas())ValleyFishing.aim(location); };
  const pronta=Date.now()+500;      // quem ainda segura o Espaço da captura não pula a carta
  const tecla=e=>{ if(e.code!=='Space')return; e.preventDefault(); if(!e.repeat&&Date.now()>pronta)volta(true); };
  trip.off=()=>document.removeEventListener('keydown',tecla);
  document.addEventListener('keydown',tecla);
  document.querySelector('[data-de-novo]').onclick=()=>volta(true);
  document.querySelector('[data-trocar]').onclick=()=>volta(false);
}

function closeFishing(){
  fishingState?.off?.();
  if(_fishSceneRaf){ cancelAnimationFrame(_fishSceneRaf); _fishSceneRaf=null; }
  fishingState=null;
  const ov=document.getElementById('fishing-overlay');
  if(ov){
    ov.classList.remove('open');
    setTimeout(()=>ov.remove(),300);
  }
}
