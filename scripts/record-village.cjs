// Grava o palco e os balões da mesma sessão do laboratório, em tempo real.
const sharp=require('sharp'),assert=require('node:assert/strict');
module.exports=async function record(page,out){
  await page.evaluate(async()=>{
    await Promise.all(Object.values(CampVillageArt.atlas).map(img=>img.decode()));
    document.getElementById('mx-lab').style.display='none';
    capturedPets.aurora=true;activePetId='aurora';
    CampV2.village.m.time=54;
  });
  await page.keyboard.press('r');
  await page.waitForFunction('!!CampV2.village.m.round',null,{timeout:12000});
  const sample=await page.evaluate(async()=>{
    const canvas=document.getElementById('camp2-canvas'),hud=document.getElementById('camp2-hud');
    const cv=document.createElement('canvas'),c=cv.getContext('2d');
    cv.width=686;cv.height=Math.round(686*canvas.height/canvas.width);
    const frames=[],v=CampV2.village;
    let prev=0;
    await new Promise(resolve=>{
      const start=performance.now();
      const snap=now=>{
        const ms=now-start;
        if(ms-prev>=94){
          c.drawImage(canvas,0,0,cv.width,cv.height);
          c.drawImage(hud,0,0,cv.width,cv.height);
          frames.push({image:cv.toDataURL().split(',')[1],delay:Math.round((ms-prev)/10)*10});
          prev=ms;
        }
        if(ms<14500&&(!v.m.round?.ready||v.m.time-v.m.round.ready<6.4))requestAnimationFrame(snap);
        else resolve();
      };
      requestAnimationFrame(snap);
    });
    return {frames,ready:!!v.m.round?.ready};
  });
  assert.ok(sample.frames.length>=12&&sample.ready,'A reunião não chegou à primeira fala');
  await page.screenshot({path:out+'/roda.jpg',quality:93});
  const buffers=[];
  let info;
  for(const f of sample.frames){
    const data=await sharp(Buffer.from(f.image,'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    buffers.push(data.data);info=data.info;
  }
  const {width,height,channels}=info;
  const dest=out+'/vila.gif';
  await sharp(Buffer.concat(buffers),{raw:{width,height:height*buffers.length,pageHeight:height,channels}})
    .gif({delay:sample.frames.map(f=>f.delay),loop:0,dither:0,effort:2}).toFile(dest);
  assert.equal((await sharp(dest,{animated:true}).metadata()).pages,sample.frames.length);
  console.log('Gravação da roda',sample.frames.length,'quadros');
};
