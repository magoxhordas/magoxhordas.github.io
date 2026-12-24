// ═══════════════════════════════════════════════════════
// PLAYER WEAPONS INVENTORY
// ═══════════════════════════════════════════════════════
let weaponSlots=[null,null,null];
let weaponSlots2=[null,null,null];
let weaponDmgDone=[0,0,0];  // damage dealt this wave per slot

function getSlots(pidx){ return pidx===0?weaponSlots:weaponSlots2; }

// A Bigorna de Viagem (Oficina) faz a primeira fusão da partida andar duas raridades.
function raridadeDaFusao(rarity,gasta=false,quem){ return globalThis.MXBonus?.fusao(rarity,gasta,quem)||nextRarity(rarity); }

function addWeapon(type, rarity, pidx){
  const slots=getSlots(pidx);
  const def=WEAPON_DEFS[type];
  const expectedClass=pidx===0?selectedClass.p1:selectedClass.p2;
  if(!def||def.classId!==expectedClass) return false;
  for(let i=0;i<3;i++){
    if(rarity!=='legendary'&&slots[i]&&slots[i].type===type&&slots[i].rarity===rarity){
      slots[i]={...slots[i],rarity:raridadeDaFusao(rarity,true,{id:type,pidx}),timer:0};
      if(typeof RunStats!=='undefined')RunStats.recordWeapon({playerIndex:pidx,id:type,name:def.name,rarity:slots[i].rarity});
      updateWeaponUI(); return true;
    }
  }
  for(let i=0;i<3;i++){
    if(!slots[i]){ slots[i]={type,rarity,timer:0,attackCount:0,hitCount:0,damageDone:0}; if(typeof RunStats!=='undefined')RunStats.recordWeapon({playerIndex:pidx,id:type,name:def.name,rarity}); updateWeaponUI(); return true; }
  }
  return false;
}

function canAddWeapon(type, rarity, pidx){
  const slots=getSlots(pidx);
  const def=WEAPON_DEFS[type];
  const expectedClass=pidx===0?selectedClass.p1:selectedClass.p2;
  if(!def||def.classId!==expectedClass) return false;
  for(let i=0;i<3;i++){
    if(!slots[i]) return true;
    if(rarity!=='legendary'&&slots[i]&&slots[i].type===type&&slots[i].rarity===rarity) return true;
  }
  return false;
}

function updateWeaponUI(){
  const updateGroup=(slots,prefix)=>{
    for(let i=0;i<3;i++){
      const slot=document.getElementById(prefix+i);
      if(!slot) continue;
      const w=slots[i];
      if(!w){
        slot.className=(prefix==='wslot'?'wslot':'wslot p2-slot')+' empty';
        slot.innerHTML='<span class="wicon">➕</span><span class="wname">Vazio</span>';
      } else {
        const def=WEAPON_DEFS[w.type];
        const base=prefix==='wslot'?'wslot':'wslot p2-slot';
        if(!def){slot.className=`${base} empty`;slot.innerHTML='<span class="wicon">➕</span><span class="wname">Vazio</span>';continue;}
        const rc=`rarity-${w.rarity}`;
        slot.className=`${base} ${rc}`;
        slot.innerHTML=`<span style="position:absolute;top:-7px;right:-4px;font-size:11px;padding:1px 4px;border-radius:3px;font-weight:bold;background:${RARITY_COLORS[w.rarity]}22;color:${RARITY_COLORS[w.rarity]};">${RARITY_NAMES[w.rarity].substring(0,3).toUpperCase()}</span><span class="wicon">${campaignWeaponIconHtml(def.id,52,'campaign-weapon-art-hud',RARITY_COLORS[w.rarity])}</span><span class="wname">${def.name}</span>`;
      }
    }
  };
  updateGroup(weaponSlots,'wslot');
  updateGroup(weaponSlots2,'wslot2p');
}

// ═══════════════════════════════════════════════════════
// ⚗ WEAPON FUSION SYSTEM
// Two identical weapons of same rarity → fuse into next rarity
// ═══════════════════════════════════════════════════════
function getFusiblePairs(pidx){
  const slots=getSlots(pidx);
  const pairs=[];
  for(let i=0;i<3;i++) for(let j=i+1;j<3;j++){
    const a=slots[i],b=slots[j];
    if(a&&b&&a.type===b.type&&a.rarity===b.rarity&&a.rarity!=='legendary')
      pairs.push({pidx,si:i,sj:j,type:a.type,rarity:a.rarity});
  }
  return pairs;
}

function fuseWeapons(pidx,si,sj,type,rarity){
  const slots=getSlots(pidx);
  const newRar=raridadeDaFusao(rarity,true,{id:type,pidx});
  slots[si]={...slots[si],rarity:newRar,timer:0};
  slots[sj]=null;
  if(typeof RunStats!=='undefined')RunStats.recordWeapon({playerIndex:pidx,id:type,name:WEAPON_DEFS[type]?.name||type,rarity:newRar});
  updateWeaponUI();
  buildFuseUI();
  // Floating notice on canvas
  spawnLevelUpNotice(W/2,H/2-20,`⚗ FUSÃO: ${RARITY_NAMES[newRar]}!`,0);
  spawnParts(W/2,H/2,'#ffdd00',10,60);
}

function buildFuseUI(){
  const wrap=document.getElementById('fuse-wrap');
  const list=document.getElementById('fuse-list');
  if(!wrap||!list) return;
  const p1=getFusiblePairs(0);
  const p2=gameMode===2?getFusiblePairs(1):[];
  const all=[...p1,...p2];
  if(all.length===0){wrap.style.display='none';return;}
  wrap.style.display='';
  list.innerHTML='';
  for(const p of all){
    const def=WEAPON_DEFS[p.type];
    const nextR=raridadeDaFusao(p.rarity);
    const curC=RARITY_COLORS[p.rarity], nxtC=RARITY_COLORS[nextR];
    const card=document.createElement('div');
    card.className='fuse-card';
    card.onclick=()=>fuseWeapons(p.pidx,p.si,p.sj,p.type,p.rarity);
    card.innerHTML=`
      <span class="fuse-badge" style="background:${curC}20;color:${curC};border:1px solid ${curC}55;">
        ${RARITY_NAMES[p.rarity].toUpperCase()} ×2${p.pidx===1?' · P2':''}
      </span>
      <span class="fuse-icon">${campaignWeaponIconHtml(def.id,32,'campaign-weapon-art-fuse',curC)}</span>
      <div>
        <div class="fuse-label" style="color:${curC}">${def.name}</div>
        <div class="fuse-sub" style="color:#5a4018">${RARITY_NAMES[p.rarity]}</div>
      </div>
      <span class="fuse-arrow">→</span>
      <div>
        <div class="fuse-label" style="color:${nxtC}">${def.name} ✦</div>
        <div class="fuse-sub" style="color:${nxtC}">${RARITY_NAMES[nextR]}</div>
      </div>`;
    list.appendChild(card);
  }
}
