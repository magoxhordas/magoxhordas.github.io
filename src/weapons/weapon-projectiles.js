// ═══════════════════════════════════════════════════════
// WEAPON PROJECTILE (arrow)
// ═══════════════════════════════════════════════════════
const campaignProjectileSystem=CampaignProjectileSystem.create({
  getBounds:()=>({W:MXWorld.w,H:MXWorld.h}),
  getShopEffect:getCampaignShopEffect,
  isPlaying:()=>state==='playing',
  createCampaignProjectile:(...args)=>new CampaignWeaponProj(...args),
  addProjectile:projectile=>projs.push(projectile),
  getEnemies:()=>enemies,
  weaponBurst,
  addFirePatch:patch=>firePatches.push(patch),
  getHeroSkinAttackColors:()=>typeof getHeroSkinAttackColors==='function'?getHeroSkinAttackColors():null,
});
class WeaponProj {
  constructor(x,y,angle,dmg,wtype,color,secondaryColor=null,owner=null){
    campaignProjectileSystem.initializeWeapon(this,x,y,angle,dmg,wtype,color,secondaryColor,owner);
  }
  update(dt){
    campaignProjectileSystem.updateWeapon(this,dt);
  }
  draw(){
    // Trail
    for(let i=0;i<this.trail.length;i++){
      const a=i/this.trail.length;
      ctx.globalAlpha=a*0.5;
      ctx.fillStyle=this.color;
      const sz=Math.max(1,Math.round(a*5));
      ctx.fillRect(this.trail[i].x-sz/2,this.trail[i].y-sz/2,sz,sz);
    }
    ctx.globalAlpha=1;
    // Arrow shaft
    const ex=this.x-Math.cos(this.angle)*14;
    const ey=this.y-Math.sin(this.angle)*14;
    ctx.strokeStyle='#986030'; ctx.lineWidth=3;
    ctx.shadowBlur=0;
    ctx.beginPath(); ctx.moveTo(ex,ey); ctx.lineTo(this.x,this.y); ctx.stroke();
    // Arrowhead
    ctx.fillStyle=this.secondaryColor||'#c8c8d8';
    const nx=Math.cos(this.angle), ny=Math.sin(this.angle);
    ctx.beginPath();
    ctx.moveTo(this.x+nx*8,this.y+ny*8);
    ctx.lineTo(this.x-ny*4,this.y+nx*4);
    ctx.lineTo(this.x+ny*4,this.y-nx*4);
    ctx.closePath(); ctx.fill();
    // Glow
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,12);
    g.addColorStop(0,this.color+'99'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-12,this.y-12,24,24);
  }
}

class CampaignWeaponProj{
  constructor(x,y,angle,dmg,owner,weapon,opts={}){
    campaignProjectileSystem.initializeCampaign(this,x,y,angle,dmg,owner,weapon,opts);
    this._runAttackEventId=owner?._runAttackEventId||null;
  }
  update(dt){
    campaignProjectileSystem.updateCampaign(this,dt);
  }
  draw(){
    const type=this.weapon?.type||'',element=campaignWeaponElement(type),def=WEAPON_DEFS[type];
    const isArrow=def?.classId==='archer'||type.includes('spear');
    ctx.save();
    for(let i=0;i<this.trail.length;i++){
      const a=(i+1)/this.trail.length,p=this.trail[i],size=Math.max(1,Math.round(1+a*3));
      ctx.globalAlpha=a*(element==='shadow'?.28:.52);ctx.fillStyle=this.color;
      if(element==='electric'){ctx.fillRect(p.x-size,p.y-size/2,size*2,Math.max(1,size/2));if(i%2===0){ctx.fillStyle='#fff7a8';ctx.fillRect(p.x,p.y-2,2,2);}}
      else if(element==='fire'){ctx.fillStyle=i%2?'#ff3b30':'#ff8a22';ctx.fillRect(p.x-size/2,p.y-size/2,size,size);}
      else ctx.fillRect(p.x-size/2,p.y-size/2,size,size);
    }
    ctx.globalAlpha=1;ctx.translate(this.x,this.y);ctx.rotate(this.angle);ctx.shadowBlur=12;ctx.shadowColor=this.color;
    if(element==='electric'){
      ctx.strokeStyle='#ffd83d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(-3,2);ctx.lineTo(1,-3);ctx.lineTo(7,4);ctx.lineTo(12,0);ctx.stroke();
      ctx.strokeStyle='#fff7a8';ctx.lineWidth=1;ctx.stroke();
    }else if(isArrow){
      ctx.strokeStyle=this.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(6,0);ctx.stroke();
      ctx.fillStyle=this.color;ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(3,-5);ctx.lineTo(3,5);ctx.closePath();ctx.fill();
      ctx.fillStyle=element==='ice'?'#d9f5ff':element==='fire'?'#ffbe45':'#f6f0d8';ctx.fillRect(-14,-3,4,2);ctx.fillRect(-14,1,4,2);
    }else if(type==='viking_throwingaxe'){
      ctx.strokeStyle='#8a5a2d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-7,5);ctx.lineTo(7,-5);ctx.stroke();
      ctx.fillStyle=this.color;ctx.beginPath();ctx.moveTo(2,-7);ctx.lineTo(10,-8);ctx.lineTo(8,1);ctx.lineTo(4,0);ctx.closePath();ctx.fill();
    }else if(element==='ice'){
      ctx.fillStyle='#45a9ff';ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(0,-7);ctx.lineTo(-8,0);ctx.lineTo(0,7);ctx.closePath();ctx.fill();
      ctx.fillStyle='#d9f5ff';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(0,-3);ctx.lineTo(-2,0);ctx.lineTo(0,3);ctx.closePath();ctx.fill();
    }else if(element==='fire'){
      ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.moveTo(9,0);ctx.quadraticCurveTo(1,-10,-8,-4);ctx.lineTo(-4,0);ctx.lineTo(-8,5);ctx.quadraticCurveTo(2,9,9,0);ctx.fill();
      ctx.fillStyle='#ffbe45';ctx.beginPath();ctx.arc(2,0,4,0,Math.PI*2);ctx.fill();
    }else if(element==='poison'){
      ctx.fillStyle='#52d63b';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b9ff70';ctx.beginPath();ctx.arc(3,-3,2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(-7,-6,2,0,Math.PI*2);ctx.fill();
    }else if(element==='wind'){
      ctx.strokeStyle='#80e9ff';ctx.lineWidth=2;for(const off of [-4,2]){ctx.beginPath();ctx.arc(-2,off,9,-.8,.8);ctx.stroke();}
    }else if(element==='shadow'){
      ctx.fillStyle='#160d2d';ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8b45e6';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#c27aff';ctx.fillRect(1,-2,3,3);
    }else{
      ctx.fillStyle=this.color;ctx.beginPath();ctx.arc(0,0,this.radius,0,Math.PI*2);ctx.fill();ctx.fillStyle=element==='solar'?'#fff5a0':'#ffffff';ctx.fillRect(-2,-2,4,4);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════
// ARROW PROJECTILE — tracks target with soft homing
// ═══════════════════════════════════════════════════════
class ArrowProj {
  constructor(x, y, target, dmg, owner){
    campaignProjectileSystem.initializeArrow(this,x,y,target,dmg,owner);
    this._runAttackEventId=owner?._runAttackEventId||null;
  }
  update(dt){
    campaignProjectileSystem.updateArrow(this,dt);
  }
  draw(){
    const nx=Math.cos(this.angle), ny=Math.sin(this.angle);
    // rastro-fita afunilado
    if(this.trail.length>2){
      ctx.save();
      ctx.beginPath();
      for(let i=0;i<this.trail.length;i++){
        const p=this.trail[i], wgt=(i/this.trail.length)*3.2;
        if(i===0) ctx.moveTo(p.x-ny*wgt,p.y+nx*wgt); else ctx.lineTo(p.x-ny*wgt,p.y+nx*wgt);
      }
      for(let i=this.trail.length-1;i>=0;i--){
        const p=this.trail[i], wgt=(i/this.trail.length)*3.2;
        ctx.lineTo(p.x+ny*wgt,p.y-nx*wgt);
      }
      ctx.closePath();
      const tg=ctx.createLinearGradient(this.trail[0].x,this.trail[0].y,this.x,this.y);
      tg.addColorStop(0,'rgba(0,0,0,0)'); tg.addColorStop(1,this.color+'66');
      ctx.fillStyle=tg; ctx.fill();
      ctx.restore();
    }
    // haste com gradiente de madeira
    const ex=this.x-nx*14, ey=this.y-ny*14;
    const sg2=ctx.createLinearGradient(ex,ey,this.x,this.y);
    sg2.addColorStop(0,'#6a4018'); sg2.addColorStop(1,'#b8863c');
    ctx.strokeStyle=sg2; ctx.lineWidth=2.6; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(ex,ey); ctx.lineTo(this.x-nx*3,this.y-ny*3); ctx.stroke();
    // emplumagem (2 penas na cor da raridade)
    ctx.fillStyle=this.color;
    ctx.beginPath();
    ctx.moveTo(ex,ey); ctx.lineTo(ex-nx*5-ny*4,ey-ny*5+nx*4); ctx.lineTo(ex-nx*1.5,ey-ny*1.5);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ex,ey); ctx.lineTo(ex-nx*5+ny*4,ey-ny*5-nx*4); ctx.lineTo(ex-nx*1.5,ey-ny*1.5);
    ctx.closePath(); ctx.fill();
    // ponta de aço com reflexo
    ctx.fillStyle=this.secondaryColor||'#e8ecf4';
    ctx.beginPath();
    ctx.moveTo(this.x+nx*9,this.y+ny*9);
    ctx.lineTo(this.x-ny*3.6,this.y+nx*3.6);
    ctx.lineTo(this.x+ny*3.6,this.y-nx*3.6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle=this.secondaryColor||'#ffffff'; ctx.fillRect(this.x+nx*4-1,this.y+ny*4-1,2,2);
    // halo sutil
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,9);
    g.addColorStop(0,this.color+'55'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-9,this.y-9,18,18);
  }
}
