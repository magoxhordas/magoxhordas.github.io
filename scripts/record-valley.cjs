// Reproduz o passeio no jogo com acompanhamento da Umbra. Apenas o contexto
// efêmero de navegador do teste recebe um pet desbloqueado.
process.env.MXH_EVIDENCE||='0.1.8';
const {open,out}=require('./browser.cjs'),sharp=require('sharp'),assert=require('node:assert/strict');
(async()=>{
 const {page,browser,ev,errors}=await open(false,{viewport:{width:1010,height:675}});
 const server=require('./serve.cjs')(0);
 try{
   await require('node:events').once(server,'listening');
   await page.goto('http://127.0.0.1:'+server.address().port+'/?acampamento=1');
   await page.waitForFunction('CampV2.S.ativo&&CampV2.village.m.time>.1');
   await ev("capturedPets.umbra=true;activePetId='umbra';Object.assign(CampV2.S,{x:985,y:650});CampV2.village.m.time=143;true");
   await page.waitForFunction("CampV2.S.pet?.id==='umbra'");
   const sample=await page.evaluate(async()=>{
     const {S,village:v}=CampV2;
     const base=document.getElementById('camp2-canvas'),hud=document.getElementById('camp2-hud');
     const cv=document.createElement('canvas'),c=cv.getContext('2d');
     cv.width=base.width;cv.height=base.height;
     const frames=[];let prev=0;
     const stamp=performance.now();
     await new Promise(resolve=>{
       function snap(t){
         const ms=t-stamp;
         if(ms-prev>85){
           c.drawImage(base,0,0);c.drawImage(hud,0,0,cv.width,cv.height);
           frames.push({b:cv.toDataURL().split(',')[1],dt:Math.round((ms-prev)/10)*10});
           if(!prev)v.request('treino');
           prev=ms;
         }
         if(ms>8500||ms>4850&&!v.m.trip)resolve();else requestAnimationFrame(snap);
       }
       requestAnimationFrame(snap);
     });
     return {frames,end:S.alvo?.id};
   });
   assert.equal(sample.end,'treino');assert.deepEqual(errors,[]);
   const frames=[];let info;
   for(const frame of sample.frames){
     const result=await sharp(Buffer.from(frame.b,'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
     frames.push(result.data);info=result.info;
   }
   const {width,height,channels}=info;
   const filename=out+'/vale.gif';
   await sharp(Buffer.concat(frames),{raw:{width,height:height*frames.length,pageHeight:height,channels}})
     .gif({delay:sample.frames.map(f=>f.dt),dither:0,loop:0,effort:2}).toFile(filename);
   assert.equal((await sharp(filename,{animated:true}).metadata()).pages,frames.length);
   console.log('Travessia concluída',frames.length,'quadros');
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
