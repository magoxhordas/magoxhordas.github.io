// Only keyboard input after class selection. No timer edits, boosted items or immunity.
const {open,out}=require('./browser.cjs'),fs=require('node:fs');
(async()=>{
 const {browser,page,start,ev,errors,shot}=await open();
 const samples=[];
 try{
   await start('mage');
   let prev='';
   for(let i=0;i<=88;i++){
     const info=await ev(`({time:+MXWorld.elapsed.toFixed(2),wave,state,kills,hp:player.hp,x:Math.round(player.x),y:Math.round(player.y),enemies:enemies.length})`);
     if(i%4===0||info.state!=='playing')samples.push(info);
     if(info.state!=='playing')break;
     const key=info.x<484?'d':info.x>720?'a':prev||'d';
     if(prev!==key){if(prev)await page.keyboard.up(prev);await page.keyboard.down(key);prev=key}
     if(i%11===9)await page.keyboard.press('Shift');
     if(i===40)await shot('first-wave');
     await page.waitForTimeout(500);
   }
   if(prev)await page.keyboard.up(prev);
   console.log(samples.at(-1),errors);
   if(!samples.at(-1).kills||errors.length)process.exitCode=1;
 }finally{fs.writeFileSync(out+'/first-wave.json',JSON.stringify({samples,errors:errors.slice(0,6)},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
