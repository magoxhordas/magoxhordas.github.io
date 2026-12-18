// Matched frame counts and simulation steps in both games, no production save access.
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const rows=[];
 for(const touch of [false,true])for(const original of [true,false]){
   const {page,browser,errors,start,ev}=await open(original,touch?{isMobile:true,hasTouch:true,viewport:{width:844,height:390}}:{});
   const cdp=await page.context().newCDPSession(page);
   try{
     await start('mage');await page.waitForTimeout(1200);
     await ev(`cancelAnimationFrame(raf);player.takeDmg=()=>{};player.atkTimer=1e8;spawnTimer=1e8;waveTimer=1e8;
     window.simTs=performance.now();window.paints=0;
     const rawBlit=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{paints++;return rawBlit(...a)};true`);
     for(const count of [50,100,250,500,1000]){
       const sample=await page.evaluate(async n=>{
         let seed=912;
         const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
         enemies=[];projs=[];parts=[];
         for(let i=0;i<n;i++)enemies.push(new Enemy(player.x-215+rng()*430,player.y-85+rng()*170,1,'runner_goblin'));
         const costs=[],times=[];let prior;
         for(let i=0;i<120;i++){
           const ts=await new Promise(requestAnimationFrame);
           if(i===20)paints=0;
           const t0=performance.now();
           loop(simTs+=1000/60);cancelAnimationFrame(raf);
           if(i>=20){costs.push(performance.now()-t0);times.push(ts-prior)}
           prior=ts;
         }
         const avg=a=>a.reduce((a,b)=>a+b,0)/a.length;
         return {count:n,alive:enemies.length,state,frames:costs.length,fps:+(1000/avg(times)).toFixed(1),ms:+avg(times).toFixed(2),
           mainMs:+avg(costs).toFixed(3),mainP95:+costs.sort((a,b)=>a-b)[94].toFixed(2),drawImage:paints/costs.length};
       },count);
       assert.equal(sample.state,'playing');assert.equal(sample.alive,count);
       await cdp.send('HeapProfiler.collectGarbage');
       const mem=await cdp.send('Runtime.getHeapUsage');
       const row={mode:original?'original':'reforged',touch,...sample,heapMiB:+(mem.usedSize/1048576).toFixed(2)};
       rows.push(row);console.log(row.mode,row.touch,count,row.fps,row.mainMs,row.heapMiB);
     }
     assert.deepEqual(errors,[]);
   }finally{await browser.close()}
 }
 fs.writeFileSync(out+'/frame-cost.json',JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
