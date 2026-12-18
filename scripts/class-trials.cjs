// Accelerated first waves in a disposable browser profile. No changes to the game files.
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await open();
 try{
   const data=await page.evaluate(()=>{
     const rows=[],oldRandom=Math.random,oldNow=Date.now,draw=MXScene.frame;
     let time=1780000000000;
     const seeds=[42,761,1234],classes=['mage','warrior','archer','viking','necromancer'];
     // A single task keeps wall-clock setTimeout callbacks out of the virtual loop.
     Date.now=()=>Math.floor(time);
     MXScene.frame=()=>false;
     function trial(id,mode,seed){
       Math.random=MXWorld.random(seed);
       MXWorld.cfg.seed=seed;_selMode=1;_selDiff=mode;selectedClass.p1=id;bossRushMode=false;
       beginGame();clearTimeout(campaignChapterTimer);finishCampaignChapter(CAMPAIGN_CHAPTERS[1],campaignChapterToken);
       cancelAnimationFrame(raf);campaignClock.reset(time);
       let peak=0,empty=0,seconds=0;keys.w=keys.s=keys.a=false;keys.d=true;
       const seen=new Map(),life=[];
       for(let i=0;i<1100&&state==='playing';i++){
         if(player.x>MXWorld.origin.x+118){keys.a=true;keys.d=false}
         if(player.x<MXWorld.origin.x-118){keys.d=true;keys.a=false}
         if(i%165===135)triggerDash(player);
         time+=1000/30;loop(time);cancelAnimationFrame(raf);seconds=(i+1)/30;
         peak=Math.max(peak,enemies.length);
         if(!enemies.length)empty++;
         for(const e of enemies)if(!seen.has(e))seen.set(e,seconds);
         for(const [e,t] of seen)if(e.dead){life.push(seconds-t);seen.delete(e)}
       }
       keys.a=keys.d=false;
       const team=RunStats.getSnapshot().team;
       return {id,mode,seed,state,kills,peak,level:player.level,coins:team.coinsEarned,received:team.damageTaken,
         dps:+(team.damageDealt/seconds).toFixed(2),duration:+seconds.toFixed(2),emptySeconds:+(empty/30).toFixed(2),
         meanLifetime:life.length?+(life.reduce((t,n)=>t+n,0)/life.length).toFixed(2):null};
     }
     try{
       for(const mode of ['easy','medium','hard'])for(const id of classes)for(const seed of seeds)rows.push(trial(id,mode,seed));
       const repeat=trial('mage','medium',761);
       return {rows,repeat,match:JSON.stringify(repeat)===JSON.stringify(rows.find(r=>r.id==='mage'&&r.mode==='medium'&&r.seed===761))};
     }finally{Date.now=oldNow;Math.random=oldRandom;MXScene.frame=draw;cancelAnimationFrame(raf)}
   });
   fs.writeFileSync(out+'/class-trials.json',JSON.stringify({...data,errors:errors.slice(0,6)},null,2));
   console.log(data.match,data.rows[16],data.repeat,data.rows.length,data.rows.filter(r=>r.state!=='endwave').length);
   assert.deepEqual(errors,[]);assert.ok(data.match,'A repetição de controle precisa coincidir');assert.ok(data.rows.every(r=>Number.isFinite(r.dps)&&r.kills>=0&&r.state!=='playing'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
