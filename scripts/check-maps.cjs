// Run in a clean profile. Capture the five terrain caches and their in-game views.
const {open,root}=require('./browser.cjs'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const out=path.join(root,'docs/evidence',process.env.MXH_EVIDENCE||'');
const save=(file,data)=>fs.writeFileSync(path.join(out,file+'.png'),Buffer.from(data.split(',')[1],'base64'));
const old=process.argv.includes('--previous');
(async()=>{
 const {browser,page,start,errors,ev}=await open();
 const srv=require('./serve.cjs')(0);await require('events').once(srv,'listening');
 const report={browser:browser.version(),maps:[],camp:{},errors},failed=[];
 try{
   const url=old?require('url').pathToFileURL(path.join(root,'dist/mago-x-hordas-reforged/index.html')).href:'http://127.0.0.1:'+srv.address().port+'/';
   page.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1')&&!r.url().endsWith('favicon.ico'))failed.push(r.url())});
   await page.goto(url);await page.waitForTimeout(450);
   const shot=file=>page.screenshot({path:path.join(out,(old?'before-':'map-')+file+'.jpg'),quality:94});
   await page.locator('#mp-menu button').nth(2).click();await page.waitForTimeout(330);await shot('camp');
   if(!old){
     assert.equal(await ev("CampV2.S.alvo.id"),'portal');
     const before=await ev('CampV2.S.y');
     await page.keyboard.down('w');await page.waitForTimeout(240);await page.keyboard.up('w');assert.ok(await ev('CampV2.S.y')<before);
     save('camp-full',await ev('MXCampArt.build().toDataURL()'));
     const beds=await ev('CampV2.CANTEIROS');assert.equal(beds.length,13);report.camp.beds=[];
     for(const bed of beds){
       const x=Math.round((bed.fx+bed.fw*.67)*1447),y=Math.round((bed.fy+bed.fh*.5)*1087)-6;
       await ev('Object.assign(CampV2.S,{x:'+x+',y:'+y+'});true');
       await page.waitForFunction(i=>CampV2.S.canteiro?.idx===i,bed.idx,{timeout:1800});
       report.camp.beds.push(bed.idx);
     }
     await shot('garden');
     for(const [title,x,y] of [['lago',981,270],['cozinha',269,582],['merlin',1208,647],['oficina',316,980],['santuario',992,826],['fogueira',764,617],['portal',719,826]]){
       await ev('Object.assign(CampV2.S,{x:'+x+',y:'+y+'});true');
       await page.waitForFunction(t=>CampV2.S.alvo?.id===t,title,{timeout:2000});
       report.camp[title]=true;
       if(title==='lago'||title==='fogueira')await shot(title==='lago'?'pier':'fire');
     }
     await page.reload();await page.locator('#mp-menu button').nth(4).click();await page.locator('[data-settings-tab=video]').click();
     await page.check('#rv-classicCamp');await page.reload();
     assert.ok(await ev('MXWorld.cfg.classicCamp'));await page.locator('#mp-menu button').nth(2).click();
     await page.waitForTimeout(330);assert.equal(await ev('CampV2.S.alvo.id'),'portal');report.camp.classic=true;
   }
   await page.reload();await start();await page.waitForTimeout(500);
   const names=['crypt','forest','snow','desert','volcano'];
   for(const [i,id] of names.entries()){
     const wave=1+i*5;
     await ev(`resetCampaignMapObjects();wave=${wave};campaignChaptersShown.add(wave);buildBG('${id}');waveTimer=28000;waveAnnounce=0;spawnTimer=50000;enemies=[];player.inv=true;player.invT=1e6;state='playing';true`);
     await page.waitForTimeout(460);assert.equal(await ev('state'),'playing');await shot(id);
     if(old)continue;
     assert.equal(await ev('MXWorld.arena'),id);
     const samples=await page.evaluate(id=>{
       const w=MXWorld;
       const results=[];
       const signature=a=>{
         const data=a.getContext('2d').getImageData(0,0,a.width,a.height).data;
         let hash=0,black=0;
         for(let n=0;n<data.length;n+=4){if(!data[n]&&!data[n+1]&&!data[n+2])black++;
           hash=(Math.imul(hash,31)+data[n]+data[n+1]*3+data[n+2]*17)>>>0}
         return {hash,black};
       };
       for(const area of [2,4,6,9]){
         const test=Object.create(w);test.configure(id,CAMPAIGN_ARENA_BOUNDS[id],area,761);
         const initial=JSON.stringify([test.props,test.bounds,test.zones]);
         const t=performance.now(),a=MXLandscape.build(test),ms=performance.now()-t;
         const info=signature(a.surface),b=MXLandscape.build(test);
         const same=info.hash===signature(b.surface).hash;
         const stable=initial===JSON.stringify([test.props,test.bounds,test.zones]);
         test.configure(id,CAMPAIGN_ARENA_BOUNDS[id],area,42);
         const different=signature(MXLandscape.build(test).surface).hash!==info.hash;
         results.push({id,area,stable,same,different,ms:+ms.toFixed(2),...info,lights:a.lights.length,
           width:a.surface.width,height:a.surface.height,coverage:a.surface.width*2>=test.w&&a.surface.height*2>=test.h+56});
       }
       return results;
     },id);
     for(const v of samples)assert.ok(v.coverage&&v.stable&&v.same&&v.different&&v.black===0,JSON.stringify(v));
     report.maps.push(...samples);
     save('wide-'+id,await ev(`(()=>{const a=document.createElement('canvas');a.width=MXWorld.w;a.height=MXWorld.h+56;
       const c=a.getContext('2d'),camera=MXCamera.visible;MXCamera.visible=()=>true;
       try{MXScene.floor(c,4123);for(const o of MXScene.objects(c,4123))o.fn();return a.toDataURL()}
       finally{MXCamera.visible=camera}})()`));
     await ev("player.x=MXWorld.bounds.l+54;player.y=MXWorld.bounds.b-54;MXCamera.snap=true;true");
     await page.waitForTimeout(320);await shot('edge-'+id);
     await ev("MXWorld.cfg.profile='Baixo';MXWorld.cfg.motion=true;MXWorld.cfg.lights=false;MXWorld.cfg.particles=false;player.x=MXWorld.bounds.r-28;player.y=MXWorld.bounds.t+12;MXCamera.snap=true;true");
     await page.waitForFunction('MXCamera.visible(player)&&!MXCamera.snap',null,{timeout:2200});assert.equal(await ev('state'),'playing');
     await ev("Object.assign(MXWorld.cfg,{profile:'Alto',motion:false,lights:true,particles:true});true");
   }
   assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);
   if(!old){
     fs.writeFileSync(out+'/maps.json',JSON.stringify(report,null,2));
     console.log(report.camp,report.maps.length,'composições',report.maps.filter(r=>r.area===4).map(r=>[r.id,r.ms]));
   }
 }finally{srv.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
