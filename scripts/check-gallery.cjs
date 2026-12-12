const {open,root}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
 const {browser,page,ev,errors}=await open();
 const directory=path.join(root,'docs/evidence'),server=require('./serve.cjs')(0);
 await require('events').once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/',tours=[];
 try{
   page.setDefaultTimeout(15000);
   await page.goto(url+'?mapas=1#forest');await page.waitForSelector('#mx-atlas[open] canvas');
   await page.waitForTimeout(400);
   await page.screenshot({path:directory+'/map-gallery.jpg',quality:94});
   await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#mx-atlas h1').innerText(),'Castelo Congelado');
   const keys=['crypt','forest','snow','desert','volcano','camp'];
   for(const [i,key] of keys.entries()){
     if(i)await page.goto(url+'?mapas=1');
     await page.locator('#mx-atlas nav button').nth(i).click();
     if(i===5){
       await page.setViewportSize({width:390,height:844});
       await page.waitForTimeout(300);
       assert(await ev('document.querySelector("#mx-atlas").scrollWidth<=390'));
       await page.setViewportSize({width:1280,height:800});
     }
     assert.ok((await page.locator('#ma-enter').getAttribute('href')).endsWith('bioma='+key));
     await page.locator('#ma-enter').click();
     await page.waitForFunction(k=>window.MXLab&&(k==='camp'?CampV2.S.ativo:MXWorld.arena===k&&state==='playing'),key);
     await page.waitForTimeout(450);
     if(i===1)await page.screenshot({path:directory+'/map-tour.jpg',quality:94});
     assert.ok(await ev('!document.querySelector("#mx-lab").open'));
     if(i!==5)assert.ok(await ev('MXLab.invincible()'));
     tours.push([key,await ev('state'),await ev('wave')]);
   }
   assert.deepEqual(errors,[]);console.log(tours);
   fs.writeFileSync(directory+'/gallery.json',JSON.stringify({browser:browser.version(),tours,errors},null,2));
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
