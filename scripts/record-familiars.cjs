// Os quadros vêm dos mesmos atlas 8 × 11 desenhados pela arena.
const sharp=require('sharp'),assert=require('node:assert/strict');
async function save(file,frames){
  const pixels=[];
  let info;
  for(const f of frames){
    const raw=await sharp(Buffer.from(f.png,'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    info=raw.info;pixels.push(raw.data);
  }
  const {width,height,channels}=info;
  await sharp(Buffer.concat(pixels),{raw:{width,height:height*pixels.length,pageHeight:height,channels}})
    .gif({delay:frames.map(f=>f.delay),loop:0,dither:0,effort:3}).toFile(file);
  assert.equal((await sharp(file,{animated:true}).metadata()).pages,frames.length);
  console.log(file,frames.length);
}
module.exports=async(page,out,base)=>{
  const sheet=await page.evaluate(async()=>{
    await MXFamiliars.ready();
    const cv=document.createElement('canvas');cv.width=1010;cv.height=378;
    const c=cv.getContext('2d'),frames=[];
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const jewel=(x,y,col)=>{rect(x-5,y-1,11,3,col);rect(x-3,y-3,7,7,col);rect(x-1,y-5,3,11,col);rect(x-1,y-1,3,3,'#fffbd3')};
    function label(str,x,y,color,size){
      c.textAlign='center';c.font='bold '+size+'px Georgia';
      c.fillStyle=color;c.fillText(str,x,y,186);
    }
    c.imageSmoothingEnabled=false;
    const rows=[7,0,1,1,2,4,3,6];
    for(let j=0;j<rows.length;j++)for(let q=0;q<8;q++){
      const row=rows[j];
      rect(0,0,1010,378,'#0b091a');
      for(const [i,b] of Object.values(PET_DEFS).entries()){
        const x=105+i*200,col=['#ff7846','#58affe','#92f7ff','#c58cff','#ffcf54'][i];
        rect(x-98,6,196,366,'#28263f');rect(x-97,7,194,364,'#111123');
        c.save();c.beginPath();c.rect(x-96,8,192,361);c.clip();
        const grad=c.createRadialGradient(x,121,0,x,121,126);
        grad.addColorStop(0,col+'55');grad.addColorStop(1,col+'00');
        c.fillStyle=grad;c.fillRect(x-96,8,192,232);
        for(let n=0;n<19;n++){
          const y=194-(n*49+j*8+q)%169;
          rect(x-90+(n*82)%180,y,2,2,col+'78');
        }
        for(const y of [191,319]){
          rect(x-88,y-1,176,2,col+'46');rect(x-58,y-4,116,9,'#080813');
        }
        MXFamiliars.sprite(c,b.id,true,x,191,false,row,q,180);
        rect(x-80,222,160,1,col+'66');jewel(x,222,col);
        label(b.bossName,x,248,'#f7ead8',14);
        MXFamiliars.sprite(c,b.id,false,x,318,false,row,q,84);
        label(b.name.toUpperCase(),x,353,col,19);
        c.restore();
      }
      frames.push({png:cv.toDataURL().split(',')[1],delay:row===7?120:row===1?70:90});
    }
    return frames;
  });
  await save(out+'/pets.gif',sheet);
  await page.goto(base+'?lab=1&duelo=pet_ignis&pet=zefiro');
  await page.waitForFunction('petBoss?.introTimer>0 && petBoss.introTimer<690',null,{timeout:12000});
  const live=await page.evaluate(async()=>{
    const cv=document.createElement('canvas');cv.width=544;cv.height=408;
    const c=cv.getContext('2d'),frames=[],moves=new Set();
    let prev=0,dash=false;
    const start=performance.now();
    await new Promise(resolve=>{
      function snap(now){
        const ms=now-start,a=MXDuels.current(petBoss);
        if(a)moves.add(a.name);
        if(a&&a.time>a.first+40&&!dash){
          keys['d']=true;triggerDash(player);dash=true;
        }
        if(dash&&(!a||a.time>a.first+220))keys['d']=false;
        if(ms-prev>=60){
          c.drawImage(canvas,0,0,cv.width,cv.height);
          frames.push({png:cv.toDataURL().split(',')[1],delay:Math.round((ms-prev)/10)*10});
          prev=ms;
        }
        if(ms<11500&&!(moves.size>=2&&a?.time>a.last+410))requestAnimationFrame(snap);
        else resolve();
      }
      requestAnimationFrame(snap);
    });
    state='paused';
    return {frames,moves:[...moves]};
  });
  assert.ok(live.frames.length>=20&&live.moves.length>=2,JSON.stringify(live.moves));
  await save(out+'/cerbero.gif',live.frames);
};
