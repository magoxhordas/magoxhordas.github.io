// Real-time rendering test, not a balance assessment. Force a continuous wave.
const {open,out}=require('./browser.cjs'),fs=require('fs');
(async()=>{
 const {browser,page,ev,errors,start}=await open();
 try{
 await start();
 await ev(`player.takeDmg=()=>{};waveTimer=240000;spawnInt=410;addWeapon('mage_fire_staff','rare',0);addWeapon('mage_ice_staff','rare',0);
 window.ticks=0;window.maximum=0;window.elapsedSamples=[];
 window.timerTest=setInterval(()=>{ticks++;const angle=ticks*.19;
 const targetX=MXWorld.origin.x+Math.cos(angle)*168,targetY=MXWorld.origin.y+Math.sin(angle)*73;
 keys.w=player.y>targetY+6;keys.a=player.x>targetX+6;keys.d=player.x<targetX-6;keys.s=player.y<targetY-6;
 maximum=Math.max(maximum,enemies.length);
 if(ticks%100===0)elapsedSamples.push([MXWorld.elapsed,MXScene.frames,kills,projs.length,parts.length]);
 },100);true`);
 const duration=Number(process.argv[2]||125);
 await page.waitForTimeout(duration*1000);
 const result=await ev(`({seconds:MXWorld.elapsed,frames:MXScene.frames,state,wave,kills,maximum,shots:projs.length,summary:MXCombat.summary,samples:elapsedSamples})`);
 const report={duration,...result,errors:errors.slice(0,6)};console.log(report);
 fs.writeFileSync(out+'/endurance.json',JSON.stringify(report,null,2));
 if(errors.length||result.seconds<duration*.9||result.kills<2)throw Error('Falha de estabilidade');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});