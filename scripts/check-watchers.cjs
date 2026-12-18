// Cenas I e II na campanha offline. A prévia é capturada diretamente da tela do jogo.
const {open,out,root}=require('./browser.cjs'),sharp=require('sharp');
const assert=require('node:assert/strict'),fs=require('node:fs');
const quick=process.argv.includes('--quick');
const wide={width:1366,height:768},arena={width:1024,height:768};
const frames=[],report={chapters:[],arenas:[]};
async function brightness(path){
 const pixels=await sharp(path).extract({left:140,top:382,width:735,height:215}).greyscale().raw().toBuffer();
 return +(pixels.reduce((s,n)=>s+n,0)/pixels.length).toFixed(1);
}
(async()=>{
 const {browser,page,url,shot,start,ev,errors}=await open(false,{viewport:wide,hasTouch:true});
 const wait=t=>page.waitForTimeout(t);
 const clip=async()=>{
  if(quick)return;
  for(let j=0;j<13;j++){
   const img=await page.screenshot({type:'jpeg',quality:93});
   frames.push(await sharp(img).resize(608,456).removeAlpha().raw().toBuffer());
   await wait(102);
  }
 };
 try{
  page.setDefaultTimeout(9500);
  report.browser=browser.version();
  for(const [i,id] of ['crypt','forest'].entries()){
   const title=i?'A Teia Ancestral':'O Castelo dos Mortos';
   await page.setViewportSize(wide);
   await page.goto(url+'?capitulos='+(i+1));
   await page.locator('.cross-gallery.active').waitFor();
   await wait(quick?790:2400);
   assert.equal(await ev("document.querySelector('#cross-heading').ariaLabel"),title);
   await shot('capa-'+id);
   await page.setViewportSize({width:390,height:844});await wait(420);
   const text=await page.locator('.cross-copy').boundingBox();
   const nav=await page.locator('.cross-controls').boundingBox();
   assert.ok(text.x>=0&&text.x+text.width<=390&&text.y+text.height<=nav.y);
   await shot('toque-'+id);
   report.chapters.push(title);
   await page.setViewportSize(arena);
   if(!quick){
    await page.locator('.cross-repeat').click();
    await wait(1830);await clip();
   }
   await page.goto(url);await start();
   await page.evaluate(({i,id})=>{
    wave=1+5*i;campaignChaptersShown.add(wave);resetCampaignMapObjects();buildBG(id);
    waveTimer=31000;waveAnnounce=0;spawnTimer=50000;enemies=[];state='playing';
    MXWorld.cfg.flash=false;MXCamera.snap=true;
   },{i,id});
   await page.waitForFunction(id=>MXWorld.arena===id&&!MXCamera.snap,id);await wait(420);
   assert.equal(await ev("state"),'playing');
   await shot('arena-'+id);
   const data=await page.evaluate(()=>{
    const w=MXWorld,features=MXLandscape.build(w).motion;
    const surface=document.createElement('canvas');surface.width=480;surface.height=200;
    const c=surface.getContext('2d');
    function draw(fn){
     c.clearRect(0,0,480,200);
     fn();
     return surface.toDataURL();
    }
    const look=dx=>MXWilds.gaze(player.x-dx,player.y,0,false);
    const eyes=(t,d)=>draw(()=>MXWilds.eyes(c,160,80,t,1,look(d),0,()=>{}));
    const castle=t=>draw(()=>MXWilds.haunt(c,t,240,10,false,()=>{},1));
    const gaze=eyes(0,-99)!==eyes(0,99),blink=eyes(0,0)!==eyes(2.7,0);
    const moving=castle(.32)!==castle(2.51);
    w.cfg.motion=true;
    const still=eyes(0,-99)===eyes(2.7,99);
    w.cfg.motion=false;
    return {id:w.arena,trees:features.filter(o=>o.kind==='eyes').length,
     spires:features.filter(o=>o.kind==='spire').length,gaze,blink,moving,still,
     visible:MXCamera.visible(player),bounds:w.bounds};
   });
   assert.ok(data.visible&&data.gaze&&data.blink&&data.moving&&data.still);
   assert.ok(i?data.trees>=4:data.spires>=2);
   report.arenas.push(data);
   if(i){
    const before=root+'/docs/evidence/0.1.11/arena-forest.jpg';
    if(fs.existsSync(before)){
     const old=await brightness(before),current=await brightness(out+'/arena-forest.jpg');
     report.ground={old,current};assert.ok(current>old);
    }
   }
   await clip();
   // Mesmos tipos do sorteio normal das ondas 1 e 6, em posições controladas.
   await page.evaluate(i=>{
    const types=i?['corrupt_ent','shroom','spitting_spider','hungry_wolf']:Array(4).fill('runner_goblin');
    const points=[[-175,-62],[182,-57],[-90,45],[102,39]];
    for(const [n,[x,y]] of points.entries()){
     enemies.push(new Enemy(player.x+x,player.y+y,wave,types[n]));
    }
   },i);
   await wait(350);
   assert.ok(await ev("enemies.length>=2&&state==='playing'"));
   await shot('combate-'+id);
  }
  if(frames.length){
   const file=out+'/vigias.gif';
   await sharp(Buffer.concat(frames),{raw:{width:608,height:456*frames.length,pageHeight:456,channels:3}})
    .gif({loop:0,delay:165,colours:192}).toFile(file);
   report.frames=(await sharp(file).metadata()).pages;
   assert.equal(report.frames,52);
  }
  assert.deepEqual(errors,[]);
  console.log('Capas, arenas, combate e animações OK',report.ground||'',frames.length);
 }finally{
  report.errors=errors;
  fs.writeFileSync(out+'/vigias.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
