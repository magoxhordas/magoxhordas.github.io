// QA visual e funcional em Chrome, inclusive após descompactar o pacote offline.
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),sharp=require('sharp');
const assert=require('node:assert/strict');
const regions=['crypt','forest','snow','desert','volcano','camp'];
(async()=>{
 const {browser,page,ev,errors,start,url,shot}=await open(false,{viewport:{width:1024,height:768},hasTouch:true});
 const wait=ms=>page.waitForTimeout(ms);
 const report={arenas:[],atlas:[],errors};
 const frames=[];
 page.setDefaultTimeout(9000);
 try{
  await start();
  await page.waitForFunction(()=>!MXLandscape.build(MXWorld).pending);
  for(const [i,id] of regions.slice(0,5).entries()){
   const n=i*5+1;
   await page.evaluate(({n,id})=>{
    resetCampaignMapObjects();wave=n;campaignChaptersShown.add(wave);buildBG(id);
    waveTimer=28000;waveAnnounce=0;spawnTimer=50000;enemies=[];
    player.inv=true;player.invT=1e6;state='playing';MXCamera.snap=true;
   },{n,id});
   await page.waitForFunction(id=>MXWorld.arena===id&&!MXCamera.snap,id);await wait(370);
   assert.equal(await ev("state"),'playing');
   await shot('arena-'+id);
   const result=await page.evaluate(()=>{
    const cv=document.createElement('canvas');cv.width=640;cv.height=480;
    const c=cv.getContext('2d'),w=MXWorld;
    const nonempty=()=>c.getImageData(0,0,640,480).data.some(v=>v>0);
    const stamp=o=>{c.clearRect(0,0,640,480);c.drawImage(MXRegionArt.tile(w.arena,o,0),0,0);return nonempty()};
    const types=['ruin','vault','shrine','rune','torch'].filter(stamp);
    const p={idx:20,x:player.x,y:player.y};MXFootfalls.track([p]);p.x+=21;MXFootfalls.track([p]);
    c.clearRect(0,0,640,480);c.save();MXCamera.apply(c);MXFootfalls.paint(c);c.restore();
    const trace=nonempty();
    w.cfg.motion=true;c.clearRect(0,0,640,480);MXFootfalls.paint(c);
    const silent=!nonempty();w.cfg.motion=false;
    const zone={x:120,y:125,radius:39,phase:5-w.elapsed};
    MXFootfalls.trap(c,zone);const warning=cv.toDataURL();
    zone.hot=true;c.clearRect(0,0,640,480);MXFootfalls.trap(c,zone);
    return {id:w.arena,types,trace,silent,hot:warning!==cv.toDataURL(),size:[w.w,w.h],
      hero:MXCamera.visible(player),traps:w.zones.length,objects:w.props.length};
   });
   report.arenas.push(result);
   assert.ok(result.trace&&result.silent&&result.hot&&result.hero&&result.types.length===5,JSON.stringify(result));
   if(!process.argv.includes('--quick')){
    if(i===0)await ev('MXWorld.cfg.shake=false;true');
    for(let j=0;j<11;j++){
     if(j===3)await page.keyboard.down('d');
     if(j===6)await page.keyboard.up('d');
     const data=await page.screenshot({type:'jpeg',quality:90});
     frames.push(await sharp(data).resize(544,408).removeAlpha().raw().toBuffer());
     await wait(82);
    }
    assert.ok(!frames.at(-1).equals(frames.at(-11)));
   }
   await page.evaluate(()=>{
    const o=MXWorld.props.find(p=>p.type==='ruin');
    if(!o)throw Error('Ruína ausente');
    const before=player._rvDash;
    for(const k of [1,2]){
     Object.assign(player,{x:o.x,y:o.y,_rvDash:9999+k});
     MXCombat.dash(player);
     if(k===1&&(o.dead||o.hp!==1))throw Error('Primeiro impacto');
    }
    player._rvDash=before;
    if(!o.dead||o.hp!==0)throw Error('Segundo impacto');
   });
  }
  console.log('Cinco arenas, objetos, rastros, esquiva e avisos OK');
  await page.goto(url+'?capitulos=4');
  await page.waitForFunction(()=>document.querySelector('#campaign-chapter-screen.active')?.dataset.chapter==='4');
  await wait(2710);
  assert.equal(await ev('document.querySelector("#cross-heading").ariaLabel'),'O Cemitério dos Dragões');
  await shot('capitulo-iv');
  await page.setViewportSize({width:390,height:844});await wait(420);await shot('capitulo-iv-toque');
  await page.setViewportSize({width:1024,height:768});
  await page.goto(new URL('Ver-Mapas.html',url).href);
  await page.waitForURL('**/index.html?mapas=1*');
  await page.locator('#mx-atlas canvas').waitFor();
  for(const [i,id] of regions.entries()){
   if(i>0)await page.keyboard.press('ArrowRight');
   await wait(340);
   assert.equal(await ev('location.hash'),'#'+id);
   const link=await page.locator('#ma-enter').getAttribute('href');
   assert.ok(link.endsWith('lab=1&bioma='+id));
   report.atlas.push(id);
   await shot('atlas-'+id);
  }
  for(const [width,height] of [[390,844],[844,390]]){
   await page.setViewportSize({width,height});
   await page.locator('#mx-atlas nav button').nth(3).tap();await wait(310);
   const box=await page.locator('#mx-atlas canvas').boundingBox();
   assert.ok(box.width>250&&box.x>=0&&box.x+box.width<=width,JSON.stringify(box));
   await shot('toque-'+width);
  }
  await page.locator('#ma-enter').tap();await page.waitForFunction(()=>globalThis.MXLab&&state==='playing'&&MXWorld.arena==='desert');
  await wait(620);await shot('explorar');
  assert.equal(await ev("wave"),16);
  assert.deepEqual(errors,[]);
  console.log('Atlas offline, toque e exploração OK');
  if(frames.length){
   await sharp(Buffer.concat(frames),{raw:{width:544,height:408*frames.length,pageHeight:408,channels:3}})
    .gif({loop:0,delay:156,colours:192}).toFile(out+'/regioes.gif');
   assert.equal((await sharp(out+'/regioes.gif').metadata()).pages,55);
   console.log('55 quadros capturados nas arenas');
  }
 }finally{
  fs.writeFileSync(out+'/regioes.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
