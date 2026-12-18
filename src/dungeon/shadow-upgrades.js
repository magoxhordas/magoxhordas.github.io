// SOMBRAS — painel de melhoria e fusão.
// Ordem de raridade para fusão
const SHADOW_RARITY_ORDER = ['common','rare','epic','legendary'];
const SHADOW_RARITY_LABELS = { common:'COMUM', rare:'RARA', epic:'ÉPICA', legendary:'LENDÁRIA' };
const SHADOW_RARITY_NEXT  = { common:'rare', rare:'epic', epic:'legendary' };

const SHADOW_UPG_DEFS = {
  dmg:  { icon:'⚔️', label:'Dano',       max:5, costBase:30,  apply:(s)=>{ s.dmg = Math.round(s.dmg*1.30); } },
  hp:   { icon:'❤️', label:'Vida',        max:5, costBase:25,  apply:(s)=>{ const a=Math.round(s.maxHp*0.35); s.maxHp+=a; s.hp=Math.min(s.maxHp,s.hp+a); } },
  spd:  { icon:'💨', label:'Velocidade',  max:3, costBase:35,  apply:(s)=>{ s.speed*=1.25; } },
  atk:  { icon:'⚡', label:'Vel.Ataque',  max:3, costBase:40,  apply:(s)=>{ s.atkCd=Math.max(350,Math.round(s.atkCd*0.72)); } },
};

// Injeta CSS do painel
(function(){
  const s=document.createElement('style');
  s.textContent=`
#shd-upg-overlay{
  position:fixed;top:0;left:0;right:0;bottom:0;z-index:160;
  display:none;align-items:center;justify-content:center;
  background:rgba(2,0,10,0.90);backdrop-filter:blur(10px);
}
#shd-upg-overlay.open{display:flex;}
.supg-panel{
  background:linear-gradient(165deg,#08180e 0%,#04100a 60%,#020a06 100%);
  border:2px solid rgba(90,220,130,0.5);border-radius:10px;
  padding:22px 26px;min-width:520px;max-width:760px;width:95vw;
  box-shadow:0 0 0 2px #021006, 0 0 50px rgba(60,200,110,0.18), inset 0 0 60px rgba(0,0,0,0.5);
  max-height:90vh;overflow-y:auto;position:relative;
}
.supg-panel::-webkit-scrollbar{width:4px;}
.supg-panel::-webkit-scrollbar-thumb{background:rgba(90,220,130,0.4);border-radius:2px;}
.supg-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;}
.supg-title{font-size:26px;color:#9fe8b4;letter-spacing:5px;text-transform:uppercase;
  text-shadow:0 0 18px rgba(90,230,140,0.6);}
.supg-coins{font-size:23px;color:#f0d080;background:rgba(20,12,4,0.9);
  border:1px solid rgba(200,168,75,0.3);padding:4px 12px;border-radius:3px;}
.supg-sub{font-size:13px;color:#4f8a5e;letter-spacing:3px;text-align:left;
  margin-bottom:14px;text-transform:uppercase;}
.supg-section-title{font-size:17px;color:#6fbf8a;letter-spacing:3px;text-transform:uppercase;
  margin:12px 0 8px;padding-bottom:5px;
  border-bottom:1px solid rgba(80,200,120,0.25);}
.supg-row{
  background:rgba(4,16,9,0.97);border:1px solid rgba(60,150,95,0.4);
  border-radius:8px;padding:12px 14px;display:block;
  margin-bottom:10px;transition:border-color .2s;
}
.supg-row:hover{border-color:rgba(120,240,160,0.6);}
.supg-rowhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;cursor:pointer;user-select:none;}
.supg-row.aberto .supg-rowhead{margin-bottom:10px;}
.supg-caret{font-size:15px;color:#6fbf8a;flex-shrink:0;width:14px;transition:transform .15s;}
.supg-row.aberto .supg-caret{transform:rotate(90deg);}
.supg-row:not(.aberto) .supg-btns{display:none;}
.supg-shadow-icon{font-size:26px;flex-shrink:0;}
.supg-name{font-size:19px;font-weight:bold;}
.supg-statchips{display:flex;gap:7px;flex-wrap:wrap;margin-left:auto;}
.supg-chip{font-size:14px;background:rgba(6,22,13,0.9);border:1px solid rgba(120,220,150,0.28);
  color:#e8cf90;padding:4px 10px;border-radius:10px;white-space:nowrap;}
.supg-btns{display:grid;grid-template-columns:repeat(4,minmax(90px,1fr));gap:7px;}
.supg-btn{
  background:rgba(5,18,10,0.98);border:1px solid rgba(70,170,105,0.5);
  border-radius:6px;padding:8px 6px;cursor:pointer;text-align:center;
  font-family:'Courier New',monospace;font-size:13px;color:#8fd0a4;
  letter-spacing:.5px;transition:all .15s;
  text-transform:uppercase;
}
.supg-btn:hover:not(:disabled){border-color:#7de89a;color:#c8ffd8;
  background:rgba(12,40,22,0.98);box-shadow:0 0 10px rgba(80,220,130,0.2);}
.supg-btn:disabled{opacity:0.28;cursor:not-allowed;}
.supg-btn .sbi{font-size:20px;display:block;margin-bottom:3px;}
.supg-btn .sbl{display:block;font-weight:bold;}
.supg-btn .sbc{display:block;color:#f0d080;margin-top:2px;font-size:13px;}
.supg-btn .sbv{display:block;color:#4f8a5e;font-size:11px;}
.supg-fuse-btn{
  background:rgba(40,10,6,0.98);border:1px solid rgba(200,80,20,0.5);
  border-radius:4px;padding:6px 10px;cursor:pointer;text-align:center;
  font-family:'Courier New',monospace;font-size:14px;color:#ff7744;
  letter-spacing:1px;transition:all .15s;text-transform:uppercase;
  white-space:nowrap;
}
.supg-fuse-btn:hover:not(:disabled){border-color:#ff7744;color:#ff9966;
  background:rgba(60,12,4,0.98);box-shadow:0 0 14px rgba(220,80,20,0.25);}
.supg-fuse-btn:disabled{opacity:0.28;cursor:not-allowed;}
.supg-empty{text-align:center;padding:22px 10px;color:#5a9a6e;
  font-size:16px;letter-spacing:2px;line-height:2;}
.supg-close{
  width:100%;margin-top:14px;background:rgba(4,16,9,0.97);
  border:1px solid rgba(70,160,100,0.4);border-radius:6px;
  padding:11px;cursor:pointer;font-family:'Courier New',monospace;
  font-size:15px;color:#6fbf8a;letter-spacing:3px;text-transform:uppercase;
  transition:all .15s;
}
.supg-close:hover{border-color:rgba(120,240,160,0.6);color:#c8ffd8;}
.supg-fuse-pair{
  background:rgba(30,8,4,0.97);border:1px solid rgba(180,60,20,0.35);
  border-radius:5px;padding:9px 12px;display:flex;align-items:center;
  gap:10px;margin-bottom:6px;
}
.supg-fuse-arrow{font-size:24px;color:#cc5533;flex-shrink:0;}
.supg-fuse-result{font-size:15px;color:#ff9944;flex:1;}
.supg-fuse-result small{display:block;color:#a86a3a;font-size:12px;margin-top:2px;}
@media (max-width:767px){
  #shd-upg-overlay{
    padding:max(8px,env(safe-area-inset-top,0)) max(8px,env(safe-area-inset-right,0))
      max(8px,env(safe-area-inset-bottom,0)) max(8px,env(safe-area-inset-left,0));
  }
  .supg-panel{
    min-width:0;width:100%;max-width:100%;
    max-height:calc(100dvh - env(safe-area-inset-top,0) - env(safe-area-inset-bottom,0) - 16px);
    padding:14px 12px;overscroll-behavior:contain;
  }
  .supg-header{align-items:flex-start;gap:8px;flex-wrap:wrap;}
  .supg-title{font-size:clamp(19px,6vw,25px);letter-spacing:2px;}
  .supg-coins{font-size:17px;padding:3px 8px;}
  .supg-sub{font-size:10px;letter-spacing:1px;line-height:1.5;}
  .supg-row{padding:9px 8px;}
  .supg-name{font-size:15px;}
  .supg-statchips{width:100%;margin-left:24px;}
  .supg-chip{font-size:11px;padding:3px 6px;}
  .supg-btns{grid-template-columns:repeat(2,minmax(0,1fr));}
  .supg-btn,.supg-close{min-height:44px;}
  .supg-fuse-pair{flex-wrap:wrap;}
}
@media (orientation:landscape) and (max-height:540px) and (max-width:1023px){
  .supg-panel{padding:10px 12px;}
  .supg-btns{grid-template-columns:repeat(4,minmax(0,1fr));}
  .supg-row{margin-bottom:6px;}
}
  `;
  document.head.appendChild(s);

  const ov=document.createElement('div');
  ov.id='shd-upg-overlay';
  ov.innerHTML=`
    <div class="supg-panel">
      <div class="supg-header">
        <div class="supg-title">🌑 Sombras</div>
        <div class="supg-coins" id="supg-coins">🪙 0</div>
      </div>
      <div class="supg-sub">E · abrir/fechar &nbsp;|&nbsp; ESC · fechar &nbsp;|&nbsp; ESPAÇO · convocar</div>
      <div id="supg-body"></div>
      <button class="supg-close" onclick="closeShadowUpgradeUI()">✖ Fechar</button>
    </div>`;
  document.body.appendChild(ov);
})();

function _getCoins(){ return (typeof DNG!=='undefined'&&DNG.pCoins!==undefined) ? DNG.pCoins : (typeof totalCoins!=='undefined'?totalCoins:0); }
function _spendCoins(n){
  if(typeof DNG!=='undefined'&&DNG.pCoins!==undefined){
    DNG.pCoins-=n;
    const el=document.getElementById('dng-coins'); if(el) el.textContent=DNG.pCoins;
  } else if(typeof totalCoins!=='undefined'){
    totalCoins-=n;
    const cd=document.getElementById('coin-display'); if(cd) cd.textContent='🪙 '+totalCoins;
  }
}

function toggleShadowRow(si){
  const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);
  if(alive[si]){ alive[si]._uiOpen=!alive[si]._uiOpen; _renderShadowUpgradePanel(); }
}
function openShadowUpgradeUI(){
  const ov=document.getElementById('shd-upg-overlay');
  if(!ov) return;
  _renderShadowUpgradePanel();
  ov.classList.add('open');
  if(typeof DNG!=='undefined'&&DNG.running){ DNG.running=false; }
}

function closeShadowUpgradeUI(){
  const ov=document.getElementById('shd-upg-overlay');
  if(ov) ov.classList.remove('open');
  if(typeof DNG!=='undefined'&&!DNG.running&&!DNG.paused&&!DNG.invOpen&&!DNG.menuOpen){
    DNG.running=true; DNG.lastTs=0;
    if(DNG.raf) cancelAnimationFrame(DNG.raf);
    DNG.raf=requestAnimationFrame(ts=>DNG._loop(ts));
  }
}

function _renderShadowUpgradePanel(){
  const body=document.getElementById('supg-body');
  const coinEl=document.getElementById('supg-coins');
  if(!body) return;
  const coins=_getCoins();
  if(coinEl) coinEl.textContent='🪙 '+coins;

  const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);

  if(alive.length===0){
    body.innerHTML=`<div class="supg-empty">
      Nenhuma Sombra ativa no momento.<br><br>
      🌑 Derrote bosses no Dungeon e<br>pressione ESPAÇO para extraí-los!
    </div>`;
    return;
  }

  // ── Seção de Upgrades ──
  let html=`<div class="supg-section-title">⬆ Upgrades Individuais</div>`;
  alive.forEach((s,si)=>{
    if(!s._upgrades) s._upgrades={dmg:0,hp:0,spd:0,atk:0};
    const rarLabel=SHADOW_RARITY_LABELS[s.rarity]||s.rarity.toUpperCase();
    const btns=Object.entries(SHADOW_UPG_DEFS).map(([key,def])=>{
      const lv=s._upgrades[key]||0;
      const cost=Math.round(def.costBase*(1+lv*0.9));
      const maxed=lv>=def.max;
      const canAfford=coins>=cost;
      const dis=maxed||!canAfford;
      return `<button class="supg-btn" ${dis?'disabled':''} onclick="upgradeShadow(${si},'${key}',${cost})">
        <span class="sbi">${def.icon}</span>
        <span class="sbl">${def.label}</span>
        <span class="sbv">Lv ${lv}/${def.max}</span>
        <span class="sbc">${maxed?'MAX':'🪙'+cost}</span>
      </button>`;
    }).join('');
    const chips=[['⚔️',s.dmg],['❤️',Math.ceil(s.hp)+'/'+s.maxHp],['💨',s.speed.toFixed(1)],['⚡',s.atkCd+'ms']]
      .map(([ic,v])=>`<span class="supg-chip">${ic} <b style="color:#f0d080">${v}</b></span>`).join('');
    const aberto=!!s._uiOpen;
    html+=`<div class="supg-row${aberto?' aberto':''}">
      <div class="supg-rowhead" onclick="toggleShadowRow(${si})" title="${aberto?'Clique para recolher':'Clique para expandir os upgrades'}">
        <span class="supg-caret">▶</span>
        <div class="supg-shadow-icon">👤</div>
        <div class="supg-name" style="color:${s.color}">${s.name} <span style="font-size:12px;color:${s.color}aa;">[${rarLabel}]</span></div>
        <div class="supg-statchips">${chips}</div>
      </div>
      <div class="supg-btns">${btns}</div>
    </div>`;
  });

  // ── Seção de Fusão ──
  const fusePairs=_findFusePairs(alive);
  html+=`<div class="supg-section-title" style="margin-top:14px;">🔥 Fusão de Sombras</div>`;
  if(fusePairs.length===0){
    html+=`<div style="font-size:12px;color:#4a2a4a;padding:10px 4px;letter-spacing:1px;line-height:1.8;">
      Nenhuma fusão disponível agora.<br>
      <span style="color:#3a1a3a;">Tenha 2 sombras do mesmo nome ou raridade para fundir e evoluir!</span>
    </div>`;
  } else {
    fusePairs.forEach(pair=>{
      const nextRar=SHADOW_RARITY_NEXT[pair.rarity];
      const nextLabel=nextRar?SHADOW_RARITY_LABELS[nextRar]:'MAX';
      const nextCol=nextRar?_rarityColor(nextRar):pair.col;
      const canFuse=alive.length>=2&&nextRar;
      html+=`<div class="supg-fuse-pair">
        <div style="flex:1;font-size:14px;color:${pair.col};">
          👤 ${pair.a.name} + 👤 ${pair.b.name}
          <small style="color:${pair.col}88;">${SHADOW_RARITY_LABELS[pair.rarity]||pair.rarity}</small>
        </div>
        <div class="supg-fuse-arrow">→</div>
        <div class="supg-fuse-result">
          <span style="color:${nextCol}">👤 ${pair.a.name} [${nextLabel}]</span>
          <small>HP + Dano evoluídos</small>
        </div>
        <button class="supg-fuse-btn" ${canFuse&&nextRar?'':'disabled'} onclick="fuseShadows(${pair.ia},${pair.ib})">
          ${nextRar?'⬆ FUNDIR':'MAX'}
        </button>
      </div>`;
    });
  }

  body.innerHTML=html;
}

function _rarityColor(rar){
  const m={common:'#aaaaaa',rare:'#4488ff',epic:'#cc44ff',legendary:'#ffcc00'};
  return m[rar]||'#aaaaaa';
}

function _findFusePairs(alive){
  const pairs=[];
  for(let i=0;i<alive.length;i++){
    for(let j=i+1;j<alive.length;j++){
      const a=alive[i],b=alive[j];
      // Mesma raridade = pode fundir
      if(a.rarity===b.rarity && SHADOW_RARITY_NEXT[a.rarity]){
        pairs.push({a,b,ia:i,ib:j,rarity:a.rarity,col:_rarityColor(a.rarity)});
      }
    }
  }
  return pairs;
}

function upgradeShadow(si, key, cost){
  const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);
  const s=alive[si];
  if(!s) return;
  if(_getCoins()<cost){ showInvNotif('🪙 Moedas insuficientes!'); return; }
  const def=SHADOW_UPG_DEFS[key]; if(!def) return;
  if(!s._upgrades) s._upgrades={dmg:0,hp:0,spd:0,atk:0};
  if((s._upgrades[key]||0)>=def.max){ showInvNotif('⚫ Já no nível máximo!'); return; }
  _spendCoins(cost);
  s._upgrades[key]=(s._upgrades[key]||0)+1;
  def.apply(s);
  updateShadowHUD();
  showInvNotif(`🌑 ${s.name} — ${def.icon} ${def.label} Lv${s._upgrades[key]}!`);
  _renderShadowUpgradePanel();
}

function fuseShadows(ia, ib){
  const alive=(typeof shadowAllies!=='undefined'?shadowAllies:[]).filter(s=>!s.dead);
  const a=alive[ia], b=alive[ib];
  if(!a||!b) return;
  if(a.rarity!==b.rarity){ showInvNotif('⚠ Raridades diferentes!'); return; }
  const nextRar=SHADOW_RARITY_NEXT[a.rarity];
  if(!nextRar){ showInvNotif('⚫ Já é a raridade máxima!'); return; }

  // Remove b da lista global
  const idxB=shadowAllies.indexOf(b);
  if(idxB!==-1) shadowAllies.splice(idxB,1);

  // Evolui a
  a.rarity=nextRar;
  a.color=_rarityColor(nextRar);
  const hpBonus=Math.round(a.maxHp*0.60);
  a.maxHp+=hpBonus; a.hp=Math.min(a.maxHp,a.hp+hpBonus);
  a.dmg=Math.round(a.dmg*1.45);
  a.speed*=1.12;
  a.atkCd=Math.max(350,Math.round(a.atkCd*0.85));
  // Herda upgrades somados (capped ao max)
  if(!a._upgrades) a._upgrades={dmg:0,hp:0,spd:0,atk:0};
  if(b._upgrades){
    for(const k of Object.keys(a._upgrades)){
      const def=SHADOW_UPG_DEFS[k];
      a._upgrades[k]=Math.min(def?def.max:5,(a._upgrades[k]||0)+(b._upgrades[k]||0));
    }
  }

  updateShadowHUD();
  if(typeof DNG!=='undefined'){
    DNG._parts(a.x,a.y,a.color,35,100);
    DNG._msg(`🔥 FUSÃO! ${a.name} → ${SHADOW_RARITY_LABELS[nextRar]}!`,3500);
  }
  showInvNotif(`🔥 ${a.name} evoluiu para ${SHADOW_RARITY_LABELS[nextRar]}!`);
  _renderShadowUpgradePanel();
}
