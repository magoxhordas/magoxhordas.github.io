// Companheiros e formas selvagens. A simulação é a única fonte de tempo na arena.
(function(g){
  'use strict';
  const {abs,min,max,round,floor,sin,cos,hypot,PI}=Math;
  const ids=['ignis','zefiro','aurora','umbra','aegis'],atlas={};
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),unit=x=>min(1,max(0,x));
  const sideRow=(dir,walk)=>({north:9,south:7}[dir]||0)+Number(walk);
  for(const id of ids)for(const suffix of ['','-wild','-evo']){
    const img=atlas[id+suffix]=new Image();
    img.src='assets/pets/reforged/'+id+suffix+'.png';
  }
  // No nível 5 do treino o companheiro muda de corpo (scripts/build-evoluidos.cjs).
  const evoluiu=id=>(typeof petLevels==='undefined'?0:petLevels[id]||0)>=5;
  // forma: false mansa, true selvagem, 'evo' evoluída.
  function sprite(c,id,forma,x,y,flip,row,q,size=0){
    const w=forma==='evo'?72:forma?112:56,im=atlas[id+(forma==='evo'?'-evo':forma?'-wild':'')];
    size=size?size*(w===72?72/56:1):forma===true?224:w;
    if(!im?.naturalWidth)return false;
    c.save();c.imageSmoothingEnabled=false;c.translate(round(x),round(y));
    if(flip)c.scale(-1,1);
    c.drawImage(im,(floor(q)&7)*w,row*w,w,w,-round(size/2),-round(size*47/56),size,size);
    c.restore();return true;
  }
  function camp(c,id,x,y,flip,walk,t,dir='side'){
    return sprite(c,id,evoluiu(id)&&'evo',x,y,dir==='side'&&flip,sideRow(dir,walk),t/(walk?79:139));
  }
  const shadow=(c,x,y,r)=>{
    c.save();c.fillStyle='#100d2099';const h=max(1,round(r*.28));
    for(let j=-h;j<h;j+=2){const w=round(r*Math.sqrt(1-((j+1)/(h+1))**2));c.fillRect(round(x)-w,round(y)+j,w*2,2)}
    c.restore();
  };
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
    if(MXFeras.step(b,dt,px,py))return;
    b.flashTimer=max(0,b.flashTimer-ms);
    const dx=px-b.x,dy=py-b.y,d=hypot(dx,dy)||1;
    // Entre um golpe e outro cada uma caça do seu jeito: o cérbero e o leão vêm de
    // frente, a loba ronda, a águia e a pantera circulam a presa.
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
    const {petId:id,x,y,clock:t}=b,cast=MXFeras.atual(b),col=b.def.color;
    if(cast?.oculto)return; // no escuro e na toca quem aparece é o desenho do golpe
    const transform=b.tamed?unit(b.tamingAnim/2500):0;
    const small=transform>=.49,fly=id==='zefiro';
    const ground=y+(small?10:44),alto=cast?.fim?0:cast?.z||0,feet=ground-(fly?(small?10:19):0)-round(alto/2)*2;
    let row=sideRow(({up:'north',down:'south'})[b.dir],!!b.isMoving);
    let q=b.isMoving?MXDuels.stride(b,0):t/132;
    if(b.tamed){row=small?7:6;q=small?t/126:min(7,transform*18)}
    else if(b.introTimer>0){row=b.introTimer>850?7:3;q=b.introTimer>850?t/114:(850-b.introTimer)/107}
    else if(cast?.pose){row=cast.pose.linha;q=cast.pose.q}
    else if(cast?.tonto||b._rvBroken>MXWorld.elapsed){row=6;q=4.5+sin(t*.006)*.6}
    else if(b.flashTimer>0&&b._flinchUntil>t){row=5;q=(100-b.flashTimer)*.078}
    c.save();
    const some=cast?.some||0;
    shadow(c,x,ground,(small?16:58)*(1-some)*(1-min(.45,alto/160)));
    const reduced=MXWorld.cfg.motion;
    // Entrando ou saindo da toca: só aparece o que está acima da beirada.
    if(some>0){c.beginPath();c.rect(x-130,ground-240,260,246);c.clip();c.translate(0,round(some*70)*2)}
    // Correndo, deixa a própria sombra para trás.
    if(cast?.solto&&!reduced&&MXWorld.cfg.particles&&!some){
      const l=b._rasto??=[];l.unshift([x,feet]);l.length=min(9,l.length);
      for(const i of [8,4])if(l[i]&&hypot(l[i][0]-x,l[i][1]-feet)>14){
        c.save();c.globalAlpha*=i>4?.14:.26;sprite(c,id,true,...l[i],b.facingLeft&&row<7,row,q);c.restore();
      }
    }else b._rasto=null;
    if(b.tamed){
      for(let i=0;i<9;i++){
        const a=i*2*PI/9+(reduced?0:transform*4),r=18+76*abs(1-2*transform);
        star(c,x+r*cos(a),y+r*sin(a)-14,4,col);
      }
      c.fillStyle='#140e25dd';c.fillRect(x-40,y+54,80,6);
      c.fillStyle=col;c.fillRect(x-39,y+55,round(transform*78),4);
    }
    MXBodyFx.paint(b,c,t,d=>sprite(d,id,!small,x,feet,row<7&&b.facingLeft,row,q),{lado:140,cima:190,baixo:76,pe:44});
    if(b.tamed&&abs(transform-.49)<.12){
      c.globalAlpha*=1-abs(transform-.49)/.12;star(c,x,y,38,col);MXPixelFx.ring(c,x,y,46,40,col,5,.4,t*.003);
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
  // Cada companheiro bate do seu jeito: mordida, lâmina de vento, caco, arranhão e patada.
  const golpe={ignis:'mordida',zefiro:'vento',aurora:'caco',umbra:'arranhao',aegis:'patada'};

  class Companion {
    // lado: -1 anda à esquerda do herói, 1 à direita (o segundo da dupla). forca: 70% em dupla.
    constructor(id,owner,lado=-1,forca=1){
      this.petId=id;this.def=PET_DEFS[id];this.owner=owner;this.lado=lado;this.forca=forca;this.evo=evoluiu(id);
      this.x=owner.x+48*lado;this.y=owner.y+12;this.clock=0;this.travel=0;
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
        round(base*this.forca*(1+.15*(petLevels[this.petId]||0)));
      e._lastDamageOwner=this.owner;e._lastDamageSource='pet';e._runStatsAttackEventId=null;
      e.takeDmg(amount);
      if(g.RunStats?.active)RunStats.recordDamage({playerIndex:this.owner.idx||0,hpBefore:before,
        hpAfter:Number(e.hp)||0,amount,sourceType:'pet',sourceId:this.petId,
        sourceName:this.def.name,targetType:normal(e)?e.type:'boss'});
    }
    release(a,targets){
      const id=this.petId,o=this.owner;
      if(a.dupla){a.dupla.solta(this,a.target);return}
      const e=valid(a.target)&&dist(this,a.target)<365?a.target:nearest(this,targets,216);
      if(!e&&!(a.special&&id==='aegis'))return;
      Audio.reforged(a.special?'familiar':'paw',id);
      if(!a.special){
        const [range,power]=basic[id];
        if(dist(this,e)>range+(e.radius||12)+31)return;
        this.effect(golpe[id],this,e);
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
        this.effect('arranhao',this,e,1,420);this.hit(e,normal(e)?25:43,true);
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
      const home={x:o.x+(this.lado<0&&o.x<62?44:44*this.lado),y:o.y+14};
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
      shadow(ctx,x,y+10,this.evo?20:16);
      // Juntando força: faíscas da cor dele correm para dentro do corpo.
      if(a?.special&&q<4&&MXWorld.cfg.particles)for(let i=0;i<7;i++){
        const z=i*2*PI/7+.4,r=(1-(q/4+i*.13)%1)*30+5;
        ctx.fillStyle=i%2?'#fff7e0':this.def.color;ctx.fillRect(round(x+cos(z)*r)-1,round(y-lift-4+sin(z)*r*.8)-1,3,3);
      }
      sprite(ctx,id,this.evo&&'evo',x,y+10-lift,row<7&&this.left,row,q);
    }
  }

  /* Dupla: de tempos em tempos os dois miram a mesma presa, juntam força ao mesmo tempo e o
     golpe sai com as cores dos dois. Cada par tem o seu nome. */
  const PARES={
    'ignis+zefiro':'Fogo no Ventilador','aurora+ignis':'Banho-Maria','ignis+umbra':'Cinza de Gato','aegis+ignis':'Churrasco Solar',
    'aurora+zefiro':'Nevasca com Pressa','umbra+zefiro':'Mau Agouro','aegis+zefiro':'Raio de Sol','aurora+umbra':'Noite de Inverno',
    'aegis+aurora':'Sol de Julho','aegis+umbra':'Eclipse de Bolso'
  };
  const nomeDaDupla=(a,b)=>PARES[[a,b].sort().join('+')]||'';
  class Dupla {
    constructor(a,b){this.a=a;this.b=b;this.espera=9000;this.soltos=0;this.nome=nomeDaDupla(a.petId,b.petId)}
    update(dt){
      const {a,b}=this,o=a.owner;
      if(dt<=0||o.dead)return;
      this.espera-=dt*1000;
      if(this.espera>0||a.action||b.action)return;
      const alvo=nearest(o,[...enemies,bossOrc,bossSkel,bossSpider,bossMajor,petBoss],250);
      if(!alvo)return;
      this.espera=14000;this.vez=0;
      for(const p of [a,b]){
        if(abs(alvo.x-p.x)>2)p.left=alvo.x<p.x;
        p.walk=false;p.action={age:0,life:760,target:alvo,special:true,dupla:this,row:specialRow[p.petId]===2?2:3};
      }
      if(!this.soltos)spawnLevelUpNotice(o.x,o.y-52,this.nome.toUpperCase(),o.idx);
      this.soltos++;
    }
    // Os dois soltam no mesmo quadro; o golpe acontece uma vez, quando o segundo chega.
    solta(quem,alvo){
      if(++this.vez<2)return;
      const {a,b}=this,o=a.owner,e=valid(alvo)?alvo:nearest(o,[...enemies,bossMajor,petBoss],250);
      if(!e)return;
      Audio.reforged('familiar',a.petId);Audio.reforged('familiar',b.petId);
      for(const p of [a,b])p.effect('rift',p,e,0,420);
      a.effect('dupla',e,e,96,760);a.effects.at(-1).cor=b.def.color;
      const perto=[...enemies,bossOrc,bossSkel,bossSpider,bossMajor,petBoss].filter(t=>valid(t)&&dist(t,e)<=96);
      for(const t of perto)for(const p of [a,b])p.hit(t,t===e?34:17);
      if([a.petId,b.petId].includes('aurora'))for(const t of perto)frost(t,1600);
      if([a.petId,b.petId].includes('aegis'))a.shield=max(a.shield,2200);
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
  const px=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(round(x-w/2),round(y-h/2),w,h)};
  // Efeitos dos companheiros, sempre em blocos. f.x,f.y é de onde sai; f.u,f.v é o alvo.
  const PINTA={
    mordida(c,f,k){ // duas fileiras de dentes em brasa fecham sobre o alvo
      const abre=k<.35?(1-k/.35)*17:k<.6?0:(k-.6)*9;
      for(const s of [-1,1])for(let i=-16;i<=16;i+=2){
        const Y=f.v+s*(abre+7-i*i*.02),d=max(0,9-abs((i+16)%8-4)*2.4);
        px(c,f.u+i,Y+s*3,2,5,'#a82a16');px(c,f.u+i,Y+s,2,3,'#ff7a1e');if(d>0)px(c,f.u+i,Y-s*d/2,2,d,'#fff1cf');
      }
      if(k>.35)for(let i=0;i<7;i++){const z=i*2.4,r=(k-.35)*42;px(c,f.u+cos(z)*r,f.v+sin(z)*r*.8-r*.3,3,3,i%2?'#ffd257':'#ff541c')}
    },
    arranhao(c,f,k,u,col){ // três riscos na diagonal; no bote sombrio vêm cruzados
      const lado=f.u<f.x?-1:1;
      for(let m=0;m<=(f.r?1:0);m++)for(let j=-1;j<=1;j++){
        const fim=unit(k*3.2-(j+1)*.16-m*.5),de=unit((k-.45)*2.2),s=m?-lado:lado;
        for(let i=floor(26*de);i<26*fim;i++){const v=i/26,w=1+round(4*sin(PI*v)),X=f.u+s*(-15+i*1.15+j*9),Y=f.v-17+i*1.35-j*2;px(c,X,Y,w+3,3,'#2c0f55');px(c,X,Y,w+1,2,col);if(w>1)px(c,X-s,Y-1,w>2?4:2,2,'#ffe9ff')}
      }
    },
    patada(c,f,k,u){ // a pata do leão carimba o chão e levanta lascas douradas
      const Y=f.v+11,z=k<.22?1.7-k*3.2:1;
      if(k>=.16)for(const [x,y,w,h] of [[0,2,12,7],[-9,-4,5,5],[-3,-8,5,5],[4,-8,5,5],[10,-4,5,5]]){px(c,f.u+x*z,Y+y*z*.7,w+2,h+2,'#7a4a1c');px(c,f.u+x*z,Y+y*z*.7,w,h,k<.4?'#fffbe0':'#ffc23e')}
      if(k>.16)for(let i=0;i<10;i++){const a=i*PI/5+.3,r=13+u*17,sobe=sin(PI*unit((k-.16)/.7))*(i%3+1)*4;px(c,f.u+cos(a)*r,Y+sin(a)*r*.45-sobe,i%2?5:3,i%2?3:5,i%3?'#ffdb60':'#c98a3a')}
    },
    vento(c,f,k,u,col){ // lâmina de vento em meia-lua, com penas soltas atrás
      const a=Math.atan2(f.v-f.y,f.u-f.x),d=hypot(f.u-f.x,f.v-f.y);
      for(let n=0;n<3;n++){const q=d*unit(u*1.1-n*.12),X=f.x+cos(a)*q,Y=f.y+sin(a)*q;for(let i=-6;i<=6;i++){const v=i/6,b=-v*v*12-n*3,l=(13-n*3)*v,w=max(2,5-abs(i)*.5-n);px(c,X+cos(a)*b-sin(a)*l,Y+sin(a)*b+cos(a)*l,w,w,n?(n>1?'#3f86c4':col):'#ffffff')}}
      for(let i=0;i<4;i++){const q=d*unit(u-.16-i*.13);px(c,f.x+cos(a)*q+sin(i*9)*8,f.y+sin(a)*q+cos(i*7)*8,5,2,'#d2f0ff')}
    },
    caco(c,f,k,u,col){ // caco de gelo voa, crava e estilhaça
      const a=Math.atan2(f.v-f.y,f.u-f.x),q=unit(k*2.6),X=f.x+(f.u-f.x)*q,Y=f.y+(f.v-f.y)*q;
      if(q<1)for(let i=0;i<9;i++){const w=i<2?2+i*2:i<6?6:4-(i-6);px(c,X-cos(a)*i*3,Y-sin(a)*i*3,w+2,w+2,'#1b4a7c');px(c,X-cos(a)*i*3,Y-sin(a)*i*3,w,w,i%3?'#a6e6ff':'#f4fdff')}
      else for(let i=0;i<8;i++){const z=i*PI/4+.3,r=4+(k-.38)*42;px(c,f.u+cos(z)*r,f.v+sin(z)*r*.8+(k-.38)*(k-.38)*40,i%2?3:5,i%2?5:3,i%3?col:'#f4fdff')}
    },
    bolt(c,f,k,u,col){MXPixelFx.bolt(c,f.x,f.y-10,f.u,f.v-6,floor(f.age/45),col,'#fffef0',4);MXPixelFx.star(c,f.u,f.v-6,13,k,col)},
    rift(c,f,k,u,col){ // rastro do salto pela sombra: fiapos rasgados, não uma linha
      const d=hypot(f.u-f.x,f.v-f.y)||1,ux=(f.u-f.x)/d,uy=(f.v-f.y)/d;
      for(let i=0;i<d;i+=6){const v=i/d;if(v<k*1.1-.1)continue;const o=sin(i*1.9)*7*(1-k);px(c,f.x+ux*i-uy*o,f.y+uy*i+ux*o,9,4,'#2c0f55');px(c,f.x+ux*i-uy*o,f.y+uy*i+ux*o,6,2,i%12?col:'#ffd6ff')}
    },
    spark(c,f,k,u,col){MXPixelFx.star(c,f.u,f.v,f.r||16,k,col)},
    ice(c,f,k,u,col){ // coroa de cristais que brota do chão em volta do alvo
      MXPixelFx.ring(c,f.u,f.v+6,f.r*u,f.r*u*.72,col,3,.45,0);
      for(let i=0;i<14;i++){const a=i*PI/7+.2,r=f.r*(i%2?.86:.5),h=sin(PI*unit(k*1.5-(i%2?.25:0)))*(i%2?24:32);if(h>2)MXPixelFx.crystal(c,f.u+cos(a)*r,f.v+8+sin(a)*r*.72,h,i%2?4:5,cos(a)*6)}
    },
    dupla(c,f,k,u,col){ // duas espirais de lascas, uma de cada cor, que se fecham na presa e abrem em cruz
      const fecha=unit(k/.38),abre=unit((k-.34)/.66);
      if(fecha<1)for(let i=0;i<26;i++){const m=i%2,a=(i>>1)*PI/6.5+m*PI+fecha*3.4,r=f.r*(1-fecha*.92)*(1-(i>>1)*.035);px(c,f.u+cos(a)*r,f.v+sin(a)*r*.74,6-(i>>2)%3,6-(i>>2)%3,m?f.cor:col)}
      if(abre>0){
        for(let i=0;i<8;i++){const a=i*PI/4+.2,m=i%2,n=m?5:8;for(let j=0;j<n;j++){const q=f.r*(1-(1-abre)**3)-j*7;if(q>6)px(c,f.u+cos(a)*q,f.v+sin(a)*q*.76,j<2?7:5,j<2?7:5,j<1?'#fffdf0':m?f.cor:col)}}
        for(let i=0;i<14;i++){const a=i*2.4,r=abre*f.r*(.35+(i%5)*.13);px(c,f.u+cos(a)*r,f.v+sin(a)*r*.76-sin(PI*abre)*(i%4+1)*5,4,4,i%2?f.cor:col)}
        if(abre<.35)MXPixelFx.star(c,f.u,f.v-4,18,abre*2,'#fffdf0');
      }
    },
    sun(c,f,k,u,col){ // juba de luz: raios retos que se abrem, sem disco
      for(let i=0;i<16;i++){const a=i*PI/8,r=f.r*u,n=i%2?5:8;for(let j=0;j<n;j++){const q=r-j*6;if(q>8)px(c,f.u+cos(a)*q,f.v+sin(a)*q*.78,i%2?4:7-(j>>1),i%2?4:7-(j>>1),j<2?'#fffbe0':j<5?'#ffdb60':col)}}
    }
  };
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
      const k=f.age/f.life;c.save();c.globalAlpha*=k>.6?(1-k)/.4:1;(PINTA[f.kind]||PINTA.spark)(c,f,k,1-(1-k)**3,col);c.restore();
    }
    c.restore();
  }
  // Os sinais de estado ficam abaixo do focinho, liberando as poses de ataque.
  function block(player){
    const p=[currentPet,currentPet2].find(q=>q&&q.owner===player&&q.shield>0);
    if(!p)return false;
    p.shield=0;p.effect('sun',player,player,48,300);
    Audio.reforged('familiar','aegis');
    spawnLevelUpNotice(player.x,player.y-36,'AEGIS',player.idx);
    return true;
  }
  g.MXFamiliars={Companion,Dupla,nomeDaDupla,evoluiu,advance,wild,camp,sprite,block,drawTrail,effects,
    ready:()=>Promise.all(Object.values(atlas).map(img=>img.decode()))};
})(globalThis);
