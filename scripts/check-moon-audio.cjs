// Renderiza o mesmo código Web Audio do jogo sem microfone, dispositivo ou rede.
const {open,out,root}=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const rate=24000;
const themes={menu:'playMenuMusic()',camp:'playCampMusic()',crypt:'playCryptMusic()',forest:'playHauntedForestMusic()',snow:'playFrozenMusic()',desert:'playFossilDesertMusic()',volcano:'playAncientVolcanoMusic()',forge:"reforged('forge')",temple:"playDeityArrival('nival')",boss:"playBossMusic('aracne')"};
function wav(pcm,name){
 const h=Buffer.alloc(44);
 h.write('RIFF');h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);
 h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
 h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);
 h.write('data',36);h.writeUInt32LE(pcm.length,40);
 fs.writeFileSync(out+'/'+name+'.wav',Buffer.concat([h,pcm]));
}
(async()=>{
 const {browser,page}=await open(),report={},mix=[],code=fs.readFileSync(root+'/src/core/audio-system.js','utf8');
 try{
  for(const [name,action] of [...Object.entries(themes),['effects',''],['silent','']]){
   const result=await page.evaluate(async ({name,action,code,rate})=>{
    const duration=name==='menu'?16:name==='silent'?1:5,ctx=new OfflineAudioContext(2,duration*rate,rate);
    // Aciona o agendador até o fim do trecho, com o contexto offline ainda em t=0.
    const pending=[];
    const factory=new Function('window','document','setTimeout','clearTimeout',code+';return Audio');
    const audio=factory({AudioContext:function(){return ctx}},{documentElement:{dataset:{}}},(fn,ms)=>{if(ms>1000)pending.push(fn);return pending.length},()=>{});
    audio.init();
    if(name==='silent'){
      audio.setMusicVol(0);audio.setSfxVol(0);audio.setAttackEnabled(false);
      audio.playMenuMusic();audio.reforged('select');audio.reforged('cast');audio.sfxSword();
    }else if(name==='effects'){
      audio.reforged('select');
      const cues=['back','choose','dash','cast','hit','critical','coin','reaction','level','bless'];
      const pauses=cues.map((cue,i)=>ctx.suspend(.34+i*.4).then(()=>{audio.reforged(cue);return ctx.resume()}));
    }else{
      const [method,arg]=action.split('(');audio[method](arg.replace(/[)']/g,'')||undefined);
      for(let i=0;i<7&&pending.length;i++)pending.shift()();
    }
    const buffer=await ctx.startRendering(),l=buffer.getChannelData(0),r=buffer.getChannelData(1);
    let sum=0,peak=0,tail=0;
    const pcm=new Int16Array(buffer.length*2);
    for(let i=0;i<buffer.length;i++){
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      sum+=(l[i]*l[i]+r[i]*r[i])*.5;
      if(i>buffer.length-rate)tail+=l[i]*l[i];
      const fade=Math.min(1,(buffer.length-i)/(.42*rate));
      pcm[2*i]=Math.min(1,Math.max(-1,l[i]))*32767*fade;
      pcm[2*i+1]=Math.min(1,Math.max(-1,r[i]))*32767*fade;
    }
    let data='';const bytes=new Uint8Array(pcm.buffer);
    for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {duration,peak,rms:Math.sqrt(sum/buffer.length),lastSecond:Math.sqrt(tail/rate),theme:audio.activeMusicTheme,base64:btoa(data)};
   },{name,action,code,rate});
   const {base64,...row}=result;report[name]=row;
   console.log(name,row.theme,'peak',row.peak.toFixed(3),'rms',row.rms.toFixed(4));
   assert.ok(Number.isFinite(row.rms)&&row.peak<1,'saturação ou amostras inválidas em '+name);
   if(name==='silent')assert.equal(row.peak,0,'mudo');
   else{
    assert.ok(row.rms>.001&&row.lastSecond>.0001,'silêncio em '+name);
    const pcm=Buffer.from(base64,'base64');
    if(name==='effects')wav(pcm,'efeitos');
    else mix.push(pcm);
   }
  }
  wav(Buffer.concat(mix),'luar');fs.writeFileSync(out+'/audio.json',JSON.stringify(report,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
