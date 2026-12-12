// Recorded in the browser with the game loop running. Isolated, controlled wave 5.
process.env.MXH_EVIDENCE ||= '0.1.3';
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const {once}=require('node:events');
async function save(frames,name,width,height){
 const raw=[];
 for(const f of frames)raw.push(await sharp(Buffer.from(f.png,'base64')).ensureAlpha().raw().toBuffer());
 const file=out+'/'+name+'.gif';
 await sharp(Buffer.concat(raw),{raw:{width,height:height*raw.length,pageHeight:height,channels:4}})
   .gif({delay:frames.map(f=>f.delay),loop:0,dither:0,effort:3}).toFile(file);
 assert.equal((await sharp(file,{animated:true}).metadata()).pages,raw.length);
}
(async()=>{
 const server=require('./serve.cjs')(0);await once(server,'listening');
 const {browser,page,ev,start,shot,errors}=await open();
 try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await start('archer');
   await ev('wave=5;campaignObjectives.startWave(5);true');
   await page.waitForFunction('bossMajor && MXCamera.visible(bossMajor,15)',null,{timeout:9000});
   await page.waitForTimeout(1050);
   const run=await page.evaluate(async()=>{
     const cv=document.createElement('canvas');cv.width=512;cv.height=384;
     const c=cv.getContext('2d'),frames=[],seen=new Set();
     let fired=false,dashed=false,prev=0;
     const start=performance.now();
     await new Promise(resolve=>{
       function capture(now){
         const ms=now-start;
         if(!fired&&ms>600){bossMajor.takeDmg(1e6);fired=true}
         if(!dashed&&ms>2350){triggerDash(player);dashed=true}
         if(ms-prev>60||MXAnimation.pose(player).state==='dash'){
           const hero=MXAnimation.pose(player);
           seen.add(hero.state);
           if(hero.land)seen.add('landing');
           if(hero.recover)seen.add('recovery');
           if(hero.prepare)seen.add('anticipation');
           if(bossMajor?.resurrectAnim>0)seen.add('resurrection');
           c.drawImage(canvas,0,0,cv.width,cv.height);
           frames.push({delay:Math.max(40,Math.round((ms-prev)/10)*10),png:cv.toDataURL().split(',')[1]});prev=ms;
         }
         if(ms<4400)requestAnimationFrame(capture);else resolve();
       }
       requestAnimationFrame(capture);
     });
     return {seen:[...seen],frames};
   });
   await shot('duelo');
   console.log(run.seen,run.frames.length);
   assert.ok(run.seen.includes('resurrection')&&run.seen.includes('dash')&&run.seen.includes('landing'));
   await ev("state='paused';true");
   const series=await page.evaluate(()=>{
     const cv=document.createElement('canvas');cv.width=780;cv.height=436;
     const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
     const boxes=[BossSkeletonKing,BossAracne,BossFrostBehemoth,BossSandworm,BossBalrog,BossBrute].map(T=>new T(5));
     const labels=['Rei Cadáver','Aracne Ancestral','Gigante de Gelo','Verme Devorador','Balrog','Brutamontes'];
     const colors=['#382340','#301836','#1c3457','#523229','#4f2121','#26362b'];
     const frames=[];
     for(let i=0;i<54;i++){
       const u=i/54;
       for(const [j,b] of boxes.entries()){
         b.x=160;b.y=155;b.dir='down';MXWorld.elapsed=6+u;
         Object.assign(b,[{resurrectAnim:1200*(1-u)},{isConing:true,coneDur:700*(1-u),coneAngle:1.57},
           {eruptionAnim:2200*(1-u),shieldActive:false,shieldAnim:0},{acidAnim:620*(1-u)},
           {lavaAnim:900*(1-u)},{rockWind:650*(1-u)}][j]);
         ctx.save();ctx.resetTransform();ctx.clearRect(0,0,320,300);desenharChefe(b,i*36);ctx.restore();
         const x=j%3*260,y=Math.floor(j/3)*218;
         c.fillStyle='#0e0a14';c.fillRect(x,y,260,218);
         const grad=c.createRadialGradient(x+130,y+92,10,x+130,y+92,146);
         grad.addColorStop(0,colors[j]);grad.addColorStop(1,'#140e1a');c.fillStyle=grad;c.fillRect(x+2,y+2,256,214);
         c.drawImage(canvas,32,12,256,200,x+13,y+2,234,184);
         c.fillStyle='#f4d496';c.textAlign='center';c.font='bold 16px Georgia';c.fillText(labels[j],x+130,y+204);
         if(b.x!==160||b.y!==155||b.hp!==b.maxHp)throw Error(labels[j]);
       }
       frames.push({png:cv.toDataURL().split(',')[1],delay:50});
     }
     return frames;
   });
   await save(series,'chefes',780,436);await save(run.frames,'combate',512,384);
   assert.deepEqual(errors,[]);
   fs.writeFileSync(out+'/choreography.json',JSON.stringify({states:run.seen,combatFrames:run.frames.length,bossFrames:series.length,errors},null,2));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
