// Export a short comparison reel from live game renderers (Chrome, Playwright, Sharp).
process.env.MXH_EVIDENCE ||= '0.1.3';
const {open,out}=require('./browser.cjs'),{once}=require('node:events');
const sharp=require('sharp'),fs=require('node:fs');
(async()=>{
 const server=require('./serve.cjs')(0);await once(server,'listening');
 const {browser,ev,page,errors}=await open();
 const width=880,height=256,count=100,delay=60;
 try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await page.evaluate(([width,height])=>{
     const cv=document.createElement('canvas');cv.width=width;cv.height=height;
     const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
     const classes=['mage','archer','warrior','necromancer','viking'];
     const maps=Object.keys(MXWorld.names).map((key,i)=>{
       MXWorld.configure(key,CAMPAIGN_ARENA_BOUNDS[key],4,761);
       MXAnimation.camp(c,classes[i],'down',false,0,0,false,0);
       return {map:MXLandscape.build(MXWorld),world:{...MXWorld}};
     });
     window.reel=t=>{
       c.fillStyle='#100c18';c.fillRect(0,0,width,height);
       for(let i=0;i<5;i++){
         const {map,world}=maps[i],id=classes[i],x=88+176*i;
         for(const k of ['arena','origin','bounds','w','h'])MXWorld[k]=world[k];
         c.save();c.beginPath();c.rect(x-86,2,172,218);c.clip();
         c.save();c.translate(x-world.w/2,-world.bounds.t+119);
         c.drawImage(map.surface,0,0,map.surface.width*2,map.surface.height*2);
         MXLife.land(c,t,map,true,()=>{});
         for(const v of map.sparks)if(v.kind==='flame')MXLandscape.fire(c,v.x,v.y,t,v.phase,map.theme.flame,.85);
         MXLandscape.weather(c,t,true);
         c.restore();
         c.fillStyle='#130d2470';c.fillRect(x-86,2,172,218);
         const n=t/60,walk=n<14||n>=77&&n<92,dash=n>=54&&n<61;
         const prep=n>=14&&n<20,atk=n>=20&&n<31,hurt=n>=40&&n<47;
         const recover=n>=31&&n<37,land=n>=61&&n<67;
         const pos=n<14?14-n:n<54?0:n<61?-(n-54)*3:n<77?-21:Math.min(14,-21+(n-77)*2.4);
         const p={classId:id,x:0,y:-14,_dashVx:-800,_dashVy:0,isCasting:atk,lastAngle:Math.PI};
         const q={state:dash?'dash':walk?'walk':hurt?'hurt':atk?'attack':prep?'prepare':recover?'recover':land?'land':'idle',frame:Math.floor(n*.5)%6,
           age:dash?(n-54)*.02:hurt?(n-40)*.023:prep?(n-14)*.023:recover?(n-31)*.0195:land?(n-61)*.03:t*.001};
         c.translate(x+pos,195);c.scale(2.12,2.12);
         c.fillStyle='#0a0915b0';c.beginPath();c.ellipse(0,0,16,4,0,0,6.29);c.fill();
         if(!MXAnimation.draw(c,p,0,q,t,n>=77&&walk,n<37||n>=50&&n<92?'side':'down',atk?(n-20)/11:0))throw Error('Atlas '+id);
         c.restore();
         c.fillStyle=MXAnimation.colors[id];c.fillRect(x-86,219,172,2);
         c.fillStyle='#f4d496';c.font='bold 15px Georgia';c.textAlign='center';c.fillText(CLASS_DEFS[id].name.toUpperCase(),x,243);
       }
       return cv.toDataURL().split(',')[1];
     };
   },[width,height]);
   await page.waitForLoadState('networkidle');
   const frames=[];
   for(let i=0;i<count;i++){
     const png=Buffer.from(await ev('reel('+i*delay+')'),'base64');
     if([18,26,43,57,62].includes(i))fs.writeFileSync(out+'/pose-'+i+'.png',png);
     frames.push(await sharp(png).ensureAlpha().raw().toBuffer());
   }
   if(errors.length)throw Error(errors[0]);
   const file=out+'/classes.gif';
   await sharp(Buffer.concat(frames),{raw:{width,height:height*count,pageHeight:height,channels:4}})
     .gif({delay:Array(count).fill(delay),loop:0,dither:0,effort:3}).toFile(file);
   const meta=await sharp(file,{animated:true}).metadata();
   if(meta.pages!==count||meta.delay.some(v=>v!==delay))throw Error('Frame count');
   console.log(meta.pages,meta.width,meta.pageHeight,meta.delay.reduce((a,b)=>a+b,0));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
