const {open,out}=require('./browser.cjs');
const fs=require('node:fs'), assert=require('node:assert/strict');
const report={checks:[],errors:[],waves:[],classes:[]};
const check=(test,msg)=>{assert.ok(test,msg);report.checks.push(msg)};
const persist=()=>fs.writeFileSync(out+'/playtest'+(process.env.MXH_BROWSER||'chrome')+'.json',JSON.stringify(report,null,2));
async function suite(){
 const {page,browser,ev,start,errors,shot}=await open();
 report.browser=browser.version();
 const wait=ms=>page.waitForTimeout(ms);
 page.setDefaultTimeout(4200);
 try{
 check(await ev("!RECURSOS.dungeon&&!RECURSOS.skins&&!globalThis.MXLab"),'Entradas desativadas e laboratório oculto');
 await ev("localStorage.setItem('mago_hordas_v4','intacto');localStorage.setItem('mvh_arq_falou','intacto');true");
 await page.locator('#mp-menu button').nth(4).click();await page.locator('[data-settings-tab=video]').click();
 await page.selectOption('#rv-profile','Médio');await page.selectOption('#rv-zoom','1.15');await page.check('#rv-lights');
 await page.reload();check(await ev("MXWorld.cfg.profile==='Médio'&&MXWorld.cfg.zoom===1.15"),'Vídeo persistido e recarregado');
 await ev("MXWorld.cfg.profile='Alto';MXWorld.cfg.zoom=1;true");
 await page.locator('#mp-menu button').nth(2).click();await wait(470);await shot('camp');
 check(await ev("state==='hub'||[...document.querySelectorAll('canvas')].some(c=>c.id.toLowerCase().includes('camp')&&c.offsetHeight>0)"),'Acampamento aberto');
 await page.reload();await page.locator('#mp-menu button').nth(3).click();await page.getByText('Reações',{exact:true}).first().click();
 check(await ev("document.querySelector('.rv-guide').open"),'Códex de reações');
 await page.reload();await page.locator('#mp-menu button').first().click();
 for(const id of ['mode-confirm','start-btn'])await page.locator('#'+id).click();
 for(const name of ['warrior','archer','viking','necromancer','mage']){
   await page.locator('[data-cid='+name+']').click();check(await ev('selectedClass.p1')===name,'Seleção de '+name);
 }
 await wait(400); await shot('char');
 await page.locator('#cs-confirm-btn').click();await page.waitForFunction("state==='playing'",null,{timeout:9500});
 check(await ev("player.classId==='mage'&&MXWorld.arena==='crypt'"),'Abertura do capítulo pelo menu');
 const from=await ev('player.x');
 await page.keyboard.down('d');await wait(550);
 await page.keyboard.press('Shift');await wait(250);await page.keyboard.up('d');
 check(await ev('player.x')>from+75&&await ev('player._dashCd>0&&MXCamera.x>300'),'Teclado, deslocamento, dash e câmera');
 await page.keyboard.press('Escape');const t=await ev('MXWorld.elapsed');await wait(250);
 check(await ev("state==='paused'&&MXWorld.elapsed==="+t),'Pausa interrompe tempo de mundo');
 await page.keyboard.press('Escape');await wait(150);check(await ev('MXWorld.elapsed')>t,'Retomada');
 await page.setViewportSize({width:920,height:660});await wait(210);check(await ev("Math.abs(canvas.getBoundingClientRect().width/canvas.getBoundingClientRect().height-4/3)<.02"),'Proporção em janela menor');
 await page.setViewportSize({width:1280,height:800});
 for(const id of ['mage','warrior','archer','viking','necromancer']){
   await start(id);
   const result=await ev(`(()=>{const k=Object.keys(WEAPON_DEFS).find(k=>WEAPON_DEFS[k].classId===player.classId);
   const ok=addWeapon(k,'common',0);const e=new Enemy(player.x+66,player.y,2,'shield_orc');e.hp=e.maxHp=1000;e.speed=0;
   enemies=[e];window.testEnemy=e;player.inv=true;player.invT=10000;return [k,ok]})()`);
   await wait(1550);
   const sample=await ev("[player.classId,1000-testEnemy.hp,projs.length,state,weaponSlots[0]?.type,MXScene.frames]");
   report.classes.push(sample);
   check(result[1]&&sample[0]===id&&sample[1]>0&&sample[3]==='playing','Autoataque e arma de '+id);
 }
 await start('mage',2);
 await ev("player.x=60;player2.x=MXWorld.w-61;player2.y=MXWorld.h-38;true");await wait(600);
 check(await ev("MXCamera.visible(player,-20)&&MXCamera.visible(player2,-20)&&MXCamera.z<1"),'Câmera cooperativa e limite de distância');
 await shot('coop');
 await start();await ev("currentPet=new PetCompanion('ignis',player);true");await wait(320);
 check(await ev("Number.isFinite(currentPet.x)&&MXCamera.visible(currentPet)"),'Companheiro na arena');
 check(await ev("applyCampaignEventBlessing(rollCardOffer(1)[0])&&activeCardBlessings.length>0"),'Bênção aplicada');
 check(await ev(`(()=>{const a=MXWorld.props.find(o=>o.type==='ruin');player.x=a.x;player.y=a.y;separarDosCorpos();return MXWorld.dist(a,player)>30})()`),'Colisão com ruína');
 check(await ev(`(()=>{const e=new Enemy(player.x+20,player.y,4,'shield_orc');e.hp=e.maxHp=900;enemies=[e];for(const pair of Object.keys(MXCombat.reactions)){MXWorld.elapsed+=3;for(const element of pair.split('+'))MXCombat.mark(player,e,element,24)}return MXCombat.summary.reactions===6&&e.hp<900})()`),'Seis reações com dano');
 await start();
 await ev("Object.assign(player,MXWorld.props.find(o=>o.type==='rune')?(({x,y})=>({x:x+36,y}))(MXWorld.props.find(o=>o.type==='rune')):{});true");
 await page.waitForSelector('.campaign-choice-option');await page.locator('.campaign-choice-option').last().click();await wait(190);
 check(await ev("MXCombat.summary.path==='Brasas'&&weaponSlots[0].type==='mage_fire_staff'&&state==='playing'"),'Juramento dá cajado e ramo persistente');
 for(let n=1;n<=25;n++){
   await ev(`resetCampaignMapObjects();wave=${n};campaignChaptersShown.add(wave);buildBG(campaignArenaForWave(wave));campaignObjectives.startWave(wave);waveTimer=28000;spawnTimer=170;bossSpawnedThisWave=false;state='playing';player.inv=true;player.invT=1e6;true`);
   if(n%5===0||n===4){
     await page.waitForFunction("state==='boss-talk'");
     await page.keyboard.press('Escape');
   }
   await wait(n%5===0?2080:280);
   const sample=await ev(`[wave,currentArena,MXWorld.w,MXWorld.h,state,campaignObjectives.getTodosAlvos().map(o=>[o.kind,Math.round(o.x),Math.round(o.y)]),bossMajor?.constructor.name||null,MXCamera.visible(player)]`);
   report.waves.push(sample);
   check(sample[4]==='playing'&&sample[7]&&(n%5!==0||sample[6])&&sample[5].every(([,x,y])=>x>0&&x<sample[2]&&y>170&&y<sample[3]),'Arena e início da onda '+n);
   if([2,5,7,10,13,15,17,20,22,25].includes(n))await shot('wave-'+n);
 }
 await start();
 for(const id of ['lost_merchant','god_altar','mysterious_fountain','cursed_chest','wandering_spirit','profaned_treasure']){
   const ok=await ev(`(()=>{campaignEvents.cleanup('test');campaignEvents.forceStart('${id}');const n=campaignEvents.getNode();return n&&MXWorld.dist(n,player)>100&&MXWorld.dist(n,player)<300})()`);
   check(ok,'Posição do evento '+id);await wait(115);
 }
 await ev("campaignEvents.cleanup('test');savePersistentData(true);true");
 check(await ev("Object.keys(localStorage).every(k=>k.startsWith('mxh_reforged_v1_')||localStorage[k]==='intacto')&&localStorage.mago_hordas_v4==='intacto'&&localStorage.mvh_arq_falou==='intacto'&&!!localStorage.mxh_reforged_v1_mago_hordas_v4"),'Saves e sentinelas isolados');
 await start();await ev('player.inv=false;player.hp=1;player.takeDmg(1000);true');await wait(980);await shot('post');
 check(await ev("state==='dead'&&!!RunStats.getSnapshot().reforged"),'Derrota e estatísticas Reforged');
 }finally{report.errors.push(...errors.slice(0,6));persist();await browser.close()}
}
async function touch(){
 const {browser,ev,page,start,shot,errors}=await open(false,{isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
 try{
 await shot('touch-menu');await start();await page.waitForTimeout(350);await shot('touch');
 const session=await page.context().newCDPSession(page),push=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const x=await ev('player.x');await push('touchStart',104,252);await push('touchMove',175,252);await page.waitForTimeout(540);await push('touchEnd');
 check((await ev('player.x'))>x+15,'Movimento por toque emulado');
 }finally{report.errors.push(...errors.slice(0,6));persist();await browser.close()}
}
(async()=>{try{await suite();await touch();check(!report.errors.length,'Sem exceções de execução');console.log(report.checks.length,'OK')}catch(e){console.error(e);console.log(report.checks.slice(-3),report.classes,report.waves.at(-1));process.exitCode=1}finally{persist()}})();
