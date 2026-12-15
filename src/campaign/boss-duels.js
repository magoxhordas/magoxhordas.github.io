// Cada ataque usa o relógio da simulação. Desenhar, pausar ou mudar o FPS
// não avança os golpes. O chão e o teste de colisão leem as mesmas formas.
(function(g){
  'use strict';
  const {PI,sin,cos,round,min,max,hypot}=Math, TAU=2*PI;
  const unit=x=>max(0,min(1,x)), smooth=x=>unit(x)**2*(3-2*unit(x));
  const states=new WeakMap();
  const kits={
    boss_skel_king:['#c197ff','Corte dos espectros','Sentença real'],
    boss_aracne:['#f98ada','Fio da caçadora','Ninhada explosiva'],
    boss_frost:['#69ddff','Presas de gelo','Maré glacial'],
    boss_sandworm:['#b8ef56','Fenda faminta','Bile cruzada'],
    boss_balrog:['#ff753d','Sol partido','Eclipse de cinzas'],
    boss_brute:['#ffb353','Abalo sísmico','Investida brutal'],
    boss_orc:['#ff975b','Ruptura'],
    boss_skel:['#b9b1ff','Corte profano'],
    spider:['#f98ada','Laço de seda'],
    ignis:['#ff694b','Mandíbulas de lava','Salto da caldeira','Erupção em cadeia','Tridente solar'],
    zefiro:['#79eaff','Mergulho do trovão','Penas fulminantes','Tesoura de vento','Olho do ciclone'],
    aurora:['#81efff','Uivo do inverno','Bote polar','Pilares de geada','Prisma'],
    umbra:['#d492ff','Garras da meia-noite','Passo espectral','Lua vazia','Crepúsculo'],
    aegis:['#ffd561','Juba radiante','Investida real','Sóis gêmeos','Bastião']
  };
  const key=b=>b.petId||b.type||(b.constructor.name==='BossSpider'?'spider':'');
  const current=b=>b&&!b.dead&&!b.tamed&&b.hp>0 ? states.get(b)?.cast : null;
  const face=(dx,dy,old)=>{
    if(hypot(dx,dy)<3)return old||'down';
    const horizontal=old==='left'||old==='right';
    return Math.abs(dx)>Math.abs(dy)*(horizontal?.86:1.16)?(dx<0?'left':'right'):(dy<0?'up':'down');
  };
  function plan(b,px,py,id,n){
    const [color,...names]=kits[id], move=n%names.length,second=move===1;
    const a=Math.atan2(py-b.y,px-b.x), d=hypot(px-b.x,py-b.y);
    const x=b.x,y=b.y,ux=cos(a),uy=sin(a);
    const rage=!!(b.resurrected||b.phase2||b.enraged||b.hp<=b.maxHp*.4);
    const hits=[];
    // ms por impacto. A mira fica fixa desde o primeiro aviso.
    function disc(t,X,Y,r,fx,inner=0){hits.push({t,x:X,y:Y,r,inner,fx})}
    function line(t,X,Y,u,v,r,fx){hits.push({t,x:X,y:Y,u,v,r,fx})}
    function ray(t,dir,r,fx,reach=max(225,d+68),start=22){
      line(t,x+cos(dir)*start,y+sin(dir)*start,x+cos(dir)*reach,y+sin(dir)*reach,r,fx);
    }
    function cross(t,angle,r,fx,k=186){
      const dx=cos(angle)*k,dy=sin(angle)*k;
      line(t,px-dx,py-dy,px+dx,py+dy,r,fx);
    }
    function side(t,offset,r,fx){disc(t,px-uy*offset,py+ux*offset,r,fx)}
    function quake(len,count){
      for(let i=0;i<count;i++){
        const l=len*(i+1)/count;
        disc(820+i*145,x+l*ux,y+l*uy,39+i*3,'crack');
      }
    }
    let dash;
    function pounce(time,fx,r){
      const length=min(214,d+28);
      const goal=clampCampaignEntity({x:x+ux*length,y:y+uy*length},b.radius);
      const X=goal.x,Y=goal.y;
      dash={x:X,y:Y,t:time};
      line(time,x,y,X,Y,r,fx);
      disc(time+535,X,Y,fx==='silk'?63:81,b.petId?fx:fx==='silk'?'silk':'crack');
    }
    switch(id){
      case 'boss_skel_king':
        if(second){
          side(890,0,48,'sword');
          for(const i of [-1,1])side(1430,i*92,43,'sword');
          if(rage)side(1950,0,49,'sword');
        }else{
          ray(870,a,21,'slash');
          for(const i of [-1,1])ray(1430,a+i*.57,18,'slash');
          if(rage)ray(1950,a,21,'slash');
        }
        break;
      case 'boss_aracne':
        if(second){
          for(const i of [-1,1])side(860,i*72,46,'pod');
          side(1420,0,56,'pod');
          if(rage)disc(1930,px,py,119,'silk',82);
        }else pounce(960,'silk',23);
        break;
      case 'boss_frost':
        if(second){
          disc(900,px,py,57,'ice');
          disc(1500,px,py,122,'ice',77);
          if(rage)disc(2080,px,py,185,'ice',145);
        }else{
          for(const i of [-1,1])cross(900,a+i*.73,16,'ice');
          cross(1510,a+PI/2,22,'ice');
        }
        break;
      case 'boss_sandworm':
        if(second){
          cross(850,a,21,'acid');cross(1380,a+PI/2,21,'acid');
          if(rage)cross(1890,a+.78,18,'acid');
        }else{
          for(let i=-1;i<=(rage?2:1);i++)disc(1150+330*i,px+i*ux*78,py+i*uy*78,49,'maw');
        }
        break;
      case 'boss_balrog':
        if(second){
          disc(970,px,py,173,'flame',118);
          disc(1480,px,py,100,'flame',57);
          disc(2040,px,py,47,'flame');
        }else{
          const count=rage?7:5;
          for(let i=0;i<count;i++){
            ray(1000,a+TAU*i/count,15,'flame',max(d+48,242),54);
            ray(1700,a+TAU*(i+.5)/count,15,'flame',max(d+48,242),54);
          }
        }
        break;
      case 'boss_brute':
        if(second)pounce(975,'crack',32);
        else quake(min(310,max(126,d+35)),rage?6:4);
        break;
      case 'boss_orc':quake(min(244,max(d+22,90)),3);break;
      case 'boss_skel':cross(930,a+.79,25,'slash');break;
      case 'spider':disc(920,px,py,64,'silk');break;
      case 'ignis':
        if(move===0){
          for(const i of [-1,1])side(900,i*67,48,'flame');
          cross(1430,a,29,'flame',149);
          if(rage)side(1970,0,61,'flame');
        }else if(second){
          pounce(980,'flame',24);
          if(rage)disc(1990,dash.x,dash.y,154,'flame',105);
        }else if(move===2){
          for(let j=0;j<(rage?5:4);j++){
            const k=[0,1,-1,2,-2][j]*67;
            disc(925+j*325,px+k*ux,py+k*uy,45,'flame');
          }
        }else for(const i of [-1,0,1])ray(980,a+.68*i,16,'flame');
        break;
      case 'zefiro':
        if(move===0){
          pounce(950,'bolt',21);
          if(rage)cross(2010,a+PI/2,18,'bolt');
        }else if(second){
          for(const i of [0,1,-1]){
            side(920+480*Math.abs(i),i*87,41,'bolt');
          }
          if(rage)side(1910,0,52,'bolt');
        }else if(move===2){
          cross(940,a-.6,21,'wind');cross(1490,a+.6,21,'wind');
          if(rage)cross(2000,a+PI/2,17,'bolt');
        }else{
          disc(990,px,py,126,'wind',56);disc(1550,px,py,49,'wind');
        }
        break;
      case 'aurora':
        if(move===0){
          disc(900,px,py,152,'ice',112);disc(1430,px,py,85,'ice',47);
          if(rage)side(1960,0,46,'ice');
        }else if(second){
          pounce(970,'ice',25);
          if(rage)for(const i of [-1,1])side(2020,i*97,47,'ice');
        }else if(move===2){
          for(const i of [-1,1]){
            const X=px-i*uy*83,Y=py+i*ux*83;
            line(950,X-ux*142,Y-uy*142,X+ux*142,Y+uy*142,20,'ice');
          }
          cross(1530,a+PI/2,23,'ice');
          if(rage)cross(2060,a,22,'ice');
        }else{cross(940,a,18,'ice');cross(1490,a+1.3,23,'ice')}
        break;
      case 'umbra':
        if(move===0){
          for(const i of [-1,1])cross(920,a+i*.74,16,'slash',132);
          if(rage)disc(1490,px,py,117,'moon',63);
        }else if(second){
          pounce(850,'moon',18);
          if(rage)cross(1900,a-.68,18,'slash');
        }else if(move===2){
          disc(945,px,py,52,'moon');disc(1490,px,py,144,'moon',76);
          if(rage)cross(2010,a+.68,17,'slash');
        }else for(const i of [0,-1,1])side(i?1450:890,i*88,42,'pod');
        break;
      case 'aegis':
        if(move===0){
          const count=rage?8:6;
          for(let i=0;i<count;i++)ray(1000,a+i*TAU/count,17,'sun',max(230,d+46),31);
          disc(1600,x,y,105,'sun');
        }else if(second){
          pounce(1080,'sun',32);
          if(rage)disc(2150,dash.x,dash.y,157,'sun',109);
        }else if(move===2){
          for(const i of [-1,1])side(960,i*77,52,'sun');
          disc(1550,px,py,68,'sun');
          if(rage)disc(2100,px,py,155,'sun',101);
        }else{disc(920,x,y,101,'crack');disc(1500,x,y,187,'wind',134)}
        break;
    }
    hits.sort((l,r)=>l.t-r.t);
    const beats=[...new Set(hits.map(h=>h.t))];
    return {id,name:names[move],move,color,second,rage,x,y,a,ux,uy,dash,hits,beats,
      dir:face(ux*100,uy*100),time:0,first:beats[0],last:beats[beats.length-1],victims:new Set(),counters:new Set()};
  }
  function inside(h,p){
    let dx=p.x-h.x,dy=p.y-h.y;
    if(h.u!=null){
      const u=h.u-h.x,v=h.v-h.y,k=unit((u*dx+v*dy)/(u*u+v*v||1));
      dx-=k*u;dy-=k*v;
    }
    const r=hypot(dx,dy);
    return r<=h.r&&r>=(h.inner||0);
  }
  function busy(b){
    return b.swordBoomerang||b.isSpinning||b.spinWarning||b.summonAnim>0||b.resurrectAnim>0||
      b.atkAnim>0||b.hitAnim>0||b.isConing||b.eggAnim>0||b.shieldAnim>0||b.eruptionAnim>0||
      b.blizzardActive||b.iceLines?.length||b.sinkhole||b.acidAnim>0||b.acidShots?.length||
      b.roarTimer>0||b.whipAnim>0||b.lavaAnim>0||b.meteors?.length||b.rockWind>0||
      b.rockThrowAnim>0||b.impactTimer>0||b.rocks?.length||b.isCharging||b.specialAnim>0||b.introTimer>0||
      (b.jumpState&&b.jumpState!=='ground')||(b.leapState&&b.leapState!=='ground')||b.diveState==='diving';
  }
  function cancel(b){states.delete(b)}
  function step(b,dt,px,py){
    let s=states.get(b);
    if(!s){
      const id=key(b);
      if(!kits[id])return false;
      s={id,wait:b.petId?920:kits[id].length===3?1760:3210,count:0,miles:0,x:b.x,y:b.y};
      states.set(b,s);
    }
    const ms=dt*1000;
    const distance=hypot(b.x-s.x,b.y-s.y);
    if(distance<32&&!s.cast)s.miles+=distance;
    s.x=b.x;s.y=b.y;
    if(dt<=0)return true;
    // O efeito de classe também alcança chefes, que não passam por Enemy.update.
    // Uma pausa curta preserva o golpe em curso. A resistência entre pausas
    // evita que o ataque automático do mago mantenha a luta parada para sempre.
    s.thaw=max(0,(s.thaw||0)-ms);
    if(b.slowed&&(b.slowTimer-=ms)<=0)b.slowed=false;
    if(b.frozen){
      if(s.thaw>0){
        b.frozen=false;b.frozenTimer=0;
      }else{
        b.frozenTimer=min(540,b.frozenTimer||540);
        campaignStatusEffects.updateFrozen(b,dt);
        if(!b.frozen)s.thaw=2400;
        if(!(b._rvBroken>MXWorld.elapsed)&&!busy(b)){
          b.flashTimer=max(0,(b.flashTimer||0)-ms);
          return true;
        }
      }
    }
    if(b._rvBroken>MXWorld.elapsed){
      s.cast=null;s.wait=max(900,s.wait);
      if(busy(b))return false;
      b.flashTimer=max(0,(b.flashTimer||0)-ms);
      b.isMoving=b.andando=false;
      return true;
    }
    if(!s.cast){
      s.wait-=ms;
      if(s.wait>0||busy(b)||g.BossModifierSystem?.deslocando?.(b)||hypot(px-b.x,py-b.y)>360)return false;
      const c=s.cast=plan(b,px,py,s.id,s.count++);
      b.dir=c.dir;b.facingLeft=c.ux<0;
      b.facing=c.ux<0?-1:1;b.facingY=c.uy<0?-1:1;
      b.moveDx=px-b.x;b.moveDy=py-b.y;b.isMoving=false;b.andando=false;
      Audio.reforged('windup',s.id);
    }
    const c=s.cast,prev=c.time;
    c.time+=ms;
    b.flashTimer=max(0,(b.flashTimer||0)-ms);
    if(b.petId)b.motionAmount*=Math.exp(-dt*12);
    if(c.dash&&c.time>c.dash.t-160&&prev<c.dash.t){
      const k=smooth(1+(c.time-c.dash.t)/160);
      b.x=c.x+(c.dash.x-c.x)*k;b.y=c.y+(c.dash.y-c.y)*k;
    }
    for(const beat of c.beats){
      if(prev>=beat||beat>c.time)continue;
      const players=gameMode===2?[player,player2]:[player];
      for(const p of players){
        if(!p||p.dead||c.victims.has(p))continue;
        if(!c.hits.some(h=>h.t===beat&&inside(h,p)))continue;
        // Passe a esquiva pelo sistema normal para conceder a esquiva perfeita.
        if(!p.inv)c.victims.add(p);
        // O teto é anterior aos modificadores de dificuldade e de armadura.
        danoChefe(b,p,min(b.damage*.6,p.maxHp*(c.rage?.175:.145)));
      }
      if(beat===c.first||beat===c.last||beat-c.first>=300)Audio.reforged('rupture',s.id);
      if(beat===c.last&&MXWorld.cfg.shake&&!MXWorld.cfg.motion)triggerScreenShake(4,100);
    }
    if(c.time>=c.last+760){
      s.cast=null;s.wait=b.petId?(c.rage?980:1510):4210-(c.rage?680:0);
      if(b.hitTimer!=null)b.hitTimer=max(b.hitTimer,390);
      if(b.atkTimer!=null)b.atkTimer=max(b.atkTimer,390);
    }
    return true;
  }
  function stride(b,fallback){
    const s=states.get(b);
    return s?Math.floor(s.miles/(b.type==='boss_aracne'?4.5:b.type==='boss_sandworm'?6:7)):fallback;
  }


  // Acelera a partir da pose de preparação, segura o contato e desacelera a volta.
  // Repetições rápidas de uma mesma onda usam o impulso anterior.
  function motion(c){
    let mark=c.first,start=0;
    for(const next of c.beats.slice(1)){
      if(next-mark<400||c.time<next-285)continue;
      mark=next;start=mark-285;
    }
    const dt=c.time-mark;
    const prep=smooth((c.time-start)/(mark-start-90));
    const snap=smooth((dt+90)/100);
    const release=smooth((dt-38)/225);
    const progress=.36*prep+.28*snap+.36*release;
    return {prep:prep-snap,push:snap-release,progress,dt};
  }
  function pose(ctx,b){
    const c=current(b);
    if(!c)return false;
    const {prep,push,progress,dt}=motion(c);
    let state,atlas,scale,feet,dir=c.dir,q=min(8,Math.floor(progress*9)),flip=dir==='right';
    const horizontal=dir==='left'||flip;
    switch(c.id){
      case 'boss_skel_king':
        atlas=g.SkelKingSprites;scale=b.skingEscala;feet=b.radius*.82+3;
        state=c.second?'cast':'atk';
        break;
      case 'boss_aracne':
        atlas=g.AracneSprites;scale=b.aracneEscala;feet=34;
        state=c.second?'egg':'hit';
        if(!c.second)q=[0,1,2,2,3,4,5,7,8][q];
        break;
      case 'boss_frost':
        atlas=g.IceGolemSprites;scale=b.golemEscala;feet=42;
        state=c.second?'aura':'hit';
        if(c.second)q=[8,7,6,5,4,1,0,4,7][q];
        break;
      case 'boss_sandworm':
        atlas=g.SandwormSprites;scale=b.vermeEscala;feet=38;
        state=c.second?'acid':'hit';break;
      case 'boss_balrog':
        atlas=g.BalrogSprites;scale=b.balrogEscala;feet=29;
        state=c.second?'aura':'lava';
        if(!c.second)q=[0,2,4,6,7,8,8,5,0][q];
        else q=[1,2,3,4,5,6,7,8,8][q];
        break;
      case 'boss_brute':
        atlas=g.OrcSprites;scale=b.bruteEscala;feet=b.radius*.55;
        state=c.second&&dir!=='up'?'hit':'atk';
        if(horizontal)dir='side';
        q=[0,1,2,3,4,6,7,8,8][q];break;
      default:return false;
    }
    if(!atlas)return false;
    if(dt>260)state='idle';
    const reduced=MXWorld.cfg.motion;
    const force=c.dash?4:c.id==='boss_sandworm'?17:c.id==='boss_balrog'?5:10;
    const thrust=reduced?0:force*(push-prep*.56);
    const rise=reduced?0:prep*(c.id==='boss_balrog'?15:c.second?8:-3);
    const x=round(b.x+c.ux*thrust),y=round(b.y+feet+c.uy*thrust-rise);
    if(push>.1&&MXWorld.cfg.particles&&!reduced){
      ctx.save();ctx.globalAlpha*=.19*push;
      atlas.desenhar(ctx,x-round(c.ux*17),y-round(c.uy*17),dir,state,max(0,q-2),scale,flip);
      ctx.restore();
    }
    return atlas.desenhar(ctx,x,y,dir,state,q,scale,flip);
  }
  function petProgress(b){
    const c=current(b);
    return c&&c.time<c.last+260?motion(c).progress:0;
  }
  function counter(b,p){
    const c=current(b);
    if(!c||c.time<c.last||c.counters.has(p))return false;
    c.counters.add(p);return true;
  }
  function airborne(b){
    if(!b)return false;
    const a=current(b);
    return b.jumpState==='jumping'||b.leapState==='air'||
      !!(a?.dash&&a.time>=a.dash.t-160&&a.time<a.dash.t);
  }
  function contact(b){
    return !airborne(b)&&!current(b)&&!(b.resurrectAnim>0)&&!(b.diveWarn>0);
  }
  g.MXDuels={names:id=>kits[id]?.slice(1)||[],step,cancel,current,counter,stride,pose,petProgress,face,inside,airborne,contact};
})(globalThis);
