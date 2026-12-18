// Companheiros e formas selvagens. A simulação é a única fonte de tempo na arena.
(function(g){
  'use strict';
  const {abs,min,max,round,floor,sin,cos,hypot,PI}=Math;
  const ids=['ignis','zefiro','aurora','umbra','aegis'],atlas={};
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),unit=x=>min(1,max(0,x));
  const sideRow=(dir,walk)=>({north:9,south:7}[dir]||0)+Number(walk);
  for(const id of ids)for(const suffix of ['','-wild']){
    const img=atlas[id+suffix]=new Image();
    img.src='assets/pets/reforged/'+id+suffix+'.png';
  }
  function sprite(c,id,wild,x,y,flip,row,q,size=wild?224:56){
    const im=atlas[id+(wild?'-wild':'')],w=wild?112:56;
    if(!im?.naturalWidth)return false;
    c.save();c.imageSmoothingEnabled=false;c.translate(round(x),round(y));
    if(flip)c.scale(-1,1);
    c.drawImage(im,(floor(q)&7)*w,row*w,w,w,-round(size/2),-round(size*47/56),size,size);
    c.restore();return true;
  }
  function camp(c,id,x,y,flip,walk,t,dir='side'){
    return sprite(c,id,false,x,y,dir==='side'&&flip,sideRow(dir,walk),t/(walk?79:139));
  }
  const shadow=(c,x,y,r)=>{
    c.save();c.fillStyle='#100d2099';c.beginPath();c.ellipse(round(x),round(y),r,r*.28,0,0,2*PI);c.fill();c.restore();
  };
  function arc(c,x,y,r,col,width=2,a=0,b=PI*2){
    c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function star(c,x,y,r,col){
    x=round(x);y=round(y);r=round(r);
    c.fillStyle=col;c.fillRect(x-1,y-r,3,2*r+1);c.fillRect(x-r,y-1,2*r+1,3);
    c.fillStyle='#fffbe5';c.fillRect(x-1,y-1,3,3);
  }
  function advance(b,dt,px,py){
    const ms=dt*1000;
    if(!b.frozen)b.clock+=ms;
    b.contactCooldown-=ms;
    if(b.introTimer>0){
      b.introTimer=max(0,b.introTimer-ms);b.facingLeft=px<b.x;return;
    }
    b.enraged=b.hp<=b.maxHp*.4;
    if(MXDuels.step(b,dt,px,py))return;
    b.flashTimer=max(0,b.flashTimer-ms);
    const dx=px-b.x,dy=py-b.y,d=hypot(dx,dy)||1;
    // O leão se planta perto do herói. A águia e a pantera circulam a presa.
    const [range,orbit,speed]={
      ignis:[84,.25,1.12],zefiro:[162,.91,1.46],aurora:[138,.43,.99],
      umbra:[108,1,1.56],aegis:[80,.09,.91]
    }[b.petId];
    const pace=b.speed*speed*(b.enraged?1.24:1)*(b.slowed?.53:1);
    const toward=min(1,max(-.8,(d-range)/45));
    const drift=d>260?0:orbit*sin(b.clock*.0014+b.phase);
    const vx=(dx*toward-dy*drift)*pace/d,vy=(dy*toward+dx*drift)*pace/d;
    b.x+=vx*dt;b.y+=vy*dt;
    b.isMoving=hypot(vx,vy)>10;
    if(abs(dx)>8)b.facingLeft=dx<0;
    b.dir=MXDuels.face(dx,dy,b.dir);
    if(b.contactCooldown>0)return;
    for(const p of gameMode===2?[player,player2]:[player]){
      if(!p||p.dead||dist(b,p)>=b.radius+p.radius-6)continue;
      danoChefe(b,p,b.damage*.38);b.contactCooldown=950;
    }
  }
  function wild(c,b){
    const {petId:id,x,y,clock:t}=b,cast=MXDuels.current(b),col=b.def.color;
    const transform=b.tamed?unit(b.tamingAnim/2500):0;
    const small=transform>=.49,fly=id==='zefiro';
    const ground=y+(small?10:44),feet=ground-(fly?(small?10:19):0);
    let row=sideRow(({up:'north',down:'south'})[b.dir],!!b.isMoving);
    let q=b.isMoving?MXDuels.stride(b,0):t/132;
    const attack=cast&&cast.time<cast.last+260;
    if(b.tamed){row=small?7:6;q=small?t/126:min(7,transform*18)}
    else if(b.introTimer>0){row=b.introTimer>850?7:3;q=b.introTimer>850?t/114:(850-b.introTimer)/107}
    else if(attack){
      row=cast.dash&&cast.time<=cast.first+235?2:
        ({ignis:[3,3,4,3],zefiro:[3,4,2,3],aurora:[3,4,4,3],umbra:[2,3,4,4],aegis:[3,3,4,2]})[id][cast.move];
      q=min(7,MXDuels.petProgress(b)*7.7);
    }else if(b.flashTimer>0&&b._flinchUntil>t){row=5;q=(100-b.flashTimer)*.078}
    else if(cast){row=0;q=(cast.time-cast.last)/90}
    c.save();
    shadow(c,x,ground,small?16:58);
    const reduced=MXWorld.cfg.motion;
    if(attack&&cast.dash&&!reduced&&MXWorld.cfg.particles){
      const d=cast.time-cast.first;
      if(d>-135&&d<100)for(const i of [2,1]){
        c.save();c.globalAlpha*=.22/i*(1-unit(d/100));
        sprite(c,id,true,x-cast.ux*22*i,feet-cast.uy*22*i,b.facingLeft,2,3);c.restore();
      }
    }
    if(b.tamed){
      for(let i=0;i<9;i++){
        const a=i*2*PI/9+(reduced?0:transform*4),r=18+76*abs(1-2*transform);
        star(c,x+r*cos(a),y+r*sin(a)-14,4,col);
      }
      c.fillStyle='#140e25dd';c.fillRect(x-40,y+54,80,6);
      c.fillStyle=col;c.fillRect(x-39,y+55,round(transform*78),4);
    }
    sprite(c,id,!small,x,feet,row<7&&b.facingLeft,row,q);
    if(b.tamed&&abs(transform-.49)<.12){
      c.globalAlpha*=1-abs(transform-.49)/.12;star(c,x,y,38,col);arc(c,x,y,46,col,5);
    }
    c.restore();
  }

  const valid=e=>e&&!e.dead&&!e.tamed&&e.hp>0&&!(e.introTimer>0)&&!(e.phased&&e.isSpecter)
    &&typeof e.takeDmg==='function'&&!(e===bossMajor&&g.BossModifierSystem?.chefeOculto(e));
  const normal=e=>enemies.includes(e)&&!e.type?.startsWith('boss')&&!e.isBoss;
  const vulnerable=e=>normal(e)&&!e.isMiniboss&&!e.miniBoss&&e.hp<e.maxHp*.3;
  function nearest(source,list,range,accept=()=>true){
    let pick=null;
    for(const e of list){
      if(!valid(e)||!accept(e))continue;
      const d=dist(source,e);
      if(d<range){pick=e;range=d}
    }
    return pick;
  }
  function frost(e,ms){
    if(e.slowImmune||!valid(e))return;
    e.slowed=true;e.slowTimer=max(e.slowTimer||0,ms);
  }
  // Distância em relação à borda do alvo, dano, intervalo e pose do golpe básico.
  const basic={ignis:[36,11,920,2],zefiro:[125,8,860,4],aurora:[134,8,990,4],
    umbra:[39,9,790,2],aegis:[43,12,1190,2]};
  const specialRow={ignis:3,zefiro:3,aurora:3,umbra:2,aegis:3};

  class Companion {
    constructor(id,owner){
      this.petId=id;this.def=PET_DEFS[id];this.owner=owner;
      this.x=owner.x-48;this.y=owner.y+12;this.clock=0;this.travel=0;
      this.dir='side';this.left=false;this.walk=false;
      this.cooldown=0;this.tickTimer=min(1450,this.def.tick);
      this.effects=[];this.shots=[];this.trail=[];this.shield=0;
      if(this.def.passiveSpeedBonus)owner.speed*=1+this.def.passiveSpeedBonus;
      if(id==='umbra')owner.dmgReduce=max(owner.dmgReduce||0,min(.5,(owner.dmgReduce||0)+.08));
    }
    effect(kind,at,to=at,r=0,life=300){
      this.effects.push({kind,x:at.x,y:at.y,u:to.x,v:to.y,r,life,age:0});
    }
    hit(e,base,execute=false){
      if(!valid(e))return;
      const before=e.hp;
      const amount=execute&&vulnerable(e)?Math.ceil(before*(e.hasShield?2:1)):
        round(base*(1+.15*(petLevels[this.petId]||0)));
      e._lastDamageOwner=this.owner;e._lastDamageSource='pet';e._runStatsAttackEventId=null;
      e.takeDmg(amount);
      if(g.RunStats?.active)RunStats.recordDamage({playerIndex:this.owner.idx||0,hpBefore:before,
        hpAfter:Number(e.hp)||0,amount,sourceType:'pet',sourceId:this.petId,
        sourceName:this.def.name,targetType:normal(e)?e.type:'boss'});
    }
    release(a,targets){
      const id=this.petId,o=this.owner;
      const e=valid(a.target)&&dist(this,a.target)<365?a.target:nearest(this,targets,216);
      if(!e&&!(a.special&&id==='aegis'))return;
      Audio.reforged(a.special?'familiar':'paw',id);
      if(!a.special){
        const [range,power]=basic[id];
        if(dist(this,e)>range+(e.radius||12)+31)return;
        this.effect(id==='aurora'?'shard':id==='zefiro'?'gust':'claw',this,e);
        this.hit(e,power);
        if(id==='aurora')frost(e,720);
      }else if(id==='ignis'){
        for(const bend of [-1,0,1])this.shots.push({target:e,x:this.x,y:this.y-12,bend,age:0,tail:[]});
      }else if(id==='zefiro'){
        const seen=new Set();
        let from=this,to=e;
        while(to&&seen.size<3){
          this.effect('bolt',from,to,0,390);seen.add(to);this.hit(to,28);
          from=to;to=nearest(from,targets,152,t=>!seen.has(t));
        }
      }else if(id==='aurora'){
        this.effect('ice',e,e,87,520);
        for(const t of targets)if(valid(t)&&dist(t,e)<=87){frost(t,2500);this.hit(t,24)}
      }else if(id==='umbra'){
        this.effect('rift',this,e,0,410);
        this.x=e.x+(this.left?1:-1)*((e.radius||12)+16);this.y=e.y+5;
        this.effect('claw',this,e,0,380);this.hit(e,normal(e)?25:43,true);
      }else{
        this.shield=3200;
        this.effect('sun',o,o,118,530);
        for(const t of targets)if(valid(t)&&dist(t,o)<=118){
          const d=max(1,dist(t,o));
          this.hit(t,23);
          if(normal(t)&&!t.dead){
            t.x+=(t.x-o.x)*58/d;t.y+=(t.y-o.y)*58/d;
            clampCampaignEntity(t,t.radius);
          }
        }
      }
    }
    update(dt){
      const o=this.owner,id=this.petId;
      if(dt<=0||o.dead)return;
      const ms=dt*1000;
      this.clock+=ms;this.shield=max(0,this.shield-ms);
      this.cooldown-=ms;this.tickTimer-=ms;
      this.effects=this.effects.filter(f=>(f.age+=ms)<f.life);
      const targets=[...enemies,bossOrc,bossSkel,bossSpider,bossMajor,petBoss].filter(valid);
      if(id==='ignis')this.fly(dt,targets);
      if(id==='aurora'){
        this.trail=this.trail.filter(p=>(p.age+=ms)<1650);
        if(!this.trail.length||dist(this,this.trail.at(-1))>=21)this.trail.push({x:this.x,y:this.y+9,age:0});
        for(const t of targets)if(this.trail.some(p=>dist(p,t)<23))frost(t,1100);
      }
      const a=this.action;
      if(a){
        a.age+=ms;
        if(!a.fired&&a.age>=a.life*.5){a.fired=true;this.release(a,targets)}
        if(a.age>=a.life)this.action=null;
        return;
      }
      if(dist(this,o)>480){this.x=o.x-39;this.y=o.y+12}
      const ready=this.tickTimer<=0;
      const e=(ready&&id==='umbra'&&nearest(o,targets,284,vulnerable))||nearest(o,targets,276);
      const [reach,,cd,row]=basic[id],r=reach+(e?.radius||12);
      const special=ready&&(id==='aegis'||(e&&dist(this,e)<285));
      if(special||(e&&this.cooldown<=0&&dist(this,e)<=r)){
        if(e&&abs(e.x-this.x)>2)this.left=e.x<this.x;
        this.walk=false;
        this.action={age:0,life:special?636:406,target:e,special,row:special?specialRow[id]:row};
        if(special)this.tickTimer=this.def.tick;
        else this.cooldown=cd;
        return;
      }
      const home={x:o.x+(o.x<62?44:-44),y:o.y+14};
      const target=e||home,dx=target.x-this.x,dy=target.y-this.y,d=hypot(dx,dy);
      const walk=min(max(0,d-(e?r-9:4)),max(205,o.speed*1.32)*dt);
      this.walk=walk>.05;
      if(this.walk){
        this.x+=dx/d*walk;this.y+=dy/d*walk;this.travel+=walk;
        if(abs(dx)>3)this.left=dx<0;
        this.dir=abs(dy)>abs(dx)*1.45?(dy<0?'north':'south'):'side';
      }else this.dir=e?'side':'south';
    }
    fly(dt,targets){
      this.shots=this.shots.filter(s=>{
        s.age+=dt;
        if(!valid(s.target))s.target=nearest(s,targets,180);
        if(!s.target||s.age>1.2)return false;
        const t=s.target,dx=t.x-s.x,dy=t.y-s.y,d=hypot(dx,dy),step=dt*408;
        if(d<step+max(6,(t.radius||12)*.62)){
          this.hit(t,12);this.effect('spark',s,t,20);return false;
        }
        const bend=s.bend*1.1*max(0,1-s.age*3);
        s.tail.unshift([s.x,s.y]);s.tail.length=min(6,s.tail.length);
        s.x+=(dx-dy*bend)*step/d;s.y+=(dy+dx*bend)*step/d;
        return true;
      });
    }
    draw(){
      if(this.owner.dead)return;
      const {x,y,petId:id,action:a,clock:t}=this;
      const q=a?min(7,8*a.age/a.life):this.walk?this.travel/6:t/134;
      const row=a?a.row:sideRow(this.dir,this.walk);
      const lift=id==='zefiro'?11:0;
      shadow(ctx,x,y+10,16);
      if(a?.special&&q<4)arc(ctx,x,y-lift,15+q*2,this.def.color,2,-PI/2,-PI/2+q*PI/2);
      sprite(ctx,id,false,x,y+10-lift,row<7&&this.left,row,q);
    }
  }

  function drawTrail(c,p){
    if(!p||p.owner.dead)return;
    c.save();
    for(const v of p.trail){
      c.globalAlpha=.62*(1-v.age/1650);star(c,v.x,v.y,5,'#77e6ff');
      c.fillStyle='#70beff';c.fillRect(round(v.x)-9,round(v.y)+2,5,2);
    }
    c.restore();
  }
  function effects(c,p){
    if(!p||p.owner.dead)return;
    const col=p.def.color,o=p.owner;
    c.save();
    if(p.shield>0){
      c.save();c.translate(round(o.x),round(o.y-5));
      c.globalAlpha=.6+.3*unit(p.shield/500);c.strokeStyle=col;c.lineWidth=2;
      c.beginPath();
      for(let i=0;i<=6;i++)c.lineTo(28*sin(i*PI/3),31*cos(i*PI/3));
      c.stroke();star(c,0,-31,5,col);c.restore();
    }
    for(const s of p.shots){
      if(MXWorld.cfg.particles)s.tail.forEach(([x,y],i)=>{
        c.fillStyle=i<3?'#ff8128':'#dc382c';c.fillRect(round(x-2),round(y-2),6-i,6-i);
      });
      star(c,s.x,s.y,6,'#ffaf42');
    }
    for(const f of p.effects){
      const k=f.age/f.life,u=1-(1-k)**3;
      const x=f.u,y=f.v,dx=x-f.x,dy=y-f.y,d=hypot(dx,dy);
      c.save();c.globalAlpha=1-k*k;
      if(f.kind==='claw'){
        c.translate(x,y);c.rotate(Math.atan2(dy,dx));
        for(let i=-1;i<=1;i++)arc(c,-9+i*6,0,21,col,3,-1.15+k*.8,.08+u*1.3);
      }else if(['bolt','rift','gust','shard'].includes(f.kind)){
        c.translate(f.x,f.y);c.rotate(Math.atan2(dy,dx));
        if(f.kind==='bolt'){
          c.beginPath();c.moveTo(0,0);
          for(let j=1;j<10;j++)c.lineTo(d*j/10,8*sin(j*42+floor(k*5)));
          c.lineTo(d,0);c.lineWidth=5;c.strokeStyle=col;c.stroke();
          c.lineWidth=2;c.strokeStyle='#eeffff';c.stroke();
        }else if(f.kind==='gust'){
          for(let i=0;i<3;i++)arc(c,d*u-17-i*8,0,19-i*3,col,3,-1.17,1.17);
        }else{
          const n=f.kind==='rift'?8:2;
          for(let j=0;j<n;j++){
            const l=d*(1-j/n);
            c.fillStyle=j%2?'#f7fcff':col;
            c.fillRect(round(l)-16,round(5*sin(j*91)*(1-u)),18,j?3:5);
          }
        }
      }else{
        arc(c,x,y,f.r*u,col,3);
        if(f.kind==='sun')arc(c,x,y,f.r*u*.76,'#fff3b6',2);
        for(let j=0;j<10;j++){
          const a=j*PI/5,X=x+cos(a)*f.r*u*.8,Y=y+sin(a)*f.r*u*.8;
          if(f.kind==='ice'){
            const h=round(sin(k*PI)*26);
            c.fillStyle='#53bafe';c.fillRect(round(X-4),round(Y)-h,7,h);
            c.fillStyle='#e5ffff';c.fillRect(round(X-2),round(Y)-h-3,3,h);
          }else if(MXWorld.cfg.particles)star(c,X,Y,4,col);
        }
      }
      c.restore();
    }
    c.restore();
  }
  // Os sinais de estado ficam abaixo do focinho, liberando as poses de ataque.
  function status(c,b,colors){
    c.save();
    if(b.frozen){
      const y=b.y+43;
      for(const i of [-3,-2,-1,0,1,2,3]){
        const x=b.x+i*14,h=16+5*abs(i)+9*(i%2===0);
        c.fillStyle='#367bc1';c.beginPath();
        c.moveTo(x-9,y);c.lineTo(x+i*4,y-h);c.lineTo(x+10,y);c.fill();
        c.fillStyle='#adf5ff';c.beginPath();
        c.moveTo(x-7,y-2);c.lineTo(x+i*4,y-h);c.lineTo(x-1,y-5);c.fill();
        star(c,x+i*4,y-h,3,'#c9faff');
      }
    }
    colors.forEach((col,i)=>{
      const t=MXWorld.cfg.motion?0:b.clock*.002;
      const y=b.y+43+i*4;
      c.strokeStyle=col;c.lineWidth=2;
      c.beginPath();c.ellipse(b.x,y,45+i*6,11+i*2,0,.1,PI-.1);c.stroke();
      for(const j of [-1,1])star(c,b.x+j*(42+5*sin(t)),y-4+sin(2*t)*5,4,col);
    });
    c.restore();
  }
  function block(player){
    const p=currentPet;
    if(!p||p.owner!==player||!(p.shield>0))return false;
    p.shield=0;p.effect('sun',player,player,48,300);
    Audio.reforged('familiar','aegis');
    spawnLevelUpNotice(player.x,player.y-36,'AEGIS',player.idx);
    return true;
  }
  g.MXFamiliars={Companion,advance,wild,camp,sprite,block,status,drawTrail,effects,
    ready:()=>Promise.all(Object.values(atlas).map(img=>img.decode()))};
})(globalThis);
