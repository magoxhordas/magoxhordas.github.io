process.env.MXH_EVIDENCE ||= '0.1.8';
const {open,out}=require('./browser.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),{once}=require('node:events');
const capture=process.argv.includes('--capture');
(async()=>{
 const {page,ev,shot,browser,errors,url}=await open(false,{hasTouch:true});
 const wait=predicate=>page.waitForFunction(predicate,null,{timeout:10500});
 const press=k=>page.keyboard.press(k);
 const click=q=>page.locator(q).first().click({timeout:4200});
 const photos=async n=>{if(capture)await shot(n)};
 const near=async(id,x,y)=>{
   await page.evaluate(([x,y])=>{Object.assign(CampV2.S,{x,y})},[x,y]);
   await wait("CampV2.S.alvo?.id==='"+id+"'");
 };
 let server;
 try{
   if(capture){
     server=require('./serve.cjs')(0);await once(server,'listening');
     await page.goto('http://127.0.0.1:'+server.address().port+'/');
   }
   const start=async()=>{
     await ev("CampV2.abrir();true");
     await wait("CampV2.S.ativo&&CampV2.village.m.time>.1");
     await page.evaluate(()=>Promise.all(Object.values(CampVillageArt.atlas).map(im=>im.decode())).then(()=>true));
   };
   await page.goto(page.url().split('?')[0]+'?acampamento=1');
   await wait("CampV2.S.ativo&&CampV2.village.m.time>.1");
   assert.equal(await ev("CampV2.S.alvo?.id"),'portal');
   await photos('vila');
   const report=await page.evaluate(()=>{
     const {S,village:v,PONTOS,CANTEIROS}=CampV2;
     const routes=Object.entries(CampResidents.destinations).map(([id,[x,y]])=>({x,y,id}));
     const stops=CampResidents.cast.flatMap(b=>[...b.stops,b.seat].map(([x,y])=>({x,y,id:b.id+x})));
     const locs=[...routes,...stops];
     const check=(ok,msg)=>{if(!ok)throw Error(msg)};
     let routesTested=0;
     for(const a of [{x:S.x,y:S.y},...routes])for(const b of locs){
       const way=v.paths.path(a,b),dest=way.at(-1);
       check(dest&&v.paths.distance(dest,b)<.1,'Trajeto '+a.id+' → '+b.id);
       let here={...a};
       for(const p of way){check(v.paths.clear(here,p),'Colisão '+b.id);here=p}
       const walker={...a},trip=way.slice();
       let frame=0;
       while(trip.length&&frame<1200){
         const move=v.paths.follow(walker,trip,2.6+(frame++%9));
         if(move)Object.assign(walker,{x:move.x,y:move.y});
       }
       check(v.paths.distance(walker,b)<.25,'Deslocamento '+a.id+' → '+b.id+' parou em '+walker.x+', '+walker.y);
       routesTested++;
     }
     for(const d of routes){
       const closest=PONTOS.map(p=>({id:p.id,r:p.raio,d:Math.hypot(d.x-p.fx*1447,d.y-p.fy*1087)})).filter(k=>k.d<k.r).sort((a,b)=>a.d-b.d)[0];
       check(closest?.id===d.id,'Destino incorreto '+d.id);
     }
     const phases=new Set(),work=new Set(),walk=new Set(),fire=new Set();
     for(let i=0;i<4350;i++){
       v.step(.05,0,0);phases.add(v.m.phase);
       for(const p of v.m.people){
         check(v.paths.clear(p,p),'Posição de '+p.id);
         if(p.moving)walk.add(p.id);
         if(p.working)work.add(p.id);
         if(p.byFire)fire.add(p.id);
       }
     }
     check(phases.size===4&&work.size===6&&walk.size===6&&fire.size===6,'Rotinas incompletas');
     return {routesTested,stations:routes.length,beds:CANTEIROS.length,phases:phases.size,workers:[...work],gathered:[...fire]};
   });
   await press('m');await wait("document.querySelector('#village-dialog').open");
   const stamp=await ev('CampV2.village.m.time');
   await page.waitForTimeout(440);assert.equal(await ev('CampV2.village.m.time'),stamp);
   assert.equal(await page.locator('[data-visit]').count(),8);assert.equal(await page.locator('[data-waypoint]').count(),12);
   await photos('mapa');
   await click('.vill-circle');
   await wait("!!CampV2.village.m.round");
   const gathering=await page.evaluate(()=>{
     const v=CampV2.village,speakers=new Set();
     let seated=false;
     for(let i=0;i<660;i++){
       v.step(.05,0,0);
       if(v.m.people.every(p=>p.byFire))seated=true;
       if(v.m.pop&&v.m.round)speakers.add(v.m.pop.p.name);
     }
     return {seated,speakers:[...speakers],ended:!v.m.round};
   });
   assert.ok(gathering.seated&&gathering.ended&&gathering.speakers.length===6,JSON.stringify(gathering));
   report.gathering=gathering;
   await press('m');
   await click('[data-waypoint="lago"]');await wait("!!CampV2.village.m.trip");
   await press('a');await page.keyboard.down('s');await wait('!CampV2.village.m.trip');await page.keyboard.up('s');
   await press('m');await click('[data-visit="cozinha"]');
   await wait("document.querySelector('.vill-story[open]')");await click('.vill-story-next');
   await photos('conversa');await click('.vill-choices button');
   assert.equal(await ev('CampV2.village.m.visits.cozinha.level'),1);
   await click('.vill-service');await wait("document.querySelector('#cooking-panel.open')");
   await page.waitForTimeout(380);assert.equal(await ev('CampV2.S.ativo'),false);
   await press('Escape');await wait('CampV2.S.ativo');
   await page.goto(page.url().split('?')[0]);await start();
   assert.equal(await ev('CampV2.village.m.visits.cozinha.level'),1);
   await press('m');await click('[data-visit="cozinha"]');await wait("document.querySelector('.vill-story[open]')");
   assert.equal(await page.locator('.vill-story-next').count(),0);
   assert.match(await page.locator('.vill-words p').textContent(),/pimenta/);
   await press('Escape');
   await ev(`SaveSystem.writeJSON(RunStats.HISTORY_KEY,[{id:'second',result:'defeat',mode:'campaign',wave:12,kills:102}]);CampV2.abrir();true`);
   await press('m');await click('[data-visit="cozinha"]');await wait("document.querySelector('.vill-story[open]')");
   assert.match(await page.locator('.vill-words p').textContent(),/12/);
   await click('.vill-story-next');await click('.vill-choices button:nth-child(2)');
   assert.equal(await ev('CampV2.village.m.visits.cozinha.level'),2);
   await press('Escape');
   await near('portal',719,826);await press('e');
   await wait("document.querySelector('#expedition-map-panel.open')");
   await page.waitForTimeout(440);assert.equal(await ev('CampV2.S.ativo'),false);
   await press('Escape');await wait('CampV2.S.ativo');
   await ev("capturedPets.ignis=capturedPets.aurora=true;activePetId='ignis';petMissions.ignis={};true");
   await wait("CampV2.S.pet?.id==='aurora'");
   await ev('delete petMissions.ignis;true');await wait("CampV2.S.pet?.id==='ignis'");
   await near('fogueira',767,623);await press('e');await wait("getComputedStyle(document.getElementById('collection-screen')).display!=='none'");
   await ev('closeCollection();true');await wait('CampV2.S.ativo');
   await near('lago',980,283);
   await ev('CampV2.village.m.time=69;true');await page.waitForTimeout(350);
   await photos('lago');
   await page.setViewportSize({width:390,height:844});
   await page.locator('.vill-guide').tap();await wait("document.querySelector('.vill-map[open]')");
   assert.ok(await ev("document.getElementById('village-dialog').scrollWidth<=document.getElementById('village-dialog').clientWidth+1"));
   await photos('mapa-mobile');
   await page.locator('[data-waypoint=contratos]').tap();
   await wait("!CampV2.village.m.trip&&CampV2.S.alvo?.id==='contratos'");
   await page.locator('.vill-act').tap();
   await wait("document.getElementById('contracts-overlay')");
   await ev('ContractsUI.fechar();true');await wait('CampV2.S.ativo');
   await near('portal',719,826);
   await ev('CampV2.interagirComAlvo();startExpeditionFromMap();true');
   await page.waitForTimeout(550);assert.ok(await ev("state==='menu'&&!CampV2.S.ativo&&!CampV2.S.voltarAoFechar"));
   if(capture){
     await page.setViewportSize({width:1280,height:800});
     await page.goto('http://127.0.0.1:'+server.address().port+'/?lab=1&bioma=camp');
     await wait("!!globalThis.MXLab&&CampV2.S.ativo");await page.waitForTimeout(200);
     await require('./record-village.cjs')(page,out);
   }
   assert.deepEqual(errors,[]);
   Object.assign(report,{browser:browser.version(),pause:true,stories:true,expedition:true,touch:true,errors});
   fs.writeFileSync(out+'/village.json',JSON.stringify(report,null,2)+'\n');
   console.log('OK ·',report.routesTested,'trajetos, 6 moradores, 4 períodos, vínculos, serviços e toque');
 }finally{await browser.close();if(server)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
