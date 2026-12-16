process.env.MXH_EVIDENCE||='0.1.8';
const {open,out}=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {page,ev,shot,browser,errors,url,start}=await open(false,{hasTouch:true});
 const wait=val=>page.waitForFunction(val,null,{timeout:19000});
 const tap=sel=>page.locator(sel).first().tap({timeout:7500});
 const key=k=>page.keyboard.press(k);
 const snap=async name=>{if(process.argv.includes('--capture'))await shot(name)};
 const reload=async()=>{await page.goto(url+'?acampamento=1');await wait('CampV2.S.ativo&&CampV2.village.m.time>0')};
 const report={};
 try{
   await reload();
   const geometry=await page.evaluate(()=>{
     const {S,village:v,livre,CANTEIROS}=CampV2;
     const ok=(q,n)=>{if(!q)throw Error(n)};
     const failed=[];
     const walk=()=>{
       let n=0;
       while(v.m.trip&&n++<400){
         const z=v.step(.05,0,0);if(z){S.x=z.x;S.y=z.y}
         v.focus();
       }
       ok(n<400,'Viagem sem fim');
     };
     for(const [id,x,y,w,h] of CampValley.homes){
       ok(!livre(x,y-40)&&!livre(x,y-h+30)&&livre(x,y+30),'Edifício '+id);
     }
     for(const y of CampValley.bridges){
       ok(v.paths.clear({x:1360,y},{x:1680,y}),'Ponte '+y);
       ok(!livre(CampValley.river(y+100),y+100),'Dentro do rio');
     }
     for(const bed of CANTEIROS){
       const x=(bed.fx+bed.fw/2)*1447,y=(bed.fy+bed.fh/2)*1087;
       const r=v.paths.path(S,{x,y});
       ok(r.length&&v.paths.distance(r.at(-1),{x,y})<1,'Canteiro '+bed.idx);
     }
     for(const [id,[,x,y]] of Object.entries(CampBonds.zones)){
       v.go({x,y});walk();ok(v.paths.distance(S,{x,y})<2,'Área '+id);
     }
     for(const n of CampValley.nodes){
       v.gather(n);walk();
       for(let i=0;i<12;i++)v.step(.05,0,0);
       if(CampBonds.ripe(n))failed.push(n.id);
       ok(livre(S.x,S.y),'Sola na coleta '+n.id);
     }
     return {failed,nodes:CampValley.nodes.length,plots:CANTEIROS.length,houses:CampValley.homes.length,zones:Object.keys(CampBonds.zones).length};
   });
   console.log(geometry);report.geometry=geometry;assert.deepEqual(geometry.failed,[]);
   await page.reload();await wait('CampV2.S.ativo');
   assert.equal(await ev('CampBonds.data.xp'),geometry.nodes);
   await key('j');await tap('[data-friend=oficina]');await tap('.vale-find');
   await wait('document.querySelector(".vill-story[open]")');
   await tap('.vill-story-next');await tap('.vill-choices button');await tap('.vale-quest-btn');await tap('.vale-accept');
   await tap('.vale-gift');await tap('.vale-memory');await snap('amizade');
   await key('Escape');await wait('CampV2.S.ativo');
   await ev('CampValley.nodes.forEach(n=>CampBonds.data.cool[n.id]=0);true');
   for(let i=0;i<3;i++){
     await key('j');await tap('.vale-track');await wait('!CampV2.village.m.trip&&!CampV2.village.m.harvesting');
     assert.equal(await ev('CampBonds.data.friends.oficina.progress'),i+1);
   }
   await key('j');await tap('.vale-find');await tap('.vale-quest-btn');await tap('.vale-claim');await snap('recompensa');
   assert.equal(await ev('CampBonds.claim("oficina")'),false);
   await tap('.vale-favor');assert.equal(await ev('CampBonds.receive("oficina")'),false);
   await key('Escape');await page.reload();await wait('CampV2.S.ativo');
   assert.equal(await ev('CampBonds.level("oficina")'),3);
   assert.equal(await ev('CampBonds.gift("oficina")'),false);
   report.memory=true;
   await key('m');await tap('[data-waypoint=treino]');
   await wait("!CampV2.village.m.trip&&CampV2.S.alvo?.id==='treino'");
   await key('e');await wait('document.querySelector(".vale-school[open]")');
   for(const id of ['vida','dano','passo','guarda','mente'])await tap('[data-train='+id+']');
   await snap('atributos');await key('Escape');
   await page.reload();await wait('CampV2.S.ativo');
   assert.ok(await ev('Object.values(CampBonds.data.levels).every(n=>n===1)'));
   await ev('CampV2.sair();true');
   await start('mage',2);
   const levels=await page.evaluate(()=>[player,player2].map((p,i)=>{
     const base=new Player(i);
     return {life:p.maxHp-base.maxHp,power:p.dmg/base.dmg,speed:p.speed/base.speed,armor:p.dmgReduce,xp:p.xpGainMult};
   }));
   console.log(levels);report.heroes=levels;
   for(const o of levels)assert.ok(o.life===8&&Math.abs(o.power-1.03)<1e-4&&Math.abs(o.speed-1.02)<1e-4&&o.armor===.02&&o.xp===1.04);
   await page.reload();await wait('CampV2.S.ativo');
   await ev("CampBonds.accept('lago');CampV2.village.request('lago',true);true");
   await wait("fishingState?.phase==='idle'");await tap('.fish-loc-btn:nth-child(2)');
   await wait("fishingState.phase==='aim'&&parseFloat(document.querySelector('.fish-power i').style.width)>78");
   await key('Space');await wait("fishingState.phase==='waiting'");await snap('lancamento');
   await wait("fishingState.phase==='bite'");await tap('#fish-touch-btn');
   await wait("fishingState.phase==='minigame'");
   await ev(`window.drive=()=>{const z=fishingState.meter;
     if(!z)return;
     const key=z.barY+z.velocity*5>z.fishY+z.fishVY*3?'keydown':'keyup';
     document.dispatchEvent(new KeyboardEvent(key,{code:'Space',key:' ',bubbles:true,cancelable:true}));
     window.requestAnimationFrame(drive)};drive();true`);
   await page.waitForTimeout(550);await snap('fisgada');
   await wait("fishingState.phase==='success'");await snap('captura');
   assert.ok(await ev("CampBonds.ready('lago')&&CampBonds.data.fishXp>=1&&Object.values(CampBonds.data.records).some(x=>x>0)"));
   await key('Escape');await wait('CampV2.S.ativo');
   await page.reload();await wait('CampV2.S.ativo');
   assert.ok(await ev("CampBonds.ready('lago')&&Object.values(CampBonds.data.records).some(x=>x>0)"));
   report.fishing=true;
   await page.setViewportSize({width:390,height:844});
   for(const method of ['map','journal','fieldGuide','training']){
     await ev('CampV2.village.ui.'+method+'();true');
     assert.ok(await ev("document.getElementById('village-dialog').scrollWidth<=document.getElementById('village-dialog').clientWidth+1"),method);
     await snap('mobile-'+method);await tap('.vill-close');
   }
   await ev('openFishing();true');await page.waitForTimeout(600);await tap('.fish-loc-btn');await snap('mobile-pesca');await tap('.fish-power button');
   await wait("fishingState.phase==='walking'||fishingState.phase==='casting'");
   await key('Escape');await page.waitForTimeout(1750);assert.ok(await ev("!fishingState&&CampV2.S.ativo"));
   report.touch=true;
   report.quests=await page.evaluate(()=>{
     const b=CampBonds,titles=[];
     const ok=(c,s)=>{if(!c)throw Error(s)};
     for(const {id} of b.friends){
       const v=b.data.friends[id];
       Object.assign(v,{done:0,progress:0,active:false});
       for(let i=0;i<3;i++){
         const [name,,key,n,cash]=b.task(id);
         ok(b.accept(id)&&!b.accept(id)&&!b.claim(id),name);
         b.event(key,n);const old=campCoins;
         ok(b.claim(id)&&!b.claim(id)&&campCoins===old+cash,name);
         titles.push(name);
       }
       ok(!b.accept(id),'Limite '+id);
     }
     globalInventory.pedra=globalInventory.madeira=1000;campCoins=10000;
     for(const [key] of b.skills){
       while(b.data.levels[key]<5)ok(b.train(key),key);
       ok(!b.train(key),'Limite de treino');
     }
     return titles;
   });
   assert.equal(new Set(report.quests).size,24);
   assert.deepEqual(errors,[]);
   fs.writeFileSync(out+'/valley.json',JSON.stringify({...report,errors},null,2)+'\n');
   console.log('OK · Vale, coleta, pesca, amizade, 24 missões, treino e controles');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
