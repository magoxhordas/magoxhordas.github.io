process.env.MXH_EVIDENCE||='0.1.8';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const {browser,page,url,ev,errors}=await open(false,{hasTouch:true});
 const wait=s=>page.waitForFunction(s,null,{timeout:14000});
 const tap=s=>page.locator(s).first().tap({timeout:5000});
 try{
   // Estado com o formato anterior ao vale. O navegador é descartado ao final.
   await page.evaluate(()=>{
     SaveSystem.writeJSON('mago_hordas_v4',{inventory:{trigo:5,erva:7},campCoins:103,totalWaves:66});
     SaveSystem.writeJSON('mvh_camp_friends_v1',{cozinha:{level:3,run:'one',scene:2,choice:0}});
     SaveSystem.writeJSON(RunStats.HISTORY_KEY,[{id:'one',result:'victory',mode:'campaign',kills:50}]);
   });
   await page.goto(url+'?acampamento=1');await wait('CampV2.S.ativo');
   assert.ok(await ev("CampBonds.level('cozinha')===3&&campCoins===103&&globalInventory.trigo===5&&totalWavesSurvived===66"));
   for(const id of ['guerreiro','arqueiro']){
     await page.keyboard.press('j');await tap('[data-friend='+id+']');await tap('.vale-find');
     await wait('document.querySelector(".vill-story[open]")');
     await tap('.vill-story-next');await tap('.vill-choices button');await tap('.vale-quest-btn');await tap('.vale-accept');
     assert.ok(await ev("CampBonds.data.friends."+id+".active"));
     await tap('.vale-track');await wait('!CampV2.village.m.trip');
     assert.ok(await ev("CampBonds.ready('"+id+"')"));
     await page.keyboard.press('j');await tap('[data-friend='+id+']');await tap('.vale-find');
     await wait('document.querySelector(".vill-story[open]")');
     await tap('.vale-quest-btn');await tap('.vale-claim');
     assert.ok(await ev('CampBonds.level("'+id+'")===2'));
     await page.keyboard.press('Escape');
   }
   await page.evaluate(()=>{
     for(const id of ['guerreiro','arqueiro']){
       const b=CampBonds;b.accept(id);b.event(b.task(id)[2],4);b.claim(id);b.accept(id);
     }
     SaveSystem.writeJSON(RunStats.HISTORY_KEY,[
       {id:'three',result:'defeat',mode:'campaign',kills:6},
       {id:'skip',result:'victory',mode:'bossrush',kills:100},
       {id:'drop',result:'abandoned',mode:'campaign',kills:100},
       {id:'two',result:'victory',mode:'campaign',kills:8},
       {id:'one',result:'victory',mode:'campaign',kills:50}]);
   });
   for(let i=0;i<2;i++){
     await page.reload();await wait('CampV2.S.ativo');
     assert.equal(await ev('CampBonds.data.friends.arqueiro.progress'),14);
     assert.ok(await ev("CampBonds.ready('guerreiro')"));
   }
   await ev("CampBonds.event('abates',11);CampV2.village.m.visits.arqueiro.level=2;true");
   await page.keyboard.press('j');await tap('[data-friend=arqueiro]');await tap('.vale-claim');
   assert.ok(await ev("CampBonds.level('arqueiro')===5"));
   await page.keyboard.press('Escape');
   await ev("CampBonds.accept('fazenda');CampBonds.event('erva',2);CampBonds.claim('fazenda');CampBonds.accept('fazenda');Object.assign(farmCells[0],{state:'ready',seed:'semente_trigo'});activeTool='harvest';farmAction(0);true");
   assert.ok(await ev("CampBonds.ready('fazenda')"));
   assert.deepEqual(errors,[]);
   console.log('OK · Migração, Arqueiro, Guerreiro, contagem de campanhas, cartas e colheita');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
