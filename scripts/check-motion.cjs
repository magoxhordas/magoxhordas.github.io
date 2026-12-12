// Real canvas frames served from the local project, no access to the user's saves.
const {open,out}=require('./browser.cjs'),assert=require('node:assert/strict');
const fs=require('node:fs'),{once}=require('node:events');
(async()=>{
 const server=require('./serve.cjs')(0);
 await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/';
 const {browser,ev,page,start,shot,errors}=await open();
 try{
   await page.goto(url);await start();
   await ev(`state='paused';for(const classId of Object.keys(MXAtlas))MXAnimation.camp(ctx,classId,'down',false,60,110,false,0);true`);
   await page.waitForLoadState('networkidle');
   const samples=await page.evaluate(()=>{
     const report={heroes:{},mobs:{},bosses:{},maps:{},pets:{}};
     function hash(c,x,y,width,height){
       const data=new Uint32Array(c.getImageData(x,y,width,height).data.buffer);
       let h=2166136261;
       for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619);
       return h>>>0;
     }
     const frames=[0,165,360,590,920,1260,1540,1800];
     const phases=['idle','walk','attack',...Object.keys(MXPoses.durations)];
     function sample(render){
       const digests=new Set();
       for(const [i,t] of frames.entries()){
         ctx.save();ctx.resetTransform();ctx.clearRect(0,0,320,300);render(t,i);
         digests.add(hash(ctx,0,0,320,300));ctx.restore();
       }
       return digests.size;
     }
     for(const classId of Object.keys(MXAtlas)){
       const p={x:160,y:151,classId,_dashVx:110,_dashVy:0,lastAngle:Math.PI};
       const track={};
       for(const state of phases){
         p.isCasting=state==='attack';
         track[state]=sample((t,i)=>{
           const q={state,frame:i%6,age:i*(MXPoses.durations[state]||.15)/8};
           if(!MXAnimation.draw(ctx,p,170,q,t,false,'side',i/8))throw Error('Atlas '+classId);
         });
       }
       report.heroes[classId]=track;
     }
     for(const id of Object.keys(InimigosNormais.DEFS)){
       const e=new Enemy(160,150,3,id);
       MXActors.contact(e,{x:200,y:150});
       report.mobs[id]=sample((t,i)=>{
         e.golpeAnim=InimigosNormais.duracaoGolpe(id)*(1-i/8);
         MXWorld.elapsed=i*.055;MXActors.monster(ctx,e,t,0,false,e.scale);
       });
       if(e.x!==160||e.y!==150||e.hp!==e.maxHp)throw Error('Simulation changed '+id);
     }
     // Test all directions in foot space without altering navigation or stats.
     report.poses=0;
     for(const classId of Object.keys(MXAtlas))for(const [state,duration] of Object.entries(MXPoses.durations)){
       for(const [dir,flip] of [['down',false],['up',false],['side',false],['side',true]]){
         const actor={x:160,classId,_dashVx:flip?1:-1},snap=JSON.stringify(actor);
         const count=sample((t,i)=>MXAnimation.draw(ctx,actor,170,{state,frame:0,age:i*duration/8},0,flip,dir,0));
         if(count<3||snap!==JSON.stringify(actor))throw Error([classId,dir,state,count]);
         report.poses++;
       }
     }
     MXWorld.elapsed=3;
     for(const T of [BossSkeletonKing,BossFrostBehemoth,BossAracne,BossBrute,BossSandworm,BossBalrog,BossSpider,BossOrc,BossSkeleton]){
       const b=new T(5);b.x=160;b.y=168;
       report.bosses[T.name]=sample((t,i)=>{
         b.hitAnim=i*60;b.atkAnim=i*60;b.phase=1;
         desenharChefe(b,t);
       });
       if(b.x!==160||b.y!==168||b.hp!==b.maxHp)throw Error('Simulation changed '+T.name);
     }
     for(const id of Object.keys(PET_DEFS)){
       const b=new PetWildBoss(id,5);b.x=160;b.y=170;
       report.pets[id]=sample((t,i)=>{b.specialAnim=i*85;MXActors.boss(ctx,b,t);b.draw(t)});
     }
     const cv=document.createElement('canvas');cv.width=1450;cv.height=1090;
     const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
     for(const key of [...Object.keys(MXWorld.names),'camp']){
       if(key!=='camp')MXWorld.configure(key,CAMPAIGN_ARENA_BOUNDS[key],4,761);
       const map=key==='camp'?null:MXLandscape.build(MXWorld);
       const render=t=>{
         c.clearRect(0,0,1450,1090);
         if(map)MXLife.land(c,MXWorld.cfg.motion?0:t,map,true,()=>{});
         else MXLife.camp(c,t,0,0);
         return hash(c,0,0,1450,1090);
       };
       MXWorld.cfg.motion=false;
       const different=new Set(frames.map(render)).size;
       MXWorld.cfg.motion=true;
       const reduced=new Set([render(0),render(950)]).size;
       report.maps[key]={different,reduced};
     }
     MXWorld.cfg.motion=false;
     return report;
   });
   console.log(JSON.stringify(samples));fs.writeFileSync(out+'/motion.json',JSON.stringify(samples,null,2));
   assert.equal(Object.keys(samples.heroes).length,5);
   for(const actions of Object.values(samples.heroes))for(const n of Object.values(actions))assert.ok(n>=3);
   for(const kind of ['mobs','bosses','pets'])for(const [key,n] of Object.entries(samples[kind]))assert.ok(n>=3,key);
   for(const m of Object.values(samples.maps)){assert.ok(m.different>=6);assert.equal(m.reduced,1)}
   await page.goto(url+'?mapas=1');await page.waitForSelector('#mx-atlas[open]');
   for(let i=0;i<6;i++){
     await page.locator('#mx-atlas nav button').nth(i).click();
     await page.waitForTimeout(130);
     const live=await page.evaluate(async()=>{
       const canvas=document.querySelector('#mx-atlas canvas');
       const before=canvas.toDataURL();
       await new Promise(resolve=>setTimeout(resolve,350));return before!==canvas.toDataURL();
     });assert.ok(live,'map '+i);
     if(i===5)await shot('galeria-acampamento');
   }
   await page.goto(url);await start('warrior');
   await ev("GameSettings.setCombatFx({reduzirMovimento:true,reduzirFlashes:true});true");
   await page.waitForTimeout(320);
   assert.ok(await ev("MXWorld.cfg.motion&&!MXWorld.cfg.flash&&document.body.classList.contains('rv-still')"));
   const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
   phone.on('pageerror',e=>errors.push(e.message));
   await phone.route('https://**/*',r=>r.abort());
   await phone.goto(url+'?lab=1&bioma=forest');
   await phone.waitForSelector('#lab-start',{state:'attached'});
   await phone.evaluate(()=>{document.querySelector('#mx-lab').open=true});
   await phone.selectOption('#lab-class','necromancer');
   await phone.click('#lab-start');
   await phone.evaluate(()=>{document.querySelector('#mx-lab').style.display='none'});
   for(const [width,height,name] of [[390,844,'vertical'],[844,390,'horizontal']]){
     await phone.setViewportSize({width,height});await phone.waitForTimeout(370);
     const layout=await phone.evaluate(()=>{
       const rect=id=>document.querySelector(id).getBoundingClientRect();
       const top=rect('#ui-top'),souls=rect('#necromancer-resource-hud'),card=rect('#rv-party');
       return {top:top.bottom,souls:souls.top,resources:souls.bottom,hero:card.top};
     });
     assert.ok(layout.souls>=layout.top&&layout.resources<=layout.hero,JSON.stringify(layout));
     await phone.screenshot({path:out+'/'+name+'.jpg',quality:93});
   }
   await phone.close();
   assert.deepEqual(errors,[]);
   console.log('OK · animação, galeria e movimento reduzido');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
