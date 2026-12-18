// Grade de movimentos com simulação fixa e trecho do Modo Chefão em tempo real.
const sharp=require('sharp'),assert=require('node:assert/strict');
async function save(path,frames){
  const pixels=[];
  let info;
  for(const f of frames){
    const raw=await sharp(Buffer.from(f.png,'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    info=raw.info;pixels.push(raw.data);
  }
  const {width,height,channels}=info;
  await sharp(Buffer.concat(pixels),{raw:{width,height:height*pixels.length,pageHeight:height,channels}})
    .gif({delay:frames.map(f=>f.delay),loop:0,dither:0,effort:3}).toFile(path);
  assert.equal((await sharp(path,{animated:true}).metadata()).pages,frames.length);
  console.log(path,frames.length);
}
module.exports=async(page,out)=>{
  await page.waitForFunction('AracneSprites.quadro("hit","left",4)?.naturalWidth>0');
  const frames=await page.evaluate(()=>{
    state='paused';MXWorld.cfg.motion=false;MXWorld.cfg.particles=true;
    const cv=document.createElement('canvas');cv.width=900;cv.height=484;
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    const frames=[],colors=['#432e62','#4b2145','#1f476e','#544226','#551e26','#522c23'];
    const bosses=[BossSkeletonKing,BossAracne,BossFrostBehemoth,BossSandworm,BossBalrog,BossBrute];
    const group=bosses.map(T=>{
      const b=new T(10);
      b.x=345;b.y=525;b.phase=.93;
      if(b.bodySegments)b._resetBodyTrail(0);
      if(b.shieldActive)b.shieldActive=false;
      return b;
    });
    const advance=b=>b.update(.02,506,567);

    player.x=900;player.y=900;player.inv=true;
    for(let j=0;j<2;j++){
      for(const b of group){
        if(j)while(MXDuels.current(b))advance(b);
        // Posicione cada chefe à mesma distância do alvo antes da próxima investida.
        for(let step=0;step<1800;step++){
          b.x=345;b.y=525;
          advance(b);if(MXDuels.current(b))break;
        }
      }
      const names=group.map(b=>MXDuels.current(b).name);
      for(let i=0;i<43;i++){
        for(const [n,b] of group.entries()){
          const time=i*60;
          MXWorld.elapsed=5+time*.001;
          if(i)for(let k=0;k<3;k++)if(MXDuels.current(b))advance(b);
          ctx.save();ctx.resetTransform();ctx.clearRect(0,0,640,480);
          ctx.translate(-220,-340);
          MXDuelFX.ground(ctx,b);desenharChefe(b,time);ctx.restore();
          const X=n%3*300,Y=Math.floor(n/3)*242;
          c.fillStyle='#090611';c.fillRect(X,Y,300,242);
          const grad=c.createRadialGradient(X+134,Y+105,0,X+134,Y+105,186);
          grad.addColorStop(0,colors[n]);grad.addColorStop(1,'#14101f');
          c.fillStyle=grad;c.fillRect(X+2,Y+2,296,238);
          c.drawImage(canvas,0,0,440,318,X+2,Y+2,296,214);
          c.textAlign='center';c.font='bold 15px Georgia';c.fillStyle='#fff2cd';c.fillText(names[n],X+150,Y+231);
        }
        frames.push({png:cv.toDataURL().split(',')[1],delay:60});
      }
    }
    return frames;
  });
  const leaps=await page.evaluate(()=>{
    const cv=document.createElement('canvas');cv.width=796;cv.height=286;
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    const frames=[],bosses=[new BossAracne(10),new BossBrute(12)];
    for(const b of bosses){b.x=320;b.y=490;b.jumpTimer=b.leapTimer=0}
    for(let i=0;i<65;i++){
      for(const [n,b] of bosses.entries()){
        const x=n*398,ms=i*50;
        for(let sub=0;sub<5;sub++){
          const tx=ms<1240?522:ms<2070?320:495;
          b.update(.01,tx,ms<1240?510:480);
        }
        ctx.save();ctx.resetTransform();ctx.clearRect(0,0,640,480);
        ctx.translate(-190,-292);
        MXDuelFX.ground(ctx,b);desenharChefe(b,ms);ctx.restore();
        c.fillStyle='#080610';c.fillRect(x,0,398,286);
        const grad=c.createLinearGradient(0,0,0,286);
        grad.addColorStop(0,n?'#241c15':'#210f30');grad.addColorStop(.71,n?'#5c3e30':'#482952');
        grad.addColorStop(1,'#120e1c');
        c.fillStyle=grad;c.fillRect(x+2,2,394,282);
        c.drawImage(canvas,0,0,465,335,x+2,2,394,255);
        c.textAlign='center';c.fillStyle='#fff0c9';c.font='bold 16px Georgia';
        c.fillText(n?'Brutamontes':'Aracne Ancestral',x+199,273);
      }
      frames.push({png:cv.toDataURL().split(',')[1],delay:50});
    }
    return frames;
  });
  await save(out+'/saltos.gif',leaps);
  await page.goto(page.url()+'?lab=1');await page.waitForSelector('#lab-practice',{timeout:8500});
  await page.selectOption('#lab-class','archer');await page.selectOption('#lab-duel','balrog');
  await page.click('#lab-practice');
  await page.waitForFunction('bossMajor?.type==="boss_balrog"&&player.classId==="archer"&&bossRushMode',null,{timeout:6500});
  await page.waitForFunction('MXDuels.current(bossMajor)?.time>0',null,{timeout:8500});
  const live=await page.evaluate(async()=>{
    const cv=document.createElement('canvas');cv.width=512;cv.height=384;
    const c=cv.getContext('2d'),frames=[];
    let dash=false,prev=0,rest=false,impact=false;
    const start=performance.now();
    await new Promise(resolve=>{
      function snap(now){
        const ms=now-start,a=MXDuels.current(bossMajor);
        if(a&&a.time>a.first-170&&!dash){keys['s']=true;triggerDash(player);dash=true}
        if(a&&a.time>a.first+40)keys['s']=false;
        if(a&&a.time>=a.first)impact=true;
        if(a&&a.time>=a.last)rest=true;
        if(ms-prev>=49){
          c.drawImage(canvas,0,0,cv.width,cv.height);
          frames.push({png:cv.toDataURL().split(',')[1],delay:Math.max(40,Math.round((ms-prev)/10)*10)});
          prev=ms;
        }
        if((a||!rest)&&ms<6000)requestAnimationFrame(snap);else resolve();
      }
      requestAnimationFrame(snap);
    });
    state='paused';
    return {frames,dash,impact,rest};
  });
  assert.ok(live.dash&&live.impact&&live.rest&&live.frames.length>=12);
  await save(out+'/duelo.gif',live.frames);
  await save(out+'/golpes.gif',frames);
};
