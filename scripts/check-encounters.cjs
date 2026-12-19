// Encontros da campanha e Modo Chefão em perfil temporário e sem rede.
process.env.MXH_EVIDENCE||='0.1.13';
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const quick=process.argv.includes('--quick');
const report={gallery:[],campaign:[],replies:[],memory:[],errors:[]};
(async()=>{
 const {browser,page,errors,url,ev,start,shot}=await open(false,{viewport:{width:1120,height:768},hasTouch:true});
 const wait=t=>page.waitForTimeout(t);
 const ready=()=>page.locator('#mx-meeting[open]:not(.entering)').waitFor();
 const skip=async()=>{await page.keyboard.press('Escape');await page.waitForFunction("state==='playing'&&!document.querySelector('#mx-meeting').open")};
 const memory=()=>ev('SaveSystem.readJSON("boss-encounters-v1",{})');
 const frames=[];
 page.setDefaultTimeout(7500);
 try{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(new URL('Ver-Chefes.html',url).href);
  await ready();
  report.lines=await ev(`(()=>{
   const {book,heroes,classes,kinds,scene}=MXBossVoices;
   let count=0;
   for(const id of Object.keys(book)){
    const variants=classes.map(h=>scene(id,h)[0].text);
    if(new Set(variants).size!==5||variants.some(v=>!v))throw Error(id);
    for(const k of kinds)count+=book[id][k].length;
    for(const hero of classes){
     for(const list of Object.values(heroes[hero].scenes[id]))for(const s of list)count+=s.length;
     for(const outcome of ['won','lost','']){
      let last='';const deck={};
      for(let visits=0;visits<8;visits++){
       const said=scene(id,hero,{deck,memory:{visits,outcome,hero}});
       if(said.length<4||said[0].text===last||said.some((x,i)=>!x.text||x.who!==(i%2?'hero':'boss')))throw Error('Variação '+id+visits);
       last=said[0].text;
      }
     }
    }
   }
   return count;
  })()`);
  for(let i=0;i<14;i++){
   await ready();
   await page.waitForFunction("document.querySelector('.meet-portrait img').naturalWidth>0");
   await wait(quick?85:230);
   const id=await ev("document.querySelector('#mx-meeting').dataset.boss");
   report.gallery.push(id);
   if(!quick&&i<11)await shot('cena-'+id);
   await page.keyboard.press('ArrowRight');
  }
  assert.equal(new Set(report.gallery).size,14);
  await page.locator('.meet-again').tap();await ready();await shot('revanche');
  await page.locator('.meet-hero').tap();await ready();
  assert.equal(await ev("Object.values(MXBossVoices.heroes.warrior.scenes[document.querySelector('#mx-meeting').dataset.boss]).flat().some(s=>s[0].text===document.querySelector('#meet-line').textContent)"),true);
  for(const [width,height] of [[390,844],[844,390],[320,568],[1280,720]]){
   await page.setViewportSize({width,height});await wait(140);
   const bounds=await ev(`['.meet-next','.meet-exit','#meet-line'].map(sel=>{const b=document.querySelector(sel).getBoundingClientRect();return [b.x,b.y,b.right,b.bottom]})`);
   assert.ok(bounds.every(([x,y,r,b])=>x>=0&&y>=0&&r<=width+.5&&b<=height+.5),JSON.stringify([width,height,bounds]));
   if(width===390)await shot('retrato');
  }
  await page.locator('.meet-exit').tap();
  assert.deepEqual(await memory(),{});
  await page.setViewportSize({width:1024,height:768});
  const spawn=async wave=>{
   await page.evaluate(n=>{
    resetCampaignMapObjects();wave=n;campaignChaptersShown.add(wave);
    buildBG(campaignArenaForWave(n));waveTimer=28000;waveAnnounce=0;spawnTimer=5e4;
    bossSpawnedThisWave=false;state='playing';player.inv=true;player.invT=1e6;
    campaignObjectives.startWave(wave);
   },wave);
   await ready();
   const result=await ev("[state,document.querySelector('#mx-meeting').dataset.boss,document.querySelector('#meet-line').textContent]");
   assert.equal(result[0],'boss-talk');
   return result;
  };
  await start();
  const first=await spawn(5);
  const before=await ev('[MXWorld.elapsed,player.hp,waveTimer,bossMajor.hp,MXRun.time]');
  await wait(360);
  assert.deepEqual(before,await ev('[MXWorld.elapsed,player.hp,waveTimer,bossMajor.hp,MXRun.time]'));
  await page.keyboard.press('Space');assert.equal(await ev("document.querySelector('#meet-name').textContent"),'Mago');
  // A cena tem quatro ou cinco falas. Avança até a luta começar.
  for(let i=0;i<12&&await ev("state==='boss-talk'");i++)i?await page.keyboard.press('Enter'):await page.locator('.meet-next').tap();
  await page.waitForFunction("state==='playing'");await wait(390);
  assert.ok(await ev("MXWorld.elapsed>"+before[0]));
  for(const fraction of [.64,.24]){
   await ev("bossMajor.hp=Math.ceil(bossMajor.maxHp*"+fraction+");MXWorld.elapsed+=4;true");
   await wait(245);assert.equal(await ev("document.querySelector('#meet-aside').hidden"),false);
   report.replies.push(await ev("document.querySelector('#meet-aside span').textContent"));
   if(fraction>.3)await shot('provocacao');
  }
  assert.notEqual(...report.replies);
  await ev("player.hp=5;MXWorld.elapsed+=10;true");await wait(140);
  assert.equal(await ev("MXBossVoices.book.boss_skel_king.hurt.includes(document.querySelector('#meet-aside span').textContent)"),true);
  // O rei tem duas vidas. A ressurreição não encerra o encontro.
  await ev("bossMajor.hp=0;true");
  await page.waitForFunction("bossMajor?.resurrected");
  assert.equal((await memory()).boss_skel_king.outcome,'');
  await ev("bossMajor.hp=0;true");await wait(190);
  assert.equal((await memory()).boss_skel_king.outcome,'won');
  await page.reload();await start();
  const second=await spawn(5);assert.notEqual(first[2],second[2]);
  await skip();await ev("player.inv=false;player.hp=1;player.takeDmg(1000);true");
  await page.waitForFunction("state==='dead'");
  assert.equal((await memory()).boss_skel_king.outcome,'lost');
  await page.reload();await start();
  const third=await spawn(5);assert.notEqual(second[2],third[2]);
  report.memory=[first[2],second[2],third[2]];
  await skip();
  await start('warrior',2);
  for(const n of [4,5,10,15,20,25]){
   const sample=await spawn(n);
   report.campaign.push(sample[1]);await wait(160);
   if(n===10){
    await page.locator('.meet-next').tap();await wait(170);
    // Qualquer um dos dois pode responder.
    assert.match(await ev("document.querySelector('#meet-name').textContent"),/^(Guerreiro|Arqueiro)$/);
    await shot('dupla');
   }
   await skip();
  }
  await start();
  await ev('openPetEncounter();true');await ready();
  assert.equal(await ev("document.querySelector('#mx-meeting').dataset.boss===petBoss.petId"),true);
  await skip();
  await page.reload();
  await ev('bossRushSelected=["pet_umbra","skeleton_king"];startBossRush();selectedClass.p1="mage";confirmCharSelect();true');
  await ready();await skip();
  await ev('bossMajor.dead=true;true');
  await ready();assert.equal(await ev("petBoss?.petId"),'umbra');await skip();
  assert.deepEqual(errors,[]);
  console.log('Campanha, dupla, Modo Chefão, pets, pausa e memória OK',report.lines);
  if(!quick){
   await page.emulateMedia({reducedMotion:'no-preference'});
   for(const n of [1,2,10]){
    await page.goto(url+'?encontros='+n);await page.locator('#mx-meeting[open]').waitFor();
    for(let j=0;j<21;j++){
     const img=await page.screenshot({type:'jpeg',quality:92});
     frames.push(await sharp(img).resize(576,432).removeAlpha().raw().toBuffer());
     await wait(80);
    }
   }
   const path=out+'/encontros.gif';
   await sharp(Buffer.concat(frames),{raw:{width:576,height:432*frames.length,pageHeight:432,channels:3}})
    .gif({loop:0,delay:164,colours:192}).toFile(path);
   report.frames=(await sharp(path).metadata()).pages;
   assert.equal(report.frames,63);
  }
  assert.deepEqual(errors,[]);
 }finally{
  report.errors=errors.slice(0,5);fs.writeFileSync(out+'/encontros.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
