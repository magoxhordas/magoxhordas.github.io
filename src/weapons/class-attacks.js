// Ataques básicos das classes: espada, arco e machado.
function swordAttack(player, enemies, rarity, manualTarget=null){
  const def=WEAPON_DEFS.sword;
  const r=def.range;
  const targets=allTargets(enemies);
  let best=null, md=r;
  for(const e of targets){ if(e.dead) continue; const d=Math.hypot(e.x-player.x,e.y-player.y); if(d<md){md=d;best=e;} }
  const angle=manualTarget?Math.atan2(manualTarget.y-player.y,manualTarget.x-player.x):(best?Math.atan2(best.y-player.y,best.x-player.x):player.lastAngle||0);
  const arc=Math.PI*0.9;
  const baseDmg = def.baseDmg * RARITY_MULT[rarity];
  for(const e of targets){
    if(e.dead) continue;
    const d=Math.hypot(e.x-player.x,e.y-player.y);
    if(d>r) continue;
    const ea=Math.atan2(e.y-player.y,e.x-player.x);
    let diff=ea-angle; while(diff>Math.PI)diff-=Math.PI*2; while(diff<-Math.PI)diff+=Math.PI*2;
    if(Math.abs(diff)<arc/2){
      let dmg = applyCardCrit(player, baseDmg, e);
      // Armor pierce reduces enemy effective HP (apply extra % dmg)
      const ap = player.cardEffects?.armorPierce||0;
      if(ap>0) dmg += e.maxHp * ap * 0.05;
      e._lastDamageOwner=player;
      e.takeDmg(dmg);
      weaponDmgDone[0]=Math.round((weaponDmgDone[0]||0)+dmg);
      // Knockback card
      const kb = player.cardEffects?.extraKnockback||0;
      if(kb>0 && (!e.type||!e.type.startsWith('boss'))){
        const ang=Math.atan2(e.y-player.y,e.x-player.x);
        e.x+=Math.cos(ang)*kb*0.5; e.y+=Math.sin(ang)*kb*0.5;
      }
      // Fire trail
      if(player.cardEffects?.fireTrail && Math.random()<0.4) _spawnFirePatch(e.x, e.y);
    }
  }
  const skinAttack=typeof getHeroSkinAttackColors==='function'?getHeroSkinAttackColors():null;
  const slashColor=skinAttack?.primary||'#c8d8ff';
  const slashAccent=skinAttack?.secondary||'#ffffff';
  meleeAnims.push(new MeleeAnim('sword',player.x,player.y,angle,r,slashColor,320));
  // Slash burst at strike point
  const sImpX=player.x+Math.cos(angle)*r*0.55, sImpY=player.y+Math.sin(angle)*r*0.55;
  spawnParts(sImpX,sImpY,slashColor,8,70);
  spawnParts(sImpX,sImpY,slashAccent,4,50);
  player.lastAngle=angle;
  if(best) triggerScreenShake(2,100);
}

function bowAttack(player, enemies, rarity, manualTarget=null){
  const def=WEAPON_DEFS.bow;
  const dmg=def.baseDmg*RARITY_MULT[rarity];
  const targets=allTargets(enemies);
  let best=null, md=def.range;
  for(const e of targets){ if(e.dead) continue; const d=Math.hypot(e.x-player.x,e.y-player.y); if(d<md){md=d;best=e;} }
  const target=manualTarget||best;
  if(!target) return;
  const angle=Math.atan2(target.y-player.y,target.x-player.x);
  const skinAttack=typeof getHeroSkinAttackColors==='function'?getHeroSkinAttackColors():null;
  const arrowColor=skinAttack?.primary||'#88cc44';
  const arrowAccent=skinAttack?.secondary||'#ccff88';
  projs.push(new WeaponProj(player.x,player.y,angle,dmg,'bow',arrowColor,arrowAccent,player));
  // Bow draw particles — leaf/feather burst
  spawnParts(player.x,player.y-10,arrowColor,5,45);
  spawnParts(player.x,player.y-10,arrowAccent,3,35);
  meleeAnims.push(new MeleeAnim('arrow',player.x,player.y,angle,def.range,arrowColor,350));
}

function axeAttack(player, enemies, rarity, manualTarget=null){
  const def=WEAPON_DEFS.axe;
  const baseDmg=def.baseDmg*RARITY_MULT[rarity];
  const r=def.range;
  const targets=allTargets(enemies);
  let hitCount=0;
  let best=null, md=r;
  for(const e of targets){ if(e.dead) continue; const d=Math.hypot(e.x-player.x,e.y-player.y); if(d<md){md=d;best=e;} }
  const swingAngle=manualTarget?Math.atan2(manualTarget.y-player.y,manualTarget.x-player.x):(best?Math.atan2(best.y-player.y,best.x-player.x):(player.lastAngle||0));
  for(const e of targets){
    if(e.dead) continue;
    if(Math.hypot(e.x-player.x,e.y-player.y)<r){
      let dmg = applyCardCrit(player, baseDmg, e);
      const ap = player.cardEffects?.armorPierce||0;
      if(ap>0) dmg += (e.maxHp||50)*ap*0.04;
      e._lastDamageOwner=player;
      e.takeDmg(dmg);
      hitCount++;
      weaponDmgDone[2]=Math.round((weaponDmgDone[2]||0)+dmg);
      const ang=Math.atan2(e.y-player.y,e.x-player.x);
      // Base knockback + card knockback
      const kb = 22 + (player.cardEffects?.extraKnockback||0);
      if(!e.type||!e.type.startsWith('boss')){
        e.x+=Math.cos(ang)*kb; e.y+=Math.sin(ang)*kb;
      }
      if(player.cardEffects?.fireTrail) _spawnFirePatch(e.x, e.y);
    }
  }
  const skinAttack=typeof getHeroSkinAttackColors==='function'?getHeroSkinAttackColors():null;
  const axeColor=skinAttack?.primary||'#ff8844';
  const axeAccent=skinAttack?.secondary||'#ffcc44';
  meleeAnims.push(new MeleeAnim('axe',player.x,player.y,swingAngle,r,axeColor,420));
  if(hitCount>0){
    spawnParts(player.x+Math.cos(swingAngle)*r*0.6, player.y+Math.sin(swingAngle)*r*0.6,axeColor,10+hitCount*3,75);
    spawnParts(player.x+Math.cos(swingAngle)*r*0.6, player.y+Math.sin(swingAngle)*r*0.6,axeAccent,6,50);
    triggerScreenShake(3+hitCount,160);
  } else {
    spawnParts(player.x,player.y,axeColor,5,50);
  }
  player.lastAngle=swingAngle;
}
