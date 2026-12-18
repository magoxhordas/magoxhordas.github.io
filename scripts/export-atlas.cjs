// Offline export of the authored pixel layers and gameplay walk cycles.
// Same-origin loopback is required for Canvas readback of the project's PNGs.
const {open,root}=require('./browser.cjs'),fs=require('fs'),path=require('path');
const out=path.join(root,'assets/atlases');
(async()=>{
 const {browser,page}=await open(),server=require('./serve.cjs')(0);await require('events').once(server,'listening');
 try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   const result=await page.evaluate(async()=>{
     const files={'ruins':MXScene.atlas.toDataURL()},manifest={};
     for(const [classId,set] of Object.entries(HERO_IMG_SETS)){
       const cell=classId==='mage'?64:80,feet=cell-9;
       const a=document.createElement('canvas');a.width=cell*9;a.height=cell*9;
       const c=a.getContext('2d');c.imageSmoothingEnabled=false;
       let row=0;manifest[classId]={cell,feet,clips:{}};
       for(const dir of ['down','up','side'])for(const state of ['idle','walk','atk']){
         const frames=state==='idle'?Array(6).fill(set[dir].idle):set[dir][state];
         manifest[classId].clips[dir+'_'+state]={row,count:frames.length};
         for(const [i,file] of frames.entries()){
           const im=new Image();im.src=set.base+file;await im.decode();
           const p={classId,x:cell/2,dir:dir==='side'?'left':dir,isCasting:state==='atk'};
           const pose={state,frame:i},time=i*2*Math.PI/frames.length/.007;
           c.save();c.translate(i*cell,row*cell);
           c.beginPath();c.rect(0,0,cell,cell);c.clip();
           MXAnimation.mantle(c,p,feet,pose,time,false,false);
           c.drawImage(im,cell/2-set.frame/2,feet-set.feet);
           MXAnimation.mantle(c,p,feet,pose,time,false,true);c.restore();
         }
         row++;
       }
       files[classId]=a.toDataURL();
     }
     return {files,manifest};
   });
   fs.mkdirSync(out,{recursive:true});
   for(const [name,url] of Object.entries(result.files))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
   fs.writeFileSync(path.join(out,'heroes.js'),'window.MXAtlas='+JSON.stringify(result.manifest,null,2)+';\n');
   console.log(Object.keys(result.files));
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});