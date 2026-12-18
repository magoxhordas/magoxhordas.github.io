// ── Crafting panel open/close (dungeon version) ──
function openCraftingPanel(){
  const panel = document.getElementById('crafting-panel');
  if(!panel) return;
  panel.classList.add('open');
  // Mostra aba correta dependendo do contexto
  const inDng = typeof DNG!=='undefined' && (DNG.running===true || DNG.paused===true || DNG.menuOpen===true); // FIX: 'running===false' era true até no acampamento
  const sub = document.getElementById('craft-sub-label');
  if(sub) sub.textContent = inDng ? '— Dungeon · Cozinha, Elixires & Sombras —' : '— Cozinha de Campo · Ferraria de Armaduras —';
  // Esconde aba sombras fora do dungeon
  const tabShd = document.getElementById('ctab-shadows');
  if(tabShd) tabShd.style.display = inDng ? '' : 'none';
  // Na dungeon a Ferraria e o Inventário saem (equipamento vem do menu Personagem [C])
  const tabArm = document.getElementById('ctab-armor');
  if(tabArm) tabArm.style.display = inDng ? 'none' : '';
  const tabInv = document.getElementById('ctab-inventory');
  if(tabInv) tabInv.style.display = inDng ? 'none' : '';
  craftTab(inDng ? 'cooking' : 'inventory');
}

function closeCraftingPanel(){
  document.getElementById('crafting-panel')?.classList.remove('open');
  if(typeof DNG!=='undefined'&&!DNG.running&&!DNG.paused&&!DNG.invOpen&&!DNG.menuOpen){
    DNG.running=true; DNG.lastTs=0;
    if(DNG.raf) cancelAnimationFrame(DNG.raf);
    DNG.raf = requestAnimationFrame(ts=>DNG._loop(ts));
  }
}

// Alias para compatibilidade com botão T fora do dungeon
function closeCrafting(){ closeCraftingPanel(); }
function toggleCrafting(){
  const panel = document.getElementById('crafting-panel');
  if(panel && panel.classList.contains('open')) closeCraftingPanel();
  else openCraftingPanel();
}

let activeCraftTab = 'inventory';

function craftTab(tab){
  activeCraftTab = tab;
  ['inventory','cooking','armor','elixirs','shadows'].forEach(t=>{
    const el = document.getElementById('ctab-'+t);
    if(el) el.classList.toggle('active', t===tab);
  });
  renderCraftContent();
}

// Inventário unificado: junta craftingInv (dungeon) + globalInventory (campo)
function _allInv(){
  const base = {};
  // Items do campo
  for(const [k,v] of Object.entries(globalInventory||{})) if(v>0) base[k]=(base[k]||0)+v;
  // Items do dungeon
  for(const [k,v] of Object.entries(craftingInv||{})) if(v>0) base[k]=(base[k]||0)+v;
  return base;
}

// Consome do inventário unificado (prioriza craftingInv)
function _consumeInv(k, n){
  let rem = n;
  if(craftingInv && (craftingInv[k]||0)>0){
    const take = Math.min(rem, craftingInv[k]);
    craftingInv[k]-=take; rem-=take;
  }
  if(rem>0 && globalInventory && (globalInventory[k]||0)>=rem){
    globalInventory[k]-=rem; rem=0;
  }
  return rem===0; // true se consumiu tudo
}

// ── Definições de receitas unificadas ──
const CRAFT_RECIPES = {
  // COZINHA
  suco_energetico:{ tab:'cooking', icon:'🥤', name:'Suco Energético',
    ing:{amora:1,melancia:1}, effect:'💨 +25% Velocidade por 60s', color:'#44ccff',
    apply(){ _applyDngBuff('speed',0.25,60000); showInvNotif('🥤 +25% Velocidade!'); } },
  sopa_regenerativa:{ tab:'cooking', icon:'🍲', name:'Sopa Regenerativa',
    ing:{cogumelo:1,amora:1}, effect:'❤️ Regenera 2HP/s por 45s', color:'#44ff88',
    apply(){ _applyDngRegen(2,45000); showInvNotif('🍲 Regeneração ativa!'); } },
  elixir_estelar:{ tab:'cooking', icon:'✨', name:'Elixir Estelar',
    ing:{fruta_estelar:1,maca_fogo:1}, effect:'⚔️ +40% Dano e +30% Crítico por 30s', color:'#ffcc00',
    apply(){ _applyDngBuff('dmg',0.40,30000); _applyDngBuff('crit',0.30,30000); showInvNotif('✨ +40% Dano e Crítico!'); } },
  torta_explosiva:{ tab:'cooking', icon:'💥', name:'Torta Explosiva',
    ing:{maca_fogo:2}, effect:'💥 AoE em cada kill por 25s', color:'#ff6600',
    apply(){ if(typeof DNG!=='undefined'){ DNG._aoe=true; DNG._aoeTimer=25000; } showInvNotif('💥 AoE ativado!'); } },
  caldo_vampiro:{ tab:'cooking', icon:'🩸', name:'Caldo Vampírico',
    ing:{cogumelo:2,amora:1}, effect:'🩸 +15% vampirismo por 60s', color:'#cc2244',
    apply(){ if(typeof DNG!=='undefined'){ DNG._vamp=(DNG._vamp||0)+0.15; setTimeout(()=>{ if(DNG) DNG._vamp=Math.max(0,(DNG._vamp||0)-0.15); },60000); } showInvNotif('🩸 +15% vampirismo!'); } },
  cha_evasao:{ tab:'cooking', icon:'🍵', name:'Chá de Evasão',
    ing:{fruta_estelar:1,melancia:1}, effect:'✨ +20% esquiva por 45s', color:'#88ffcc',
    apply(){ _applyDngBuff('dodge',0.20,45000); showInvNotif('🍵 +20% esquiva!'); } },
  // FERRARIA
  peitoral_madeira:{ tab:'armor', icon:'🎽', name:'Peitoral de Madeira',
    ing:{madeira:3,pedra:1}, effect:'🛡️ -4 dano recebido fixo', color:'#aa6622',
    apply(){ if(typeof DNG!=='undefined') DNG._armor=(DNG._armor||0)+4; showInvNotif('🛡️ Peitoral equipado! -4 dano'); } },
  capacete_pedra:{ tab:'armor', icon:'⛑️', name:'Capacete de Pedra',
    ing:{pedra:4}, effect:'🛡️ -6 dano + +20HP máx', color:'#888888',
    apply(){ if(typeof DNG!=='undefined'){ DNG._armor=(DNG._armor||0)+6; DNG.pMaxHp+=20; DNG.pHp=Math.min(DNG.pMaxHp,DNG.pHp+20); } showInvNotif('⛑️ Capacete equipado! -6 dano +20HP'); } },
  peitoral_ferro:{ tab:'armor', icon:'⚙️', name:'Peitoral de Ferro',
    ing:{madeira:2,pedra:3,mineral_sombra:1}, effect:'🛡️ -10 dano + +10% vampirismo', color:'#6688aa',
    apply(){ if(typeof DNG!=='undefined'){ DNG._armor=(DNG._armor||0)+10; DNG._vamp=(DNG._vamp||0)+0.10; } showInvNotif('⚙️ Ferro equipado! -10 dano +vampirismo'); } },
  armadura_sombria:{ tab:'armor', icon:'🌑', name:'Armadura Sombria',
    ing:{mineral_sombra:2,pedra:2}, effect:'🛡️ -14 dano + +60HP + +15% vampirismo', color:'#cc88ff',
    apply(){ if(typeof DNG!=='undefined'){ DNG._armor=(DNG._armor||0)+14; DNG.pMaxHp+=60; DNG.pHp=Math.min(DNG.pMaxHp,DNG.pHp+60); DNG._vamp=(DNG._vamp||0)+0.15; } showInvNotif('🌑 Armadura Sombria equipada!'); } },
  // ELIXIRES (especiais)
  pocao_poder:{ tab:'elixirs', icon:'🔴', name:'Poção de Poder',
    ing:{maca_fogo:1,mineral_sombra:1}, effect:'⚔️ +60% Dano por 20s + cura 30HP', color:'#ff4444',
    apply(){ _applyDngBuff('dmg',0.60,20000); _healDng(30); showInvNotif('🔴 Poção de Poder!'); } },
  elixir_titã:{ tab:'elixirs', icon:'🟡', name:'Elixir Titã',
    ing:{fruta_estelar:2,cogumelo:1}, effect:'💪 +50% Dano · +30% Velocidade · +25HP (15s)', color:'#ffaa00',
    apply(){ _applyDngBuff('dmg',0.50,15000); _applyDngBuff('speed',0.30,15000); _healDng(25); showInvNotif('🟡 Elixir Titã!'); } },
  elixir_sombra:{ tab:'elixirs', icon:'🟣', name:'Elixir das Sombras',
    ing:{mineral_sombra:2,cogumelo:1}, effect:'🌑 Sombras +50% Dano por 30s', color:'#aa44ff',
    apply(){
      const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);
      alive.forEach(s=>{ s.dmg=Math.round(s.dmg*1.5); setTimeout(()=>{ if(!s.dead) s.dmg=Math.round(s.dmg/1.5); },30000); });
      showInvNotif('🟣 Sombras ficaram mais fortes!');
    } },
  pocao_cura_total:{ tab:'elixirs', icon:'💚', name:'Poção de Cura Total',
    ing:{melancia:2,fruta_estelar:1}, effect:'❤️ Restaura 80HP imediatamente', color:'#22cc66',
    apply(){ _healDng(80); showInvNotif('💚 +80HP restaurado!'); } },
};

// Aplica buff temporário no DNG
function _applyDngBuff(type, amt, dur){
  if(typeof DNG==='undefined') return;
  if(type==='speed'){ DNG._speedBuff=(DNG._speedBuff||0)+amt; DNG._speedBuffTimer=dur; }
  else if(type==='dmg'){ DNG._dmgBuff=(DNG._dmgBuff||0)+amt; DNG._dmgBuffTimer=dur; }
  else if(type==='crit'){ DNG._critBuff=(DNG._critBuff||0)+amt; DNG._dmgBuffTimer=Math.max(DNG._dmgBuffTimer||0,dur); }
  else if(type==='dodge'){ DNG._dodge=(DNG._dodge||0)+amt; setTimeout(()=>{ if(DNG) DNG._dodge=Math.max(0,(DNG._dodge||0)-amt); },dur); }
}
function _applyDngRegen(hpPerSec, dur){
  if(typeof DNG==='undefined') return;
  DNG._regenActive=true; DNG._regenActiveTimer=dur; DNG._regenAmt=hpPerSec;
}
function _healDng(amt){
  if(typeof DNG!=='undefined'){ DNG.pHp=Math.min(DNG.pMaxHp,(DNG.pHp||0)+amt); DNG._updateHUD(); }
  else if(typeof player!=='undefined'&&player) player.hp=Math.min(player.maxHp,player.hp+amt);
}

function dungeonItemPixelKind(key){
  return ({
    amora:'berry', melancia:'melon', fruta_estelar:'spark', cogumelo:'mushroom',
    maca_fogo:'apple', madeira:'wood', pedra:'stone', mineral_sombra:'shadow'
  })[key]||'chest';
}
function craftRecipePixelKind(id){
  return ({
    suco_energetico:'cup', sopa_regenerativa:'soup', elixir_estelar:'potion',
    torta_explosiva:'blast', caldo_vampiro:'stew', cha_evasao:'cup',
    peitoral_madeira:'armor', capacete_pedra:'shield', peitoral_ferro:'armor',
    armadura_sombria:'shadow', pocao_poder:'potion', elixir_titã:'potion',
    elixir_sombra:'shadow', pocao_cura_total:'heart'
  })[id]||'potion';
}
function craftEffectText(effect){
  return String(effect||'').replace(/^[^\p{L}\p{N}+\-]+/u,'').trim();
}

function renderCraftContent(){
  const div = document.getElementById('craft-content');
  if(!div) return;
  const inv = _allInv();
  const inDng = typeof DNG!=='undefined' && (DNG.running===false || DNG.paused);

  if(activeCraftTab==='inventory'){
    // Mostra todos os itens do inventário unificado
    const items = Object.entries(inv).filter(([,v])=>v>0);
    if(!items.length){
      div.innerHTML='<div style="text-align:center;padding:22px;color:#4a3a1a;font-size:14px;letter-spacing:2px;">Inventário vazio — explore o mapa!</div>';
      return;
    }
    let html='<div style="font-size:14px;color:#4a3a1a;letter-spacing:3px;text-transform:uppercase;margin-bottom:10px;">— Itens no Inventário —</div>';
    html+='<div class="fruit-grid">';
    items.forEach(([k,v])=>{
      // Busca definição do item em qualquer catálogo
      const def = (typeof DUNGEON_ITEMS!=='undefined'&&DUNGEON_ITEMS[k])
        || (typeof FRUIT_DEFS!=='undefined'&&FRUIT_DEFS.find(f=>f.key===k))
        || (typeof MINERAL_DEFS!=='undefined'&&MINERAL_DEFS.find(f=>f.key===k))
        || {icon:'📦',name:k,desc:''};
      // Tipo de item para cor da borda
      const borderCol = def.type==='material'||k.includes('pedra')||k.includes('madeira')||k.includes('ferro')||k.includes('mineral')
        ? 'rgba(100,130,180,0.5)' : 'rgba(60,180,60,0.35)';
      html+=`<div class="fruit-card" style="border-color:${borderCol}">
        <div class="fruit-icon">${gamePixelIconHtml(dungeonItemPixelKind(k),32)}</div>
        <div class="fruit-name">${def.name||k}</div>
        <div class="fruit-qty">×${v}</div>
        <div style="font-size:11px;color:#3a3020;margin-top:2px;">${def.desc||''}</div>
      </div>`;
    });
    html+='</div>';
    div.innerHTML=html;

  } else if(activeCraftTab==='cooking'||activeCraftTab==='armor'||activeCraftTab==='elixirs'){
    const tabMap={cooking:'Receitas de Cozinha',armor:'Ferraria de Armaduras',elixirs:'Elixires Poderosos'};
    const curArmor = (typeof DNG!=='undefined'&&DNG._armor)||0;
    let html=`<div style="font-size:14px;color:#4a3a1a;letter-spacing:3px;text-transform:uppercase;margin-bottom:10px;">— ${tabMap[activeCraftTab]} —</div>`;
    if(activeCraftTab==='armor'&&curArmor>0) html+=`<div class="pixel-inline" style="font-size:14px;color:#88aaff;background:rgba(40,40,80,0.5);border:1px solid rgba(100,100,200,0.4);border-radius:4px;padding:5px 10px;margin-bottom:10px;justify-content:center;">${gamePixelIconHtml('shield',18)} Proteção atual: -${curArmor} dano fixo</div>`;
    html+='<div class="recipe-grid">';
    for(const [id,r] of Object.entries(CRAFT_RECIPES)){
      if(r.tab!==activeCraftTab) continue;
      const canCraft = Object.entries(r.ing).every(([k,n])=>(inv[k]||0)>=n);
      const ingStr = Object.entries(r.ing).map(([k,n])=>{
        const def=(typeof DUNGEON_ITEMS!=='undefined'&&DUNGEON_ITEMS[k])
          ||(typeof FRUIT_DEFS!=='undefined'&&FRUIT_DEFS.find(f=>f.key===k))
          ||(typeof MINERAL_DEFS!=='undefined'&&MINERAL_DEFS.find(f=>f.key===k))
          ||{icon:'📦'};
        const have=inv[k]||0;
        const col=have>=n?'#88cc88':'#cc5533';
        return `<span class="pixel-inline" style="color:${col}">${gamePixelIconHtml(dungeonItemPixelKind(k),14)}×${n}(${have})</span>`;
      }).join(' + ');
      html+=`<div class="recipe-card${canCraft?'':' cant-craft'}" style="border-color:${r.color}44;" ${canCraft?`onclick="craftItem('${id}')"`:''}>
        <div class="recipe-result pixel-inline">${gamePixelIconHtml(craftRecipePixelKind(id),24)} <span style="color:${r.color}">${r.name}</span></div>
        <div class="recipe-ingredients">${ingStr}</div>
        <div class="recipe-effect pixel-inline">${gamePixelIconHtml(craftRecipePixelKind(id),14)} ${craftEffectText(r.effect)}</div>
      </div>`;
    }
    html+='</div>';
    div.innerHTML=html;

  } else if(activeCraftTab==='shadows'){
    const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);
    if(!alive.length){
      div.innerHTML='<div style="text-align:center;padding:24px;color:#5a3088;font-size:18px;letter-spacing:2px;line-height:2;">Nenhuma Sombra ativa.<br>Derrote bosses e pressione ESPAÇO para extrair!</div>';
      return;
    }
    let html='<div style="font-size:14px;color:#6a4a9a;letter-spacing:3px;text-transform:uppercase;margin-bottom:10px;">— Sombras Ativas —</div>';
    html+='<div class="recipe-grid">';
    alive.forEach(s=>{
      const rarLabel=(typeof SHADOW_RARITY_LABELS!=='undefined'?SHADOW_RARITY_LABELS[s.rarity]:s.rarity)||s.rarity;
      html+=`<div style="background:rgba(10,5,24,0.97);border:1px solid ${s.color}55;border-radius:5px;padding:12px 10px;">
        <div style="margin-bottom:4px;">${gamePixelIconHtml('shadow',28)}</div>
        <div style="font-size:15px;font-weight:bold;color:${s.color};margin-bottom:2px;">${s.name}</div>
        <div style="font-size:12px;color:${s.color}88;margin-bottom:6px;">[${rarLabel}]</div>
        <div style="font-size:12px;color:#8a5088;line-height:1.8;">
          <span class="pixel-inline">${gamePixelIconHtml('sword',13)} ${s.dmg} dano</span><br>
          <span class="pixel-inline">${gamePixelIconHtml('heart',13)} ${Math.ceil(s.hp)}/${s.maxHp} HP</span><br>
          <span class="pixel-inline">${gamePixelIconHtml('boots',13)} Vel: ${s.speed.toFixed(1)}</span><br>
          <span class="pixel-inline">${gamePixelIconHtml('lightning',13)} ${s.atkCd}ms atk</span>
        </div>
        <div style="font-size:11px;color:#4a2a6a;margin-top:6px;letter-spacing:1px;">Pressione E para upgrades e fusão</div>
      </div>`;
    });
    html+='</div>';
    div.innerHTML=html;
  }
}

function craftItem(id){
  const r = CRAFT_RECIPES[id]; if(!r) return;
  const inv = _allInv();
  // Verifica ingredientes
  for(const [k,n] of Object.entries(r.ing)){
    if((inv[k]||0)<n){ showInvNotif('⚠ Ingredientes insuficientes!'); return; }
  }
  // Consome
  for(const [k,n] of Object.entries(r.ing)){
    if(!_consumeInv(k,n)){ showInvNotif('⚠ Erro ao consumir item'); return; }
  }
  // Aplica efeito
  r.apply();
  savePersistentData();
  renderCraftContent();
  // Partículas de feedback
  const px = (typeof DNG!=='undefined'&&DNG.px)||((typeof player!=='undefined'&&player)?player.x:400);
  const py = (typeof DNG!=='undefined'&&DNG.py)||((typeof player!=='undefined'&&player)?player.y:300);
  if(typeof spawnParts==='function') spawnParts(px,py,'#ff9944',10,50);
}

// Mantém craftMeal e craftArmor para compatibilidade com campo
function craftMeal(recipe){
  for(const [k,n] of recipe.ingredients){
    if((globalInventory[k]||0)<n){ showInvNotif('⚠ Ingredientes insuficientes'); return; }
    globalInventory[k]-=n;
  }
  if(player) recipe.apply(player);
  savePersistentData(); renderCraftContent();
  spawnParts(player?player.x:W/2, player?player.y:H/2, '#ff9944', 10, 50);
}
function craftArmor(armor){
  for(const [k,n] of armor.cost){
    if((globalInventory[k]||0)<n){ showInvNotif('⚠ Materiais insuficientes'); return; }
    globalInventory[k]-=n;
  }
  equippedArmor={id:armor.id,reduction:armor.reduction};
  const hudEl=document.getElementById('armor-hud'); const valEl=document.getElementById('armor-hud-val');
  if(hudEl) hudEl.classList.add('visible'); if(valEl) valEl.textContent=armor.reduction;
  savePersistentData(); renderCraftContent(); showInvNotif(`🛡️ ${armor.name} equipada! -${armor.reduction} dano`);
  spawnParts(player?player.x:W/2, player?player.y:H/2, '#88aaff', 12, 50);
}
