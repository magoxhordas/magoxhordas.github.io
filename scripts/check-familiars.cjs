// Prova em Chrome. --capture grava a prancha animada e um duelo pelo próprio canvas.
process.env.MXH_EVIDENCE ||= '0.1.6';
const {open,out}=require('./browser.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),{once}=require('node:events');
const capture=process.argv.includes('--capture');
(async()=>{
  const {browser,page,ev,start,errors,url}=await open();
  let server;
  try{
    let base=url;
    if(capture){
      server=require('./serve.cjs')(0);await once(server,'listening');
      base='http://127.0.0.1:'+server.address().port+'/';
      await page.goto(base);
    }
    await start('mage',1);
    await ev("state='paused';true");
    await page.evaluate(()=>MXFamiliars.ready().then(()=>true));
    const report=await page.evaluate(()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const facts={},p=player;
      p.x=494;p.y=534;
      const mob=(x,y,hp=900)=>{
        const m=new Enemy(x,y,1,'shield_orc');
        m.maxHp=m.hp=hp;m.hasShield=false;
        return m;
      };
      const ticks=(pet,ms)=>{
        for(let i=0;i<ms;i+=20){
          pet.update(.02);
          if(i%80===0){pet.draw();MXFamiliars.effects(ctx,pet);MXFamiliars.drawTrail(ctx,pet)}
          check(Number.isFinite(pet.x+pet.y+pet.tickTimer),'Coordenadas de '+pet.petId);
        }
      };
      for(const id of Object.keys(PET_DEFS)){
        petLevels[id]=0;
        petBoss=null;
        const x=p.x+52,y=p.y+5;
        const v=p.speed,def=p.dmgReduce||0;
        const pet=currentPet=new PetCompanion(id,p);
        if(id==='zefiro')check(Math.abs(p.speed-1.05*v)<.001,'Velocidade');
        if(id==='umbra')check(Math.abs(p.dmgReduce-def-.08)<.001,'Defesa');
        const target=mob(x,y);
        enemies=[target];
        ticks(pet,1000);
        check(target.hp<900&&target.hp>880,'Básico '+id+' '+target.hp);
        const initial=900-target.hp;
        petLevels[id]=2;pet.hit(target,20);
        check(target.hp===900-initial-26,'Treino '+id);
        petLevels[id]=0;
        const list=enemies=[mob(x,y),mob(x+42,y-32),mob(x+64,y+35),mob(x+195,y)];
        if(id==='umbra'){list[1].hp=205}
        pet.tickTimer=0;pet.action=null;
        pet.cooldown=2500;ticks(pet,300);
        check(list[0].hp===900,'Dano antes do contato '+id);
        if(id==='ignis'){
          ticks(pet,100);
          check(pet.shots.length===3,'Três projéteis');
          list[0].y-=65;
        }
        ticks(pet,650);
        const result=list.map(e=>900-e.hp);
        if(id==='ignis')check(result[0]===36,'Perseguição');
        if(id==='zefiro')check(result.join(',')==='28,28,28,0','Cadeia '+result);
        if(id==='aurora')check(result.join(',')==='24,24,24,0'&&list[1].slowed&&pet.trail.length>0,'Geada');
        if(id==='umbra')check(list[1].dead&&!list[0].dead,'Execução');
        if(id==='aegis'){
          check(pet.shield>0&&list[0].x>x&&result[0]===23,'Repulsão');
          p.inv=true;const hp=p.hp;p.takeDmg(10);
          check(pet.shield>0,'Não gastar escudo durante invulnerabilidade');
          p.inv=false;p.takeDmg(10);check(pet.shield===0&&p.hp===hp,'Escudo');
          p.takeDmg(10);check(p.hp<hp,'Segundo impacto não bloqueado');
          p.hp=hp;p.inv=false;
        }
        enemies=[];
        const b=petBoss=new PetWildBoss(id,8);
        b.x=x;b.y=y;
        ticks(pet,700);check(b.hp===b.maxHp,'Entrada protegida');
        b.introTimer=0;b.hp=250;
        pet.action=null;pet.tickTimer=0;pet.cooldown=2000;
        ticks(pet,1040);
        const special=250-b.hp;
        check(special==={ignis:36,zefiro:28,aurora:24,umbra:43,aegis:23}[id],'Chefe '+id+' '+special);
        b.tamed=true;ticks(pet,1500);check(250-b.hp===special,'Parar na captura');
        petBoss=null;
        const major=bossMajor=new BossBrute(10);
        major.x=x;major.y=y;major.hp=major.maxHp=300;
        pet.tickTimer=0;pet.action=null;ticks(pet,1080);
        check(major.hp<300&&major.hp>0,'Chefe da campanha '+id);
        bossMajor=null;
        const wild=new PetWildBoss(id,8);
        wild.x=380;wild.y=512;wild.hp=wild.maxHp*.35;
        const fury=[];
        for(let step=0;step<4200&&fury.length<4;step++){
          wild.update(.02,510,530);
          const a=MXDuels.current(wild);
          if(!a)continue;
          if(!fury.includes(a.name)){
            check(wild.enraged&&a.furia,'Fúria '+id);fury.push(a.name);
            const t=a.time;wild.update(0,p.x,p.y);wild.draw();wild.draw();
            check(t===a.time,'Pausa '+id);
          }
          if(step%4===0){MXDuelFX.ground(ctx,wild);wild.draw()}
        }
        check(fury.length===4,'Rotação '+id);
        wild.takeDmg(50000);wild.update(.02,p.x,p.y);
        check(wild.tamed,'Domesticar '+id);
        wild.update(1.45,p.x,p.y);wild.draw();
        check(!wild.dead,'Transformação '+id);
        wild.update(1.1,p.x,p.y);
        check(wild.dead&&capturedPets[id],'Captura '+id);
        facts[id]={basic:initial,specialAgainstBoss:special,fury,captured:capturedPets[id]};
        p.speed=v;p.dmgReduce=def;p.hp=p.maxHp;p.inv=false;
      }
      activePetId='aurora';petMissions.aurora={};initPetForRun();
      check(!currentPet,'Companheiro em expedição');
      delete petMissions.aurora;initPetForRun();
      check(currentPet.petId==='aurora','Retorno da expedição');
      return facts;
    });
    await page.goto(new URL('Treinar-Pets.html',base).href);
    const ids=Object.keys(report);
    const combinations=await page.evaluate(ids=>{
      const nav=id=>[...document.querySelectorAll('#'+id+' button')];
      const choices=new Set();
      for(const [i,p] of ids.entries())for(const [j,b] of ids.entries()){
        nav('ally')[i].click();nav('foe')[j].click();
        const url=new URL(document.getElementById('fight').href);
        const params=url.searchParams;
        if(params.get('lab')!=='1'||params.get('pet')!==p||params.get('duelo')!=='pet_'+b)throw Error('Seletor '+p+' '+b);
        choices.add(url.href);
      }
      nav('ally')[1].click();nav('foe')[0].click();
      return choices.size;
    },ids);
    assert.equal(combinations,25);
    for(const width of [360,768,1280]){
      await page.setViewportSize({width,height:800});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    if(capture)await page.screenshot({path:out+'/treino.jpg',quality:90});
    await page.click('#fight');
    await page.waitForURL('**/index.html?lab=1&duelo=pet_ignis&pet=zefiro',{waitUntil:'load'});
    await page.waitForFunction('petBoss?.petId==="ignis" && currentPet?.petId==="zefiro" && MXDuels.current(petBoss)',null,{timeout:14000});
    await ev("state='paused';true");
    assert.equal(await ev('Object.keys(capturedPets).filter(id=>capturedPets[id]).length'),0);
    const t=await ev('currentPet.clock');
    await page.waitForTimeout(290);assert.equal(await ev('currentPet.clock'),t);
    await ev("petBoss.takeDmg(100000);state='playing';true");
    await page.waitForFunction("!petBoss&&bossRushPendingAt>0",null,{timeout:4000});
    await ev("state='paused';true");
    await page.waitForTimeout(1340);
    assert.equal(await ev("state==='paused'&&bossRushMode"),true);
    await ev("state='playing';true");
    await page.waitForFunction("state==='victory'&&!bossRushMode",null,{timeout:4000});
    assert.equal(await ev('!!capturedPets.ignis'),false);
    const audio=await page.evaluate(async code=>{
      const factory=new Function('window','document',code+';return Audio');
      const peaks={};
      for(const id of [...Object.keys(PET_DEFS),'muted']){
        const ac=new OfflineAudioContext(2,36000,24000);
        const snd=factory({AudioContext:function(){return ac}},{documentElement:{dataset:{}}});
        snd.init();snd.setAttackEnabled(id!=='muted');
        snd.reforged('paw',id);
        ac.suspend(.4).then(()=>{snd.reforged('familiar',id);return ac.resume()});
        const buf=await ac.startRendering(),data=buf.getChannelData(0);
        const peak=v=>v.reduce((m,x)=>Math.max(Math.abs(x),m),0);
        const values=[peak(data.subarray(0,9000)),peak(data.subarray(10000))];
        if(!values.every(v=>id==='muted'?v===0:v>.001&&v<1))throw Error('Áudio '+id);
        peaks[id]=values;
      }
      return peaks;
    },fs.readFileSync(require.resolve('../src/core/audio-system.js'),'utf8'));
    if(capture)await require('./record-familiars.cjs')(page,out,base);
    assert.deepEqual(errors,[]);
    fs.writeFileSync(out+'/familiars.json',JSON.stringify({pets:report,combinations,audio},null,2)+'\n');
    console.log('OK · 5 companheiros, treino, passivas, especiais, chefes, captura, expedições, pausa e sons');
  }finally{await browser.close();if(server)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
