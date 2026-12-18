// Off-game benchmark, same culling, sprite, framebuffer, FX and movement.
const {open,out,root}=require('./browser.cjs'),path=require('node:path'),fs=require('fs');
(async()=>{
 const {browser,page,ev}=await open();const srv=require('./serve.cjs')(0);await require('events').once(srv,'listening');
 try{
 await page.goto('http://127.0.0.1:'+srv.address().port+'/');
 await page.addScriptTag({path:path.join(root,'.bench/node_modules/pixi.js/dist/pixi.min.js')});
 const data=await page.evaluate(async()=>{
   const a=new Image();a.src='assets/heroes/mage/idle_south.png';await a.decode();
   const app=new PIXI.Application();
   await app.init({width:640,height:480,resolution:2,preference:'webgl',autoStart:false,antialias:false,background:0x100d18});
   const gl=app.renderer.gl;if(!gl)throw Error('WebGL indisponível');
   const b=document.createElement('canvas');b.width=1280;b.height=960;
   const c=b.getContext('2d');c.scale(2,2);c.imageSmoothingEnabled=false;
   let calls=0;
   for(const m of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const real=gl[m].bind(gl);gl[m]=(...args)=>{calls++;return real(...args)};
   }
   const glow=document.createElement('canvas');glow.width=glow.height=64;const cc=glow.getContext('2d'),gd=cc.createRadialGradient(32,32,0,32,32,32);gd.addColorStop(0,'#bd70fea0');gd.addColorStop(1,'#bd70fe00');cc.fillStyle=gd;cc.fillRect(0,0,64,64);
   const textures=[PIXI.Texture.from(a),PIXI.Texture.from(glow)];
   textures.forEach(q=>q.source.scaleMode='nearest');
   const stages=[50,100,250,500,1000],results=[];
   const test=document.createElement('div');test.style='position:fixed;inset:0;z-index:99999';document.body.append(test);
   for(const count of stages){
     const n=count+64+32+12;
     const o=Array.from({length:n},(_,i)=>{const k=i<count?0:1;
       const s=new PIXI.Sprite(textures[k]);s.width=s.height=!k?48:i<n-12?7:95;app.stage.addChild(s);return {s,im:k?glow:a,x:i*379%1080-170,y:i*211%590-60}});
     for(const engine of ['canvas','pixi']){
       test.replaceChildren(engine==='canvas'?b:app.canvas);
       let last=0,groups=[],cpu=[],draws=[];
       for(let j=0;j<64;j++){
         const t=await new Promise(requestAnimationFrame);if(j>=12)groups.push(t-last);last=t;
         const t0=performance.now();calls=0;
         if(engine==='canvas'){c.fillStyle='#100d18';c.fillRect(0,0,640,480)}
         for(const ent of o){
           const x=ent.x+Math.floor(Math.cos(j*.07)*28),y=ent.y+Math.floor(Math.sin(j*.07)*18),s=ent.s;
           const live=x<640&&y<480&&x>-s.width&&y>-s.width;
           if(engine==='pixi'){s.visible=live;s.position.set(x,y)}
           else if(live){c.drawImage(ent.im,x,y,s.width,s.width);calls++}
         }
         if(engine==='pixi')app.render();
         if(j>=12){cpu.push(performance.now()-t0);draws.push(calls)}
       }
       const avg=arr=>+(arr.reduce((x,y)=>x+y,0)/arr.length).toFixed(3);
       results.push({count,engine,avgMs:avg(groups),p95:groups.sort((a,b)=>a-b)[49],cpu:avg(cpu),fps:Math.round(1000/avg(groups)),calls:avg(draws)});
     }
     app.stage.removeChildren().forEach(s=>s.destroy());
   }
   app.destroy();return results;
 });
 console.table(data);fs.writeFileSync(out+'/pixi.json',JSON.stringify(data,null,2));
 }finally{srv.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});