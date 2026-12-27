// ── Class selection ──
let selectedClass  = { p1:'mage',  p2:'archer' }; // defaults
let charSelectStep = 1; // which player we're picking for

// ── Difficulty multipliers ──
// Campaign balance is centralized here so visuals and mechanics stay untouched.
// enemyLate*: quanto a horda cresce por onda depois da 5ª. coinFactor cai coinWave por onda até
// coinFloor: o começo paga como sempre e o fim não afoga a loja. spawnGrow: uma vaga a mais na
// tela a cada tantas ondas. Metas e medições em docs/BALANCING.md.
const DIFF = {
  easy: {
    enemyHp:0.86, enemyDmg:0.68, enemySpd:0.84,
    enemyLateHp:0.042, enemyLateDmg:0.032,
    bossHp:1.28, bossDmg:0.86,
    coinMult:1.12, coinFactor:0.31, coinWave:0.0072, coinFloor:0.12,
    playerHp:120, playerArmorCap:0.55, waveLen:34000,
    spawnBase:2800, spawnMin:1250, spawnStep:45,
    spawnMax:13, spawnGrow:8, spawnBatchMax:2, spawnBatchEvery:9,
    shopBase:0.92, shopWave:0.058, shopBiome:0.10, shopCap:3.10,
    rerollBase:2, rerollWave:0.35,
    waveBonusBase:2, waveBonusRate:0.50,
  },
  medium: {
    enemyHp:1.00, enemyDmg:0.82, enemySpd:0.95,
    enemyLateHp:0.053, enemyLateDmg:0.035,
    bossHp:1.45, bossDmg:1.00,
    coinMult:1.00, coinFactor:0.30, coinWave:0.0075, coinFloor:0.105,
    playerHp:100, playerArmorCap:0.50, waveLen:32000,
    spawnBase:2350, spawnMin:950, spawnStep:52,
    spawnMax:17, spawnGrow:6, spawnBatchMax:2, spawnBatchEvery:8,
    shopBase:0.98, shopWave:0.075, shopBiome:0.14, shopCap:3.90,
    rerollBase:2, rerollWave:0.45,
    waveBonusBase:2, waveBonusRate:0.45,
  },
  hard: {
    enemyHp:1.12, enemyDmg:0.90, enemySpd:1.02,
    enemyLateHp:0.046, enemyLateDmg:0.029,
    bossHp:1.52, bossDmg:1.05,
    coinMult:0.90, coinFactor:0.30, coinWave:0.0080, coinFloor:0.095,
    playerHp:90, playerArmorCap:0.45, waveLen:29000,
    spawnBase:2150, spawnMin:880, spawnStep:55,
    spawnMax:18, spawnGrow:6, spawnBatchMax:3, spawnBatchEvery:10,
    shopBase:1.02, shopWave:0.083, shopBiome:0.16, shopCap:4.20,
    rerollBase:2, rerollWave:0.55,
    waveBonusBase:1, waveBonusRate:0.35,
  },
};

// ── Screen manager ──
function showScreen(id){
  SceneManager.show(id);
}
function hideAllScreens(){
  SceneManager.hideAll();
}

// ── Menu helpers ──
let _selMode=1, _selDiff='medium';
// Escolhido no menu e congelado quando a campanha começa.
let _selThreat=0;

// ═══════════════════════════════════════════════════════
// SHOP INVENTORY PANEL — Brotato style
// ═══════════════════════════════════════════════════════
let shopSelectedSlot = null;

function renderShopInventory(){
  const panel = document.getElementById('shop-inv-slots');
  if(!panel) return;
  panel.innerHTML = '';
  const groups=[{pidx:0,label:'P1',slots:weaponSlots}];
  if(gameMode===2)groups.push({pidx:1,label:'P2',slots:weaponSlots2});
  for(const group of groups){
    if(gameMode===2){
      const label=document.createElement('div');
      label.style.cssText='grid-column:1/-1;color:#80673a;font-size:11px;letter-spacing:2px;margin-top:4px;';
      label.textContent=`${group.label} · ${CLASS_DEFS[group.pidx===0?selectedClass.p1:selectedClass.p2]?.name||''}`;
      panel.appendChild(label);
    }
    for(let i=0;i<3;i++){
      const w = group.slots[i];
      const div = document.createElement('div');
      const isSel = shopSelectedSlot && shopSelectedSlot.pidx===group.pidx&&shopSelectedSlot.idx===i;
      if(!w){
        div.className = 'shop-inv-slot empty-slot';
        div.innerHTML = `<span style="opacity:0.28;">${gamePixelIconHtml('chest',22)}</span><span style="font-size:12px;color:#3a2a10;">Vazio</span>`;
      } else {
        const wd = WEAPON_DEFS[w.type];
        if(!wd)continue;
        const rc = RARITY_COLORS[w.rarity];
        div.className = 'shop-inv-slot'+(isSel?' selected-slot':'');
        div.style.borderColor = isSel?rc:`${rc}44`;
        const dmg = Math.round(campaignWeaponDamage(wd,w.rarity));
        const dmgDone = w.damageDone||0;
        const dmgTxt = dmgDone>0?`<span class="pixel-inline" style="color:#ff8844;font-size:11px;">${gamePixelIconHtml('sword',12)} ${Math.round(dmgDone)} dano/onda</span>`:'';
        div.innerHTML = `<span class="slt-icon">${campaignWeaponIconHtml(w.type,46,'campaign-weapon-art-inventory',rc)}</span><div class="slt-info"><div class="slt-name">${wd.name}</div><div class="slt-rar" style="color:${rc}">${RARITY_NAMES[w.rarity].toUpperCase()}</div><div class="slt-stats">Dano <span class="hi">${dmg}</span> · CD <span class="hi">${(campaignWeaponCooldown(wd,w.rarity,group.pidx===0?player:player2,w)/1000).toFixed(1)}s</span></div>${dmgTxt}</div>`;
        div.onclick = ()=>shopSelectSlot(i,group.pidx);
      }
      panel.appendChild(div);
    }
  }
  renderShopSlotActions();
}

function shopSelectSlot(idx,pidx=0){
  const w = getSlots(pidx)[idx];
  if(!w) return;
  shopSelectedSlot = (shopSelectedSlot && shopSelectedSlot.pidx===pidx&&shopSelectedSlot.idx===idx) ? null : {idx,pidx};
  renderShopInventory();
}

function renderShopSlotActions(){
  const actDiv = document.getElementById('shop-slot-actions');
  if(!actDiv) return;
  if(!shopSelectedSlot){ actDiv.style.display='none'; return; }
  const slots=getSlots(shopSelectedSlot.pidx||0);
  const w = slots[shopSelectedSlot.idx];
  if(!w){ actDiv.style.display='none'; return; }
  actDiv.style.display='block';
  const def = WEAPON_DEFS[w.type];
  const rv={common:3,uncommon:6,rare:10,epic:16,legendary:25}[w.rarity]||3;
  document.getElementById('shop-sel-label').innerHTML=`<span class="pixel-inline">${campaignWeaponIconHtml(w.type,22,'campaign-weapon-art-shop-label',RARITY_COLORS[w.rarity])} ${def.name} · ${RARITY_NAMES[w.rarity]}</span>`;
  document.getElementById('recycle-val').innerHTML=`<span class="pixel-inline">${gamePixelIconHtml('coin',12)} +${rv}</span>`;
  const {idx} = shopSelectedSlot;
  const canUp = w.rarity!=='legendary' && slots.some((s,si)=>si!==idx&&s&&s.type===w.type&&s.rarity===w.rarity);
  const btn=document.getElementById('btn-upgrade');
  if(btn){btn.className='shop-slot-btn upgrade'+(canUp?'':' disabled');btn.disabled=!canUp;}
}

function shopRecycleSelected(){
  if(!shopSelectedSlot) return;
  const {idx,pidx=0} = shopSelectedSlot;
  const slots=getSlots(pidx);
  const w = slots[idx]; if(!w) return;
  const rv={common:3,uncommon:6,rare:10,epic:16,legendary:25}[w.rarity]||3;
  totalCoins+=rv;
  document.getElementById('shop-coins-val').textContent=totalCoins;
  document.getElementById('coin-display').textContent='🪙 '+totalCoins;
  slots[idx]=null; shopSelectedSlot=null;
  updateWeaponUI(); renderShopInventory();
  if(typeof spawnLevelUpNotice==='function') spawnLevelUpNotice(W/2,H/2-30,`♻ Reciclado! +🪙${rv}`,0);
}

function shopUpgradeSelected(){
  if(!shopSelectedSlot) return;
  const {idx,pidx=0} = shopSelectedSlot;
  const slots=getSlots(pidx);
  const w = slots[idx]; if(!w||w.rarity==='legendary') return;
  const mi = slots.findIndex((s,si)=>si!==idx&&s&&s.type===w.type&&s.rarity===w.rarity);
  if(mi<0) return;
  const nr=raridadeDaFusao(w.rarity,true,{id:w.type,pidx});
  slots[idx]={...w,rarity:nr,timer:0};
  slots[mi]=null; shopSelectedSlot=null;
  updateWeaponUI(); renderShopInventory(); buildFuseUI();
  if(typeof spawnLevelUpNotice==='function') spawnLevelUpNotice(W/2,H/2-30,`⬆ UPGRADE → ${RARITY_NAMES[nr]}!`,0);
}

// ═══════════════════════════════════════════════════════
// COLEÇÃO / ENCICLOPÉDIA
// ═══════════════════════════════════════════════════════
let collTab='weapons';
let defeatedEnemies={};
try{ defeatedEnemies=SaveSystem.readJSON('mvh_enemies',{}); }catch(e){}

function openCollection(){
  // Refresh kill data from localStorage
  try{ defeatedEnemies=SaveSystem.readJSON('mvh_enemies',{}); }catch(e){}
  collTab='weapons';
  hideAllScreens();
  document.getElementById('collection-screen').style.display='flex';
  collSetTab('weapons');
}
function showCollection(){ openCollection(); }
function closeCollection(){ showScreen('main-menu'); }
// Esc fecha o Códex, como já fecha as Configurações e os painéis do acampamento.
// Aberto pela fogueira, o acampamento volta sozinho quando o Códex some.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat)return;
  const tela=document.getElementById('collection-screen');
  if(!tela||getComputedStyle(tela).display==='none')return;
  e.preventDefault();e.stopPropagation();closeCollection();
});

function collSetTab(tab){
  /* Aba de recurso desligado: some do topo e ninguem cai nela nem pelo
     estado salvo. O botao continua no HTML — ao religar ele volta
     sozinho, sem mexer em markup. */
  const ligada=n=>typeof window.recursoLigado!=='function'||window.recursoLigado(n);
  if(tab==='dungeon'&&!ligada('dungeon')) tab='weapons';
  collTab=tab;
  ['weapons','items','enemies','classes','bosses','pets','blessings','dungeon'].forEach(t=>{
    const b=document.getElementById('coll-tab-'+t);
    if(!b) return;
    if(t==='dungeon'&&!ligada('dungeon')){ b.style.display='none'; return; }
    b.style.display='';
    b.className='coll-tab'+(t===tab?' active':'');
  });
  const det=document.getElementById('coll-detail');
  det.className='coll-detail';
  det.innerHTML='<div style="text-align:center;padding:30px 10px;color:#3a2e18;font-size:17px;letter-spacing:2px;">← Selecione um item<br>para ver detalhes</div>';
  renderCollGrid();
  _updateCollProgress();
}

function _updateCollProgress(){
  const grid = document.getElementById('coll-grid');
  if(!grid) return;
  const total = grid.querySelectorAll('.coll-card').length;
  const discovered = grid.querySelectorAll('.coll-card:not(.locked)').length;
  const pct = total > 0 ? Math.round(discovered/total*100) : 0;
  const fill = document.getElementById('coll-prog-fill');
  const label = document.getElementById('coll-prog-label');
  if(fill) fill.style.width = pct+'%';
  if(label) label.textContent = `${discovered} / ${total}`;
}

function renderCollGrid(){
  const grid=document.getElementById('coll-grid');
  grid.innerHTML='';
  if(collTab==='weapons') renderCollWeapons(grid);
  else if(collTab==='items') renderCollItems(grid);
  else if(collTab==='enemies') renderCollEnemies(grid);
  else if(collTab==='classes') renderCollClasses(grid);
  else if(collTab==='bosses')  renderCollBosses(grid);
  else if(collTab==='pets')    renderCollPets(grid);
  else if(collTab==='blessings') renderCollBlessings(grid);
  else if(collTab==='dungeon')   renderCollDungeon(grid);
  // Update progress bar after grid populates
  setTimeout(_updateCollProgress, 0);
}

function collSpriteCanvas(spr, pal, size=46){
  const cv=document.createElement('canvas'); cv.width=size; cv.height=size;
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
  const rows=spr.length, cols=Math.max(...spr.map(r=>r.length));
  const px=Math.max(1, Math.floor(Math.min(size/cols, size/rows)));
  const ox=Math.floor((size-cols*px)/2), oy=Math.floor((size-rows*px)/2);
  for(let r=0;r<rows;r++){ const row=spr[r];
    for(let cc=0;cc<row.length;cc++){ const ch=row[cc]; if(ch===' ')continue;
      const col=pal[ch]; if(!col)continue;
      c.fillStyle=col; c.fillRect(ox+cc*px, oy+r*px, px, px);
    }
  }
  cv.style.cssText='image-rendering:pixelated;display:block;margin:0 auto;';
  return cv;
}
const COLL_ICON_PAL={
  X:'#06110a',D:'#14281b',d:'#0b1a10',G:'#7de89a',g:'#2d9258',W:'#e8f4e9',
  Y:'#f0d080',O:'#d47732',R:'#d94a38',B:'#62bce8',P:'#a86bdd',
  S:'#9ba9a2',N:'#745132'
};
const COLL_ICON_SPRITES={
  sword:[
    '        WW ',
    '       WSW ',
    '      WSW  ',
    '     WSW   ',
    '    WSW    ',
    '   WSW     ',
    '  WSW      ',
    'GGXGXGG    ',
    '   NN      ',
    '   NN      ',
    '   YY      '
  ],
  bow:[
    '  GGG      ',
    ' G   G     ',
    'G     G    ',
    'G     G WW ',
    'GYYYYYYYSWW',
    'G     G WW ',
    ' G   G     ',
    '  GGG      '
  ],
  axe:[
    '   SSSGG   ',
    '  SSSGGGG  ',
    '  SSSGGGG  ',
    '   SSSGG   ',
    '    NN     ',
    '    NN     ',
    '    NN     ',
    '    NN     ',
    '    NN     ',
    '    NN     '
  ],
  shield:[
    '  GGGGGGG  ',
    ' GGDDDDDGG ',
    'GGDDGDDDDGG',
    'GGDGGGDDDGG',
    'GGDDGDDDDGG',
    ' GGDDDDDGG ',
    '  GGDDDGG  ',
    '   GGdGG   ',
    '    GGG    ',
    '     G     '
  ],
  potion:[
    '    WWW    ',
    '    WSW    ',
    '   WSSSW   ',
    '  WSSSSSW  ',
    ' WPPPPPPPW ',
    'WPPPPPPPPPW',
    'WPPPGGGPPPW',
    ' WPPPPPPPW ',
    '  WWWWWWW  '
  ],
  orb:[
    '   PPPPP   ',
    '  PPBBPPP  ',
    ' PPBWWBPPP ',
    'PPBWWWWBPPP',
    'PPBWWWWBPPP',
    ' PPBWWBPPP ',
    '  PPBBPPP  ',
    '   PPPPP   ',
    '    NNN    ',
    '   NNNNN   '
  ],
  boots:[
    '  GGG  GGG ',
    '  GGG  GGG ',
    '  GGG  GGG ',
    '  GGG  GGG ',
    '  GGG  GGG ',
    ' GGGG GGGG ',
    'GGGGG GGGGG',
    'GGGGG GGGGG',
    ' GGG   GGG  '
  ],
  target:[
    '   RRRRR   ',
    ' RRDDDDDRR ',
    'RRDDRRRDDRR',
    'RDDRRRRRDDR',
    'RDRRWWWRRDR',
    'RDRRWWWRRDR',
    'RDDRRRRRDDR',
    'RRDDRRRDDRR',
    ' RRDDDDDRR ',
    '   RRRRR   '
  ],
  fire:[
    '     Y     ',
    '    YYY    ',
    '   YYRYY   ',
    '  YYRRRYY  ',
    ' YRRROORRY ',
    ' YRROOORRY ',
    '  RROOORR  ',
    '   ROROR   ',
    '    RRR    '
  ],
  tree:[
    '    GGG    ',
    '  GGGGGGG  ',
    ' GGGgGGGGG ',
    'GGGgGGgGGGG',
    ' GGGGGGGGG ',
    '  GGGGGGG  ',
    '    NNN    ',
    '    NNN    ',
    '   NNNNN   '
  ],
  ring:[
    '   YYYYY   ',
    ' YYDDDDDYY ',
    'YYDDDDDDDYY',
    'YDDD   DDDY',
    'YDD     DDY',
    'YDDD   DDDY',
    'YYDDDDDDDYY',
    ' YYDDDDDYY ',
    '   YYYYY   '
  ],
  hammer:[
    ' SSSSSSSS  ',
    'SSWWWWWWSS ',
    'SSWWWWWWSS ',
    ' SSSSSSSS  ',
    '    NN     ',
    '    NN     ',
    '    NN     ',
    '    NN     ',
    '   NNNN    '
  ],
  map:[
    'GGGGGGGGGGG',
    'GDDGDDDGDDG',
    'GDDGGRDGDDG',
    'GDDGRRRGDDG',
    'GDDGGRDGDDG',
    'GDDGDDDGDDG',
    'GDDDDDDDDDG',
    'GGGGGGGGGGG'
  ],
  chest:[
    ' NNNNNNNNN ',
    'NNYYYYYYYNN',
    'NNYNNNNNYNN',
    'NNNNNNNNNNN',
    'NNYYYYYYYNN',
    'NNYYYXYYYNN',
    'NNYYYYYYYNN',
    ' NNNNNNNNN '
  ],
  stairs:[
    '        GGG',
    '        GDD',
    '      GGGDD',
    '      GDDDD',
    '    GGGDDDD',
    '    GDDDDDD',
    '  GGGDDDDDD',
    '  GDDDDDDDD',
    'GGGDDDDDDDD'
  ],
  armor:[
    '  SSS SSS  ',
    ' SSSSSSSSS ',
    'SSGSSSSSGSS',
    'SSSSSSSSSSS',
    'SSSSGGGSSSS',
    ' SSSGGGSSS ',
    ' SSSSSSSSS ',
    ' SSSS SSSS ',
    ' SSSS SSSS '
  ],
  shadow:[
    '    PPP    ',
    '  PPPPPPP  ',
    ' PPPXPPXPP ',
    'PPPPPPPPPPP',
    'PPPPPPPPPPP',
    ' PPPPPPPPP ',
    '  PPPPPPP  ',
    '  PP P PP  ',
    ' PP  P  PP '
  ],
  lightning:[
    '      YYY  ',
    '     YYY   ',
    '    YYY    ',
    '   YYYYYY  ',
    '      YYY  ',
    '     YYY   ',
    '    YYY    ',
    '   YYY     ',
    '  YYY      '
  ],
  wave:[
    '           ',
    '      BBB  ',
    ' BBB BBBBB ',
    'BBBBBBBBBBB',
    ' BBBBBBBBB ',
    '   BBBBBBB ',
    'BBBBBBBBBBB',
    ' BBBBBBBBB '
  ],
  eye:[
    '   RRRRR   ',
    ' RRRDDDRRR ',
    'RRDDPPPPDRR',
    'RDDPPWPPDDR',
    'RDDPPWPPDDR',
    'RRDDPPPPDRR',
    ' RRRDDDRRR ',
    '   RRRRR   '
  ],
  skull:[
    '  WWWWWWW  ',
    ' WWWWWWWWW ',
    'WWWXWWWXWWW',
    'WWWXWWWXWWW',
    'WWWWWWWWWWW',
    ' WWWXWXWWW ',
    '  WWXWXWW  ',
    '  W W W W  '
  ],
  wizard:[
    '     BB    ',
    '    BBBB   ',
    '   BBBBBB  ',
    '    YYY    ',
    '   YWYWY   ',
    '    YYY    ',
    '   PPPPP   ',
    '  PPPBPPP  ',
    '  PPPBPPP  ',
    '   NN NN   '
  ],
  leaf:[
    '      GGG  ',
    '    GGGGG  ',
    '  GGGgGG   ',
    ' GGGgGG    ',
    'GGGgGG     ',
    ' GGGG      ',
    '   gG GGG  ',
    '   gGGGG   ',
    '   gGGG    ',
    '   g       '
  ],
  heart:[
    ' GG   GG ',
    'GGGG GGGG',
    'GGGGGGGGG',
    'GGGGGGGGG',
    ' GGGGGGG ',
    '  GGGGG  ',
    '   GGG   ',
    '    G    '
  ],
  coin:[
    '   YYYYY   ',
    ' YYOOOOOYY ',
    'YYOYYYYYOYY',
    'YOYYOYOYYOY',
    'YOYYOYOYYOY',
    'YYOYYYYYOYY',
    ' YYOOOOOYY ',
    '   YYYYY   '
  ],
  lock:[
    '   SSSSS   ',
    '  SS   SS  ',
    '  SS   SS  ',
    ' SSSSSSSSS ',
    ' SYYYYYYYS ',
    ' SYYYXYYYS ',
    ' SYYYXYYYS ',
    ' SSSSSSSSS '
  ],
  key:[
    '  YYYYY    ',
    ' YYOOOYY   ',
    ' YYO OYY   ',
    '  YYYYY    ',
    '    YY     ',
    '    YYYYYY ',
    '    YY YY  ',
    '    YYYY   '
  ],
  play:[
    '  Y        ',
    '  YYY      ',
    '  YYYYY    ',
    '  YYYYYYY  ',
    '  YYYYYYYYY',
    '  YYYYYYY  ',
    '  YYYYY    ',
    '  YYY      ',
    '  Y        '
  ],
  book:[
    'GGGGG GGGGG',
    'GWWWG GWWWG',
    'GWWWG GWWWG',
    'GWWWG GWWWG',
    'GWWWG GWWWG',
    'GWWWG GWWWG',
    'GWWWGGGWWWG',
    ' GGGG GGGG '
  ],
  castle:[
    'GGG GGG GGG',
    'G G G G G G',
    'GGGGGGGGGGG',
    'GGDDDDDDDGG',
    'GGDGGGGGDGG',
    'GGDGGGGGDGG',
    'GGDGGXGGDGG',
    'GGDGGXGGDGG',
    'GGGGGXGGGGG'
  ],
  cross:[
    'RR       RR',
    ' RRR   RRR ',
    '  RRR RRR  ',
    '   RRRRR   ',
    '    RRR    ',
    '   RRRRR   ',
    '  RRR RRR  ',
    ' RRR   RRR ',
    'RR       RR'
  ],
  pause:[
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG ',
    ' GGG  GGG '
  ],
  sprout:[
    ' GG     GG ',
    'GGGG   GGGG',
    ' GGGG GGGG ',
    '  GGGGGGG  ',
    '    gG     ',
    '    gG     ',
    '    gG     ',
    '   NNNN    ',
    ' NNNNNNNN  '
  ],
  bowl:[
    '  O O O O  ',
    '   O O O   ',
    '           ',
    ' GGGGGGGGG ',
    'GGDDDDDDDGG',
    ' GGGDDDG G ',
    '  GGGGGGG  ',
    '   NNNNN   '
  ],
  fishing:[
    '   YYYYYYY ',
    '       YY  ',
    '      YY   ',
    '     YY B  ',
    '    YY  B  ',
    '   YY   B  ',
    '  YY    B  ',
    ' YY     B  ',
    'YY      BB ',
    '         BB'
  ],
  paw:[
    ' GG  GG    ',
    'GGGG GGGG  ',
    ' GG   GG   ',
    '   GGG     ',
    ' GGGGGGG   ',
    'GGGGGGGGG  ',
    ' GGGGGGG   ',
    '  GGGGG    '
  ],
  backpack:[
    '   PPPPP   ',
    '  PP   PP  ',
    ' PPPPPPPPP ',
    'PPPRRRRPPP ',
    'PPPRRRRPPP ',
    'PPPYYYYPPP ',
    'PPPYYYYPPP ',
    ' PPPPPPP   ',
    ' PP     PP '
  ],
  return:[
    '     OOO   ',
    '    OOOO   ',
    ' OOOOOOOO  ',
    'OOOOOOOOO  ',
    ' OOOOOOOO  ',
    '    OOO    ',
    '    OOO    ',
    '   OOO     '
  ],
  pickaxe:[
    ' SSSSSSSS  ',
    'SSSSSSSSSS ',
    '   SNN     ',
    '    NN     ',
    '    NN     ',
    '   NN      ',
    '   NN      ',
    '  NN       ',
    '  NN       '
  ],
  water:[
    '    BBB    ',
    '   BBBBB   ',
    '  BBBBBBB  ',
    ' BBBBBBBBB ',
    'BBBBBBBBBBB',
    'BBBBBBBBBBB',
    ' BBBBBBBBB ',
    '  BBBBBBB  '
  ],
  bucket:[
    'SS       SS',
    ' SSSSSSSSS ',
    '  SSSSSSS  ',
    '  SBBBBBS  ',
    '  SBBBBBS  ',
    '  SBBBBBS  ',
    '  SBBBBBS  ',
    '   SSSSS   '
  ],
  expand:[
    'YY       YY',
    'YYY     YYY',
    'YYYY   YYYY',
    'YY YY YY YY',
    '   YY YY   ',
    'YY YY YY YY',
    'YYYY   YYYY',
    'YYY     YYY',
    'YY       YY'
  ],
  wheat:[
    '  Y Y Y    ',
    '   YYY     ',
    '  YYYYY    ',
    '   YYY     ',
    '    Y YYY  ',
    '    YYYY   ',
    '   YYY     ',
    '    Y      ',
    '    Y      ',
    '    Y      '
  ],
  tomato:[
    '   GGGGG   ',
    ' GGGgGgGGG ',
    '   RRRRR   ',
    ' RRRRRRRRR ',
    'RRRRRRRRRRR',
    'RRRRRRRRRRR',
    ' RRRRRRRRR ',
    '  RRRRRRR  '
  ],
  berry:[
    '    gG     ',
    '   gGGG    ',
    '  P P P    ',
    ' PPPPPPP   ',
    'PPPPPPPPP  ',
    ' PPPPPPP   ',
    '  PPPPP    ',
    '   PPP     '
  ],
  melon:[
    '    GGG    ',
    '  GGWWWGG  ',
    ' GWWRRRWWG ',
    'GWRRRYRRRWG',
    'GWRRYRYRRWG',
    ' GWWRRRWWG ',
    '  GGWWWGG  ',
    '    GGG    '
  ],
  apple:[
    '    NN     ',
    '    NgG    ',
    '  RRRRRR   ',
    ' RRRRRRRR  ',
    'RRRRRRRRRR ',
    'RRRRRRRRRR ',
    ' RRRRRRRR  ',
    '  RRRRRR   '
  ],
  herb:[
    ' G       G ',
    'GGG     GGG',
    ' GGG   GGG ',
    '  GGG GGG  ',
    '    GGG    ',
    ' GGG G GGG ',
    '  GGG GGG  ',
    '    GGG    ',
    '     G     '
  ],
  mushroom:[
    '   PPPPP   ',
    ' PPPWWPPPP ',
    'PPPPPPPWPPP',
    'PPWPPPPPPPP',
    ' PPPPPPPPP ',
    '   WWWWW   ',
    '   WNNNW   ',
    '   WNNNW   ',
    '    NNN    '
  ],
  root:[
    '   RRRRR   ',
    ' RRRRGRRRR ',
    'RRRRGGGRRRR',
    ' RRRRRRRRR ',
    '   NNNNN   ',
    '  NN N NN  ',
    ' NN  N  NN ',
    ' N   N   N '
  ],
  plot:[
    'NNNNNNNNNNN',
    'NDDDDDDDDDN',
    'NDNDNDNDNDN',
    'NDDDDDDDDDN',
    'NDNDNDNDNDN',
    'NDDDDDDDDDN',
    'NNNNNNNNNNN'
  ],
  soil:[
    'NNNNNNNNNNN',
    'NOONOONOONN',
    'NONNONNONON',
    'NNOONOONOON',
    'NONNONNONON',
    'NOONOONOONN',
    'NNNNNNNNNNN'
  ],
  cup:[
    ' O O O     ',
    '  O O      ',
    '           ',
    ' SSSSSSS   ',
    ' SGGGGGS SS',
    ' SGGGGGS  S',
    ' SGGGGGS SS',
    '  SSSSSS   ',
    '   SSSS    '
  ],
  feast:[
    'Y    Y    Y',
    ' YY  Y  YY ',
    '  GGGGGGG  ',
    ' GGRRRRRGG ',
    'GGROOOOORGG',
    'GGROOOOORGG',
    ' GGRRRRRGG ',
    '  GGGGGGG  '
  ],
  clock:[
    '   SSSSS   ',
    ' SSWWWWWSS ',
    'SSWWYWWWYSS',
    'SWWWYWWWYWS',
    'SWWWYYYYYWS',
    'SWWWWWWWWWS',
    ' SSWWWWWSS ',
    '   SSSSS   '
  ],
  spark:[
    '    Y      ',
    '    Y      ',
    '  YYYYY    ',
    '    Y      ',
    '    Y   Y  ',
    '        Y  ',
    '       YYY ',
    '        Y  '
  ],
  training:[
    'SS       SS',
    'SSS     SSS',
    ' SSSSSSSSS ',
    '   SSSSS   ',
    '   SSSSS   ',
    ' SSSSSSSSS ',
    'SSS     SSS',
    'SS       SS'
  ],
  keyboard:[
    ' SSSSSSSSS ',
    'SSWWWWWWWSS',
    'SWGWGWGWGWS',
    'SWWWWWWWWWS',
    'SWGGGGGGGWS',
    ' SSSSSSSSS '
  ],
  wood:[
    'NNNNNNNNNNN',
    'NOOOOOOOOON',
    'NNOOOOOOONN',
    'NOOOOOOOOON',
    'NNNNNNNNNNN',
    '  NNNNNNN  '
  ],
  stone:[
    '    SSS    ',
    '  SSSSSSS  ',
    ' SSSWSSSSS ',
    'SSSSSSWSSSS',
    'SSWSSSSSSSS',
    ' SSSSSSSSS ',
    '  SSSSSSS  '
  ],
  fish:[
    '       BB  ',
    '  BBBBBBB  ',
    'BBBWBBBBBB ',
    '  BBBBBBBBB',
    '       BB  '
  ],
  river:[
    '   SS   SS ',
    '  SSSS SSSS',
    ' SSGSSSSGSS',
    'GGGGGBGGGGG',
    ' BBBBBBBBB ',
    'BBBBWBBBBBB',
    ' BBBBBBBBB '
  ],
  abyss:[
    '   PPPPP   ',
    ' PPPDDPPP  ',
    'PPDDDDDPPP ',
    'PPDDXDDDPP ',
    'PPDDDDDPPP ',
    ' PPPDDPPP  ',
    '   PPPPP   '
  ],
  moon:[
    '   YYYYY   ',
    ' YYYYYYY   ',
    'YYYYYY     ',
    'YYYYY      ',
    ' YYYYYY    ',
    '   YYYYY   '
  ],
  ice:[
    '    B    ',
    ' B  B  B ',
    '  B B B  ',
    'BBBBWBBBB',
    '  B B B  ',
    ' B  B  B ',
    '    B    '
  ],
  volcano:[
    '    R     ',
    '   ROR    ',
    '    R     ',
    '   SSS    ',
    '  SRSRS   ',
    ' SSSSSSS  ',
    'SSSRRSSSS ',
    'SSSSSSSSSS'
  ],
  village:[
    ' N   N   N ',
    'NNN NNN NNN',
    'NWN NWN NWN',
    'NNN NNN NNN',
    'NNNNNNNNNNN',
    'GGGGGGGGGGG'
  ],
  dice:[
    '  SSSSSSS  ',
    ' SSSSSSSSS ',
    'SSWSSSSSWSS',
    'SSSSSWSSSSS',
    'SSWSSSSSWSS',
    ' SSSSSSSSS ',
    '  SSSSSSS  '
  ],
  stew:[
    '   Y Y Y   ',
    '  Y Y Y    ',
    '           ',
    '  NNNNNNN  ',
    ' NNOOOOONN ',
    ' NNOYOOONN ',
    '  NNNNNNN  ',
    '   NNNNN   '
  ],
  soup:[
    '  R   R    ',
    '   R R R   ',
    '           ',
    '  NNNNNNN  ',
    ' NNRRRRRNN ',
    ' NNRORORNN ',
    '  NNNNNNN  ',
    '   NNNNN   '
  ],
  double_orb:[
    ' P      B  ',
    'PPP    BBB ',
    'PWP   BBWB ',
    'PPP    BBB ',
    ' P      B  ',
    '   Y  Y    ',
    '    YY     '
  ],
  vortex:[
    '   BBBB    ',
    ' BB    BB  ',
    'B   PP   B ',
    'B PP  P BB ',
    'B P BBP B  ',
    ' BB PP B   ',
    '   BBBB    '
  ],
  blast:[
    'Y    Y    Y',
    ' YY  Y  YY ',
    '  YYYYYYY  ',
    'YYYOROYYYYY',
    '  YYYYYYY  ',
    ' YY  Y  YY ',
    'Y    Y    Y'
  ],
  beacon:[
    '   ROROR   ',
    '    ROR    ',
    '   YYYYY   ',
    '    SSS    ',
    '   SSSSS   ',
    '   SWSWS   ',
    '  SSSSSSS  ',
    ' NNNNNNNNN '
  ],
  camp:[
    '     R     ',
    '    RYR    ',
    '           ',
    '     Y     ',
    '    YYY    ',
    '   YNYYN   ',
    '  YNNYYNN  ',
    ' NNNNNNNNN '
  ],
  eagle:[
    'W         W',
    'WWW     WWW',
    ' WWW W WWW ',
    '  WWWWWWW  ',
    '    WYW    ',
    '    NYN    ',
    '   N   N   '
  ],
  meat:[
    '   RRRR    ',
    ' RRRORRR   ',
    'RRROOORRR  ',
    ' RRRORRR S ',
    '   RRR  SSS',
    '        SWS',
    '         S '
  ]
};

// Ícones exclusivos das 32 armas da campanha. Cada silhueta é desenhada
// pixel a pixel e reutilizada na loja, HUD, fusão e Códex.
Object.assign(COLL_ICON_SPRITES,{
  mage_fire_staff:[
    '    YRY    ','   YRORRY  ','    RRR    ','     NN    ','    NN     ',
    '   NN      ','  NN       ',' NN        ','NN         ',' N         ','NNN        '
  ],
  mage_lightning_staff:[
    '   YYY  Y  ','     YYY   ','    YY     ','   YY      ','    YNN    ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_ice_staff:[
    '    BWB    ','   BWWWB   ','  BBWWWBB  ','   BWWWB   ','    BNB    ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_arcane_staff:[
    '   PPPPP   ','  PPBWBPP  ','  PBWWWBP  ','  PPBWBPP  ','   PPNP   ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_poison_staff:[
    '  G     G  ','   GGGGG   ','  GGWgWGG  ','  GGGgGGG  ','   GGNGG   ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_shadow_staff:[
    '   PPPPP   ','  PPDDDDP  ',' PPDDPPPP  ',' PPDDPPPP  ','  PPDDNNP  ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_solar_staff:[
    'Y Y  Y  Y Y',' Y YYY Y  ','  YYYYYYY  ','YYYWWWWWYYY','  YYYYYYY  ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  mage_wind_staff:[
    '  BBBBBB   ',' BB    BB  ','B   WWW  B ',' BBWW  BBB ','   BBBBB   ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],

  warrior_longsword:[
    '        WW ','       WSW ','      WSW  ','     WSW   ','    WSW    ',
    '   WSW     ','  WSW      ',' YYYYYYY   ','   NN      ','   NN      ','  NNNN     '
  ],
  warrior_greatsword:[
    '    WWW    ','   WSSSW   ','   WSSSW   ','   WSSSW   ','   WSSSW   ',
    '   WSSSW   ','   WSSSW   ',' YYYYYYYYY ','    NN     ','   NNNN    ','  NNNNNN   '
  ],
  warrior_spear:[
    '        W  ','       WWW ','      WSW  ','     NN    ','    NN     ',
    '   NN      ','  NN       ',' NN        ','NN         ','N          ','           '
  ],
  warrior_warhammer:[
    ' SSSSSSSSS ','SSWWWWWWWSS','SSWSSSSSWSS',' SSSSSSSSS ','    NNN    ',
    '    NNN    ','    NNN    ','    NNN    ','    NNN    ','   NNNNN   ','           '
  ],
  warrior_warshield:[
    '  SSSSSSS  ',' SSWWWWWSS ','SSWDDDDDWSS','SSWDYYDDWSS','SSWDDYDDWSS',
    ' SSWDDDWSS ','  SSWWWSS  ','   SSWSS   ','    SSS    ','     S     ','           '
  ],
  warrior_twinblades:[
    'W         W',' WW     WW ','  WW   WW  ','   WW WW   ','    WWW    ',
    '   YYYYY   ','  NN   NN  ',' NN     NN ','NN       NN','N         N','           '
  ],
  warrior_chainblade:[
    '      WWWW ','     WSSSW ','      WSW  ','     SNS   ','    S S    ',
    '   S S     ','  S S      ',' S S       ','S S        ',' NN        ','NNN        '
  ],
  warrior_spikedmace:[
    '  S  S  S  ',' SSSSSSSSS ','SSWSWSWSWSS',' SSSSSSSSS ','  S  N  S  ',
    '     N     ','     N     ','     N     ','     N     ','    NNN    ','           '
  ],

  archer_shortbow:[
    '  GGG      ',' GG GG     ','GG   GG  W ','G     G WW ','GYYYYYYYSWW',
    'G     G WW ','GG   GG  W ',' GG GG     ','  GGG      ','           ','           '
  ],
  archer_longbow:[
    ' GGG       ','G  GG      ','G   GG   W ','G    GG WW ','GYYYYYYYSWW',
    'G    GG WW ','G   GG   W ','G  GG      ',' GGG       ','           ','           '
  ],
  archer_crossbow:[
    ' GG     GG ','  GG   GG  ','   GG GG   ','SSSYYYYYSSS','  NNWNN    ',
    '   NNN     ','   NNN     ','   NNN     ','  NNNNN    ','           ','           '
  ],
  archer_poisonbow:[
    '  GGG      ',' GG gG     ','GG   GG  G ','G     G GG ','GgggggggWGG',
    'G     G GG ','GG   GG  G ',' GG gG     ','  GGG      ','       G   ','           '
  ],
  archer_explosivebow:[
    '  RRR      ',' RR RR     ','RR   RR  Y ','R     R YY ','ROOOOOOOSYY',
    'R     R YY ','RR   RR  Y ',' RR RR     ','  RRR      ','       ROR ','        R  '
  ],
  archer_ricochetbow:[
    '  YYY   Y  ',' YY YY   Y ','YY   YY  Y ','Y     Y YY ','YYYYYYYYSWW',
    'Y     Y  Y ','YY   YY Y  ',' YY YYY    ','  YYY YYY  ','        YY ','           '
  ],
  archer_frostbow:[
    '  BBB      ',' BB WB     ','BB   BB  B ','B     B BB ','BWWWWWWWSBB',
    'B     B BB ','BB   BB  B ',' BB WB     ','  BBB      ','       BWB ','        B  '
  ],
  archer_thunderbow:[
    '  YYY   Y  ',' YY YY YYY ','YY   YYY   ','Y    YY YY ','YYYYYYYYSWW',
    'Y   YY  YY ','YY YYY  Y  ',' YYY YY    ','  YYY      ','      YYY  ','       Y   '
  ],

  viking_waraxe:[
    '  SSSSSYY  ',' SSSYYYYYY ','SSSSYYYYYY ',' SSSSSYY   ','    NN     ',
    '    NN     ','    NN     ','    NN     ','   NNN     ','  NN NN    ','           '
  ],
  viking_twinaxes:[
    'SSS     SSS',' SSS   SSS ','  SSN NSS  ','    NNN    ','   NNNNN   ',
    '  NN   NN  ',' NN     NN ','NN       NN','N         N','           ','           '
  ],
  viking_throwingaxe:[
    '     SSSS  ','   SSSYYSS ','  SYYYYYYSS',' SYYYYYSS  ','   SSN     ',
    '    NN     ','   NN      ','  NN       ',' NN        ','NN         ',' NNN       '
  ],
  viking_stormhammer:[
    ' Y SSSSS Y ','YYYSSWSSYYY','  YSSSSSY  ','   SSSSS   ','    NNN    ',
    '  Y NNN Y  ',' YYYNNNYYY ','    NNN    ','   NNNNN   ','     Y     ','           '
  ],
  viking_bloodaxe:[
    '  RRRRRRR  ',' RRRORRRRR ','RRROORRRRR ',' RRRORRR   ','    NN     ',
    '    NN     ','    NN     ','  R NN R   ',' RRRNNRRR  ','  R NN R   ','           '
  ],
  viking_frostaxe:[
    '  BBWBWBB  ',' BBWWWWBBB ','BBWWWWWWBB ',' BBWWWWB   ','    NN     ',
    '    NN     ','  B NN B   ',' BBBNNBBB  ','  B NN B   ','    NN     ','           '
  ],
  viking_nordicspear:[
    '        Y  ','       YWY ','      YWY  ','     YNY   ','    NNY    ',
    '   NNY     ','  NNY      ',' NNY       ','NNY        ','N          ','           '
  ],
  viking_colossalaxe:[
    'SSSSSSSSYY ','SSSSYYYYYYY','SSYYYYYYYYY',' SSSYYYYYY ','   SNNYY   ',
    '    NN     ','    NN     ','   NNNN    ','   NNNN    ','  NN  NN   ',' NN    NN  '
  ]
});

function collGameIcon(kind,pal){
  return {spr:COLL_ICON_SPRITES[kind]||COLL_ICON_SPRITES.orb,pal:{...COLL_ICON_PAL,...(pal||{})}};
}
function collSpriteDataUrl(spr,pal,size=64){
  return collSpriteCanvas(spr,pal,size).toDataURL('image/png');
}
function collIconHtml(icon,size=54){
  if(icon&&typeof icon==='object'&&icon.weaponType&&typeof campaignWeaponIconHtml==='function'){
    return campaignWeaponIconHtml(icon.weaponType,size,'coll-weapon-art');
  }
  if(icon&&typeof icon==='object'&&icon.artPath){
    return codexArtIconHtml(icon.artPath,size,'coll-codex-art',icon.color);
  }
  if(icon&&typeof icon==='object'&&icon.spr){
    const src=collSpriteDataUrl(icon.spr,icon.pal,size);
    return `<img class="coll-pixel-icon" src="${src}" width="${size}" height="${size}" alt="">`;
  }
  return window.LunarArt?LunarArt.icon('star',Math.min(size,32)):'';
}
function codexArtIconHtml(path,size=46,extraClass='',ringColor='#c8a84b'){
  const px=Math.max(20,Number(size)||46);
  // Quem tem folha própria aparece respirando: a tira "vivo.png" traz o retrato em vários quadros.
  const bicho=/^assets\/enemies\/(\w+)\/codex\.png$/.exec(path),quadros=bicho&&window.InimigosNormais?.FOLHAS?.[bicho[1]]?.quadros.idle;
  const vivo=quadros?`<span class="codex-vivo" style="--n:${quadros};background-image:url(${path.replace('codex.png','vivo.png')})"></span>`:'';
  return `<span class="codex-art-medallion ${vivo?'tem-vivo ':''}${extraClass}" style="--codex-art-size:${px}px;--codex-art-ring:${ringColor||'#c8a84b'};" aria-hidden="true"><img class="codex-art-image" src="${path}" alt="">${vivo}</span>`;
}
function gamePixelIconHtml(icon,size=26,pal,extraClass=''){
  // 'peixe:truta' → o desenho daquele peixe, em múltiplos da grade quando couber.
  if(typeof icon==='string'&&icon.startsWith('peixe:')&&typeof CampFishArt!=='undefined')
    return CampFishArt.html(icon.slice(6),{largura:size>=30?Math.max(1,Math.round(size/CampFishArt.LARG))*CampFishArt.LARG:size,quadrado:true,classe:'game-pixel-icon '+extraClass});
  if(typeof icon==='string'&&!pal&&typeof LunarArt!=='undefined'){const svg=LunarArt.icon(icon,size,'game-pixel-icon '+extraClass);if(svg)return svg;}
  const data=typeof icon==='string'?collGameIcon(icon,pal):icon;
  if(!data||!data.spr)return '';
  const src=collSpriteDataUrl(data.spr,data.pal,size);
  return `<img class="game-pixel-icon ${extraClass}" src="${src}" width="${size}" height="${size}" alt="" aria-hidden="true">`;
}
function drawGamePixelIconToCanvas(context,icon,cx,cy,size=26,pal){
  const data=typeof icon==='string'?collGameIcon(icon,pal):icon;
  if(!context||!data||!data.spr)return;
  const rows=data.spr.length;
  const cols=Math.max(...data.spr.map(row=>row.length));
  const px=Math.max(1,Math.floor(size/Math.max(cols,rows)));
  const ox=Math.round(cx-cols*px/2);
  const oy=Math.round(cy-rows*px/2);
  for(let r=0;r<rows;r++){
    const row=data.spr[r];
    for(let c=0;c<row.length;c++){
      const color=data.pal[row[c]];
      if(!color)continue;
      context.fillStyle=color;
      context.fillRect(ox+c*px,oy+r*px,px,px);
    }
  }
}
function gamePetIconHtml(id,size=38,extraClass=''){
  // arte nova (PNG) quando existir — o sprite de grade ficava borrado ao ampliar
  if(typeof PET_IMG_SETS!=='undefined'&&PET_IMG_SETS[id]){
    const px=Math.max(12,Number(size)||38);
    return `<img class="game-pixel-icon ${extraClass}" src="assets/pets/${id}/icon${globalThis.MXFamiliars?.evoluiu(id)?'-evo':''}.png" `
         + `width="${px}" height="${px}" alt="" aria-hidden="true" `
         + `style="image-rendering:pixelated;object-fit:contain;">`;
  }
  const pet=(typeof PET_SPRITES!=='undefined'&&PET_SPRITES[id])?PET_SPRITES[id]:null;
  return gamePixelIconHtml(pet?{spr:pet.idle,pal:pet.pal}:collGameIcon('paw'),size,null,extraClass);
}
function gamePetBossIconHtml(id,size=104){
  if(typeof PET_DEFS==='undefined'||!PET_DEFS[id])return '';
  const px=Math.max(20,Number(size)||104);
  // A prévia 4 × 3 inclui quatro quadros frontais na primeira linha.
  // O recorte por CSS funciona antes de a imagem carregar e também via file://.
  return `<span class="pet-wild-art" role="img" aria-label="${PET_DEFS[id].bossName}" style="--pet-wild-size:${px}px;background-image:url('assets/pets/animated-v2/${id}.png')"></span>`;
}
function hydrateGamePixelIcons(root=document){
  root.querySelectorAll('[data-pixel-icon]').forEach(slot=>{
    if(slot.dataset.pixelReady==='1')return;
    const size=Math.max(10,parseInt(slot.dataset.pixelSize||'26',10)||26);
    slot.innerHTML=gamePixelIconHtml(slot.dataset.pixelIcon,size);
    slot.dataset.pixelReady='1';
    slot.setAttribute('aria-hidden','true');
  });
}
function gameItemPixelKind(idOrName){
  const s=(idOrName||'').toString().toLowerCase();
  if(/trigo|wheat/.test(s))return 'wheat';
  if(/tomate/.test(s))return 'tomato';
  if(/erva|folha/.test(s))return 'herb';
  if(/cogumelo|fungo/.test(s))return 'mushroom';
  if(/raiz|sangue/.test(s))return 'root';
  if(/madeira|lenha/.test(s))return 'wood';
  if(/pedra|rocha|mineral/.test(s))return 'stone';
  if(/machado/.test(s))return 'axe';
  if(/arco|flecha/.test(s))return 'bow';
  if(/martelo|oficina|forja/.test(s))return 'hammer';
  if(/adaga|espada|lâmina/.test(s))return 'sword';
  if(/cajado|orbe|magia/.test(s))return 'orb';
  if(/escudo|peitoral/.test(s))return 'shield';
  if(/bota/.test(s))return 'boots';
  if(/anel|reliquia|relíquia/.test(s))return 'ring';
  return 'spark';
}
requestAnimationFrame(()=>hydrateGamePixelIcons(document));
const CODEX_RELIC_ART=Object.freeze({
  mage_arcane_core:'assets/icons/relics/mage_arcane_core.svg',
  mage_spellbook:'assets/icons/relics/mage_spellbook.svg',
  mage_elemental_orb:'assets/icons/relics/mage_elemental_orb.svg',
  mage_arcane_hourglass:'assets/icons/relics/mage_arcane_hourglass.svg',
  mage_astral_cloak:'assets/icons/relics/mage_astral_cloak.svg',
  mage_mana_fragment:'assets/icons/relics/mage_mana_fragment.svg',
  mage_arcane_eye:'assets/icons/relics/mage_arcane_eye.svg',
  mage_rune_circle:'assets/icons/relics/mage_rune_circle.svg',
  warrior_reinforced_plate:'assets/icons/relics/warrior_reinforced_plate.svg',
  warrior_whetstone:'assets/icons/relics/warrior_whetstone.svg',
  warrior_gauntlet:'assets/icons/relics/warrior_gauntlet.svg',
  warrior_guardian_medallion:'assets/icons/relics/warrior_guardian_medallion.svg',
  warrior_broken_shield:'assets/icons/relics/warrior_broken_shield.svg',
  warrior_heavy_boots:'assets/icons/relics/warrior_heavy_boots.svg',
  warrior_iron_emblem:'assets/icons/relics/warrior_iron_emblem.svg',
  warrior_titan_heart:'assets/icons/relics/warrior_titan_heart.svg',
  archer_shooter_glove:'assets/icons/relics/archer_shooter_glove.svg',
  archer_eagle_eye:'assets/icons/relics/archer_eagle_eye.svg',
  archer_reinforced_quiver:'assets/icons/relics/archer_reinforced_quiver.svg',
  archer_wind_feather:'assets/icons/relics/archer_wind_feather.svg',
  archer_hunter_sight:'assets/icons/relics/archer_hunter_sight.svg',
  archer_serrated_tip:'assets/icons/relics/archer_serrated_tip.svg',
  archer_precision_medallion:'assets/icons/relics/archer_precision_medallion.svg',
  archer_hunter_steps:'assets/icons/relics/archer_hunter_steps.svg',
  viking_war_horn:'assets/icons/relics/viking_war_horn.svg',
  viking_mead_mug:'assets/icons/relics/viking_mead_mug.svg',
  viking_blood_rune:'assets/icons/relics/viking_blood_rune.svg',
  viking_odin_eye:'assets/icons/relics/viking_odin_eye.svg',
  viking_berserker_fury:'assets/icons/relics/viking_berserker_fury.svg',
  viking_thor_totem:'assets/icons/relics/viking_thor_totem.svg',
  viking_frozen_beard:'assets/icons/relics/viking_frozen_beard.svg',
  viking_valhalla_heart:'assets/icons/relics/viking_valhalla_heart.svg',
  necromancer_soul_reservoir:'assets/icons/relics/necromancer_soul_reservoir.svg',
  necromancer_profane_army:'assets/icons/relics/necromancer_profane_army.svg',
  necromancer_reinforced_bones:'assets/icons/relics/necromancer_reinforced_bones.svg',
  necromancer_command_dead:'assets/icons/relics/necromancer_command_dead.svg',
  necromancer_soul_harvest:'assets/icons/relics/necromancer_soul_harvest.svg',
  necromancer_corpse_master:'assets/icons/relics/necromancer_corpse_master.svg',
  necromancer_blood_pact:'assets/icons/relics/necromancer_blood_pact.svg',
  necromancer_last_breath:'assets/icons/relics/necromancer_last_breath.svg',
  universal_light_boots:'assets/icons/relics/universal_light_boots.svg',
  universal_red_heart:'assets/icons/relics/universal_red_heart.svg',
  universal_combat_ration:'assets/icons/relics/universal_combat_ration.svg',
  universal_agile_gloves:'assets/icons/relics/universal_agile_gloves.svg',
  universal_luck_amulet:'assets/icons/relics/universal_luck_amulet.svg',
  universal_merchant_bag:'assets/icons/relics/universal_merchant_bag.svg',
  universal_runic_magnet:'assets/icons/relics/universal_runic_magnet.svg',
  universal_golden_clover:'assets/icons/relics/universal_golden_clover.svg',
  dng_relic_vamp:'assets/codex/relics/dng_relic_vamp.png',
  dng_relic_crit:'assets/codex/relics/dng_relic_crit.png',
  dng_relic_shield:'assets/codex/relics/dng_relic_shield.png',
  dng_relic_speed:'assets/codex/relics/dng_relic_speed.png',
  dng_relic_aoe:'assets/codex/relics/dng_relic_aoe.png',
  dng_relic_gold:'assets/codex/relics/dng_relic_gold.png',
  dng_relic_regen:'assets/codex/relics/dng_relic_regen.png',
  dng_relic_maxhp:'assets/codex/relics/dng_relic_maxhp.png',
  dng_ring_furia:'assets/codex/relics/dng_ring_furia.png',
  dng_ring_vampirico:'assets/codex/relics/dng_ring_vampirico.png',
  dng_ring_critico:'assets/codex/relics/dng_ring_critico.png',
  dng_ring_ganancia:'assets/codex/relics/dng_ring_ganancia.png',
  dng_ring_vitalidade:'assets/codex/relics/dng_ring_vitalidade.png',
  dng_ring_pressa:'assets/codex/relics/dng_ring_pressa.png',
  dng_ring_regen:'assets/codex/relics/dng_ring_regen.png'
});
window.CODEX_RELIC_ART=CODEX_RELIC_ART;
function codexRelicIcon(id,color='#7bd99a'){
  const path=CODEX_RELIC_ART[id];
  return path?{artPath:path,color}:null;
}
function collItemIcon(it,classId){
  const relicIcon=codexRelicIcon(it?.id);
  if(relicIcon)return relicIcon;
  if(it?.pixelIcon)return collGameIcon(it.pixelIcon);
  const n=(it.name||'').toLowerCase();
  // Ícones específicos vêm primeiro para evitar que palavras amplas como
  // "arcana" ou "gelo" façam vários itens diferentes parecerem iguais.
  if(/magia glacial/.test(n)) return collGameIcon('ice',{B:'#72cfea',W:'#e8fbff'});
  if(/orbe duplo/.test(n)) return collGameIcon('double_orb');
  if(/vórtice/.test(n)) return collGameIcon('vortex',{B:'#72cfea',P:'#9a62e8'});
  if(/carga arcana/.test(n)) return collGameIcon('lightning',{Y:'#c477ff',W:'#e8d8ff'});
  if(/explosão arcana/.test(n)) return collGameIcon('blast',{Y:'#a965ef',O:'#55cfff',R:'#d8b4ff'});
  if(/meteoro arcano/.test(n)) return collGameIcon('fire',{R:'#ff5038',O:'#ff8a2a',Y:'#ffe071'});
  if(/bênção lunar|benção lunar/.test(n)) return collGameIcon('moon');
  if(/torrente gelada/.test(n)) return collGameIcon('wave',{B:'#72cfea',W:'#e8fbff'});
  if(/visão arcana/.test(n)) return collGameIcon('eye',{P:'#65c8ff',R:'#e7fbff'});
  if(/barreira de gelo/.test(n)) return collGameIcon('shield',{G:'#72cfea',g:'#327ca0',W:'#e8fbff'});
  if(/farol/.test(n)) return collGameIcon('beacon');
  if(/palantír/.test(n)) return collGameIcon('eye');
  if(/acampamento/.test(n)) return collGameIcon('camp');
  if(/ninho de águias/.test(n)) return collGameIcon('eagle');
  if(/banquete de guerra/.test(n)) return collGameIcon('meat');
  if(/fortaleza viva/.test(n)) return collGameIcon('castle');
  if(/vínculo de plasma|tempestade plasma/.test(n)) return collGameIcon('lightning',{Y:'#5fffd0',W:'#d8fff5'});
  if(/flecha ígnea/.test(n)) return collGameIcon('bow',{G:'#ef6b3c',g:'#9f2d20',Y:'#ffd16a'});
  if(/fúria de combate|fúria beserker|grito ampliado/.test(n)) return collGameIcon('blast',{Y:'#ff7147',O:'#c62f27',R:'#7d1717'});
  if(/machado/.test(n)) return collGameIcon('axe');
  if(/arco|flecha|ninho|balista/.test(n)) return collGameIcon('bow');
  if(/lâmina|espada|contra-ataque/.test(n)) return collGameIcon('sword');
  if(/escudo|barreira|fortaleza|capa/.test(n)) return collGameIcon('shield');
  if(/poção|banquete/.test(n)) return collGameIcon('potion');
  if(/veloc|carga de guerra|pés ligeiros|fúria/.test(n)) return collGameIcon('boots');
  if(/gelo|glacial|geada/.test(n)) return collGameIcon('ice',{B:'#72cfea',W:'#e8fbff'});
  if(/visão|olho|precisão|crítica/.test(n)) return collGameIcon('target');
  if(/orbe|arcana|explosão/.test(n)) return collGameIcon('orb');
  if(/fogo|chama|ígnea|meteoro/.test(n)) return collGameIcon('fire');
  if(/raiz|floresta|ent|águia/.test(n)) return collGameIcon('tree');
  if(/sangue|vampir|alma|osso/.test(n)) return collGameIcon('skull',{W:'#d94a38',S:'#7b1520'});
  return collGameIcon(({mage:'orb',warrior:'sword',archer:'bow',viking:'axe'})[classId]||'ring');
}
function collBlessingIcon(card){
  return collGameIcon('orb');
}
function collGodName(god){
  return (god||'').replace(/^[^A-Za-zÀ-ÿ]+/,'').trim();
}
function collCard(icon,name,hint,locked,onclickFn,rarity,color){
  const d=document.createElement('div');
  const rarClass=rarity?'r-'+rarity:'';
  d.className='coll-card'+(locked?' locked':'')+(rarClass?' '+rarClass:'');
  if(icon&&typeof icon==='object'&&icon.weaponType)d.classList.add('weapon-art-card');
  if(icon&&typeof icon==='object'&&icon.artPath)d.classList.add('codex-art-card');
  // Cor do anel do medalhão: explícita > raridade > dourado padrão
  const rarRing={common:'#8a8a8a',uncommon:'#22cc55',rare:'#2277ee',epic:'#9933cc',legendary:'#ddaa00'};
  const ring=color||rarRing[rarity]||'#c8a84b';
  d.style.setProperty('--cc', ring);
  // Color for hint badge
  const hintColor=hint&&hint.includes('×')?'#ddaa44':hint&&hint.includes('✓')?'#44dd88':hint&&hint.includes('???')?'#3a2e28':'#5a4820';
  d.innerHTML=`
    <div class="coll-card-icon-wrap">
      ${collIconHtml(icon,46)}
    </div>
    <div class="coll-card-name">${name}</div>
    <div class="coll-card-hint" style="color:${hintColor};font-weight:${hint&&hint.includes('✓')?'bold':'normal'}">${hint||''}</div>`;
  if(!locked&&onclickFn) d.onclick=()=>{
    document.querySelectorAll('.coll-card').forEach(c=>c.classList.remove('active-card'));
    d.classList.add('active-card');
    onclickFn();
  };
  return d;
}

function collStatBar(label,val,max,color,unit){
  unit=unit||'';
  const pct=Math.min(100,Math.round(val/max*100));
  return `<div class="coll-stat-row"><span class="coll-stat-label">${label}</span><div class="coll-stat-bar"><div class="coll-stat-fill" style="width:${pct}%;background:${color}"></div></div><span class="coll-stat-val">${val}${unit}</span></div>`;
}

// ── ARMAS ──
function renderCollWeapons(grid){
  const classLabels={mage:'Mago',warrior:'Guerreiro',archer:'Arqueiro',viking:'Viking',necromancer:'Necromante'};
  const elementLabels={fire:'Fogo',ice:'Gelo',electric:'Elétrico',poison:'Veneno',shadow:'Sombras',arcane:'Arcano',solar:'Solar',wind:'Vento',blood:'Sangue',physical:'Físico'};
  for(const classId of ['mage','warrior','archer','viking','necromancer']){
    for(const spec of CAMPAIGN_WEAPON_SPECS[classId]||[]){
      const def=WEAPON_DEFS[spec[0]];if(!def)continue;
      const element=campaignWeaponElement(def.id);
      const icon={weaponType:def.id};
      const card=collCard(icon,def.name,elementLabels[element]||'Físico',false,()=>showCollWeaponDetail(def),null,def.color);
      const badge=document.createElement('div');
      badge.className='coll-weapon-class';badge.style.color=CLASS_DEFS[classId]?.color||def.color;badge.textContent=classLabels[classId];
      card.appendChild(badge);grid.appendChild(card);
    }
  }
}

function showCollWeaponDetail(w){
  const det=document.getElementById('coll-detail');
  det.className='coll-detail visible';
  const classNames={mage:'Mago · Magia',warrior:'Guerreiro · Corpo a corpo',archer:'Arqueiro · Longo alcance',viking:'Viking · Corpo a corpo',necromancer:'Necromante · Invocações'};
  const elementNames={fire:'Fogo',ice:'Gelo',electric:'Elétrico',poison:'Veneno',shadow:'Sombras',arcane:'Arcano',solar:'Solar',wind:'Vento',blood:'Sangue',physical:'Físico'};
  const rarRows=RARITIES.map((r,index)=>{
    const c=RARITY_COLORS[r],dmg=Math.round(campaignWeaponDamage(w,r)),cd=(campaignWeaponCooldown(w,r)/1000).toFixed(2),power=w.stages[index]||w.stages[0];
    return `<div class="coll-weapon-tier" style="--tier-color:${c}">
      <div class="coll-weapon-tier-head"><div class="coll-weapon-tier-name">${RARITY_NAMES[r].toUpperCase()}</div><div class="coll-weapon-tier-stats">${dmg} DANO · ${cd}s</div></div>
      <div class="coll-weapon-power">${power}</div>
    </div>`;
  }).join('');
  det.innerHTML=`
    <div class="coll-det-header">
      <div class="coll-det-icon">${collIconHtml({weaponType:w.id},54)}</div>
      <div class="coll-det-info">
        <div class="coll-det-name">${w.name}</div>
        <div class="coll-det-type">${classNames[w.classId]} · ${elementNames[campaignWeaponElement(w.id)]}</div>
      </div>
    </div>
    <div class="coll-det-divider"></div>
    <div class="coll-det-stats">
      ${collStatBar('Dano',w.baseDmg,60,'#ff6655')}
      ${collStatBar('Alcance',w.range,400,'#44aaff')}
      ${collStatBar('Veloc.',+(1000/w.cd).toFixed(1),2,'#44dd66','×/s')}
    </div>
    <h3 class="coll-det-section-title">PODERES POR RARIDADE</h3>
    ${rarRows}`;
}

// ── ITENS ──
function renderCollItems(grid){
  const section=title=>{
    const heading=document.createElement('div');
    heading.className='coll-section-heading';heading.textContent=title;grid.appendChild(heading);
  };
  const showBuffDetail=(spec,className,color)=>{
    const icon=collItemIcon(spec,className);
    const tiers=RARITIES.map(r=>`<div class="coll-weapon-tier" style="--tier-color:${RARITY_COLORS[r]}"><div class="coll-weapon-tier-name">${RARITY_NAMES[r].toUpperCase()}</div><div class="coll-weapon-power">${campaignShopBuffDescription(spec,r)}</div></div>`).join('');
    const det=document.getElementById('coll-detail');det.className='coll-detail visible';
    det.innerHTML=`<div class="coll-det-header"><div class="coll-det-icon">${collIconHtml(icon,54)}</div><div class="coll-det-info"><div class="coll-det-name">${spec.name}</div><div class="coll-det-type">${className}</div><div class="coll-det-kills">Compra única por campanha</div></div></div><div class="coll-det-divider"></div><h3 class="coll-det-section-title">PODERES POR RARIDADE</h3>${tiers}`;
  };
  const classNames={mage:'Mago',warrior:'Guerreiro',archer:'Arqueiro',viking:'Viking',necromancer:'Necromante'};
  const classColors={mage:'#b35cff',warrior:'#f05a42',archer:'#48d878',viking:'#e7b44a',necromancer:'#70d98b'};
  section('RELIQUIAS DE CLASSE');
  Object.entries(CAMPAIGN_CLASS_BUFFS).forEach(([classId,specs])=>specs.forEach(spec=>{
    const icon=collItemIcon(spec,classId);
    const card=collCard(icon,spec.name,classNames[classId],false,()=>showBuffDetail(spec,classNames[classId],classColors[classId]),null,classColors[classId]);
    const badge=document.createElement('div');badge.className='coll-weapon-class';badge.style.color=classColors[classId];badge.textContent=classNames[classId];card.appendChild(badge);grid.appendChild(card);
  }));
  section('ITENS UNIVERSAIS DA LOJA');
  CAMPAIGN_UNIVERSAL_ITEMS.forEach(spec=>{
    const icon=collItemIcon(spec);
    grid.appendChild(collCard(icon,spec.name,'Universal',false,()=>showBuffDetail(spec,'Item universal','#e4c65a'),null,'#e4c65a'));
  });
  const dungeonNoCodex=typeof window.recursoLigado!=='function'||window.recursoLigado('dungeon');
  if(dungeonNoCodex&&Array.isArray(window.DNG_RELICS)){
    section('RELIQUIAS DA DUNGEON');
    window.DNG_RELICS.forEach(it=>{
      const icon=codexRelicIcon(`dng_relic_${it.id}`,'#63d8d1')||collItemIcon(it);
      grid.appendChild(collCard(icon,it.name,`${it.price} moedas`,false,()=>{
        const det=document.getElementById('coll-detail');det.className='coll-detail visible';
        det.innerHTML=`<div class="coll-det-header"><div class="coll-det-icon">${collIconHtml(icon,54)}</div><div class="coll-det-info"><div class="coll-det-name">${it.name}</div><div class="coll-det-type">Relíquia da Dungeon</div></div></div><div class="coll-det-divider"></div><div style="font-size:14px;color:#a9c8bd;line-height:1.7;">${it.desc}</div><div style="font-size:12px;color:#5f8c80;margin-top:8px;">Disponível no Ferreiro por ${it.price} moedas.</div>`;
      },null,'#63d8d1'));
    });
  }
  if(dungeonNoCodex&&Array.isArray(window.DNG_RING_TYPES)){
    section('ANEIS DA DUNGEON');
    window.DNG_RING_TYPES.forEach(it=>{
      const icon=codexRelicIcon(`dng_ring_${it.id}`,'#a875ef')||collGameIcon('ring');
      grid.appendChild(collCard(icon,it.name,'Equipável',false,()=>{
        const det=document.getElementById('coll-detail');det.className='coll-detail visible';
        det.innerHTML=`<div class="coll-det-header"><div class="coll-det-icon">${collIconHtml(icon,54)}</div><div class="coll-det-info"><div class="coll-det-name">${it.name}</div><div class="coll-det-type">Anel da Dungeon</div></div></div><div class="coll-det-divider"></div><div style="font-size:14px;color:#bda7d8;line-height:1.7;">Anel equipável encontrado durante as expedições. Seus atributos escalam com a raridade e o piso.</div>`;
      },null,'#a875ef'));
    });
  }
}

// ── BESTIÁRIO ──
const BESTIARY=[
  {id:'runner_goblin',  icon:'👺',name:'Goblin Corredor',   biome:'Castelo', color:'#3db830',hp:30,hpGrow:8,  dmg:6, dmgGrow:0.8, spr:()=>GOB_DOWN[0], pal:()=>PAL_GOBLIN, art:'assets/enemies/goblin/codex.png'},
  {id:'shield_orc',     icon:'🛡️',name:'Orc Escudeiro',     biome:'Castelo', color:'#4a8c30',hp:55,hpGrow:12, dmg:10,dmgGrow:1.2, spr:()=>ORC_DOWN[0], pal:()=>PAL_ORC, art:'assets/enemies/shieldorc/codex.png'},
  {id:'archer_skeleton',icon:'💀',name:'Esqueleto Arqueiro', biome:'Castelo', color:'#ece4cc',hp:25,hpGrow:6,  dmg:8, dmgGrow:1.0, spr:()=>SKL_DOWN[0], pal:()=>PAL_SKELETON, art:'assets/enemies/skelarcher/codex.png'},
  {id:'spitting_spider',icon:'🕷️',name:'Aranha Cuspidora',  biome:'Floresta',color:'#888858',hp:35,hpGrow:9,  dmg:7, dmgGrow:0.9, spr:()=>SPD[0], pal:()=>PAL_SPIDER, art:'assets/enemies/spider2/codex.png'},
  {id:'corrupt_ent',    icon:'🌳',name:'Ent Corrompido',     biome:'Floresta',color:'#4a8228',hp:80,hpGrow:18, dmg:12,dmgGrow:1.5, spr:()=>ENT_SPR[0], pal:()=>PAL_ENT, art:'assets/enemies/ent/codex.png'},
  {id:'hungry_wolf',    icon:'🐺',name:'Lobo Faminto',       biome:'Floresta',color:'#888070',hp:40,hpGrow:10, dmg:14,dmgGrow:1.8, spr:()=>WOLF_SPR[0], pal:()=>PAL_WOLF, art:'assets/enemies/wolf/codex.png'},
  {id:'shroom',         icon:'🍄',name:'Cogumelo Esporo',    biome:'Floresta',color:'#cc2a24',hp:50,hpGrow:8,  dmg:12,dmgGrow:1.2, spr:()=>SHROOM_SPR[0], pal:()=>PAL_SHROOM, art:'assets/enemies/shroom/codex.png'},
  {id:'ice_zombie',     icon:'🧟',name:'Zumbi de Gelo',      biome:'Neve',    color:'#9abcbc',hp:45,hpGrow:10, dmg:8, dmgGrow:1.0, spr:()=>SNOW_ZOMBIE[0], pal:()=>PAL_SNOW_ZOMBIE, art:'assets/enemies/icezombie/codex.png'},
  {id:'crystal_golem',  icon:'💎',name:'Golem de Cristal',   biome:'Neve',    color:'#a8d8f8',hp:100,hpGrow:22,dmg:15,dmgGrow:2.0, spr:()=>ICE_GOLEM[0], pal:()=>PAL_ICE_GOLEM, art:'assets/enemies/crystalgolem/codex.png'},
  {id:'wind_specter',   icon:'👻',name:'Espectro dos Ventos',biome:'Neve',    color:'#9898cc',hp:30,hpGrow:7,  dmg:10,dmgGrow:1.2, spr:()=>SPECTER_SPR[0], pal:()=>PAL_SPECTER, art:'assets/enemies/windspecter/codex.png'},
  {id:'sand_worm_small',icon:'🪱',name:'Verme de Areia',     biome:'Deserto', color:'#d4a830',hp:60,hpGrow:14, dmg:12,dmgGrow:1.5, spr:()=>WORM_SPR[0], pal:()=>PAL_WORM, art:'assets/enemies/sandworm2/codex.png'},
  {id:'cultist',        icon:'🧙',name:'Cultista',           biome:'Deserto', color:'#cc3300',hp:35,hpGrow:8,  dmg:18,dmgGrow:2.2, spr:()=>CULTIST_SPR[0], pal:()=>PAL_CULTIST, art:'assets/enemies/cultist/codex.png'},
  {id:'obsidian_scorpion',icon:'🦂',name:'Escorpião Obsidiana',biome:'Deserto',color:'#c8742c',hp:50,hpGrow:11,dmg:16,dmgGrow:2.0, spr:()=>SCORPION_SPR[0], pal:()=>PAL_SCORPION, art:'assets/enemies/scorpion/codex.png'},
  {id:'fire_imp',       icon:'😈',name:'Diabrete de Fogo',   biome:'Vulcão',  color:'#cc2200',hp:30,hpGrow:7,  dmg:20,dmgGrow:2.5, spr:()=>IMP_SPR[0], pal:()=>PAL_IMP, art:'assets/enemies/fireimp/codex.png'},
  {id:'demon_knight',   icon:'⚔️',name:'Cavaleiro Demônio',  biome:'Vulcão',  color:'#880030',hp:90,hpGrow:20, dmg:22,dmgGrow:2.8, spr:()=>DKNIGHT_SPR[0], pal:()=>PAL_DKNIGHT, art:'assets/enemies/demonknight/codex.png'},
  {id:'lava_bat',       icon:'🦇',name:'Morcego de Lava',    biome:'Vulcão',  color:'#cc3800',hp:25,hpGrow:6,  dmg:12,dmgGrow:1.4, spr:()=>LAVABAT_SPR[0], pal:()=>PAL_LAVABAT, art:'assets/enemies/lavabat/codex.png'},
  {id:'grumete',        icon:'🗡️',name:'Grumete Saqueador',  biome:'Navio',   color:'#c9402a',hp:32,hpGrow:4.4,dmg:10,dmgGrow:1.3, art:'assets/enemies/grumete/codex.png'},
  {id:'pistoleiro',     icon:'🔫',name:'Pistoleiro Afogado', biome:'Navio',   color:'#4fb09c',hp:34,hpGrow:4.6,dmg:13,dmgGrow:1.5, art:'assets/enemies/pistoleiro/codex.png'},
  {id:'bucaneiro',      icon:'🛢️',name:'Bucaneiro do Barril',biome:'Navio',   color:'#b87842',hp:70,hpGrow:8,  dmg:15,dmgGrow:1.6, art:'assets/enemies/bucaneiro/codex.png'},
  {id:'caranguejo',     icon:'🦀',name:'Caranguejo de Casco',biome:'Navio',   color:'#d8624a',hp:135,hpGrow:16,dmg:20,dmgGrow:1.9, art:'assets/enemies/caranguejo/codex.png'},
  {id:'carpideira',     icon:'😱',name:'Carpideira',         biome:'Grécia',  color:'#b78cf0',hp:46,hpGrow:5.2,dmg:12,dmgGrow:1.4, art:'assets/enemies/carpideira/codex.png'},
  {id:'argos',          icon:'👁️',name:'Cria de Argos',      biome:'Grécia',  color:'#ffb45a',hp:42,hpGrow:4.8,dmg:12,dmgGrow:1.4, art:'assets/enemies/argos/codex.png'},
  {id:'hoplita',        icon:'🛡️',name:'Hoplita de Pedra',   biome:'Grécia',  color:'#d6b99b',hp:64,hpGrow:8,  dmg:15,dmgGrow:1.5, art:'assets/enemies/hoplita/codex.png'},
  {id:'minotauro',      icon:'🐂',name:'Minotauro',          biome:'Grécia',  color:'#c9693f',hp:150,hpGrow:16,dmg:21,dmgGrow:1.6,  art:'assets/enemies/minotauro/codex.png'},
];
function renderCollEnemies(grid){
  BESTIARY.forEach(e=>{
    const killed=(defeatedEnemies[e.id]||0)>0;
    // A arte real dos inimigos, a mesma que o jogo desenha. O Codex mostrava
    // o desenho procedural antigo, que virou reserva para quem nao tem arte.
    const eIcon=e.art?{artPath:e.art,color:e.color}
                :e.spr?{spr:e.spr(),pal:e.pal()}:collGameIcon('skull');
    grid.appendChild(collCard(eIcon,e.name,killed?e.biome+' × '+(defeatedEnemies[e.id]):'???',!killed,killed?()=>showCollEnemyDetail(e):null,null,e.color));
  });
}
/* Vida e dano vem de statsInimigo(), a mesma tabela que o jogo usa para
   criar o inimigo. Os campos hp/hpGrow/dmg/dmgGrow das entradas abaixo eram
   uma copia a mao e sairam de sincronia: 15 dos 16 anunciavam numero que o
   jogo nao entregava. Ficam como reserva, para o caso de a tabela nao estar
   carregada (o Codex tambem abre pelo menu, antes de comecar a partida). */
function statsCodex(e){
  if(typeof statsInimigo!=='function') return e;
  const a=statsInimigo(1,e.id), b=statsInimigo(2,e.id);
  if(!a||!b) return e;
  // Arredonda: 24.4-22.2 da' 2.1999999999999993 em ponto flutuante, e isso
  // ia parar na tela como "+2.1999999999999993 dano por onda".
  const r=v=>Math.round(v*100)/100;
  const hpGrow=r(b.hp-a.hp), dmgGrow=r(b.dmg-a.dmg);
  return {...e, hp:r(a.hp-hpGrow), hpGrow, dmg:r(a.dmg-dmgGrow), dmgGrow};
}
function showCollEnemyDetail(e0){
  const e=statsCodex(e0);
  const det=document.getElementById('coll-detail'); det.className='coll-detail visible';
  const enemyIcon=e.art?{artPath:e.art,color:e.color}
                  :e.spr?{spr:e.spr(),pal:e.pal()}:collGameIcon('skull');
  const kills=defeatedEnemies[e.id]||0;
  // Vida e dano no Normal, com o reforço das ondas finais: o que chega na partida.
  const normal=typeof DIFF!=='undefined'?DIFF.medium:null;
  const forca=o=>normal&&typeof reforcoDaOnda==='function'?reforcoDaOnda(o,normal):{hp:1,dmg:1};
  const vidaEm=o=>Math.round((e.hp+o*e.hpGrow)*(normal?.enemyHp||1)*forca(o).hp),danoEm=o=>Math.round((e.dmg+o*e.dmgGrow)*(normal?.enemyDmg||1)*forca(o).dmg*10)/10;
  const ULTIMA=CAMPAIGN_LAST_WAVE,hpMax=vidaEm(ULTIMA),marcas=[1,...Array.from({length:ULTIMA/5},(_,i)=>5*i+5)].map(n=>`<span>${n}</span>`).join('');
  const hpBars=Array.from({length:ULTIMA},(_,i)=>{const hp=vidaEm(i+1);const pct=Math.min(100,Math.round(hp/hpMax*100));return `<div class="coll-chart-bar" style="height:${pct}%;background:${e.color}bb" title="Onda ${i+1}: ${hp} HP"></div>`;}).join('');
  // A Aranha Cuspidora nao causa dano nenhum: sem dano de contato, e a teia
  // dela so' reduz velocidade. Sem esta guarda o grafico dividia 0 por 0 e
  // saia com height:NaN%.
  const dmgMax=danoEm(ULTIMA);
  const semDano=!(dmgMax>0);
  const dmgBars=semDano?'':Array.from({length:ULTIMA},(_,i)=>{const dmg=danoEm(i+1);const pct=Math.min(100,Math.round(dmg/dmgMax*100));return `<div class="coll-chart-bar" style="height:${pct}%;background:#cc444488" title="Onda ${i+1}: ${dmg} dmg"></div>`;}).join('');
  det.innerHTML=`<div class="coll-det-header"><div class="coll-det-icon">${collIconHtml(enemyIcon,54)}</div><div class="coll-det-info"><div class="coll-det-name">${e.name}</div><div class="coll-det-type">${e.biome}</div><div class="coll-det-kills">${kills} eliminados</div></div></div>`
    +`<div class="coll-det-stats">${collStatBar('Vida onda 1',vidaEm(1),300,'#44cc66')}${collStatBar('Dano onda 1',danoEm(1),50,'#ff5555')}</div>`
    +`<div style="font-size:12px;color:#8a6830;margin-top:2px;">Valores do Normal. Da 6ª onda em diante toda a horda ganha um reforço extra.</div>`
    +`<div class="coll-chart-wrap"><div class="coll-chart-title">VIDA POR ONDA (1-${ULTIMA})</div><div class="coll-chart">${hpBars}</div><div class="coll-chart-labels">${marcas}</div></div>`
    +(semDano
      ?`<div class="coll-chart-wrap"><div class="coll-chart-title">DANO POR ONDA (1-${ULTIMA})</div><div style="font-size:12px;color:#8a6830;padding:6px 2px;">Não causa dano direto — atrapalha em vez de ferir.</div></div>`
      :`<div class="coll-chart-wrap"><div class="coll-chart-title">DANO POR ONDA (1-${ULTIMA})</div><div class="coll-chart">${dmgBars}</div><div class="coll-chart-labels">${marcas}</div></div>`);
}

// ── CLASSES ──
function renderCollClasses(grid){
  Object.values(CLASS_DEFS).forEach(cd=>{
    const clsPal={'mage':()=>PAL_WIZARD,'warrior':()=>PAL_WARRIOR_P,'archer':()=>PAL_ARCHER_P,'viking':()=>PAL_VIKING_P,'necromancer':()=>PAL_NECROMANCER}[cd.id];
    const clsSet=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[cd.id]:null;
    const clsIcon=clsSet
      ?{artPath:clsSet.base+(clsSet.icon||'icon.png')}
      :((typeof WIZ!=='undefined'&&clsPal)
        ?{spr:WIZ.down[0],pal:clsPal()}
        :collGameIcon(({mage:'orb',warrior:'sword',archer:'bow',viking:'axe',necromancer:'skull'})[cd.id]||'orb'));
    grid.appendChild(collCard(
      clsIcon,
      cd.name, cd.badge, false,
      ()=>{
        const det=document.getElementById('coll-detail');det.className='coll-detail visible';
        const col=cd.color;
        const statBars=[
          collStatBar('Vida',     cd.stats.vida,   100, '#44cc66'),
          collStatBar('Dano',     cd.stats.dano,   100, '#ff5555'),
          collStatBar('Velocidade',cd.stats.veloc, 100, '#44aaff'),
          collStatBar('Crítico',  cd.stats.crit,   100, '#ffcc44'),
        ].join('');
        const activeClassBuffs=(window.CAMPAIGN_CLASS_BUFFS?.[cd.id]||cd.shopItems);
        const itemList=activeClassBuffs.map(it=>`<div style="display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
          ${collIconHtml(collItemIcon(it,cd.id),28)}
          <div><div style="font-size:14px;color:#f0d080;">${it.name}</div><div style="font-size:11px;color:#7a6030;">${it.values?`Comum: ${campaignShopBuffDescription(it,'common')} · Lendário: ${campaignShopBuffDescription(it,'legendary')}`:it.desc}</div></div>
          <span style="font-size:10px;color:#c8a84b;margin-left:auto;">ÚNICO</span>
        </div>`).join('');
        const universalItems=window.CAMPAIGN_UNIVERSAL_ITEMS||[];
        const universalList=universalItems.map(it=>`<div style="display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
          ${collIconHtml(collItemIcon(it,'universal'),28)}
          <div><div style="font-size:14px;color:#79e89a;">${it.name}</div><div style="font-size:11px;color:#63806b;">Comum: ${campaignShopBuffDescription(it,'common')} · Lendário: ${campaignShopBuffDescription(it,'legendary')}</div></div>
          <span style="font-size:10px;color:#79e89a;margin-left:auto;">TODAS AS CLASSES</span>
        </div>`).join('');
        det.innerHTML=`
          <div style="border-bottom:2px solid ${col}44;padding-bottom:8px;margin-bottom:8px;">
            <div style="margin-bottom:4px;">${collIconHtml(clsIcon,54)}</div>
            <div style="font-size:24px;font-weight:bold;color:${col};letter-spacing:2px;">${cd.name}</div>
            <div style="font-size:12px;color:#5a4020;letter-spacing:3px;text-transform:uppercase;margin-bottom:6px;">${cd.badge}</div>
            <div style="font-size:12px;color:#a09060;line-height:1.6;">${cd.desc}</div>
          </div>
          <div class="coll-det-stats">${statBars}</div>
          <div style="background:rgba(0,0,0,0.3);border:1px solid ${col}33;border-radius:4px;padding:6px 8px;margin:6px 0;">
            <div style="font-size:12px;font-weight:bold;color:${col};letter-spacing:1px;margin-bottom:3px;">HABILIDADE: ${cd.ability}</div>
            <div style="font-size:12px;color:#a09060;">${cd.abilityDesc}</div>
            ${globalThis.MXUlt?`<div style="font-size:12px;font-weight:bold;color:${col};letter-spacing:1px;margin:7px 0 3px;">ULT: ${MXUlt.DADOS[cd.id].nome}</div>
            <div style="font-size:12px;color:#a09060;">${MXUlt.DADOS[cd.id].resumo} Enche derrubando inimigos, ferindo chefes, aguentando pancada e esquivando na hora do golpe.</div>`:''}
          </div>
          <div style="font-size:11px;color:#5a4020;letter-spacing:2px;margin:6px 0 4px;">BUFFS EXCLUSIVOS DA LOJA (${activeClassBuffs.length})</div>
          <div style="max-height:130px;overflow-y:auto;">${itemList}</div>
          <div style="font-size:11px;color:#4f7d5d;letter-spacing:2px;margin:10px 0 4px;">ITENS UNIVERSAIS DA LOJA (${universalItems.length})</div>
          <div style="max-height:130px;overflow-y:auto;">${universalList}</div>
        `;
      }
    , null, cd.color));
  });
}

// ── BOSSES ──
function renderCollBosses(grid){
  const BOSS_DATA=CODEX_BOSS_DATA;
  // A onda da campanha também revela os mini-chefes nos saves existentes;
  // o Brutamontes não depende de uma onda 30 fora dos capítulos.
  const maxWave=SaveSystem.readNumber('mvh_max_wave',0);
  BOSS_DATA.forEach(b=>{
    const unlocked=maxWave>=b.wave;
    const bIcon=b.art?{artPath:b.art,color:b.color}
                     :b.spr?{spr:b.spr(),pal:b.pal()}:collGameIcon('skull');
    grid.appendChild(collCard(bIcon,b.name,'Onda '+b.wave,!unlocked,unlocked?()=>{
      const det=document.getElementById('coll-detail');det.className='coll-detail visible';
      det.innerHTML=`
        <div class="coll-det-header">
          <div class="coll-det-icon">${collIconHtml(bIcon,54)}</div>
          <div class="coll-det-info">
            <div class="coll-det-name">${b.name}</div>
            <div class="coll-det-type">${b.biome} · Onda ${b.wave}</div>
          </div>
        </div>
        <section class="coll-boss-story">
          <h3 class="coll-det-section-title">HISTÓRIA</h3>
          <p class="coll-det-copy">${b.story}</p>
        </section>
        <section class="coll-boss-abilities">
          <h3 class="coll-det-section-title">PODERES E ATAQUES</h3>
          <ul class="coll-boss-powers">${b.powers.map(([name,desc])=>`<li><strong>${name}</strong><p>${desc}</p></li>`).join('')}</ul>
        </section>
        <h3 class="coll-det-section-title">ATRIBUTOS BASE</h3>
        <div class="coll-det-stats">
          ${collStatBar('Vida',b.hp,10500,'#44cc66')}
          ${collStatBar('Dano',b.dmg,175,'#ff5555')}
          ${collStatBar('Onda',b.wave,CAMPAIGN_LAST_WAVE,'#ffcc44')}
        </div>
        <p class="coll-det-copy coll-det-note">${vidaNaCampanha(b)}${b.statsNote||'Valores antes dos modificadores de dificuldade, raridade e progressão do capítulo. Vida, dano e escudos podem variar na partida.'}</p>
      `;
    }:null,null,b.color));
  });
}

// A vida com que o chefe chega na campanha: Normal, uma pessoa, raridade comum.
function vidaNaCampanha(b){
  const mini=typeof CampaignObjectives!=='undefined'?CampaignObjectives.MINI_HP?.[b.wave]:0;
  const vida=mini||(typeof BOSS_HP_ONDA!=='undefined'&&BOSS_HP_ONDA[b.wave]?Math.round(b.hp*DIFF.medium.bossHp*BOSS_HP_ONDA[b.wave]):0);
  return vida?`Na campanha, no Normal, chega com <b>${vida.toLocaleString('pt-BR')}</b> de vida. `:'';
}

// Os senhores do Códex. Também mora aqui o que a ficha do Modo Chefão mostra
// (golpes), para as duas telas contarem a mesma coisa. Fica antes de "PETS": os
// testes rodam só este trecho.
const CODEX_BOSS_DATA=[
  {id:'brute',name:'Brutamontes da Guerra',wave:4,biome:'Castelo',color:'#4a7a28',hp:3500,dmg:20.4,art:'assets/bosses/orc/icon.png',
    story:'Antes da queda do castelo, o Brutamontes abria caminho para os exércitos do rei. Quando os portões ruíram, ele permaneceu entre os escombros, esperando uma ordem que nunca chegou. A corrupção transformou sua lealdade em fúria: agora, qualquer viajante é um invasor, e cada pedra da fortaleza se tornou uma arma.',
    powers:[['Pedras giratórias','Prepara a mira e arremessa três pedras em leque.'],['Salto Esmagador Triplo','Encadeia três saltos sobre áreas marcadas; o último impacto é maior e mais forte.'],['Soco brutal','Golpeia quem fica perto e à sua frente.'],['Fúria de guerra','Abaixo de 40% de vida, ganha 55% de velocidade e reduz os intervalos dos arremessos e saltos.']],
    statsNote:'Valores base da onda 4. A vida varia com a dificuldade e o cooperativo.'},
  {id:'skeleton_king',name:'Rei Cadáver',wave:5,biome:'Castelo',color:'#ece4cc',hp:4300,dmg:43,art:'assets/bosses/skelking/icon.png',
    story:'O último soberano do castelo jurou que a morte jamais tomaria seu trono. Para cumprir a promessa, condenou a própria guarda a uma vigília eterna. Restam ossos sob a coroa, mas a vontade de governar ainda percorre as criptas — e o rei continua convocando súditos que já não podem recusar.',
    powers:[['Guarda dos mortos','Invoca oito esqueletos arqueiros para cercar a arena.'],['Giro Mortal e espada bumerangue','Avisa antes de girar, atinge a área próxima e lança a espada, que volta para sua mão.'],['Lâmina real','Ataca de perto com a espada.'],['Ressurreição','Ao cair pela primeira vez, retorna com 30% da vida máxima e fica 50% mais veloz.']]},
  {id:'hunter_spider',name:'Aranha Caçadora',wave:9,biome:'Floresta',color:'#e08a45',hp:3000,dmg:30,art:'assets/bosses/huntress/icon.png',
    story:'Nas trilhas onde as lanternas se apagam, a Caçadora vigia os limites do domínio de Aracne. Ela aprendeu a atravessar as frestas entre as sombras e a esperar pelo passo mais hesitante. Não guarda tesouros: guarda o caminho até sua rainha, deixando fios quase invisíveis entre as árvores.',
    powers:[['Mordida da caçadora','Persegue o herói e ataca quando alcança sua presa.'],['Investida da Caçadora','Marca uma direção por 0,8 segundo e avança em linha reta, sem corrigir a trajetória. Acerta cada herói uma única vez e depois fica parada por 1 segundo para se recuperar.'],['Armadilhas de Seda','Tece até três armadilhas no chão, com aviso antes de ativar. Duram 6 segundos e reduzem a velocidade em 30% enquanto o herói pisa nelas, sem causar dano nem imobilizar.'],['Fase Parcial','Desaparece por instantes e reaparece perto do alvo para atacar e desacelerar.'],['Cuspe Peçonhento','Marca no chão onde cada gota vai cair e cospe um leque de veneno. A gota fere quem está na marca e vira uma poça que envenena e deixa 20% mais lento por 4 segundos.'],['Laço de Seda','Mostra a linha do fio e o lança na direção marcada. Quem é fisgado é puxado até a boca e leva uma mordida. A esquiva atravessa o fio.'],['Emboscada do Alto','Sobe pelo fio e fica fora do alcance dos ataques. A sombra persegue o herói, para e pisca antes da queda. Se errar, fica enroscada por 1,3 segundo e sofre 25% a mais de dano.'],['Fúria da Caçadora','Abaixo da metade da vida, todos os golpes voltam 25% mais cedo e o cuspe ganha duas gotas.'],['Vínculo com Aracne','Derrotá-la aumenta em 6% o tempo de recarga dos ataques de Aracne no capítulo.']],
    statsNote:'Vida base: varia com a dificuldade e o cooperativo. Dano antes das defesas do herói: mordida até 30 (limite de 22% da vida máxima), Fase Parcial até 40 (28%), investida até 48 (32%), gota de veneno até 22 (16%), laço até 34 (24%) e queda até 44 (30%). Teias e poças não acumulam lentidão e somem ao derrotar a Caçadora.'},
  {id:'aracne',name:'Aracne Ancestral',wave:10,biome:'Floresta',color:'#aa66dd',hp:3600,dmg:60,art:'assets/bosses/aracne/icon.png',
    story:'Aracne tecia seus primeiros ninhos quando o bosque ainda era jovem. Por séculos, suas teias protegeram as raízes mais antigas. A corrupção envenenou esse pacto e transformou abrigo em armadilha. Hoje, a floresta inteira vibra em seus fios, anunciando cada passo de quem se aproxima de sua ninhada.',
    powers:[['Ninhada ancestral','Espalha ovos que eclodem em aranhas.'],['Salto Predatório','Salta sobre a posição marcada; se errar o primeiro ataque, tenta um segundo salto.'],['Teia cônica','Lança uma teia em cone que prende e desacelera por 2,5 segundos.'],['Mordida ancestral','Fere quem permanece perto de suas presas.']]},
  {id:'white_wolf',name:'Lobo Branco',wave:14,biome:'Neve',color:'#bfe0ff',hp:4140,dmg:70,art:'assets/bosses/whitewolf/icon.png',
    story:'Os caçadores da montanha contavam duas histórias: a de um lobo branco que guiava os perdidos até a trilha e a de uma fera que os seguia de volta. Levaram anos para perceber que era o mesmo bicho. O inverno sem fim calou o guia e soltou a fera. Ele ainda leva os perdidos para casa. A dele.',
    powers:[['Bote e investida','Na forma de lobo ele cerca o herói, salta no círculo marcado e cruza a arena em três retas seguidas.'],['Gelo no pelo','Sacode o corpo e solta duas voltas de lascas. Passe pelo vão entre elas.'],['Matilha de neve','Uiva e chama vultos que correm pelas faixas marcadas, primeiro de um lado e depois do outro.'],['Transformação','Com metade da vida fica em pé, recupera um quarto dela e troca todos os golpes.'],['Garras','Rasga duas vezes em leque e fecha com uma palmada no chão.'],['Caçada','Mira, salta longe e segura quem encontrar para arranhar cinco vezes. A esquiva desvia do salto e também solta o herói. Se ele errar, fica tonto: é a hora de atacar.'],['Rasgo glacial e bloco','Crava a garra e levanta fileiras de gelo, ou arranca um bloco do chão e arremessa. O bloco se parte em lascas.'],['Uivo do inverno','Um anel de gelo corre pelo chão e deixa lento quem for tocado. Atravesse com a esquiva.'],['Sede de sangue','Quando um herói fica com menos de 35% da vida, ele fareja, corre mais, ataca com mais frequência e se cura mais quando agarra.']],
    statsNote:'Valores base da onda 14. A vida varia com a dificuldade e o cooperativo.'},
  {id:'frost',name:'Gigante de Gelo',wave:15,biome:'Neve',color:'#88ccee',hp:4075,dmg:98,art:'assets/bosses/icegolem/icon.png',
    story:'Esculpido para guardar a fortaleza glacial, o Gigante carregava no peito a última chama de um inverno antigo. Quando seus criadores desapareceram, ele selou os salões sob camadas de gelo. O silêncio tornou-se sua única lei. Despertá-lo é fazer a própria montanha lembrar como se luta.',
    powers:[['Barreira glacial','Começa com um escudo de 2.000 pontos e cria outro de 1.000 ao chegar à metade da vida. Enquanto protegido, recupera 18 de vida por segundo.'],['Erupção de gelo','Ergue linhas de espinhos que causam 60% do dano base e congelam por 1 segundo.'],['Punho congelante','O soco de perto congela por 0,6 segundo.'],['Nevasca','Empurra os heróis lateralmente e, ao terminar, congela por 0,6 segundo.'],['Bola de neve','Junta um boneco de neve sem corpo e dá um soco nele. A bola segue a pista marcada, cresce, quica na borda da arena, congela quem pegar e estoura na última marca.'],['Pedra de curling','Encolhe o corpo e desliza girando pela arena, batendo nas bordas. No fim da pista ele fica tonto: é a melhor hora de atacar.'],['Jaula de cristal','Ergue cristais em volta do herói e deixa um único vão, com setas apontando a saída. Os cristais piscam cada vez mais rápido e estouram para dentro. A esquiva atravessa a parede. Com pouca vida, ele faz duas jaulas seguidas.']]},
  {id:'dune_breaker',name:'Quebra-Dunas',wave:18,biome:'Deserto',color:'#f3d068',hp:4884,dmg:85,art:'assets/bosses/dunebreaker/icon.png',
    story:'Foi o mestre de obras que ergueu os obeliscos do deserto. O último caiu antes da inauguração, e ele jurou só parar quando a obra ficasse reta. Trabalhou tantos séculos que virou parte da duna. O martelo é a pedra que caiu. Ele continua construindo castelos de areia, e o vento continua derrubando. Ele tem certeza de que a culpa é das visitas.',
    powers:[['Sumiço na areia','Desmancha o corpo, corre por baixo do chão e volta com o martelo descendo na marca. Na segunda metade da vida repete três vezes e a última solta um anel.'],['Investida','Raspa o pé, abaixa o chifre e atravessa a faixa marcada. Se bater na borda da arena, fica tonto: é a melhor hora de atacar.'],['Muralha de areia','Crava o martelo e empurra uma parede de areia. Depois da metade da vida são três, com vãos entre elas.'],['Martelo giratório','Gira atrás do herói por alguns segundos e termina tonto.'],['Arremesso','Joga o martelo, que para no ar e volta por cima de onde você estiver. Sem ele nas mãos, o Quebra-Dunas fica indefeso.'],['Areia movediça','Pisa forte e abre poços que prendem os pés e puxam para o centro. A esquiva tira você de lá.'],['Miragem','Com pouca vida cerca o herói com três cópias de areia. Só o verdadeiro tem os olhos acesos, e ele bate por último.']],
    statsNote:'Valores base da onda 18. A vida varia com a dificuldade e o cooperativo.'},
  {id:'sandworm',name:'Verme Devorador',wave:20,biome:'Deserto',color:'#ffd22b',hp:6300,dmg:122,art:'assets/bosses/sandworm/icon.png',
    story:'As caravanas chamavam os tremores do deserto de passos de gigantes. Só descobriram a verdade quando uma cidade inteira desapareceu sob a areia. O Devorador percorre túneis entre ossadas de eras esquecidas, guiado pelas vibrações da superfície. As ruínas não são seu lar: são tudo o que sobrou de suas refeições.',
    powers:[['Bote','Recua, abre as pétalas da boca e desce de cabeça na faixa marcada. A pancada solta um anel de areia. A cabeça fica presa por um instante: é a hora de atacar.'],['Mergulho Triplo','Some na areia, salta em arco por cima do herói e cai no círculo marcado, três vezes seguidas. Cada queda causa 50% do dano base. A recarga é de 10 segundos, contada enquanto está na superfície.'],['Redemoinho','A areia afunda e puxa todos para o meio, onde a boca mastiga. Corra para fora ou use a esquiva.'],['Cauda','A ponta da cauda fura o chão embaixo dos heróis, uma vez atrás da outra.'],['Bile ácida','Cospe globos nos círculos marcados. Cada um deixa uma poça que fere e prende os pés.'],['Abraço','Com metade da vida, o corpo fecha uma roda em volta do herói. Saia pelo vão antes que a boca suba no centro.']]},
  {id:'borralho',name:'Borralho',wave:23,biome:'Vulcão',color:'#ff9a3d',hp:5706,dmg:100,art:'assets/bosses/borralho/icon.png',
    story:'Nasceu da última brasa de uma lareira onde uma família se reunia todo inverno. A casa foi embora, a família também, e a brasa ficou esperando. Cresceu até virar isso aí. Borralho ainda abre os braços para quem passa, do jeito que aprendeu, e nunca entendeu por que as visitas correm. Ele guarda as botas de quem não correu.',
    powers:[['Pulos de slime','Derrete e salta nos círculos marcados, deixando uma poça de lava em cada queda. No fim volta ao corpo com uma explosão, se apaga e vira pedra: é a melhor hora de atacar.'],['Braço elástico','Estica o braço pela faixa marcada. A mão fica presa no chão por um instante.'],['Bafo de fornalha','Enche o peito e varre um leque de fogo para um dos lados.'],['Chuva de cabelo','Arranca o fogo da própria cabeça e joga para o alto. Enquanto está careca, sente mais os golpes.'],['Os meninos','Cospe pingos vivos que pulam atrás do herói e estouram. A esquiva atravessa e estoura antes.'],['Paredes de fogo','Bate palma e duas paredes se fecham. Corra para o vão marcado em azul-claro.'],['Ricochete','Vira slime e escorrega batendo nas bordas da arena, sempre pela rota marcada. Termina apagado.'],['Abraço quentinho','Pula de boca aberta e engole quem encontrar. A esquiva tira você de dentro. Se ninguém for abraçado, ele se apaga de tristeza.'],['Fogo azul','Com metade da vida ele ferve: dá mais saltos, espirra gotas, estica o braço duas vezes e fecha as paredes nos dois sentidos.']],
    statsNote:'Valores base da onda 23. A vida varia com a dificuldade e o cooperativo.'},
  {id:'balrog',name:'Balrog',wave:25,biome:'Vulcão',color:'#cc4400',hp:10000,dmg:175,art:'assets/bosses/balrog/icon.png',
    story:'Nas profundezas do vulcão, uma forja esquecida alimentava suas chamas com juramentos quebrados. Dela nasceu Balrog, carcereiro de brasas e cinzas. Por muito tempo, as correntes mantiveram sua ira sob a montanha. Agora, cada erupção anuncia sua marcha, e ele pretende transformar o reino inteiro em sua fornalha.',
    powers:[['Chicote Infernal','Varre uma grande faixa do lado escolhido após preparar o estalo.'],['Chicotada curta','Castiga quem se aproxima pela frente.'],['Chuva de meteoros','Marca cinco pontos da arena antes de provocar os impactos.'],['Fúria desperta','Abaixo de 30% de vida, dobra a velocidade e deixa um rastro de fogo que causa dano.'],['Corda de fogo','Gira o chicote em volta do corpo como uma corda de pular. Saia do anel ou use a esquiva quando ela passar. Em fúria são duas cordas, e ele anda atrás do herói.'],['Rachadura gulosa','Dá um murro no chão e abre uma rachadura que persegue o herói. Quando ela para, tudo por onde passou explode em lava, do começo ao fim.'],['Três arautos','Vira brasa e volta em três, em volta do herói. Cada um estala o chicote na sua vez. Só o verdadeiro tem sombra e sofre dano.']]},
  {id:'kraken',name:'Kraken do Porão',wave:28,biome:'Navio',color:'#e2557f',hp:6240,dmg:128,art:'assets/bosses/kraken/icon.png',
    story:'Todo navio que afunda deixa alguma coisa para trás, e o Kraken guarda tudo. Ele entrou no porão ainda filhote, atrás de um brilho, e cresceu entre baús, âncoras e lustres até não caber mais na escotilha. Hoje trata o navio inteiro como parte da coleção. Quem pisa no convés, também.',
    powers:[['Martelada','Ergue um braço, marca a faixa no chão e desce com tudo. O braço fica preso por um instante: é a hora de atacar.'],['Puxão','Dispara um tentáculo comprido. Quem for pego é arrastado até o bico. Se ele errar, o braço fica esticado e exposto.'],['Barris','Arremessa barris do porão nos círculos marcados. Eles explodem ao cair.'],['Redemoinho','Abre os oito braços e gira atrás do herói. Quando para, fica tonto e sente mais os golpes.'],['Varrida','Gira dois tentáculos em volta do corpo e acerta quem está perto.'],['Jato de tinta','Espirra tinta em leque e deixa poças que prendem os pés.'],['Mergulho','Some pelo porão, fura o convés com lanças embaixo dos heróis e sai em outro lugar.'],['Fúria','Com metade da vida, dá três marteladas seguidas e descansa menos.']],
    statsNote:'Valores base da onda 28. A vida varia com a dificuldade e o cooperativo.'},
  {id:'hydra',name:'Hidra dos Afogados',wave:30,biome:'Navio',color:'#3aa898',hp:8650,dmg:135,art:'assets/bosses/hydra/icon.png',
    story:'Os marujos juravam que o mar tinha juízas. Três cabeças, uma sentença só, e nenhum réu voltou para contar. A Hidra subiu pelo casco quando o Kraken deixou de tapar o buraco, e transformou o convés no último tribunal. As cabeças menores protegem a maior, e nenhuma aceita morrer sem barulho de canhão.',
    powers:[['Três cabeças','As duas menores protegem a maior, que quase não sente dano enquanto uma delas viver.'],['Cabeça no convés','Quem fica sem vida cai no chão. Dispare um canhão antes que ela levante com parte da vida de volta.'],['Bote e varrida','Marca o ponto e morde, ou arrasta a cabeça pelo convés em arco. De vez em quando as duas menores mordem uma depois da outra.'],['Cabeçada','Sobe bem alto e desce com o queixo. As tábuas saltam em anel: afaste-se ou atravesse na hora certa.'],['Chuva salgada','Cospe bolas de água do mar que deixam poças no convés.'],['Jato de mar','A maior gira um jato de água pelo convés. As setas no chão mostram o lado.'],['Rugido','O vento empurra e fere quem estiver na frente. Saia pelos lados.'],['Tragada','Na fúria, puxa todos para a boca e fecha os dentes. Corra para longe do círculo.'],['Destroços','Na fúria, o urro derruba pedaços do mastro nos pontos marcados.'],['Onda no convés','Na fúria, uma onda cruza o navio. Só as brechas acesas são seguras.']],
    statsNote:'Valores base da onda 30. As cabeças menores têm 30% da vida da maior. A vida varia com a dificuldade e o cooperativo.'},
  {id:'chimera',name:'Quimera',wave:33,biome:'Grécia',color:'#ff9a3a',hp:7854,dmg:127,art:'assets/bosses/chimera/icon.png',
    story:'Os deuses tinham um leão, um bode e uma cobra, e uma sexta-feira para fechar o expediente. O resultado virou a maior estrela da arena. O leão faz questão de dizer que trabalha sozinho. O bode, nas costas dele, discorda com um "bééé" em todas as apresentações. A cobra cuida dos negócios e nunca foi vista pagando uma conta.',
    powers:[['Patadas','De perto, bate com a direita e com a esquerda. Depois empina e desce com as duas patas, rachando o chão à frente.'],['Coice','Quem corre para trás dela leva os dois cascos de bode e voa longe. O recuo dura pouco: volte logo.'],['Arcos de fogo','O leão cospe uma argola em chamas e salta por dentro, três vezes em zigue-zague. Cada passagem solta fogo para os dois lados. Se errar todos, ele agradece ao público mesmo assim: é a hora de atacar.'],['Chifres em espiral','O bode crava os chifres e outros brotam do piso, do meio para fora. Fique no vão entre os braços da espiral e bata nele, que está preso.'],['Tabelinha das três','O leão joga a bola de fogo, o bode cabeceia e a serpente rebate. O fogo abre em cruz, depois em xis e por fim em estrela.'],['BÉÉÉÉ','O bode berra, e a palavra atravessa a arena em letras de pedra. Passe entre as fileiras. O leão, coitado, fica surdo por um tempo.'],['Laço duplo','A serpente mergulha no chão, desenha um oito de veneno em volta do herói e enche um laço de cada vez. Troque de laço ou saia dos dois.'],['Juba em chamas','Com metade da vida, a juba pega fogo. Ela fica mais rápida e atende aos pedidos de bis: mais um salto, mais um quique, outra espiral e outro berro.'],['Grande final','Só na fúria: três braços de fogo, chifre e veneno giram aos trancos. A próxima posição sempre aparece antes. Ande junto com o giro. No fim, falta fôlego às três.']],
    statsNote:'Valores base da onda 33. A vida varia com a dificuldade e o cooperativo.'},
  {id:'medusa',name:'Medusa',wave:35,biome:'Grécia',color:'#c78aee',hp:10150,dmg:148,art:'assets/bosses/medusa/icon.png',
    story:'Ela só queria que alguém a olhasse nos olhos sem fazer drama. Trezentos anos depois, a arena está cheia, a plateia não sai do lugar e nenhuma visita termina a conversa. A Medusa aprendeu a gostar do silêncio e a criticar a pose de cada estátua. O cabelo dela discorda de quase tudo. Quando a máscara de porcelana racha, aparece o que as cobras vinham tentando avisar.',
    powers:[['Martelo e cinzel','De perto, varre a frente com o martelo e depois desce com as duas mãos. Vá para as costas dela entre um golpe e outro.'],['Bloco de mármore','Duas batidas de cinzel tiram um bloco do chão, e a marretada joga ele longe. Quando bate no muro, volta em lascas.'],['Trança viva','Ela arranca uma cobra do cabelo, e a cobra segue exatamente o caminho que você fez. Não cruze o próprio rastro até ela virar pedra.'],['Um, dois, três… estátua!','Ela tapa os olhos e conta, enquanto cinzéis caem do alto. Quando abre os olhos, quem se mexer vira pedra. Fique parado ou atrás de uma estátua. São três rodadas, cada vez mais rápidas.'],['A cauda vai e volta','Varre toda a frente, para um instante e volta varrendo as costas. Comece atrás dela e troque de lado. Se errar as duas, a cauda dá um nó.'],['Suas cópias','Três heróis de pedra imitam os seus passos, cada um num espelho diferente. Faça um bater no outro, ou numa estátua, antes que explodam.'],['A máscara cai','Com metade da vida, a porcelana racha e sobra só um caco do rosto. Os golpes mudam todos.'],['Língua-arpão','Se pega, puxa e morde. Se erra, crava no muro e ela voa atrás, atropelando tudo na faixa. No fim, dá de cara na mureta: bata nela.'],['Espelho, espelho meu','Crava quatro cacos da máscara na arena, e o olhar quica de um para o outro. O pontilhado mostra o caminho antes. Estátuas param a luz.'],['Pente de cobras','O cabelo entra no chão e sai em fileiras que vão e voltam. Cada fileira tem uma falha para passar. Depois ele entala: é a hora de atacar.'],['Abraço','A cauda fecha um anel em volta de você, e a única saída é a fresta marcada em azul, que vai girando.'],['A obra-prima','Chove estátua, e três blocos ficam de pé. Em seguida os olhos dela acendem para todos os lados: só quem tiver uma pedra na frente escapa. Depois disso, a vista cansa.']],
    statsNote:'Valores base da onda 35. Ela só cai depois da segunda fase. A vida varia com a dificuldade e o cooperativo.'},
];

// ── PETS ──
function renderCollPets(grid){
  Object.values(PET_DEFS).forEach(def=>{
    const captured=!!capturedPets[def.id];
    const met=captured||SaveSystem.readText('mvh_pet_met_'+def.id,'')==='1';
    const petIcon=(typeof PET_IMG_SETS!=='undefined'&&PET_IMG_SETS[def.id])
      ?{artPath:'assets/pets/'+def.id+'/icon.png'}
      :((typeof PET_SPRITES!=='undefined'&&PET_SPRITES[def.id])?{spr:PET_SPRITES[def.id].idle,pal:PET_SPRITES[def.id].pal}:collGameIcon('shadow'));
    grid.appendChild(collCard(petIcon,def.name,captured?'✓ Capturado':met?'Encontrado':'???',!met,met?()=>{
      const det=document.getElementById('coll-detail');det.className='coll-detail visible';
      det.innerHTML=`
        <div style="text-align:center;margin-bottom:8px;">
          <div class="pet-form-pair">
            <div class="pet-form-preview wild"><span>FORMA SELVAGEM</span>${gamePetBossIconHtml(def.id,104)}</div>
            <div class="pet-transform-arrow">→</div>
            <div class="pet-form-preview tame"><span>COMPANHEIRO</span>${collIconHtml(petIcon,62)}</div>
          </div>
          <div style="font-size:23px;font-weight:bold;color:#dd99ff;margin:3px 0;">${def.name}</div>
          <div style="font-size:12px;color:#6a3a8a;letter-spacing:2px;text-transform:uppercase;">${def.title}</div>
          ${captured?'<div style="font-size:12px;color:#44aa44;margin-top:4px;letter-spacing:1px;">✓ CAPTURADO</div>':'<div style="font-size:12px;color:#8a5a2a;margin-top:4px;">Não capturado ainda</div>'}
        </div>
        <div style="font-size:12px;color:#a08060;line-height:1.7;margin-bottom:8px;">${def.desc}</div>
        <div style="background:rgba(100,30,160,0.15);border:1px solid rgba(180,80,255,0.3);border-radius:4px;padding:7px 10px;">
          <div style="font-size:12px;color:#bb88ff;font-weight:bold;margin-bottom:3px;">${def.ability}</div>
          <div style="font-size:12px;color:#8a5aaa;">${def.abilityDesc}</div>
          <div style="margin-top:7px;font-size:12px;color:#ffd491">${def.bossName}</div>
          ${(globalThis.MXFeras?.ficha(def.id)||[[def.bossSpecial,'']]).map(([nome,texto])=>`<div style="margin-top:4px;font-size:12px;line-height:1.5;color:#c3b2e6"><b style="color:#eadcff">${nome}</b>${texto?' · '+texto:''}</div>`).join('')}
        </div>
        <div class="coll-det-stats" style="margin-top:8px;">
          ${collStatBar('HP Boss',def.bossHp,1750,'#44cc66')}
          ${def.passiveSpeedBonus?collStatBar('Bônus Vel.',Math.round(def.passiveSpeedBonus*100),20,'#44aaff','%'):''}
          ${def.tick?collStatBar('Intervalo',def.tick/1000,6,'#ffcc44','s'):''}
        </div>
      `;
    }:null,null,def.color||"#b06ad0"));
  });
}

// ── BÊNÇÃOS ──
function collDeityArtIcon(id){
  const patron=window.DEITY_BLESSINGS_V4.find(d=>d.id===id);
  return patron?{artPath:patron.image,color:patron.color}:collBlessingIcon();
}
function renderCollBlessings(grid){
  const deities=Array.isArray(window.DEITY_BLESSINGS_V4)?window.DEITY_BLESSINGS_V4:
    (Array.isArray(window.DEITY_BLESSINGS_V2)?window.DEITY_BLESSINGS_V2:[]);
  const rarities=Array.isArray(window.DEITY_BLESSING_RARITIES)?window.DEITY_BLESSING_RARITIES:[
    {id:'comum',label:'COMUM',color:'#79e89a'},
    {id:'incomum',label:'INCOMUM',color:'#43d477'},
    {id:'rara',label:'RARA',color:'#58a8ff'},
    {id:'epica',label:'EPICA',color:'#c86cff'},
    {id:'lendaria',label:'LENDARIA',color:'#ffd35a'}
  ];
  const valueText=typeof window.formatDeityBlessingValue==='function'
    ?window.formatDeityBlessingValue
    :(boon,value)=>`+${Math.round(value*100)}%`;
  const ascensionsByDeity=window.DEITY_BLESSING_ASCENSIONS||{};
  deities.forEach(deity=>{
    const boons=Array.isArray(deity.boons)?deity.boons:[];
    const ascensions=Array.isArray(ascensionsByDeity[deity.id])?ascensionsByDeity[deity.id]:[];
    const godIcon=collDeityArtIcon(deity.id);
    grid.appendChild(collCard(godIcon, deity.name, `${boons.length} bênçãos · ${ascensions.length} Ascensões`, false, ()=>{
      const det=document.getElementById('coll-detail');det.className='coll-detail visible';
      const boonHtml=boons.map(boon=>{
        const rarityHtml=rarities.map((rarity,index)=>{
          const value=boon.values?.[index]??0;
          return `<div class="coll-boon-rarity" style="--rarity-color:${rarity.color}">
            <div class="coll-boon-rarity-name">${rarity.label}</div>
            <div class="coll-boon-rarity-value">${valueText(boon,value,index)}</div>
          </div>`;
        }).join('');
        return `<div class="coll-boon-card" style="--boon-color:${rarities[rarities.length-1].color}">
          <div class="coll-boon-head">
            ${typeof LunarArt!=='undefined'?LunarArt.blessing(boon,26):collIconHtml(collBlessingIcon(boon),30)}
            <div class="coll-boon-title">
              <div class="coll-boon-name">${boon.name}</div>
              <div class="coll-boon-role">${boon.role||'DANO'}</div>
            </div>
          </div>
          <div class="coll-boon-desc">${boon.desc}</div>
          <div class="coll-boon-rarity-grid">${rarityHtml}</div>
        </div>`;
      }).join('');
      const progressionHtml=ascensions.length?`<div class="coll-det-divider"></div>
        <div class="coll-det-section-title">ASCENSÃO · DESBLOQUEIA EM 3/3</div>
        <div class="coll-affinity-ascensions">${ascensions.map(ascension=>`<div class="coll-boon-card coll-affinity-card" style="--boon-color:${godIcon.color||'#c8a84b'}">
          <div class="coll-boon-role">3/3 · ${ascension.role||'ASCENSÃO'}</div>
          <div class="coll-boon-name">${typeof LunarArt!=='undefined'?LunarArt.blessing(ascension,21):ascension.icon||'★'} ${ascension.name}</div>
          <div class="coll-boon-desc">${ascension.desc} <b>${valueText(ascension)}</b></div>
        </div>`).join('')}</div>`:'';
      det.innerHTML=`<div class="coll-det-header">
        <div class="coll-det-icon">${collIconHtml(godIcon,48)}</div>
        <div class="coll-det-info">
          <div class="coll-det-name">${deity.name}</div>
          <div class="coll-det-type">${deity.title}</div>
          <div class="coll-det-kills">${boons.length} bênçãos · ${ascensions.length} Ascensões · escolha definitiva em 3/3</div>
        </div>
      </div><div class="coll-det-divider"></div>${boonHtml}${progressionHtml}`;
    }, null, godIcon.color||'#c8a84b'));
  });
}

// ── DUNGEON ──
function renderCollDungeon(grid){
  const dungeonIcon=(id,color='#e0992a')=>({artPath:`assets/codex/dungeons/${id}.png`,color});
  const dngInfo=[
    {icon:dungeonIcon('dungeon_exploration','#69cf5f'),name:'Exploração',    hint:'4 biomas',  detail:{title:'Exploração de Dungeons',desc:'Salas procedurais com névoa de guerra em 4 biomas — Masmorra, Gelo, Pântano e Fogo. Visual, inimigos e bosses mudam conforme você desce. Pisos infinitos, dificuldade crescente.', extra:''}},
    {icon:dungeonIcon('dungeon_enemies','#73d65d'),name:'Inimigos',       hint:'23 tipos',  detail:{title:'Inimigos da Dungeon',desc:'Goblins, esqueletos, orcs, trolls, aranhas, lobos, cultistas, tigres da neve, espectros, ents corrompidos, escorpiões, diabretes, cavaleiros demônio, morcegos de lava e mais — cada bioma tem seu próprio elenco.',extra:collStatBar('Variedade',23,23,'#ff5555')}},
    {icon:dungeonIcon('dungeon_bosses','#9b58e6'),name:'Bosses',          hint:'19 bosses', detail:{title:'Bosses da Dungeon',desc:'Rei Cadáver, Orc Sombrio, Troll Antigo, Ogro Pálido (Clavada que empurra e atordoa!), Troll das Cavernas (arremessa pedregulhos e varre com a clava!), Rainha Arainha, Lich Glacial, Lobo Alfa, Tigre Ancestral, Ent Ancião, Escorpião-Rei, Cavaleiro do Abismo e outros. Cada um nasce com raridade (comum → lendária) que multiplica força e recompensa. HIPER BOSS: do piso 3 em diante, o HORROR RÚNICO pode despertar (marcado em LARANJA no mapa) — 4 ataques rotativos, 3× mais vida, e derrotá-lo garante armadura LENDÁRIA + anel épico/lendário + cura vital!',extra:collStatBar('Força',5,5,'#cc44ff')}},
    {icon:dungeonIcon('dungeon_equipment','#c9d5da'),name:'Equipamento',    hint:'Tecla C',   detail:{title:'Armaduras & Anéis',desc:'Elmos, peitorais e botas (Couro → Dragônico) + 7 tipos de anéis (Fúria, Vampírico, Crítico, Ganância, Vitalidade, Pressa, Regeneração) em 5 raridades. Caem de baús (45%) e bosses (60%). Abra o menu [I] → aba Personagem para equipar, vender e ver os bônus totais.',extra:''}},
    {icon:dungeonIcon('dungeon_shadows','#9b58e6'),name:'Sombras',        hint:'Tecla E',   detail:{title:'Exército de Sombras',desc:'Derrote um boss e pressione ESPAÇO para extraí-lo como Sombra aliada que luta ao seu lado. [E] abre o painel: upgrades de dano/vida/velocidade e FUSÃO — duas sombras iguais viram uma de raridade superior.',extra:''}},
    {icon:dungeonIcon('dungeon_crafting','#d29a56'),name:'Crafting',        hint:'Tecla T',   detail:{title:'Crafting de Exploração',desc:'Materiais coletados na dungeon viram itens úteis na aba Crafting do menu unificado [I].',extra:''}},
    {icon:dungeonIcon('dungeon_chests','#d9a34b'),name:'Baús',           hint:'Recompensa',detail:{title:'Baús do Tesouro',desc:'Restauram 14% da vida máxima, concedem moedas (escalam com o piso) e têm 45% de chance de trazer um equipamento — armadura ou anel com raridade rolada.',extra:''}},
    {icon:dungeonIcon('dungeon_stairs','#69c85b'),name:'Escadas',        hint:'Progresso', detail:{title:'Escadas para o Próximo Piso',desc:'Aparecem após derrotar o boss do piso. Descer cura 30% da vida e aumenta HP máximo — mas os inimigos escalam junto.',extra:''}},
    {icon:dungeonIcon('dungeon_shops','#d69c5d'),name:'Mercador & Ferreiro',hint:'Lojas', detail:{title:'Mercador & Ferreiro',desc:'O Mercador vende armas por raridade; o Ferreiro vende poções, elixires e relíquias. Preços escalam com o piso e o botão ATUALIZAR rerola as ofertas por moedas.',extra:''}},
    {icon:dungeonIcon('dungeon_relics','#59cf6f'),name:'Relíquias',      hint:'Especial',  detail:{title:'Relíquias',desc:'Efeitos passivos permanentes para a run: vampirismo, escudo, crítico, ouro extra, regeneração e mais.',extra:''}},
    {icon:dungeonIcon('dungeon_minimap','#58bce8'),name:'Minimapa',       hint:'Navegação', detail:{title:'Minimapa',desc:'Revela salas exploradas em tempo real. Inimigos aparecem como pontos vermelhos, o boss como ponto roxo, escada e baús marcados.',extra:''}},
  ];
  dngInfo.forEach(d=>{
    grid.appendChild(collCard(d.icon,d.name,d.hint,false,()=>{
      const det=document.getElementById('coll-detail');det.className='coll-detail visible';
      det.innerHTML=`
        <div style="margin-bottom:6px;">${collIconHtml(d.icon,54)}</div>
        <div style="font-size:21px;font-weight:bold;color:#f0d080;margin-bottom:4px;">${d.detail.title}</div>
        <div style="font-size:12px;color:#a08050;line-height:1.7;margin-bottom:8px;">${d.detail.desc}</div>
        ${d.detail.extra||''}
      `;
    }, null, d.icon.color||'#e0992a'));
  });
}

let _killSaveTimer=null;
function trackEnemyKill(type){
  defeatedEnemies[type]=(defeatedEnemies[type]||0)+1;
  // FIX: gravar no localStorage a CADA abate travava o frame (tela "piscava").
  // Agora acumula e salva com debounce de 2.5s.
  if(_killSaveTimer) return;
  _killSaveTimer=setTimeout(()=>{
    _killSaveTimer=null;
    SaveSystem.writeJSON('mvh_enemies',defeatedEnemies);
  },2500);
}

// ═══════════════════════════════════════════════════════
