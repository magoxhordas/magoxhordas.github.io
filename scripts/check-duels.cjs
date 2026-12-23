// Testes de simulação em Chrome. A captura opcional usa localhost para ler o canvas.
process.env.MXH_EVIDENCE ||= '0.1.5';
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const {once}=require('node:events');
const capture=process.argv.includes('--capture');
(async()=>{
  const {browser,page,ev,start,errors}=await open();
  let server;
  try{
    if(capture){
      server=require('./serve.cjs')(0);await once(server,'listening');
      await page.goto('http://127.0.0.1:'+server.address().port+'/');
    }
    await start('mage',2);
    await ev("state='paused';true");
    const report=await page.evaluate(()=>{
      const test=(ok,msg)=>{if(!ok)throw Error(msg)};
      const major=[BossSkeletonKing,BossAracne,BossFrostBehemoth,BossBalrog,BossBrute];
      const all=[...major,BossOrc,BossSkeleton,BossSpider]; // as feras têm repertório próprio: scripts/verify-feras.mjs
      const moves={},hits={},normal=[],angles=[];
      const check=(b,px=556,py=510)=>{
        b.update(.02,px,py);
        test(Number.isFinite(b.x+b.y+b.hp),'Posição inválida');
        return MXDuels.current(b);
      };
      const fresh=T=>{
        const b=typeof T==='string'?new PetWildBoss(T,8):new T(10);
        b.x=385;b.y=480;
        return b;
      };
      function waitFor(b){
        for(let i=0;i<1450;i++){
          const c=check(b);
          if(c)return c;
        }
        throw Error('Sem ataque '+b.constructor.name);
      }
      const hurt1=player.takeDmg,hurt2=player2.takeDmg;
      const tally=[0,0];
      for(const [i,p] of [player,player2].entries()){
        p.x=900;p.y=806;p.inv=false;
        p.takeDmg=function(amount){test(Number.isFinite(amount),'Dano inválido');tally[i]++;return amount};
      }
      for(const T of all){
        const b=fresh(T),id=b.petId||T.name;
        moves[id]=[];
        for(let j=0;j<(typeof T==='string'?4:major.includes(T)?2:1);j++){
          let c=waitFor(b);
          // Os golpes de src/bosses/colossos.js têm teste próprio: scripts/verify-colossos.mjs.
          while(c.nova){c.time=c.last+9999;check(b);c=waitFor(b)}
          test(c.first>=800&&c.last<c.first+1500,'Aviso ou duração '+id);
          test(!moves[id].includes(c.name),'Repetiu golpe '+id);
          moves[id].push(c.name);
          const h=c.hits[0];
          const place=p=>{
            p.x=h.u==null?h.x+(h.inner?(h.r+h.inner)/2:0):(h.x+h.u)/2;
            p.y=h.u==null?h.y:(h.y+h.v)/2;
          };
          place(player);player2.x=1100;player2.y=850;
          test(MXDuels.inside(h,player)&&!MXDuels.inside(h,player2),'Geometria '+id);
          if(h.inner)test(!MXDuels.inside(h,h),'Centro do anel sem segurança');
          const dir=b.dir;
          tally.fill(0);
          let frame=0,rest=false;
          while(MXDuels.current(b)&&frame++<220){
            check(b,130,210);
            if(c.time<c.first)test(!tally[0],'Dano antecipado '+id);
            if(c.time>c.last)rest=true;
            test(b.dir===dir,'Virou durante golpe '+id);
            if(frame%5===0){
              const reduced=frame%10===0;
              MXWorld.cfg.motion=reduced;MXWorld.cfg.particles=!reduced;
              ctx.save();ctx.translate(-225,-310);
              MXDuelFX.ground(ctx,b);
              if(b.petId){MXActors.boss(ctx,b,frame*20);b.draw(frame*20)}
              else desenharChefe(b,frame*20);
              ctx.restore();
              MXWorld.cfg.motion=false;MXWorld.cfg.particles=true;
            }
          }
          test(frame<220&&rest&&tally[0]===1&&!tally[1],'Impactos '+id+' '+tally+' '+frame);
          hits[c.name]=tally.slice();
          player.x=900;player.y=820;
        }
      }
      // Combate sem forçar a ordem ou limpar recargas. Todos voltam ao repertório anterior.
      for(const T of major){
        const b=fresh(T);
        let legacy=false,special=false;
        for(let i=0;i<1600;i++){
          const cast=check(b,450+128*Math.cos(i*.009),498+120*Math.sin(i*.009));
          if(cast){special=true;continue}
          if(special&&(b.spinWarning||b.isConing||b.jumpState==='jumping'||b.eruptionAnim>0||
            b.acidAnim>0||b.diveState==='diving'||b.whipAnim>0||b.lavaAnim>0||b.rockWind>0||b.leapState==='air'))legacy=true;
        }
        test(legacy,'Perdeu ataques anteriores '+T.name);
        normal.push(T.name);
      }
      // Salto visível e sem colisão de contato enquanto cruza o jogador.
      for(const T of [BossBrute,BossAracne]){
        const b=fresh(T);b.leapTimer=b.jumpTimer=0;
        for(let i=0;i<50;i++)check(b);
        test(MXDuels.airborne(b)&&!MXDuels.contact(b)&&b.x>385&&b.x<556,'Salto '+T.name);
        desenharChefe(b,1000);
      }
      for(const T of major){
        const b=fresh(T),c=waitFor(b);
        b._rvBroken=MXWorld.elapsed+1;
        check(b);test(!MXDuels.current(b),'Falha de interrupção '+c.name);
        b._rvBroken=0;
        waitFor(b);b.hp=0;
        test(!MXDuels.current(b),'Ataque após morte');
        if(T===BossSkeletonKing){
          check(b);
          test(b.resurrectAnim>0&&b.hp>0&&!MXDuels.current(b),'Ressurreição');
        }
        angles.push(T.name);
      }
      player.takeDmg=hurt1;player2.takeDmg=hurt2;
      const king=fresh(BossSkeletonKing),cast=waitFor(king);
      for(const p of [player,player2]){
        p.x=556;p.y=510;p.hp=p.maxHp;p.inv=false;p.chipT=0;p._dashActive=false;
      }
      while(cast.time<cast.first-28)check(king);
      const prev=MXCombat.summary.dodges;
      player._dashCd=0;triggerDash(player);player.inv=true;
      while(cast.time<cast.first)check(king);
      test(MXCombat.summary.dodges===prev+1&&player.hp===player.maxHp,'Esquiva perfeita');
      test(player2.hp<player2.maxHp,'Segundo jogador não atingido');
      test(!MXDuels.counter(king,player),'Contra-ataque antecipado');
      while(cast.time<cast.last)check(king);
      const startHP=king.hp;
      MXCombat.impact(player,king,null,40,1);
      MXCombat.impact(player,king,null,40,2);
      test(startHP-king.hp===10,'Bônus duplicado ou incorreto');
      test(MXDuels.counter(king,player2)&&!MXDuels.counter(king,player2),'Contra-ataque do jogador 2');
      const frozenTime=cast.time;
      king.frozen=true;king.frozenTimer=2000;
      check(king);test(frozenTime===cast.time,'Tempo durante o gelo');
      for(let i=0;i<31;i++)check(king);
      test(cast.time>frozenTime&&!king.frozen,'Retomada do golpe após gelo');
      const boss=fresh(BossBalrog);
      player2.inv=false;player2.hp=player2.maxHp;
      danoChefe(boss,player2,boss.damage*1.5);
      test(player2.hp>=Math.floor(player2.maxHp*.5),'Golpe fatal de vida cheia');
      const rage=[];
      for(const T of major){
        const b=fresh(T);
        b.hp=Math.floor(b.maxHp*.25);
        const a=waitFor(b);
        test(a.rage,'Fúria ausente '+T.name);
        rage.push({boss:T.name,hits:a.hits.length});
      }
      return {moves,hits,normal,rage,interrupted:angles,perfectDodge:true,coop:true,counter:true,freeze:true};
    });
    console.log('OK',Object.keys(report.hits).length,'golpes em',Object.keys(report.moves).length,'chefes');
    report.sounds=await page.evaluate(async code=>{
      const peaks=[];
      const factory=new Function('window','document',code+';return Audio');
      for(const id of ['boss_skel_king','boss_aracne','boss_frost','boss_balrog','boss_brute','muted']){
        const ac=new OfflineAudioContext(2,36000,24000);
        const snd=factory({AudioContext:function(){return ac}},{documentElement:{dataset:{}}});
        snd.init();snd.setAttackEnabled(id!=='muted');
        snd.reforged('windup',id);
        ac.suspend(.82).then(()=>{snd.reforged('rupture',id);return ac.resume()});
        const buf=await ac.startRendering(),data=buf.getChannelData(0);
        const peak=values=>values.reduce((m,x)=>Math.max(Math.abs(x),m),0);
        const wind=peak(data.subarray(0,18000)),hit=peak(data.subarray(20100));
        if(id==='muted'?(wind!==0||hit!==0):!(wind>.001&&hit>.001&&wind<1&&hit<1))throw Error('Áudio '+id);
        peaks.push({id,wind,hit});
      }
      return peaks;
    },fs.readFileSync(require.resolve('../src/core/audio-system.js'),'utf8'));
    fs.writeFileSync(out+'/duels.json',JSON.stringify(report,null,2)+'\n');
    if(capture){
      await page.reload();await start('archer');
      await require('./record-duels.cjs')(page,out);
    }
    const url=page.url().split('?')[0];
    await page.goto(url+'?lab=1&duelo=balrog');
    await page.waitForFunction('bossMajor?.type==="boss_balrog"&&bossRushMode&&player?.classId==="mage"&&MXDuels.current(bossMajor)',null,{timeout:12000});
    const duel=await ev('({move:MXDuels.current(bossMajor)?.name,progress:SaveSystem.readNumber("mvh_max_wave",0),hp:player.hp})');
    assert.equal(duel.move,'Corda de fogo');
    assert.equal(duel.progress,0);
    assert.ok(duel.hp>0);
    console.log('OK · treino solo com Mago',duel);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();if(server)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
