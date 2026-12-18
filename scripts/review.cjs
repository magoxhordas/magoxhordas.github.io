const {open,root,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const {browser,page,url,shot,errors}=await open();
 const result={};
 try{
   await page.goto(url+'?lab=1');
   await page.waitForSelector('#lab-start',{timeout:5000});await page.check('#lab-god');
   await page.click('#lab-start');await page.check('#lab-collision');await page.check('#lab-grid');
   await page.click('#lab-equip');await page.click('#lab-spawn');await page.waitForTimeout(480);await shot('lab');
   result.lab=await page.locator('#mx-lab output').innerText();
   await page.goto(pathToFileURL(path.join(root,'docs/comparativo.html')).href);
   await page.locator('[data-view=menu]').click();await page.click('[data-pos="100"]');
   await page.waitForFunction(()=>document.querySelector('#old').src.endsWith('menu.jpg')&&document.querySelector('input').value==='100');
   await page.click('[data-view=crypt]');await page.click('[data-pos="50"]');
   await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})));
   result.images=await page.locator('img').count();assert.equal(result.images,17);
   await page.setViewportSize({width:390,height:844});
   result.width=await page.evaluate(()=>document.body.scrollWidth);assert.ok(result.width<=390);
   assert.deepEqual(errors,[]);
   console.log(result);
   fs.writeFileSync(out+'/review.json',JSON.stringify({...result,errors},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
