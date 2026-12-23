// Exporta os objetos das ruínas. As folhas dos heróis saem de scripts/build-herois.cjs.
// Precisa do servidor em loopback para poder ler o Canvas de volta.
const {open,root}=require('./browser.cjs'),fs=require('fs'),path=require('path');
const out=path.join(root,'assets/atlases');
(async()=>{
 const {browser,page}=await open(),server=require('./serve.cjs')(0);await require('events').once(server,'listening');
 try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   const ruinas=await page.evaluate(()=>MXScene.atlas.toDataURL());
   fs.mkdirSync(out,{recursive:true});
   fs.writeFileSync(path.join(out,'ruins.png'),Buffer.from(ruinas.split(',')[1],'base64'));
   console.log('ruins.png');
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});