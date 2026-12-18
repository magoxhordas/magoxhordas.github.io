// Campanha e galeria offline no Chrome. Usar MXH_EVIDENCE para separar as capturas.
const {open,out}=require('./browser.cjs');
const assert=require('node:assert/strict'),sharp=require('sharp'),fs=require('node:fs');
const arenas=['crypt','forest','snow','desert','volcano'];
const tracks=['crypt','haunted-forest','frozen','fossil-desert','ancient-volcano'];
const report={campaign:[],gallery:[],layouts:[],errors:[]};
(async()=>{
 const {page,browser,url,ev,shot,errors}=await open(false,{viewport:{width:1280,height:720},hasTouch:true});
 const wait=ms=>page.waitForTimeout(ms);
 const next=()=>page.keyboard.press('ArrowRight');
 const active=()=>ev("document.querySelector('#campaign-chapter-screen').classList.contains('active')");
 const current=()=>ev("Number(document.querySelector('#campaign-chapter-screen').dataset.chapter)");
 const bounds=async()=>{
  const data=await page.evaluate(()=>{
   const box=sel=>document.querySelector(sel).getBoundingClientRect();
   const copy=box('.cross-copy'),nav=box('.cross-controls');
   const speaker=document.querySelector('.cross-speaker img');
   return [innerWidth,innerHeight,copy.left,copy.top,copy.right,copy.bottom,nav.top,nav.bottom,speaker.naturalWidth];
  });
  const [w,h,l,t,r,b,top,base,p]=data;
  assert.ok(l>=0&&t>=0&&r<=w&&base<=h&&p>0&&(w>h*1.1?b<=h:b<=top),JSON.stringify(data));
  report.layouts.push([w,h]);
 };
 try{
  page.setDefaultTimeout(5400);
  await ev('_selMode=1;_selDiff="medium";selectedClass.p1="mage";bossRushMode=false;beginGame();true');
  for(const [i,arena] of arenas.entries()){
   const wave=i*5+1;
   if(i)assert.equal(await ev('wave='+wave+';maybeStartCampaignChapter(wave)'),true);
   const start=await ev('[campaignChapterToken,waveTimer,performance.now()]');
   await wait(i===0?2520:660);
   assert.ok(await active());
   assert.equal(await current(),i+1);
   assert.deepEqual(await ev('[state,waveTimer,Audio.activeMusicTheme]'),['chapter',start[1],'chapter:'+(i+1)]);
   assert.ok(await ev("getComputedStyle(document.querySelector('#campaign-chapter-screen')).opacity==='1'&&document.body.classList.contains('campaign-chapter-active')"));
   if(i===0){
    await shot('introducao');
    await page.waitForFunction(()=>state==='playing');
    const elapsed=await ev('performance.now()')-start[2];
    assert.ok(elapsed>=5700&&elapsed<7900,elapsed+' ms');
   }else if(i===4)await page.locator('.cross-skip').tap();
   else await page.keyboard.press(['','Space','Escape','Enter'][i]);
   assert.equal(await active(),false);
   const result=await ev('finishCampaignChapter(CAMPAIGN_CHAPTERS[1],'+start[0]+');[state,currentArena,Audio.activeMusicTheme,maybeStartCampaignChapter('+wave+'),campaignChapterTimer]');
   assert.deepEqual(result,['playing',arena,tracks[i],false,null]);
   report.campaign.push({wave,arena,track:result[2],exit:['timer','Space','Escape','Enter','touch'][i]});
  }
  assert.equal(await ev('resetCampaignChapters();bossRushMode=true;maybeStartCampaignChapter(1)'),false);
  await page.reload();
  await ev('activePetId="umbra";capturedPets.umbra=true;_selMode=2;selectedClass.p1="mage";selectedClass.p2="archer";_selDiff="medium";bossRushMode=false;beginGame();true');
  await wait(2360);
  assert.deepEqual(await ev('[state,player.classId,player2.classId,currentPet.petId]'),['chapter','mage','archer','umbra']);
  await shot('dupla');
  await page.keyboard.press('Tab');
  assert.equal(await ev('document.activeElement.className'),'cross-skip');
  await page.keyboard.press('Enter');
  assert.equal(await active(),false);
  console.log('Campanha, áudio, dupla e pet OK');
  await page.goto(new URL('Ver-Capitulos.html',url).href);
  await page.waitForURL('**/index.html?capitulos=1');
  await page.locator('.cross-gallery.active').waitFor();
  const frames=[];
  for(let n=1;n<=5;n++){
   if(n>1)await next();
   await wait(2090);
   assert.equal(await current(),n);
   await bounds();
   await shot('apresentacao-'+n);
   const details=await ev("[document.querySelector('#cross-heading').ariaLabel,document.querySelector('.cross-speaker b').textContent,document.querySelectorAll('.cross-track span.visited').length]");
   assert.equal(details[2],n-1);
   report.gallery.push(details.slice(0,2));
   for(let j=0;j<8;j++){
    if(j)await wait(110);
    const img=await page.screenshot({type:'jpeg',quality:91});
    frames.push(await sharp(img).resize(640,360).removeAlpha().raw().toBuffer());
   }
   assert.ok(!frames.at(-1).equals(frames.at(-8)));
  }
  assert.equal(new Set(report.gallery.map(x=>x[1])).size,5);
  assert.equal(await ev('state'),'menu');
  for(const [width,height,name] of [[390,844,'vertical'],[844,390,'horizontal']]){
   await page.setViewportSize({width,height});await wait(475);
   await bounds();await shot(name);
  }
  await page.locator('.cross-next').tap();assert.equal(await current(),1);
  await page.locator('.cross-prev').tap();assert.equal(await current(),5);
  await page.locator('.cross-repeat').tap();assert.equal(await current(),5);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('ArrowLeft');
  assert.ok(await ev("document.querySelector('#campaign-chapter-screen').classList.contains('cross-still')"));
  for(const [width,height] of [[320,568],[568,320],[1024,768],[768,1024],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(let i=0;i<5;i++){await next();await wait(85);await bounds()}
  }
  await page.keyboard.press('Shift+Tab');
  assert.equal(await ev('document.activeElement.className'),'cross-leave');
  await page.keyboard.press('Enter');
  assert.equal(await active(),false);
  assert.equal(await ev('state'),'menu');
  assert.ok(!page.url().includes('capitulos='));
  assert.deepEqual(errors,[]);
  await sharp(Buffer.concat(frames),{raw:{width:640,height:360*frames.length,pageHeight:360,channels:3}})
   .gif({loop:0,delay:215,colours:192}).toFile(out+'/travessias.gif');
  assert.equal((await sharp(out+'/travessias.gif').metadata()).pages,40);
  console.log('Galeria, teclado, toque, movimento reduzido e GIF OK');
 }finally{
  report.errors=errors;
  fs.writeFileSync(out+'/travessias.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
