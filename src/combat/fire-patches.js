// ── Fire Patch — fire trail effect ──
function _spawnFirePatch(x, y){
  firePatches.push({ x, y, timer:2200, r:28 });
}
/* Rastro de arma sobre rastro da mesma arma: a chama que já está ali renova o
   tempo em vez de nascer outra por cima. O dano não muda (o mesmo rastro nunca
   somou), e o chão não junta dezenas de fogos no mesmo lugar. */
function acenderChao(patch){
  if(patch.noStackKey)for(const fp of firePatches)if(fp.noStackKey===patch.noStackKey&&fp.owner===patch.owner&&fp.timer>0&&Math.hypot(fp.x-patch.x,fp.y-patch.y)<14){
    fp.timer=Math.max(fp.timer,patch.timer);fp.dmgPerSec=Math.max(fp.dmgPerSec||0,patch.dmgPerSec||0);return;
  }
  firePatches.push(patch);
}
function updateFirePatches(dt){
  for(let i=firePatches.length-1;i>=0;i--){
    const fp=firePatches[i];
    fp.timer-=dt*1000;
    if(fp.timer<=0){ firePatches.splice(i,1); continue; }
    fp.dmgTick=(fp.dmgTick??0)-dt*1000;
    if(fp.dmgTick>0)continue;
    fp.dmgTick=400;
    const damage=fp.dmgPerSec??8;
    for(const e of allTargets(enemies)){
      if(!e||e.dead)continue;
      if(Math.hypot(e.x-fp.x,e.y-fp.y)<fp.r+(e.radius||0)){
        if(fp.noStackKey){
          e._fireTrailTick=e._fireTrailTick||{};const now=globalThis.MXTempo?.agora()??Date.now();if(now-(e._fireTrailTick[fp.noStackKey]??-Infinity)<360)continue;e._fireTrailTick[fp.noStackKey]=now;
        }
        const rawTickDamage=fp.noStackKey?damage*.4:damage;
        const tickDamage=typeof campaignModifyOutgoingDamage==='function'?campaignModifyOutgoingDamage(fp.owner,e,rawTickDamage):rawTickDamage;
        if(fp.owner)e._lastDamageOwner=fp.owner;
        e.takeDmg(tickDamage);markEnemyWeaponStatus(e,'fire',700);if(fp.owner&&fp.noStackKey){const w=getSlots(fp.owner.idx).find(x=>x&&x.type===fp.noStackKey);if(w)w.damageDone=(w.damageDone||0)+tickDamage;}
      }
    }
  }
}
function drawFirePatches(t){
  const paleta=MXGround.themes.volcano.flame,parado=MXWorld.cfg.motion;
  for(const fp of firePatches){
    const life=Math.min(1,fp.timer/500),seed=(fp.x*.37+fp.y*.71)%6.283,x=Math.round(fp.x),y=Math.round(fp.y);
    // Chão queimado em degraus, com a borda ainda em brasa.
    ctx.save();ctx.globalAlpha=.62*life;
    for(const [k,cor] of [[1,'#1b0b10'],[.74,'#4a1511']]){
      ctx.fillStyle=cor;
      for(let j=-4;j<=4;j++){const w=Math.round(fp.r*k*Math.sqrt(1-j*j/25)/2)*2;ctx.fillRect(x-w,y+Math.round(j*fp.r*k*.1),w*2,Math.ceil(fp.r*k*.1)+1);}
    }
    ctx.globalAlpha=life;
    // Três línguas de fogo com a raiz presa no chão.
    for(let i=0;i<3;i++)MXLandscape.fire(ctx,x+(i-1)*fp.r*.52,y+(i===1?3:-1),parado?0:t+i*170,seed+i*2.1,paleta,(i===1?.82:.6)*(.55+.45*life));
    ctx.restore();
  }
}
