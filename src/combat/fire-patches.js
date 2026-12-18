// ── Fire Patch — fire trail effect ──
function _spawnFirePatch(x, y){
  firePatches.push({ x, y, timer:2200, r:28 });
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
          e._fireTrailTick=e._fireTrailTick||{};const now=Date.now();if(now-(e._fireTrailTick[fp.noStackKey]||0)<360)continue;e._fireTrailTick[fp.noStackKey]=now;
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
  for(const fp of firePatches){
    const life=fp.timer/2200;
    const flicker=0.55+0.45*Math.sin(t*0.02+fp.x);
    // Outer glow
    const g=ctx.createRadialGradient(fp.x,fp.y,0,fp.x,fp.y,fp.r);
    g.addColorStop(0,`rgba(255,120,0,${0.45*life*flicker})`);
    g.addColorStop(0.5,`rgba(255,60,0,${0.25*life})`);
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(fp.x-fp.r,fp.y-fp.r,fp.r*2,fp.r*2);
    // Sparks
    for(let s=0;s<3;s++){
      const sa=(t*0.015+s*2.1)%(Math.PI*2);
      const sr=fp.r*0.4*Math.random();
      ctx.fillStyle=`rgba(255,${160+Math.floor(80*Math.random())},0,${0.7*life})`;
      ctx.fillRect(fp.x+Math.cos(sa)*sr, fp.y+Math.sin(sa)*sr-2, 2, 4);
    }
  }
}
