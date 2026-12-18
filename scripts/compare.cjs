const {open,out}=require('./browser.cjs'),fs=require('fs');
(async()=>{
 const original=process.argv.includes('--original'), tag=original?'original':'reforged';
 const {browser,page,errors,ev,shot,start}=await open(original);
 try {
 await page.waitForTimeout(1200);await shot(tag+'-menu');
 await start(); await page.waitForTimeout(1350);
 await ev(`enemies=[]; spawnTimer=5000; for (let [type,x,y] of [['archer_skeleton',204,-42],['shield_orc',112,50],['runner_goblin',-133,-21]]) enemies.push(new Enemy(player.x+x,player.y+y,3,type)); true`);
 await page.waitForTimeout(480);
 console.log(await ev('[state,player.x,player.y,player.hp,canvas.width,canvas.height,currentArena,player.classId]'));
 await shot(tag+'-crypt');
 const results=await ev(`(async()=>{
 const results=[];let draws=0, seed=912;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{draws++;return draw(...a)};
 player.takeDmg=()=>{};player.atkTimer=1e8;spawnTimer=1e8;waveTimer=1e8;
 for(let count of [50,100,250,500,1000]){
 enemies=[];parts=[];projs=[];
 for(let i=0;i<count;i++) enemies.push(new Enemy(player.x-215+rand()*430,player.y-85+rand()*170,1,'runner_goblin'));
 const times=[];let last=0;
 for(let i=0;i<210;i++){const ts=await new Promise(requestAnimationFrame);if(i===29)draws=0;if(i>=30)times.push(ts-last);last=ts;}
 times.sort((a,b)=>a-b);
 results.push({count,frames:times.length,ms:times.reduce((a,b)=>a+b,0)/times.length,p95:times[170],p99:times[178],max:times.at(-1),drawImage:draws/times.length,MB:performance.memory?.usedJSHeapSize/1048576,state,alive:enemies.length,parts:parts.length,shots:projs.length});
 }return results})()`);
 console.log(results);
 fs.writeFileSync(out+'/'+tag+'.json',JSON.stringify({browser:browser.version(),results,errors:errors.slice(0,4)},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});