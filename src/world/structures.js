// ═══════════════════════════════════════════════════════
// STRUCTURES — deployable objects placed by shop items
// ═══════════════════════════════════════════════════════
// Inspired by Lord of the Rings: beacons, ent-groves, eagle nests, mithril shields…
let structures = [];

class Structure {
  constructor(x, y, type){
    this.x=x; this.y=y; this.type=type;
    this.dead=false; this.timer=0; this.age=0;
    this.phase=Math.random()*Math.PI*2;
  }
  takeDmg(a){ /* structures are invincible by default */ }
}

// ── GONDOR BEACON — fires flaming arrows at nearest enemy every 2.2s ──
class Beacon extends Structure {
  constructor(x,y){
    super(x,y,'beacon');
    this.hp=120; this.maxHp=120;
    this.atkCd=2200; this.atkTimer=800;
    this.range=220; this.dmg=28;
    this.life=28000; // 28s
  }
  update(dt,el){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.atkTimer-=dt*1000;
    if(this.atkTimer<=0){
      this.atkTimer=this.atkCd;
      // Find nearest enemy in range
      let best=null, bd=this.range;
      const all=[...el,...(bossOrc&&!bossOrc.dead?[bossOrc]:[]),...(bossSkel&&!bossSkel.dead?[bossSkel]:[]),...(bossSpider&&!bossSpider.dead?[bossSpider]:[]),...(bossMajor&&!bossMajor.dead?[bossMajor]:[]),...(petBoss&&!petBoss.dead&&!petBoss.tamed?[petBoss]:[])];
      for(const e of all){ if(e.dead) continue; const d=Math.hypot(e.x-this.x,e.y-this.y); if(d<bd){bd=d;best=e;} }
      if(best){
        const ang=Math.atan2(best.y-this.y,best.x-this.x);
        projs.push(new BeaconArrow(this.x,this.y,ang,this.dmg));
      }
    }
  }
  draw(t){
    const bob=Math.sin(t*0.003+this.phase)*1.5;
    // Base — stone platform
    ctx.fillStyle='#6a5a40'; ctx.fillRect(this.x-10,this.y+8,20,6);
    ctx.fillStyle='#8a7050'; ctx.fillRect(this.x-8,this.y+6,16,4);
    // Pole
    ctx.fillStyle='#5a4a2a'; ctx.fillRect(this.x-2,this.y-18+bob,4,26);
    // Fire bowl
    ctx.fillStyle='#3a3020'; ctx.beginPath(); ctx.arc(this.x,this.y-18+bob,7,0,Math.PI*2); ctx.fill();
    // Flame
    const fr=Math.floor(t/80)%3;
    ctx.fillStyle='#cc3300'; ctx.fillRect(this.x-5,this.y-28+bob-fr,10,8);
    ctx.fillStyle='#ff6600'; ctx.fillRect(this.x-4,this.y-32+bob+(fr>>1),8,7);
    ctx.fillStyle='#ffaa00'; ctx.fillRect(this.x-3,this.y-35+bob+fr%2,6,6);
    ctx.fillStyle='#ffee44'; ctx.fillRect(this.x-2,this.y-37+bob,4,5);
    // Glow
    const g=ctx.createRadialGradient(this.x,this.y-30+bob,0,this.x,this.y-30+bob,40);
    g.addColorStop(0,`rgba(255,130,20,0.35)`); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-40,this.y-70+bob,80,80);
    // Life bar (fades)
    const lifeRatio=1-(this.age/this.life);
    drawHPBar(this.x,this.y-44+bob,lifeRatio,26);
  }
}

// Beacon arrow projectile (fiery)
class BeaconArrow {
  constructor(x,y,ang,dmg){
    this.x=x; this.y=y; this.angle=ang; this.dmg=dmg;
    this.vx=Math.cos(ang)*420; this.vy=Math.sin(ang)*420;
    this.radius=5; this.dead=false; this.born=Date.now(); this.life=1200;
    this.trail=[];
  }
  update(dt){
    this.trail.push({x:this.x,y:this.y});
    if(this.trail.length>6) this.trail.shift();
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if(Date.now()-this.born>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){
    for(let i=0;i<this.trail.length;i++){
      const a=i/this.trail.length;
      ctx.globalAlpha=a*0.45; ctx.fillStyle='#ff6600';
      ctx.fillRect(this.trail[i].x-2,this.trail[i].y-2,4,4);
    }
    ctx.globalAlpha=1;
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.angle);
    ctx.fillStyle='#ff4400'; ctx.fillRect(-9,-2,14,4);
    ctx.fillStyle='#ffaa00'; ctx.fillRect(3,-1,4,2);
    ctx.fillStyle='#ff6600'; ctx.beginPath(); ctx.arc(0,0,4,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

// ── ENT ROOT — ancient tree roots that periodically slow nearby enemies ──
class EntRoot extends Structure {
  constructor(x,y){
    super(x,y,'entroot');
    this.life=22000; this.range=100;
    this.pulseTimer=0; this.pulseCd=3500;
    this.pulseAnim=0; // visual
  }
  update(dt,el){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.pulseTimer-=dt*1000;
    if(this.pulseTimer<=0){
      this.pulseTimer=this.pulseCd;
      this.pulseAnim=600;
      // Slow all enemies in range
      const all=[...el,...(bossOrc&&!bossOrc.dead?[bossOrc]:[]),...(bossSkel&&!bossSkel.dead?[bossSkel]:[]),...(bossSpider&&!bossSpider.dead?[bossSpider]:[]),...(bossMajor&&!bossMajor.dead?[bossMajor]:[]),...(petBoss&&!petBoss.dead&&!petBoss.tamed?[petBoss]:[])];
      for(const e of all){
        if(e.dead) continue;
        if(Math.hypot(e.x-this.x,e.y-this.y)<this.range){
          e.slowed=true; e.slowTimer=2500;
          spawnParts(e.x,e.y,'#228822',3,20);
        }
      }
    }
    if(this.pulseAnim>0) this.pulseAnim-=dt*1000;
  }
  draw(t){
    const bob=Math.sin(t*0.002+this.phase);
    // Pulse ring
    if(this.pulseAnim>0){
      const pa=this.pulseAnim/600;
      const pr=this.range*(1-pa)*0.7+30;
      ctx.globalAlpha=pa*0.4; ctx.strokeStyle='#44bb44'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(this.x,this.y,pr,0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha=1;
    }
    // Roots sprawling on ground
    ctx.strokeStyle='#5a3a1a'; ctx.lineWidth=4;
    for(let r=0;r<5;r++){
      const a=this.phase+r*Math.PI*0.4;
      ctx.beginPath(); ctx.moveTo(this.x,this.y);
      ctx.quadraticCurveTo(
        this.x+Math.cos(a+0.3)*28, this.y+Math.sin(a+0.3)*18,
        this.x+Math.cos(a)*48, this.y+Math.sin(a)*28
      ); ctx.stroke();
    }
    // Trunk
    ctx.fillStyle='#4a2a0a'; ctx.beginPath(); ctx.ellipse(this.x,this.y,10,14,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#6a4a2a'; ctx.beginPath(); ctx.ellipse(this.x-2,this.y-3,7,10,0,0,Math.PI*2); ctx.fill();
    // Leaves
    const lc=['#1a6a10','#228822','#2aaa2a','#186018'];
    for(let l=0;l<4;l++){
      const la=this.phase+l*1.5+t*0.0005;
      const lx=this.x+Math.cos(la)*12, ly=this.y-16+Math.sin(la)*6+bob;
      ctx.fillStyle=lc[l%4]; ctx.beginPath(); ctx.ellipse(lx,ly,10,7,la,0,Math.PI*2); ctx.fill();
    }
    // Life bar
    drawHPBar(this.x,this.y-36,1-(this.age/this.life),24);
  }
}

// ── MITHRIL SHIELD — absorbs hits for the nearest player ──
class MithrilShield extends Structure {
  constructor(x,y){
    super(x,y,'shield');
    this.hp=200; this.maxHp=200;
    this.life=20000; this.orbitAngle=0;
    this.radius=16;
  }
  takeDmg(a){ this.hp-=a; if(this.hp<=0) this.dead=true; }
  update(dt){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.orbitAngle+=dt*1.8;
    // Follow nearest player
    const pl=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
    if(pl.length){
      let best=pl[0], bd=999;
      for(const p of pl){ const d=Math.hypot(p.x-this.x,p.y-this.y); if(d<bd){bd=d;best=p;} }
      const tx=best.x+Math.cos(this.orbitAngle)*36;
      const ty=best.y+Math.sin(this.orbitAngle)*36;
      this.x+=(tx-this.x)*0.15; this.y+=(ty-this.y)*0.15;
    }
  }
  draw(t){
    const glow=0.5+0.3*Math.sin(t*0.005+this.phase);
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,22);
    g.addColorStop(0,`rgba(160,220,255,${glow*0.5})`); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-24,this.y-24,48,48);
    // Hexagonal mithril shield
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.orbitAngle*0.5);
    ctx.fillStyle=`rgba(180,230,255,0.9)`;
    ctx.beginPath();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; ctx.lineTo(Math.cos(a)*14,Math.sin(a)*14); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(100,180,255,0.8)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='rgba(220,245,255,0.7)';
    ctx.beginPath();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; ctx.lineTo(Math.cos(a)*8,Math.sin(a)*8); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // HP bar
    drawHPBar(this.x,this.y-22,this.hp/this.maxHp,24);
  }
}

// ── EAGLE NEST — periodically spawns an eagle that dives at enemies ──
class EagleNest extends Structure {
  constructor(x,y){
    super(x,y,'eagle');
    this.life=30000;
    this.spawnCd=5000; this.spawnTimer=1500;
    this.eagles=[];
  }
  update(dt,el){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.spawnTimer-=dt*1000;
    if(this.spawnTimer<=0 && this.eagles.length<3){
      this.spawnTimer=this.spawnCd;
      this.eagles.push(new Eagle(this.x,this.y,el));
    }
    for(const e of this.eagles) e.update(dt,el);
    this.eagles=this.eagles.filter(e=>!e.dead);
  }
  draw(t){
    // Platform (cliff edge look)
    ctx.fillStyle='#6a5a40'; ctx.fillRect(this.x-14,this.y+4,28,8);
    ctx.fillStyle='#8a7250'; ctx.fillRect(this.x-12,this.y+2,24,5);
    // Nest sticks
    ctx.strokeStyle='#5a3a10'; ctx.lineWidth=2;
    for(let s=0;s<5;s++){
      const sa=this.phase+s*1.2;
      ctx.beginPath(); ctx.moveTo(this.x+Math.cos(sa)*5,this.y+2);
      ctx.lineTo(this.x+Math.cos(sa)*14,this.y-4+Math.sin(sa)*4); ctx.stroke();
    }
    ctx.strokeStyle='#7a5020'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(this.x,this.y,10,Math.PI,0); ctx.stroke();
    // Draw eagles
    for(const e of this.eagles) e.draw(t);
    drawHPBar(this.x,this.y-28,1-(this.age/this.life),24);
  }
}

// Eagle unit that dives at an enemy
class Eagle {
  constructor(x,y,el){
    this.x=x; this.y=y; this.dead=false;
    this.state='circling'; this.circleAngle=Math.random()*Math.PI*2;
    this.nestX=x; this.nestY=y; this.target=null;
    this.diveTimer=2000+Math.random()*1500;
    this.dmg=40; this.speed=380;
    this.vx=0; this.vy=0; this.phase=Math.random()*Math.PI*2;
  }
  update(dt,el){
    if(this.state==='circling'){
      this.diveTimer-=dt*1000;
      this.circleAngle+=dt*2.2;
      this.x=this.nestX+Math.cos(this.circleAngle)*45;
      this.y=this.nestY+Math.sin(this.circleAngle)*22-20;
      if(this.diveTimer<=0){
        // Pick target
        const all=[...el,...(bossOrc&&!bossOrc.dead?[bossOrc]:[]),...(bossSpider&&!bossSpider.dead?[bossSpider]:[]),...(bossMajor&&!bossMajor.dead?[bossMajor]:[]),...(petBoss&&!petBoss.dead&&!petBoss.tamed?[petBoss]:[])];
        let best=null, bd=350;
        for(const e of all){ if(e.dead) continue; const d=Math.hypot(e.x-this.nestX,e.y-this.nestY); if(d<bd){bd=d;best=e;} }
        if(best){ this.target=best; this.state='diving'; }
        else this.diveTimer=1500;
      }
    } else if(this.state==='diving' && this.target && !this.target.dead){
      const ang=Math.atan2(this.target.y-this.y,this.target.x-this.x);
      this.vx=Math.cos(ang)*this.speed; this.vy=Math.sin(ang)*this.speed;
      this.x+=this.vx*dt; this.y+=this.vy*dt;
      if(Math.hypot(this.target.x-this.x,this.target.y-this.y)<18){
        this.target.takeDmg(this.dmg);
        spawnParts(this.target.x,this.target.y,'#cc8833',5,30);
        this.state='returning'; this.target=null;
      }
    } else {
      // Return to nest
      const dx=this.nestX-this.x, dy=this.nestY-this.y;
      const d=Math.hypot(dx,dy);
      if(d<8){ this.state='circling'; this.diveTimer=2000+Math.random()*2000; }
      else { this.x+=dx/d*200*dt; this.y+=dy/d*200*dt; }
    }
  }
  draw(t){
    const wing=Math.sin(t*0.015+this.phase);
    ctx.save(); ctx.translate(this.x,this.y);
    if(this.state==='diving') ctx.rotate(Math.atan2(this.vy,this.vx));
    // Body
    ctx.fillStyle='#8a5a20'; ctx.beginPath(); ctx.ellipse(0,0,10,5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#aa7830'; ctx.beginPath(); ctx.ellipse(-1,-1,7,3,0,0,Math.PI*2); ctx.fill();
    // Wings
    ctx.fillStyle='#5a3a10';
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-18,wing*8-4); ctx.lineTo(-8,2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(18,wing*8-4); ctx.lineTo(8,2); ctx.fill();
    // Head / beak
    ctx.fillStyle='#e0d090'; ctx.beginPath(); ctx.arc(8,0,4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#cc8800'; ctx.beginPath(); ctx.moveTo(11,-1); ctx.lineTo(15,0); ctx.lineTo(11,1); ctx.fill();
    ctx.restore();
  }
}

// ── PALANTÍR — scrying orb that reveals a pulse ring, slowing and damaging all enemies in radius every 4s ──
class Palantir extends Structure {
  constructor(x,y){
    super(x,y,'palantir');
    this.life=25000; this.range=140;
    this.pulseCd=4000; this.pulseTimer=2000;
    this.pulseAnim=0; this.dmgPerPulse=18;
  }
  update(dt,el){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.pulseTimer-=dt*1000;
    if(this.pulseTimer<=0){
      this.pulseTimer=this.pulseCd; this.pulseAnim=700;
      const all=[...el,...(bossOrc&&!bossOrc.dead?[bossOrc]:[]),...(bossSkel&&!bossSkel.dead?[bossSkel]:[]),...(bossSpider&&!bossSpider.dead?[bossSpider]:[]),...(bossMajor&&!bossMajor.dead?[bossMajor]:[]),...(petBoss&&!petBoss.dead&&!petBoss.tamed?[petBoss]:[])];
      for(const e of all){
        if(e.dead) continue;
        if(Math.hypot(e.x-this.x,e.y-this.y)<this.range){
          e.takeDmg(this.dmgPerPulse);
          e.slowed=true; e.slowTimer=1800;
          spawnParts(e.x,e.y,'#8844cc',3,25);
        }
      }
    }
    if(this.pulseAnim>0) this.pulseAnim-=dt*1000;
  }
  draw(t){
    const bob=Math.sin(t*0.004+this.phase)*3;
    // Pedestal
    ctx.fillStyle='#3a2840'; ctx.fillRect(this.x-8,this.y+10,16,8);
    ctx.fillStyle='#4a3858'; ctx.fillRect(this.x-6,this.y+8,12,5);
    // Orb glow
    const glow=0.5+0.4*Math.sin(t*0.005+this.phase);
    const g=ctx.createRadialGradient(this.x,this.y-8+bob,0,this.x,this.y-8+bob,28);
    g.addColorStop(0,`rgba(120,40,220,${glow*0.7})`); g.addColorStop(0.5,`rgba(80,20,160,${glow*0.3})`); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-30,this.y-38+bob,60,60);
    // Orb sphere
    ctx.fillStyle=`rgba(30,10,60,0.9)`; ctx.beginPath(); ctx.arc(this.x,this.y-8+bob,13,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(140,60,240,${0.7+0.2*glow})`; ctx.beginPath(); ctx.arc(this.x,this.y-8+bob,10,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(200,140,255,${0.5+0.3*glow})`; ctx.beginPath(); ctx.arc(this.x-3,this.y-11+bob,5,0,Math.PI*2); ctx.fill();
    // Pulse ring
    if(this.pulseAnim>0){
      const pa=this.pulseAnim/700;
      ctx.globalAlpha=pa*0.55; ctx.strokeStyle='#aa44ff'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(this.x,this.y,this.range*(1-pa*0.5)+20,0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha=1;
    }
    drawHPBar(this.x,this.y-30+bob,1-(this.age/this.life),24);
  }
}

// ── DWARVEN BALLISTA — fires heavy bolts at boss-level enemies only, massive damage ──
class Ballista extends Structure {
  constructor(x,y){
    super(x,y,'ballista');
    this.hp=80; this.maxHp=80;
    this.life=35000; this.atkCd=4500; this.atkTimer=2000;
    this.range=300; this.dmg=120;
    this.aimAngle=0;
  }
  takeDmg(a){ this.hp-=a; if(this.hp<=0) this.dead=true; }
  update(dt,el){
    this.age+=dt*1000;
    if(this.age>this.life||this.hp<=0){ this.dead=true; return; }
    this.atkTimer-=dt*1000;
    if(this.atkTimer<=0){
      // Prefer boss targets, else strongest enemy
      let target=null;
      if(bossOrc&&!bossOrc.dead&&Math.hypot(bossOrc.x-this.x,bossOrc.y-this.y)<this.range) target=bossOrc;
      else if(bossSkel&&!bossSkel.dead&&Math.hypot(bossSkel.x-this.x,bossSkel.y-this.y)<this.range) target=bossSkel;
      else if(bossSpider&&!bossSpider.dead&&Math.hypot(bossSpider.x-this.x,bossSpider.y-this.y)<this.range) target=bossSpider;
      if(!target){
        let best=null, bd=this.range;
        for(const e of el){ if(e.dead) continue; const d=Math.hypot(e.x-this.x,e.y-this.y); if(d<bd){bd=d;best=e;} }
        target=best;
      }
      if(target){
        this.atkTimer=this.atkCd;
        this.aimAngle=Math.atan2(target.y-this.y,target.x-this.x);
        projs.push(new BallistaBolt(this.x,this.y,this.aimAngle,this.dmg));
        spawnParts(this.x,this.y,'#cc9900',3,20);
      } else { this.atkTimer=800; }
    }
  }
  draw(t){
    // Base
    ctx.fillStyle='#5a4a2a'; ctx.fillRect(this.x-12,this.y+4,24,8);
    ctx.fillStyle='#7a6a3a'; ctx.fillRect(this.x-10,this.y+2,20,5);
    // Wheels
    ctx.fillStyle='#3a2a10'; ctx.beginPath(); ctx.arc(this.x-10,this.y+9,6,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(this.x+10,this.y+9,6,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#5a3a10'; ctx.beginPath(); ctx.arc(this.x-10,this.y+9,4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(this.x+10,this.y+9,4,0,Math.PI*2); ctx.fill();
    // Body frame
    ctx.fillStyle='#4a3a1a'; ctx.fillRect(this.x-8,this.y-4,16,10);
    // Crossbow arm rotated toward aim
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.aimAngle);
    ctx.fillStyle='#6a4a10'; ctx.fillRect(0,-2,18,4);
    ctx.fillStyle='#3a2808'; ctx.fillRect(-2,-1,6,2);
    // String (taut diagonal lines)
    ctx.strokeStyle='#cc9944'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(10,-6); ctx.lineTo(18,0); ctx.lineTo(10,6); ctx.stroke();
    ctx.restore();
    // HP bar
    drawHPBar(this.x,this.y-22,this.hp/this.maxHp,28);
    if(this.hp<this.maxHp){
      ctx.fillStyle='#cc9900'; ctx.font='6px Courier New'; ctx.textAlign='center';
      ctx.fillText('BALISTA',this.x,this.y-26); ctx.textAlign='left';
    }
  }
}

// Ballista bolt projectile
class BallistaBolt {
  constructor(x,y,ang,dmg){
    this.x=x; this.y=y; this.angle=ang; this.dmg=dmg;
    this.vx=Math.cos(ang)*550; this.vy=Math.sin(ang)*550;
    this.radius=6; this.dead=false; this.born=Date.now(); this.life=1500;
    this.trail=[];
  }
  update(dt){
    this.trail.push({x:this.x,y:this.y});
    if(this.trail.length>8) this.trail.shift();
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if(Date.now()-this.born>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){
    for(let i=0;i<this.trail.length;i++){
      const a=i/this.trail.length;
      ctx.globalAlpha=a*0.4; ctx.fillStyle='#cc9900';
      ctx.fillRect(this.trail[i].x-2,this.trail[i].y-1,4,2);
    }
    ctx.globalAlpha=1;
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.angle);
    ctx.fillStyle='#8a6010'; ctx.fillRect(-14,-2,20,4);
    ctx.fillStyle='#cc9900'; ctx.beginPath(); ctx.moveTo(6,-4); ctx.lineTo(10,0); ctx.lineTo(6,4); ctx.fill();
    ctx.restore();
  }
}

// ── HOBBIT HEALER — cooks and distributes food, slowly regenerating player HP ──
class HobbitHealer extends Structure {
  constructor(x,y){
    super(x,y,'hobbit');
    this.life=22000; this.healCd=2000; this.healTimer=1000;
    this.healAmt=8; this.range=130;
  }
  update(dt){
    this.age+=dt*1000;
    if(this.age>this.life){ this.dead=true; return; }
    this.healTimer-=dt*1000;
    if(this.healTimer<=0){
      this.healTimer=this.healCd;
      const pls=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
      for(const pl of pls){
        if(Math.hypot(pl.x-this.x,pl.y-this.y)<this.range && pl.hp<pl.maxHp){
          pl.hp=Math.min(pl.hp+this.healAmt,pl.maxHp);
          spawnParts(pl.x,pl.y,'#22cc44',2,18);
        }
      }
    }
  }
  draw(t){
    const bob=Math.sin(t*0.004+this.phase)*2;
    // Campfire
    ctx.fillStyle='#3a2a10'; ctx.fillRect(this.x-6,this.y+6,12,5);
    const fr=Math.floor(t/100)%3;
    ctx.fillStyle='#cc3300'; ctx.fillRect(this.x-4,this.y+bob-fr,8,7);
    ctx.fillStyle='#ff6600'; ctx.fillRect(this.x-3,this.y-3+bob,6,5);
    ctx.fillStyle='#ffcc00'; ctx.fillRect(this.x-2,this.y-6+bob,4,4);
    // Hobbit silhouette (small, round)
    ctx.fillStyle='#7a5a2a'; ctx.beginPath(); ctx.ellipse(this.x,this.y-8+bob,8,10,0,0,Math.PI*2); ctx.fill(); // body
    ctx.fillStyle='#c8a060'; ctx.beginPath(); ctx.arc(this.x,this.y-18+bob,6,0,Math.PI*2); ctx.fill(); // head
    ctx.fillStyle='#8a6010'; ctx.beginPath(); ctx.arc(this.x,this.y-22+bob,5,Math.PI,0); ctx.fill(); // hat
    // Green healing aura
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.range);
    g.addColorStop(0,'rgba(30,180,60,0.08)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-this.range,this.y-this.range,this.range*2,this.range*2);
    drawHPBar(this.x,this.y-32+bob,1-(this.age/this.life),24);
  }
}

// ── HELPER: place structure near player ──
function placeStructure(StructClass){
  const px=player.x, py=player.y;
  // Offset slightly so it doesn't overlap player
  const angle=Math.random()*Math.PI*2;
  const dist=55+Math.random()*35;
  const x=Math.max(40,Math.min(MXWorld.w-40,px+Math.cos(angle)*dist));
  const y=Math.max(220,Math.min(MXWorld.h-30,py+Math.sin(angle)*dist));
  structures.push(new StructClass(x,y));
  spawnLevelUpNotice(x,y-20,'⚙ ESTRUTURA COLOCADA!',0);
}
