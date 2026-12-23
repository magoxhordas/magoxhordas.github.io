// ═══════════════════════════════════════════════════════════════════════════════
// HERO SKINS — visuais cosméticos compartilhados por todos os modos
// ═══════════════════════════════════════════════════════════════════════════════
// As skins não carregam atributos. A classe, armas, colisão e habilidades continuam
// sendo definidas pelos sistemas de gameplay; somente o desenho é substituído.
function _heroSkinSprite(rows){
  return rows.map(row=>String(row).padEnd(16,' ').slice(0,16));
}
function _heroSkinFrames(rows){
  const idle=_heroSkinSprite(rows);
  const walk1=idle.slice(), walk2=idle.slice(), cast1=idle.slice(), cast2=idle.slice();
  const feet=idle.length-1, legs=Math.max(0,feet-1), arm=Math.min(8,idle.length-1);
  // Passos discretos preservam o estilo Fire Red sem deformar o desenho da skin.
  walk1[legs]='    TT    TT    ';
  walk1[feet]='   TT      TT   ';
  walk2[legs]='     TT  TT     ';
  walk2[feet]='      TT  TT    ';
  // Pequena abertura dos braços nos frames de ataque/conjuração.
  cast1[arm]=('LL'+cast1[arm]).slice(0,16);
  cast2[arm]=(cast2[arm]+'LL').slice(-16);
  return [idle,walk1,walk2,cast1,cast2];
}
function _heroSkinDirections(down,up,side){
  return {down:_heroSkinFrames(down),up:_heroSkinFrames(up),side:_heroSkinFrames(side)};
}

const HERO_SKINS=[
  {
    id:'classic',name:'Clássica',subtitle:'Herói da classe',accent:'#6de895',
    description:'Mantém o visual original de Mago, Guerreiro, Arqueiro ou Viking.',
    frames:null,palette:null
  },
  {
    id:'imperial_time',name:'Imperador do Tempo',subtitle:'Manto imperial',accent:'#b987ff',
    description:'O herói-base com cabelos dourados, vestes claras e detalhes imperiais.',
    palette:{
      X:'#20142d',S:'#f2c27f',s:'#d99a55',k:'#a9682f',
      R:'#f2efe5',r:'#c8c1ad',L:'#344179',l:'#22294d',
      H:'#e8c366',h:'#b98a31',V:'#7650b6',v:'#4d2d7b',
      W:'#9c6a2f',w:'#68411c',O:'#d6a7ff',o:'#8d54df','0':'#f4dcff',
      B:'#e8c366',b:'#b98a31',T:'#392416',t:'#5a3824',
      E:'#35265f',e:'#8d68d8',G:'#d9aa42',g:'#9d7124',C:'#8d2e31'
    },
    frames:_heroSkinDirections(
      [
        '     HHHHH      ','   HHHhHHHH     ','   HSSSSSSH     ','   HSSEESSH     ',
        '    WSSSSW      ','   WWWGGWWW     ','  CWRWGGWRWC    ','  CWRWWWWRWC    ',
        '  CCWRLLRWCC    ','   RRRLLRRR     ','   RRGLLGRR     ','   CCRRRRCC     ',
        '   C  TT  C     ','      TT        ','     TT TT      '
      ],
      [
        '     HHHHH      ','   HHHHHHHH     ','   HHHhHHHH     ','    WWWWWW      ',
        '   CWWGGWWC     ','  CCWRGGWRCC    ','  CCWRWWWRCC    ','  CCCRRRRCCC    ',
        '  CCCCGGCCCC    ','   CCCRRCCC     ','   CCRRRRCC     ','   CCRRRRCC     ',
        '   C  TT  C     ','      TT        ','     TT TT      '
      ],
      [
        '    HHHHHH      ','   HHHhHHH      ','  HHSSSSSH      ','  HSSSEESH      ',
        '   WWSSSW       ','  CWWGGWWW      ',' CCWRGGWR       ',' CCWRWWWR       ',
        ' CCCRLLRR       ','  CCRLLRR       ','  CCRGGRR       ','  CCRRRRC       ',
        '   C TT C       ','     TT         ','    TT TT       '
      ]
    )
  },
  {
    id:'white_sage',name:'Sábio Branco',subtitle:'Guardião ancestral',accent:'#dceeff',
    description:'O herói-base com cabelos brancos, túnica clara e magia ancestral.',
    palette:{
      X:'#151820',S:'#f0bf79',s:'#d99a50',k:'#aa6c2f',
      R:'#e8ebee',r:'#b8bec5',L:'#fdfdf8',l:'#d7d9d6',
      H:'#f5f5f2',h:'#c9ccd1',V:'#9fd4e6',v:'#6f9fb4',
      W:'#875323',w:'#553015',O:'#b9efff',o:'#65b8dc','0':'#effcff',
      B:'#ffffff',b:'#d9dde2',T:'#68635e',t:'#88827b',
      E:'#101821',e:'#9fdcff',G:'#c8d5db',g:'#879ba5',C:'#9fb7c2'
    },
    frames:_heroSkinDirections(
      [
        '    HHHHHH B     ','   HHHHHHHBB     ','  HHHSSSSHHB     ','  HHSEESSHHB     ',
        '  HHHSSSHHBB     ','  HHHHHHHHBB     ','  HHHHWHHHBB     ','  RRWWWWW RBB    ',
        ' RRRWWWWW RBB    ',' RRRRWWWRRRBB    ','  RRWWWWRR BB    ','  RRWWWWRR BB    ',
        '  RRTTTTR  BB    ','   TTTTTT   B    ','   TT  TT   B    '
      ],
      [
        '     HHHHH B     ','   HHHHHHHHBB    ','  HHHHHHHHHBB    ','  HHHHHHHHHBB    ',
        '   HHHHHHH BB    ','   RRWWWWH BBB   ','  RRRWWWWW RBB   ','  RRRWWWWW RBB   ',
        '  RRRWWWWRRRBB   ','  RRRRWWRRR BB   ','   RRWWWWRR BB   ','   RRWWWWRR BB   ',
        '   RRTTTTR  BB   ','    TTTTTT  BB   ','    TT  TT   B   '
      ],
      [
        '    HHHHH BB     ','   HHHHHHHBB     ','  HHSSSSSHBB     ',' HHSSSEESHBB     ',
        ' HHHHSSSHHBB     ',' HHHHHHHHHBB     ','   HHHHWH BB     ','  RRWWWWR BB     ',
        ' RRRWWWWR BB     ',' RRRRWWRR BBB    ','  RRWWWWR BBB    ','  RRWWWWR BBB    ',
        '   RTTTR  BBB    ','   TTTTT  BB     ','   TT TT   B     '
      ]
    )
  },
  {
    id:'urban_chrono',name:'Cronomante Urbano',subtitle:'Ordem temporal',accent:'#edc66a',
    description:'O herói-base com sobretudo dourado, gravata rubra e energia temporal.',
    palette:{
      X:'#17141a',S:'#f0c27d',s:'#d69a54',k:'#9a6432',
      R:'#b5965a',r:'#806737',L:'#f3eee2',l:'#cfc7b5',
      H:'#e7c36a',h:'#ac7e2e',V:'#8f2528',v:'#5f191d',
      W:'#b38a3f',w:'#755526',O:'#ffe786',o:'#d6a936','0':'#fff4bd',
      B:'#e7c36a',b:'#ac7e2e',T:'#262429',t:'#3d3940',
      E:'#203521',e:'#a6d276',G:'#e9c65a',g:'#aa8125',C:'#8f2528'
    },
    frames:_heroSkinDirections(
      [
        '    HHHHHH      ','   HHHhHHHH     ','  HHHSSSSHH     ','  HHSEESSSH M   ',
        '   HHSSSSHHMMM  ','   WWWRWW C MM  ','  CCWWRWWCCC    ',' CCCWWGWWCCCC   ',
        ' CCCWWWWWCCCC   ',' CCCCGGCCCCCC   ','  CCTTTTTTCC    ','  CCTTTTTTCC    ',
        '   TTT  TTT     ','   TTT  TTT     ','   TT    TT     '
      ],
      [
        '    HHHHHH      ','   HHHHHHHH     ','  HHHHHHHHH     ','   HHHHHHH      ',
        '   CCCCCCC      ','  CCCWWWWWCC    ',' CCCWWWWWCCCC   ',' CCCWWWWWCCCC   ',
        ' CCCCCGGCCCCC   ',' CCCCCCCCCCCC   ','  CCTTTTTTCC    ','  CCTTTTTTCC    ',
        '   TTT  TTT     ','   TTT  TTT     ','   TT    TT     '
      ],
      [
        '   HHHHHHH      ','  HHHhHHHH      ',' HHHSSSSSH      ',' HHSSSEESH  M   ',
        '  HHSSSSHH MMM  ','  CWWRWWCC  MM  ',' CCWWRWWCCC     ','CCCWWGWWCCCC    ',
        'CCCWWWWWCCCC    ','CCCCGGCCCCCC    ',' CCTTTTTTCC     ',' CCTTTTTTCC     ',
        '  TTT  TTT      ','  TTT  TTT      ','  TT    TT      '
      ]
    )
  },
  {
    id:'rune_warrior',name:'Guerreiro Rúnico',subtitle:'Caçador marcado',accent:'#d65f54',
    description:'O herói-base com pele pálida, marca vermelha e couro rúnico.',
    palette:{
      X:'#120f10',S:'#ddd6ce',s:'#aaa39b',k:'#77716c',
      R:'#6e4929',r:'#422a19',L:'#d7d2c8',l:'#99948c',
      H:'#252326',h:'#111012',V:'#b23a34',v:'#77231f',
      W:'#b9babf',w:'#73747a',O:'#ef685c',o:'#b7332c','0':'#ffc4bd',
      B:'#252326',b:'#111012',T:'#3d291d',t:'#5d3d28',
      E:'#171719',e:'#d64b3f',G:'#b98a3b',g:'#76531f',C:'#b23a34'
    },
    frames:_heroSkinDirections(
      [
        '    SSSSRR      ','   SSSSSRRR     ','   SSSESSRR     ','  SSSSEESHR     ',
        '  SSHHHHHH      ','  CHHHHHHHC     ',' CCLLBBLLCCC    ',' CCLLBBLLCCC    ',
        ' CCCBGGBCCCC    ','  CCBGG BCC     ','  CCBRRRBCC     ','  CCRRRRCCC     ',
        '  CCTTTTCCC     ','   TTTTTT       ','   TT  TT       '
      ],
      [
        '    SSSSRR      ','   SSSSSRRR     ','   SSSSSRRR     ','    SSSSRR      ',
        '   HHHHHHH      ','  CCHHHHHCC     ',' CCLLBBLLCCC    ',' CCLLBBLLCCC    ',
        ' CCCBGGBCCCC    ',' CCCBGGBCCCC    ','  CCBRRRBCC     ','  CCRRRRCCC     ',
        '  CCTTTTCCC     ','   TTTTTT       ','   TT  TT       '
      ],
      [
        '   SSSSRR       ','  SSSSSRRR      ',' SSSSESSRR      ',' SSSSEEHH       ',
        '  SHHHHHH       ','  CHHHHHCC      ',' CCLLBBLLCC     ',' CCLLBBLLCC     ',
        ' CCCBGGBCCC     ','  CCBGGBCC      ','  CCBRRRBCC     ','  CCRRRRCCC     ',
        '   CTTTCC       ','   TTTTT        ','   TT TT        '
      ]
    )
  }
];


// ═══════════════════════════════════════════════════════
// SPRITES EM IMAGEM (PNG) POR CLASSE — arte original, sem redesenho.
// Quadro 48x48, pes na linha 46. Classes sem entrada aqui seguem no WIZ.
// ═══════════════════════════════════════════════════════
const HERO_IMG_FRAME = 48, HERO_IMG_FEET = 47;  // padrao (usado como reserva)
const HERO_IMG_WALK_MS = 110;   // ritmo da caminhada
// Cada classe traz seu proprio tamanho de quadro e linha dos pes, porque as
// artes vem em telas diferentes (o golpe do guerreiro precisa de 68x68 para
// caber a espada). 'feet' = linha onde o chao encosta, usada para ancorar.
const HERO_IMG_SETS = (() => {
  const dirs = {down:'south', up:'north', side:'side'};
  const make = (base, frame, feet, nWalk, nAtk) => {
    const o = {base, frame, feet};
    for(const d in dirs){
      const n = dirs[d];
      o[d] = {
        idle: 'idle_' + n + '.png',
        walk: Array.from({length:nWalk}, (_, i) => 'walk_' + n + '_' + i + '.png'),
        atk:  Array.from({length:nAtk},  (_, i) => 'atk_'  + n + '_' + i + '.png'),
      };
    }
    return o;
  };
  const sets = {
    // o 3o numero e' a linha do pe, medida no proprio PNG (ultima linha opaca):
    // errado por 1-2px passava batido no acampamento, mas na pescaria a arte
    // aparece ampliada 2,3x e o erro virava o personagem flutuando.
    mage:    make('assets/heroes/mage/',    48, 44, 6, 6),
    warrior: make('assets/heroes/warrior/', 68, 56, 6, 9),
    archer:  make('assets/heroes/archer/',  60, 50, 6, 9),
    viking:  make('assets/heroes/viking/',  68, 56, 6, 9),
    necromancer: make('assets/heroes/necromancer/', 64, 52, 6, 9),
  };
  // Recorte util (uniao de parado+andar): tira a moldura vazia do quadro para
  // o personagem preencher medalhoes e o heroi do menu.
  const crops = {
    mage:    {x:7,  y:1, w:37, h:46},
    warrior: {x:13, y:8, w:42, h:51},
    archer:  {x:13, y:6, w:37, h:47},
    viking:  {x:15, y:9, w:38, h:50},
    necromancer:{x:15,y:7, w:34, h:46},
  };
  for(const k in crops){ sets[k].crop = crops[k]; sets[k].icon = 'icon.png'; }
  return sets;
})();
const _heroImgCache = {};
function heroImg(cls, dir, idx, state){
  const set = HERO_IMG_SETS[cls]; if(!set) return null;
  const a = set[dir] || set.down;
  let file;
  if(state === 'atk'){          // progresso 0..1 percorre os 6 quadros do golpe
    const p = Math.max(0, Math.min(0.999, +idx || 0));
    file = a.atk[Math.floor(p * a.atk.length)];
  } else if(state === 'walkFrame'){   // quadro escolhido por quem chama
    file = a.walk[Math.max(0, idx|0) % a.walk.length];
  } else if(state === 'atkFrame'){
    file = a.atk[Math.max(0, idx|0) % a.atk.length];
  } else if(state === 'walk'){  // relogio proprio: ciclo continuo de 6 quadros
    file = a.walk[Math.floor(performance.now() / HERO_IMG_WALK_MS) % a.walk.length];
  } else {
    file = a.idle;
  }
  const key = cls + '/' + file;
  let im = _heroImgCache[key];
  if(!im){ im = new Image(); im.src = set.base + file; _heroImgCache[key] = im; }
  return (im.complete && im.naturalWidth) ? im : null;
}
// pre-carrega tudo para nao piscar no primeiro quadro
(function preloadHeroImgs(){
  for(const cls in HERO_IMG_SETS){
    const set = HERO_IMG_SETS[cls];
    for(const d of ['down','up','side']){
      const a = set[d]; if(!a) continue;
      [a.idle].concat(a.walk, a.atk).forEach(f => {
        const k = cls + '/' + f;
        if(!_heroImgCache[k]){ const im = new Image(); im.src = set.base + f; _heroImgCache[k] = im; }
      });
    }
  }
})();
// Retrato: desenha o heroi recortado, preenchendo o canvas em escala inteira
// (pixels sempre nitidos). Usado nos cards de classe e no heroi do menu.
function drawHeroPortrait(canvas, classId, state, idx, fill){
  const set = (typeof HERO_IMG_SETS !== 'undefined') ? HERO_IMG_SETS[classId] : null;
  const c = canvas && canvas.getContext('2d'); if(!c) return false;
  if(!set || !set.crop) return false;
  const im = heroImg(classId, 'down', idx || 0, state || 'idle'); if(!im) return false;
  const cr = set.crop;
  // escala inteira quando cabe (pixel perfeito); senao usa a fracionaria para
  // o personagem preencher o medalhao — com suavizacao desligada continua duro.
  const fit = Math.min(canvas.width / cr.w, canvas.height / cr.h) * (fill || 1);
  const k = fit >= 2 ? Math.floor(fit) : fit;
  const dw = Math.round(cr.w * k), dh = Math.round(cr.h * k);
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, canvas.width, canvas.height);
  // O ataque vem da folha do jogo, que tem a arma inteira.
  if(state === 'atkFrame' && typeof MXAnimation !== 'undefined' && MXAnimation.retrato){
    c.save();
    c.translate(Math.floor((canvas.width - dw) / 2) + Math.round((set.frame / 2 - cr.x) * k),
                Math.floor((canvas.height - dh) / 2) + Math.round((set.feet - cr.y) * k));
    c.scale(k, k);
    const pronto = MXAnimation.retrato(c, classId, idx || 0);
    c.restore();
    if(pronto) return true;
  }
  // O recorte só diz a escala e o centro: a arma que passa dele continua aparecendo.
  c.drawImage(im, Math.floor((canvas.width - dw) / 2) - Math.round(cr.x * k), Math.floor((canvas.height - dh) / 2) - Math.round(cr.y * k),
              Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k));
  return true;
}
// Desenha o heroi: usa a imagem quando existir, senao cai no sprite de grade.
function drawHeroVisual(visual, x, feetY, flipX){
  if(visual && visual.img){
    const im = visual.img, w = visual.imgFrame || HERO_IMG_FRAME, h = w;
    const dx = Math.round(x - w/2), dy = Math.round(feetY - (visual.imgFeet || HERO_IMG_FEET));
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if(flipX){ ctx.translate(dx + w, dy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); }
    else { ctx.drawImage(im, dx, dy, w, h); }
    ctx.restore();
    return true;
  }
  return false;
}

function getHeroClassPalette(classId){
  const palMap={mage:PAL_WIZARD,warrior:PAL_WARRIOR_P,archer:PAL_ARCHER_P,viking:PAL_VIKING_P,necromancer:PAL_NECROMANCER};
  return palMap[classId]||PAL_WIZARD;
}
function getActiveHeroSkinId(){
  return (typeof GameSettings!=='undefined'&&GameSettings.skinId)||'classic';
}
function getHeroVisual(classId='mage',direction='down',frameIndex=0,paletteOverride=null,skinId=null,state='idle',stateArg=0){
  const id=skinId||getActiveHeroSkinId();
  const skin=HERO_SKINS.find(item=>item.id===id)||HERO_SKINS[0];
  const dir=direction==='up'?'up':direction==='left'||direction==='right'||direction==='side'?'side':'down';
  // Todas as skins usam exatamente a mesma silhueta e os mesmos quadros de
  // caminhada/ataque do herói-base. Apenas a paleta cosmética é alterada.
  const frames=WIZ[dir]||WIZ.down;
  const index=Math.max(0,Math.min(Number(frameIndex)||0,frames.length-1));
  const pal=skin.id==='classic'
    ? (paletteOverride||getHeroClassPalette(classId))
    : Object.assign({},PAL_WIZARD,skin.palette||{});
  const img=(typeof heroImg==='function')?heroImg(classId,dir,stateArg,state):null;
  const imgSet=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[classId]:null;
  return {skin,frames,sprite:frames[index],pal,img,
          imgFrame:(imgSet&&imgSet.frame)||HERO_IMG_FRAME,
          imgFeet:(imgSet&&imgSet.feet)||HERO_IMG_FEET};
}
function drawHeroOnCanvas(canvas,{classId='mage',direction='down',frameIndex=0,skinId=null,pixelSize=4,clear=true}={}){
  if(!canvas) return;
  const c=canvas.getContext('2d'); if(!c) return;
  const visual=getHeroVisual(classId,direction,frameIndex,null,skinId);
  const sprite=visual.sprite, pal=visual.pal, pxSize=Math.max(1,Number(pixelSize)||4);
  if(clear) c.clearRect(0,0,canvas.width,canvas.height);
  c.imageSmoothingEnabled=false;
  if(visual.img){ // arte em PNG: encaixa no canvas mantendo pixels nitidos
    const fr=visual.imgFrame||HERO_IMG_FRAME;
    const k=Math.max(1,Math.floor(Math.min(canvas.width,canvas.height)/fr));
    const dw=fr*k;
    c.drawImage(visual.img, Math.floor((canvas.width-dw)/2), Math.floor((canvas.height-dw)/2), dw, dw);
    return;
  }
  const width=sprite[0].length*pxSize, height=sprite.length*pxSize;
  const offX=Math.floor((canvas.width-width)/2), offY=Math.floor((canvas.height-height)/2);
  for(let row=0;row<sprite.length;row++){
    for(let col=0;col<sprite[row].length;col++){
      const ch=sprite[row][col]; if(!ch||ch===' ') continue;
      const color=pal[ch]; if(!color) continue;
      c.fillStyle=color;c.fillRect(offX+col*pxSize,offY+row*pxSize,pxSize,pxSize);
    }
  }
}

// Efeitos cosméticos de ataque das skins. Estes desenhos não participam de
// colisão, dano, alcance, recarga ou seleção de alvo: apenas acompanham o
// quadro de ataque que cada modo do jogo já possui.
const HERO_SKIN_ATTACK_EFFECTS={
  imperial_time:{primary:'#a943ff',secondary:'#e4b8ff',glow:'#7b1fd1',kind:'arcane'},
  white_sage:{primary:'#ffffff',secondary:'#bdeeff',glow:'#dffaff',kind:'radiant'},
  urban_chrono:{primary:'#ffd447',secondary:'#fff0a0',glow:'#e5a91c',kind:'chrono'},
  rune_warrior:{primary:'#ff463d',secondary:'#ffaaa2',glow:'#bd1e22',kind:'rune'},
};
function getHeroSkinAttackEffect(skinId=null){
  return HERO_SKIN_ATTACK_EFFECTS[skinId||getActiveHeroSkinId()]||null;
}
function getHeroSkinAttackColors(skinId=null,primaryFallback=null,secondaryFallback=null){
  const effect=getHeroSkinAttackEffect(skinId);
  return {
    primary:effect?.primary||primaryFallback,
    secondary:effect?.secondary||secondaryFallback||primaryFallback,
    glow:effect?.glow||primaryFallback,
    themed:!!effect,
  };
}
function drawHeroSkinAttackEffect(c,x,y,{skinId=null,progress=0,direction='down',scale=1}={}){
  const effect=getHeroSkinAttackEffect(skinId);
  if(!c||!effect) return false;
  const p=Math.max(0,Math.min(1,Number(progress)||0));
  const pulse=Math.sin(p*Math.PI);
  if(pulse<=0.001) return false;
  const dir=direction==='left'?'left':direction==='right'?'right':direction==='up'?'up':'down';
  const angle={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[dir];
  const s=Math.max(0.5,Number(scale)||1);
  const fx=x+Math.cos(angle)*17*s, fy=y+Math.sin(angle)*11*s;
  c.save();
  c.globalAlpha=0.9*pulse;
  c.lineCap='square';c.lineJoin='miter';
  c.shadowBlur=10*s;c.shadowColor=effect.glow;

  if(effect.kind==='arcane'){
    c.strokeStyle=effect.primary;c.lineWidth=3*s;
    c.beginPath();c.arc(fx,fy,14*s,angle-1.15,angle+1.15);c.stroke();
    c.strokeStyle=effect.secondary;c.lineWidth=1.5*s;
    c.beginPath();c.arc(fx,fy,21*s,angle-0.8,angle+0.8);c.stroke();
    for(let i=0;i<4;i++){
      const a=angle+i*Math.PI/2+p*1.7, r=(13+i*2)*s;
      const px=fx+Math.cos(a)*r,py=fy+Math.sin(a)*r;
      c.save();c.translate(px,py);c.rotate(Math.PI/4);
      c.fillStyle=i%2?effect.secondary:effect.primary;c.fillRect(-2*s,-2*s,4*s,4*s);c.restore();
    }
  }else if(effect.kind==='radiant'){
    c.strokeStyle=effect.primary;c.lineWidth=2*s;
    c.beginPath();c.ellipse(fx,fy,18*s,11*s,angle,0,Math.PI*2);c.stroke();
    c.strokeStyle=effect.secondary;c.lineWidth=1*s;
    c.beginPath();c.ellipse(fx,fy,25*s,15*s,angle,0,Math.PI*2);c.stroke();
    for(let i=0;i<4;i++){
      const a=angle+i*Math.PI/2,r=22*s;
      const px=fx+Math.cos(a)*r,py=fy+Math.sin(a)*r;
      c.strokeStyle=i%2?effect.secondary:effect.primary;c.lineWidth=2*s;
      c.beginPath();c.moveTo(px-4*s,py);c.lineTo(px+4*s,py);c.moveTo(px,py-4*s);c.lineTo(px,py+4*s);c.stroke();
    }
  }else if(effect.kind==='chrono'){
    const radius=19*s;
    c.strokeStyle=effect.primary;c.lineWidth=2*s;
    c.beginPath();c.arc(fx,fy,radius,0,Math.PI*2);c.stroke();
    c.fillStyle=effect.secondary;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,px=fx+Math.cos(a)*radius,py=fy+Math.sin(a)*radius;
      c.save();c.translate(px,py);c.rotate(a);c.fillRect(-1.5*s,-3*s,3*s,6*s);c.restore();
    }
    const hand=angle+(p*2.4-0.7);
    c.strokeStyle=effect.secondary;c.lineWidth=2*s;
    c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+Math.cos(hand)*14*s,fy+Math.sin(hand)*14*s);
    c.moveTo(fx,fy);c.lineTo(fx+Math.cos(hand-1.8)*9*s,fy+Math.sin(hand-1.8)*9*s);c.stroke();
    c.fillStyle=effect.primary;c.fillRect(fx-2*s,fy-2*s,4*s,4*s);
  }else{
    c.strokeStyle=effect.primary;c.lineWidth=4*s;
    c.beginPath();c.arc(fx,fy,17*s,angle-1.25,angle+0.85);c.stroke();
    c.strokeStyle=effect.secondary;c.lineWidth=2*s;
    c.beginPath();c.arc(fx,fy,24*s,angle-1.0,angle+0.65);c.stroke();
    c.fillStyle=effect.primary;
    for(let i=0;i<5;i++){
      const a=angle-1.1+i*0.5,r=(21+i%2*7)*s;
      const sz=(i%2?3:4)*s;
      c.fillRect(fx+Math.cos(a)*r-sz/2,fy+Math.sin(a)*r-sz/2,sz,sz);
    }
  }
  c.restore();
  return true;
}
window.HERO_SKINS=HERO_SKINS;
window.getHeroVisual=getHeroVisual;
window.drawHeroOnCanvas=drawHeroOnCanvas;
window.HERO_SKIN_ATTACK_EFFECTS=HERO_SKIN_ATTACK_EFFECTS;
window.getHeroSkinAttackEffect=getHeroSkinAttackEffect;
window.getHeroSkinAttackColors=getHeroSkinAttackColors;
window.drawHeroSkinAttackEffect=drawHeroSkinAttackEffect;

// ═══════════════════════════════════════════════════════
// NEW ENEMY SPRITES — Biomes 2–5 (all pixel-art sprite system)
// ═══════════════════════════════════════════════════════
