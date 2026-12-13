const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,ev,shot,errors,start}=await open(false,{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(6400);
 const wait=t=>page.waitForTimeout(t),click=s=>page.locator(s).first().click(),menu=i=>page.locator('#mp-menu button').nth(i).click();
 const checks=[],sizes=[[1280,720],[390,844],[844,390]];
 const check=(pass,name)=>{assert.ok(pass,name);checks.push(name)};
 const theme=async name=>check(await ev('Audio.activeMusicTheme')===name,'Trilha '+name);
 const frame=async (selector,label)=>{
   const b=await page.locator(selector).first().boundingBox(),v=page.viewportSize();
   check(b&&b.width>0&&b.height>0&&b.x>=-1&&b.y>=-1&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,label+' '+selector+' '+v.width+' '+JSON.stringify(b));
 };
 try{
  await page.addInitScript(()=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...args){
      if(dest===this.context.destination){
        window.meter=this.context.createAnalyser();meter.fftSize=4096;
        connect.call(this,meter);
      }
      return connect.call(this,dest,...args);
    };
    window.level=()=>{
      const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs));
    };
  });
  await page.reload();
  await wait(300);await shot('luar-menu');
  check(await ev("document.querySelectorAll('#mp-menu .l-glyph').length===6"),'Ícones do menu');
  await click('#l-listen');await wait(590);await theme('menu');
  check(await ev("level()>.0001&&document.querySelector('#l-listen').getAttribute('aria-pressed')==='true'"),'Tocar sem sair do menu');
  await click('#l-listen');
  // O clique ainda emite o efeito de confirmação em um canal separado.
  await page.waitForFunction("!GameSettings.musicEnabled&&level()<.0001",null,{timeout:2500});
  check(await ev("!GameSettings.musicEnabled&&level()<.0001"),'Silenciar pelo menu');
  await click('#l-listen');
  await menu(4);await wait(640);await theme('menu');await shot('luar-audio');
  check(await ev("level()>.0001"),'Saída real do menu');
  await click('#settings-sfx-toggle');await click('#settings-attack-sound-toggle');await click('#settings-music-toggle');
  await wait(740);check(await ev("level()<1e-5"),'Mudo em todos os canais');
  await ev("GameSettings.setSfxVolume(39);GameSettings.setCombatFx({reduzirMovimento:true});true");
  await page.reload();await menu(4);
  check(await ev("document.querySelector('#settings-sfx-volume').value==='39'&&document.querySelector('#settings-sfx-toggle').getAttribute('aria-pressed')==='false'&&document.body.classList.contains('rv-still')"),'Preferências persistentes');
  await click('#settings-sfx-toggle');await ev("Audio.reforged('bless');true");await wait(130);
  check(await ev("level()>.0001"),'Efeito com música e ataque desligados');
  await click('#settings-music-toggle');await click('#settings-attack-sound-toggle');
  await ev("GameSettings.setSfxVolume(65);GameSettings.setCombatFx({reduzirMovimento:false});true");
  await click('.settings-close');
  await menu(2);await wait(1150);await theme('camp');await shot('luar-camp');await page.keyboard.press('Escape');await wait(370);await theme('menu');
  await menu(3);await click('#coll-tab-blessings');await click('#coll-grid .coll-card');
  await wait(320);await shot('luar-codex');await page.reload();
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await page.reload();await wait(160);
    await frame('#mp-menu button:last-child','Menu');
    if(width===390)await shot('luar-menu-mobile');
    await menu(0);await wait(340);await frame('#mode-confirm','Modo');
    if(width===1280)await shot('luar-modo');
    await click('#mode-confirm');await wait(390);await frame('#start-btn','Dificuldade');
    await frame('#diff-cards .mn-cartao','Dificuldade');
    if(width!==390)await shot('luar-dificuldade-'+width);
    await click('#start-btn');await wait(530);
    await frame('#cs-confirm-btn','Heróis');await frame('#cs-cards-row .cs-heroi','Heróis');
    await shot('luar-herois-'+width);
    await start();await wait(350);await theme('crypt');if(width===1280)await shot('luar-hud');
    await ev("state='shop';hideAllScreens();cardOfferOpen=true;true");
    const ids=await ev('MagoBlessingData.DEITIES.map(deity=>deity.id)');
    check(ids.length===15,'15 divindades');
    for(const id of ids){
      await ev("window.deck=rollAscensionOffer('"+id+"');openDeityIntro('"+id+"',deck);true");
      await page.locator('#deity-intro-art').evaluate(img=>img.decode());
      await wait(40);
      check(await ev("document.querySelector('#deity-intro-art').naturalWidth>0&&!!document.querySelector('#deity-intro-screen .l-emblem svg')&&document.querySelector('#deity-intro-screen').dataset.deity==='"+id+"'"),'Retrato e selo '+id+' '+width);
      if(id==='zeus'||(width===1280&&id==='artemis')){
        await wait(930);await frame('.deity-dialogue-continue',id);await shot('luar-'+id+'-'+width);
      }
      await ev("document.getElementById('deity-intro-screen').classList.remove('open');revealCardOffers(deck);true");
      check(await ev("document.querySelectorAll('.ascension-card .l-boon').length===2&&document.querySelector('.card-skip-btn').disabled"),'Ascensão '+id+' '+width);
      if(id==='zeus'&&width===1280){await wait(490);await shot('luar-ascensao')}
      await ev("document.getElementById('card-screen').classList.remove('open');true");
    }
    await theme('temple');
    await ev("openCardOffer();true");await wait(480);await click('.deity-dialogue-continue');await wait(840);
    check(await ev("document.querySelectorAll('.bless-card .l-boon').length===3"),'Três escolhas');
    await click('#cards-row .bless-card');await wait(230);await frame('#card-confirm-btn','Bênção');
    await shot('luar-bencaos-'+width);await click('#card-confirm-btn');await wait(760);await theme('forge');
    check(await ev("activeCardBlessings.length===1&&!!document.querySelector('.blessing-pip .l-boon')"),'Bênção equipada');
    if(width===1280){
      await frame('#shop .advance-btn','Loja');
      check(await ev("(()=>{const b=document.querySelector('#shop .advance-btn').getBoundingClientRect(),t=document.querySelector('.achievement-toast.show')?.getBoundingClientRect();return !t||b.top>t.bottom||b.right<t.left||b.left>t.right})()"),'Avançar livre de avisos');await shot('luar-loja')}
    await click('#shop .advance-btn');await wait(1450);await theme('crypt');
  }
  check(await ev("MagoBlessingData.DEITIES.every(d=>d.boons.every(b=>LunarArt.blessing(b).includes('l-boon')))"),'75 símbolos das bênçãos');
  check(errors.length===0,'Chrome sem erros de execução');
  console.log(checks.length+' OK');
 }finally{
  fs.writeFileSync(out+'/lunar.json',JSON.stringify({browser:browser.version(),checks,errors},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
