const fs=require('fs'),path=require('path');
const catalog={};
for(const folder of ['heroes','enemies','bosses','pets']){
 const base='assets/'+folder;
 for(const item of fs.readdirSync(base,{withFileTypes:true})){
   if(!item.isDirectory())continue;
   const dir=base+'/'+item.name,clips={};
   for(const file of fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.png')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))){
     const name=file.replaceAll('\\','/'),key=name.replace(/(_?\d+)?\.png$/,'').replace(/\/$/,'')||'quadros';
     (clips[key]??=[]).push(name);
   }
   if(Object.keys(clips).length)catalog[dir]=clips;
 }
}
fs.writeFileSync('src/debug/catalog.js','window.MXClips='+JSON.stringify(catalog)+';\n');
console.log(Object.keys(catalog).length,'entidades.',Object.values(catalog).flatMap(Object.values).flat().length,'PNGs');