// Reproduções dos bugs de tela, clique e orientação no navegador.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {once}=require('node:events');
const {chromium,devices}=require('playwright');
const {out}=require('./browser.cjs');
const serve=require('./serve.cjs');

const phone={...devices['iPhone SE'],viewport:{width:568,height:320},screen:{width:568,height:320}};
const profiles=[
  {name:'pc',options:{viewport:{width:1440,height:900}},mobile:false},
  {name:'celular',options:phone,mobile:true}
];

async function audit(browser,base,{name,options,mobile}){
  const context=await browser.newContext(options);
  const page=await context.newPage();
  const errors=[];
  const checks=[];
  const record=message=>{checks.push(message);console.log(name+' · '+message);};
  const wait=ms=>page.waitForTimeout(ms);
  const shot=id=>page.screenshot({path:out+'/'+name+'-'+id+'.jpg',quality:90});
  const go=(path='')=>page.goto(base+path,{waitUntil:'domcontentloaded'});
  const activate=loc=>mobile?loc.tap():loc.click();
  const press=selector=>activate(page.locator(selector).first());
  const playing=()=>page.waitForFunction(()=>state==='playing');
  const rect=(selector)=>page.locator(selector).boundingBox();
  page.setDefaultTimeout(8500);
  await page.route('https://**/*',r=>r.abort());
  page.on('pageerror',e=>errors.push(e.stack||e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('['))errors.push(m.text());});
  await page.addInitScript(()=>{
    window.qaClicks=[];
    window.addEventListener('click',e=>{
      const id=e.target.closest('button')?.id;
      if(id==='mode-confirm'||id==='start-btn')window.qaClicks.push({id,time:performance.now()});
    },true);
  });
  try{
    await go('Ver-Mapas.html');
    await page.locator('#mx-atlas[open]').waitFor();
    for(const [index,id] of ['crypt','forest','snow','desert','volcano','ship','greece','camp'].entries()){
      await activate(page.locator('#mx-atlas nav button').nth(index));
      assert.equal(new URL(page.url()).hash,'#'+id);
      assert.ok((await rect('#mx-atlas canvas')).width>200);
      assert.deepEqual(errors,[],id);
    }
    await press('#mx-atlas nav button');
    const pixels=()=>page.locator('#mx-atlas canvas').evaluate(canvas=>canvas.toDataURL());
    const first=await pixels();
    await wait(240);
    assert.notEqual(await pixels(),first,'O Atlas ficou sem animação após carregar');
    await shot('atlas');
    record('Atlas abriu as oito regiões e a animação seguiu ativa');

    await go();
    await press('#mp-menu button');
    await press('#mode-confirm');
    // Mede com os próprios eventos, pois um teste lento não reproduziria a dupla.
    await press('#start-btn');
    const times=await page.evaluate(()=>window.qaClicks);
    assert.equal(times.length,2);
    assert.ok(times[1].time-times[0].time<=400,'Reprodução ficou fora da janela de 400 ms');
    await page.locator('[data-cid=archer]').waitFor();
    await wait(420);
    await press('[data-cid=archer]');
    await wait(420);
    await press('#cs-confirm-btn');
    await page.locator('#campaign-chapter-screen.active').waitFor();
    await wait(410);
    await press('.cross-skip');
    await playing();
    assert.equal(await page.evaluate(()=>player.classId),'archer');
    record('Confirmações seguidas levaram à seleção e a campanha abriu pelo menu');

    if(mobile){
      await page.waitForSelector('#mobile-controls.active');
      const cdp=await context.newCDPSession(page);
      const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{
        type,touchPoints:type==='touchEnd'?[]:[{x,y}]
      });
      const x=await page.evaluate(()=>player.x);
      await touch('touchStart',90,225);
      await touch('touchMove',160,225);
      await wait(480);
      await touch('touchEnd');
      assert.ok(await page.evaluate(x=>player.x>x+15,x),'Joystick não moveu o herói');
      await press('[data-mobile-action=dash]');
    }else{
      const x=await page.evaluate(()=>player.x);
      await page.keyboard.down('d');
      await wait(360);
      await page.keyboard.up('d');
      assert.ok(await page.evaluate(x=>player.x>x+15,x),'Teclado não moveu o herói');
      await page.keyboard.press('Shift');
    }
    assert.ok(await page.evaluate(()=>player._dashCd>0),'Esquiva não entrou em recarga');
    if(mobile)await press('[data-mobile-action=pause]');
    else await page.keyboard.press('Escape');
    await page.locator('#pause-menu').waitFor();
    const paused=await page.evaluate(()=>MXWorld.elapsed);
    await wait(240);
    assert.equal(await page.evaluate(()=>MXWorld.elapsed),paused);
    await wait(200);
    await press('#pause-menu button.primary');
    await playing();
    await shot('combate');
    record('Movimento, esquiva, pausa e retorno à luta');

    // Abre a sala específica sem depender do sorteio entre ondas.
    await page.evaluate(()=>MXRuinas.abrir(()=>{state='playing';hideAllScreens();},'espelhos'));
    await press('#rn-botoes button');
    await page.waitForFunction(()=>MXRuinas.cena?.fase==='puzzle');
    const remaining=()=>page.evaluate(()=>MXRuinas.cena?.resta);
    const before=await remaining();
    await wait(270);
    assert.ok(await remaining()<before,'O relógio ativo das Ruínas parou');
    if(mobile){
      await page.setViewportSize({width:320,height:568});
      await page.locator('#vg-rotate').waitFor();
      const covered=await remaining();
      await wait(1150);
      assert.equal(await remaining(),covered);
      await page.setViewportSize(phone.viewport);
      await page.locator('#vg-rotate').waitFor({state:'hidden'});
      await wait(320);
      assert.ok(await remaining()<covered,'O relógio das Ruínas não retomou');
    }
    await shot('ruinas');
    record('Sala dos Espelhos com o relógio correto'+(mobile?' após duas orientações':' em tela ativa'));

    await go();
    await press('#mp-menu button:nth-child(3)');
    // A rotina do píer abre esta mesma janela.
    await page.evaluate(()=>openFishing());
    await press('.fish-loc-btn');
    await press('[data-lancar]');
    await page.waitForFunction(()=>fishingState?.phase==='bite');
    const phase=()=>page.evaluate(()=>fishingState.phase);
    const bar=()=>page.locator('.fp-prazo i').evaluate(el=>el.style.transform);
    if(mobile){
      const bait=await page.evaluate(()=>CampBonds.iscas());
      await page.setViewportSize({width:320,height:568});
      await page.locator('#vg-rotate').waitFor();
      await wait(80);
      const frozen=await bar();
      await wait(6750);
      assert.equal(await phase(),'bite','O peixe escapou enquanto o aviso cobria a tela');
      assert.equal(await bar(),frozen,'A barra da fisgada avançou em retrato');
      assert.equal(await page.evaluate(()=>CampBonds.iscas()),bait);
      await page.setViewportSize(phone.viewport);
      await page.locator('#vg-rotate').waitFor({state:'hidden'});
      await page.waitForFunction(previous=>document.querySelector('.fp-prazo i').style.transform!==previous,frozen);
      await shot('pesca');
      await press('#fish-touch-btn');
      assert.match(await phase(),/^(minigame|duelo)$/);
    }else{
      const initial=await bar();
      await wait(220);
      assert.notEqual(await bar(),initial,'A barra da fisgada parou em tela ativa');
      await page.waitForFunction(()=>fishingState?.phase==='idle');
      assert.match(await page.locator('#fish-status').innerText(),/O peixe escapou/);
    }
    record(mobile?'A fisgada retomou após mais de 6,5 segundos em retrato':'A fisgada expirou normalmente com a tela ativa');

    await go();
    await press('#mp-menu button:nth-child(4)');
    const sizes=mobile?[[568,320],[667,375],[844,390],[1024,768]]:[[1440,900],[720,480]];
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await press('#coll-tab-blessings');
      assert.match(await page.locator('#coll-tab-blessings').getAttribute('class'),/\bactive\b/);
      const layout=await page.locator('.coll-tabs').evaluate(el=>({
        client:el.clientWidth,
        scroll:el.scrollWidth,
        buttons:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{
          const r=b.getBoundingClientRect();
          return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>=24;
        })
      }));
      assert.ok(layout.buttons.length>=7&&layout.buttons.every(Boolean),JSON.stringify(layout));
      assert.ok(layout.scroll<=layout.client+1,'Abas exigem rolagem lateral em '+width+'×'+height);
      await shot('codex-'+width+'x'+height);
    }
    record('Todas as abas do Códex ficaram visíveis e Bênçãos abriu nos tamanhos testados');
    assert.deepEqual(errors,[]);
    return {name,checks,sizes,errors};
  }finally{
    await context.close();
  }
}

(async()=>{
  const server=serve(0);
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port+'/';
  const browser=await chromium.launch({channel:process.env.MXH_BROWSER||'chrome'});
  const results=[];
  try{
    for(const profile of profiles)results.push(await audit(browser,base,profile));
  }finally{
    fs.writeFileSync(out+'/telas-e-rotacao.json',JSON.stringify({browser:browser.version(),results},null,2)+'\n');
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
