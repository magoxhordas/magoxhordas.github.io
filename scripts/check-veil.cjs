// Campanha e laboratório reais, sem acessar o perfil do jogador.
const {open,out,root}=require('./browser.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
async function sound(page){
 const code=fs.readFileSync(root+'/src/core/audio-system.js','utf8');
 const evidence=await page.evaluate(async code=>{
  const report={},render=new Function('window','document','setTimeout','clearTimeout',code+';return Audio');
  for(const id of [...MagoBlessingData.DEITIES.map(d=>d.id),'seal','pact','ascend','veil','quiet']){
   const ctx=new OfflineAudioContext(2,48000,24000);
   const a=render({AudioContext:function(){return ctx}},{documentElement:{dataset:{}}},()=>0,()=>{});
   a.init();a.setMusicVol(0);
   if(id==='quiet'){
    a.setSfxVol(0);a.setAttackEnabled(false);
    a.reforged('veil','nival');a.reforged('pact','sira');a.playDeityArrival('velis');
   }else if(['seal','pact','ascend','veil'].includes(id))a.reforged(id,'nival');
   else a.playDeityArrival(id);
   const b=await ctx.startRendering(),data=b.getChannelData(0);
   let rms=0,peak=0;
   for(const v of data){rms+=v*v;peak=Math.max(peak,Math.abs(v));}
   report[id]={peak,rms:Math.sqrt(rms/data.length)};
  }
  return report;
 },code);
 for(const [id,{peak,rms}] of Object.entries(evidence)){
  assert.ok(peak<1&&(id==='quiet'?peak===0:rms>.0001),id+' '+rms);
 }
 fs.writeFileSync(out+'/sons-veu.json',JSON.stringify(evidence,null,2)+'\n');
}
async function run(){
 const {page,browser,ev,url,shot,errors}=await open(false,{hasTouch:true});
 const wait=ms=>page.waitForTimeout(ms);
 const click=q=>page.locator(q).first().click({timeout:5000});
 try{
  await sound(page);
  await page.goto(new URL('Treinar-Veu.html',url).href);
  await page.waitForSelector('#deity-intro-screen.open');await wait(1100);
  assert.equal(await ev('activeDeityPresentation'),'nival');
  const normal=()=>ev('Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("mxh_reforged_v1_")&&!k.includes("_lab_")))');
  const original=await normal();
  const frames=[];
  for(let i=0;i<14;i++){
   const frame=await page.screenshot({type:'jpeg',quality:88});
   frames.push(await sharp(frame).resize(640,400).removeAlpha().raw().toBuffer());
   await wait(84);
  }
  await sharp(Buffer.concat(frames),{raw:{width:640,height:400*frames.length,pageHeight:400,channels:3}})
    .gif({loop:0,delay:145,colours:128}).toFile(out+'/barqueiro.gif');
  assert.equal((await sharp(out+'/barqueiro.gif').metadata()).pages,14);
  await shot('nival');
  await click('.v-tour button:last-child');await wait(1050);await shot('velis');
  await click('.v-tour button:first-child');await wait(1010);
  for(let i=0;i<4;i++){
   assert.equal(await ev('activeDeityPresentation'),'nival');
   await page.keyboard.press('Enter');await wait(1080);
   assert.equal(await page.locator('.bless-card').count(),i===3?2:3);
   if(i===3)assert.equal(await ev('skipCardOffer()'),false);
   await page.keyboard.press(i===1?'3':'1');
   assert.ok(await ev('!!document.querySelector(".bless-card.selected")'));
   if(!i||i===3){await wait(260);await shot(i?'legado':'escolha');}
   await click('#card-confirm-btn');await wait(1230);
   assert.equal(await ev('activeCardBlessings.length'),i+1);
  }
  assert.equal(await ev('state'),'playing');
  assert.equal(await ev('activeCardBlessings.at(-1).isAscension'),true);
  await wait(1380);
  const result=await ev(`(()=>{
    const x=player.x,y=player.y;
    let t;
    for(let i=0;i<6;i++){
     t=new Enemy(x+Math.cos(i)*93,y+Math.sin(i)*83,wave,'orc');
     t.hp=t.maxHp=350;enemies.push(t);
    }
    triggerDash(player);
    return [t.hp<350,player.cardEffects.veil.pending.length,player.cardEffects.veil.fx.length]
  })()`);
  assert.ok(result[0]&&result[1]>=4&&result[2]>=2,JSON.stringify(result));
  await wait(160);await shot('luta');
  await wait(1450);assert.equal(await ev('player.cardEffects.veil.pending.length'),0);
  // Confere cruzamento de poderes e expiração com o relógio de simulação.
  assert.ok(await ev(`(()=>{
   const p=player;
   const d=DEITY_BLESSINGS_V4.find(d=>d.id==='velis');
   applyCampaignEventBlessing(makeVeilCard(d,d.boons[1],'lendaria'));
   p._dashActive=false;p._dashCd=0;p.dir='up';triggerDash(p);
   return getBlessingCritChance(p)>0&&p.cardEffects.veil.buffs.length>0
  })()`));
  // Um dash pode cair no juramento das cinzas e pausar a simulação.
  let seen=false;
  for(let i=0;i<65;i++){
   await wait(160);
   if(await page.locator('.campaign-choice-option').first().isVisible()){
    const before=await ev('player.cardEffects.veil.t');
    await wait(220);assert.equal(await ev('player.cardEffects.veil.t'),before);
    await click('.campaign-choice-option');continue;
   }
   if(await ev('state==="playing"&&getBlessingCritChance(player)>0')&&!seen){
    await shot('aura');seen=true;
   }
   if(await ev('getBlessingCritChance(player)===0'))break;
  }
  assert.ok(seen);assert.equal(await ev('getBlessingCritChance(player)'),0);
  await ev("savePersistentData(true);true");
  assert.ok(await ev("!!localStorage.mxh_reforged_v1_lab_mago_hordas_v4"));
  assert.deepEqual(await normal(),original);
  await page.setViewportSize({width:390,height:844});
  await page.goto(url+'?lab=1&veu=1');
  await page.waitForSelector('#deity-intro-screen.open');await wait(1100);
  await page.locator('.deity-dialogue-continue').tap();await wait(1200);
  await page.locator('.bless-card').first().tap();await wait(350);
  const bounds=await ev(`['#v-title','#cards-row','#card-confirm-btn'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.top,r.bottom,r.left,r.right]})`);
  assert.ok(bounds.every(([top,bottom,l,r])=>top>=0&&bottom<=844&&l>=0&&r<=390),JSON.stringify(bounds));
  assert.ok(await ev('document.querySelector(".v-thumbnail").naturalWidth===160'));
  await shot('toque');await page.locator('.card-skip-btn').tap();
  assert.equal(await ev('state'),'playing');assert.deepEqual(errors,[]);
  console.log('OK · 15 chegadas, 4 efeitos, silêncio, treino 3/3, Ascensão, dash, aura, toque, GIF');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
