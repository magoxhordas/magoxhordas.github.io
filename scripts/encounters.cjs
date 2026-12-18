const {open,out}=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,ev,start,shot,errors,url}=await open(),log=[];
 const wait=ms=>page.waitForTimeout(ms);
 const step=async(label,expr)=>{const ok=await ev(expr);assert.ok(ok,label);log.push(label)};
 try{
 await start();
 await ev("waveTimer=100;petEncounterUsed=true;templeUsed=true;true");await wait(1300);
 await step('Fim da primeira onda',"wave===1&&state!=='playing'||campaignEvents.isActive()");
 await ev("if(campaignEvents.isActive())campaignEvents.cleanup('test');if(state!=='shop')openShop();true");
 await wait(250);await shot('shop');await ev('closeShop();true');await wait(750);
 await step('Transição da loja para os altares',"wave===2&&campaignObjectives.getTodosAlvos().length===3");
 await step('Objetivo pendente trava a transição', "endWave()===false");
 await ev('for(const o of campaignObjectives.getTodosAlvos())o.takeDmg(9999);true');await wait(260);
 await step('Três altares destruídos liberam a onda','campaignObjectives.canEndWave(2)');
 await start();await ev('enemies=[];player._dashCd=0;triggerDash(player);player.inv=true;player.takeDmg(14);player.takeDmg(14);true');
 await step('Esquiva perfeita só paga uma vez', 'MXCombat.summary.dodges===1&&player.hp===player.maxHp');
 await step('Maré de vidro ativa uma vez por esquiva',`(()=>{
   const e=new Enemy(player.x+30,player.y,1,'shield_orc');enemies=[e];e.hp=e.maxHp=2500;
   MXCombat.summary.relic='Maré de vidro';player._rvDash=2;MXCombat.dash(player);const hp=e.hp;
   for(let i=0;i<8;i++)MXCombat.dash(player);
   return hp<2500&&hp===e.hp;
 })()`);
 await step('Duas esquivas distintas quebram uma ruína em dupla',`(()=>{
   const o=MXWorld.props.find(o=>o.type==='ruin');MXCombat.summary.relic=null;
   const p={x:o.x,y:o.y,idx:0,_rvDash:1};MXCombat.dash(p);MXCombat.dash(p);
   if(o.hp!==1)return false;MXCombat.dash({...p,idx:1});return !!o.dead;
 })()`);
 await start();await ev('wave=5;campaignObjectives.startWave(5);true');await wait(2040);
 await step('Rei Cadáver em alcance de câmera','bossMajor&&MXCamera.visible(bossMajor,30)');
 await ev('for(let j=0;j<7;j++)MXCombat.impact(player,bossMajor,null,bossMajor.maxHp*.1,j);true');
 await step('Postura rompe uma vez','MXCombat.summary.breaks===1&&bossMajor._rvBroken>MXWorld.elapsed');
 await ev('bossMajor._summonMinions();true');
 await step('Invocação evita sobreposição com jogador', "enemies.filter(e=>e.type==='archer_skeleton').every(e=>MXWorld.dist(e,player)>70)");
 await wait(550);await shot('king');await ev('bossMajor.takeDmg(1e6);true');await wait(260);
 await step('Segunda fase do rei','bossMajor.resurrected&&bossMajor.hp>0');
 await ev('bossMajor.takeDmg(1e6);true');await wait(380);
 await step('Derrota do rei','!bossMajor');
 await page.reload();await wait(400);
 await ev("bossRushSelected=[BOSS_RUSH_LIST[0].id];startBossRush();confirmCharSelect();true");await wait(1450);
 await step('Modo Chefão sem recompensas ambientais','bossRushMode&&!!bossMajor&&!MXWorld.props.length&&MXWorld.dist(bossMajor,player)>40');
 await step('HUD exibe a fila de chefes', "document.getElementById('wav').textContent==='1/1'&&document.getElementById('tiv').textContent==='CHEFE'");
 await shot('rush');
 await page.reload();await start();
 await ev("wave=25;buildBG('volcano');campaignObjectives.startWave(wave);true");await wait(600);
 await ev('bossMajor.takeDmg(1e7);true');await wait(3000);
 await step('Vitória controlada na onda 25',"RunStats.getSnapshot().result==='victory'&&SaveSystem.readNumber('mvh_max_wave')===25");
 await shot('victory');
 await page.goto(url+'?lab=1');await page.waitForSelector('#lab-start',{timeout:4000});
 await page.selectOption('#lab-area','9');await page.selectOption('#lab-class','archer');
 await page.check('#lab-god');await page.click('#lab-start');await page.click('#lab-equip');await wait(360);
 await step('Laboratório de mapa e de combate', "MXWorld.area===9&&player.classId==='archer'&&!!weaponSlots[0]&&!!MXLab&&MXLab.invincible()");
 await page.click('#lab-next');await wait(160);
 await step('Catálogo de animação e avanço de quadro', "Object.keys(MXClips).length>=30&&document.querySelector('#lab-caption').textContent.includes('/')");
 await step('Laboratório não herda progresso normal', "SaveSystem.readNumber('mvh_max_wave',0)===0");
 assert.deepEqual(errors,[]);console.log('OK',log);
 }finally{fs.writeFileSync(out+'/encounters.json',JSON.stringify({log,errors:errors.slice(0,5)},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
