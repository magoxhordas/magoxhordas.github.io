// [CAMP-V2] ACAMPAMENTO JOGAVEL — hub top-down, no lugar dos botoes.
// Tudo vive em window.CampV2 (nada solto no escopo global).
// O hub antigo continua inteiro em #hub-screen / goToHub().
// ══════════════════════════════════════════════════════════════════
window.CampV2 = (function(){
  // Escala fixa da vila histórica e extensão real do vale.
  const MW=1447,MH=1087;
  const {width:worldW,height:worldH}=CampValley;

  const F = (fx,fy,fw,fh) => ({fx,fy,fw,fh});    // retangulo em fracao
  const E = (fx,fy,frx,fry=frx) => ({fx,fy,frx,fry}); // elipse em fracao
  // Onde o jogador NAO passa: bordas de mata, construcoes, lago, fogueira.
  // Dados de colisao vivem em src/camp/collision-map.js.
  // As mesmas fabricas F/E continuam criando as formas, preservando o comportamento.
  const {BLOQUEIOS,BLOQUEIOS_CIRCULARES,PASSAGENS}=window.CampCollisionMap.create(F,E);

  // Grade 4 × 4 com três posições atrás da cabana. As 13 ativas vêm de CampFarmingSystem.
  // O solo e desenhado por cima do fundo, formando uma horta coesa e legivel.
  const HORTA=window.CampLayoutData.HORTA;
  const QUADRO=window.CampLayoutData.QUADRO;
  const GUERREIRO=window.CampLayoutData.GUERREIRO;


  const PONTOS=window.CampInteractionData.create({
    fazenda:()=>openFarm(),
    cozinha:()=>openCookingPanel(),
    merlin:()=>openMetaShop(),
    oficina:()=>openWorkshopPanel(),
    santuario:()=>openPetSanctuary(),
    fogueira:()=>showCollection(),
    portal:()=>openExpeditionMap(),
    lago:()=>openFishing(),
    arqueiro:()=>window.ArqueiroNPC.abrir(),
    contratos:()=>window.ContractsUI.abrir(),
    guerreiro:()=>window.ContractsUI.falar(),
    treino:()=>village.ui.training(),
  });

  const SEMENTES=window.CampFarmingData.SEMENTES;
  const NOME_SEM=window.CampFarmingData.NOME_SEM;
  const ICONE_SEM=window.CampFarmingData.ICONE_SEM;

  const S = {
    x:CampValley.chegada.x, y:CampValley.chegada.y, // comeca na estrada, em frente ao portal
    dir:'down', andando:false, correndo:false,
    camX:0, camY:0, raf:null, ultimo:0, alvo:null, teclas:{}, ativo:false,
    semente:null, aviso:'', avisoAte:0, canteiro:null, depurar:false,
  };

  const px = r => ({x:r.fx*MW, y:r.fy*MH, w:r.fw*MW, h:r.fh*MH});
  const dentro = (x,y,r) => { const b=px(r); return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h; };
  const pontoBloqueado=CampCollisionMap.index(BLOQUEIOS,BLOQUEIOS_CIRCULARES,PASSAGENS);
  const livre = (x,y) => {
    const pesY=y+8;
    if(x<10||pesY<5||x>worldW-10||pesY>worldH-5) return false;
    // Uma sola de 16x10 px substitui o antigo ponto unico de colisao.
    const sola=window.CampCollisionMap.FOOTPRINT;
    for(const [ox,oy] of sola) if(pontoBloqueado(x+ox,pesY+oy)||globalThis.MXFogueira?.solido(x+ox,pesY+oy)) return false;
    return true;
  };
  // Se uma versao anterior deixou o heroi dentro de uma construcao, a colisao
  // nova nao deve aprisiona-lo. Procura o ponto livre mais proximo e, em ultimo
  // caso, devolve-o ao caminho central seguro.
  function reposicionarSeBloqueado(){
    if(livre(S.x,S.y)) return false;
    const ox=S.x, oy=S.y;
    for(let raio=16;raio<=300;raio+=16){
      const passos=Math.max(16,Math.ceil(raio/8));
      for(let i=0;i<passos;i++){
        const a=(i/passos)*Math.PI*2;
        const x=ox+Math.cos(a)*raio, y=oy+Math.sin(a)*raio;
        if(livre(x,y)){ S.x=x; S.y=y; return true; }
      }
    }
    S.x=CampValley.chegada.x; S.y=CampValley.chegada.y;
    return true;
  }
  const ACAO=window.CampFarmingData.ACAO;
  const {
    CANTEIROS,canteiroEm,celula,usarCanteiro,sementeAtual,trocarSemente,aviso,
    desenharHorta,camadasDasPlantas
  }=window.CampFarmingSystem.create({HORTA,SEMENTES,NOME_SEM,ACAO,S,px,dentro});

  // ── Vida do acampamento: animacoes discretas desenhadas sobre a arte. ──
  const {desenharAmbiente,desenharLuzes}=window.CampEnvironmentRenderer.create({
    S,LUZES_ACAMPAMENTO:window.CampLayoutData.LUZES_ACAMPAMENTO
  });

  // O acampamento ocupa a janela inteira, só tirando a faixa da dica embaixo.
  // Antes a cena parava em 1240 × 846 e sobravam faixas pretas nos lados.
  // O zoom continua o de antes (pixel do mesmo tamanho); a tela larga mostra mais
  // vale em vez de esticar. Ele só cresce se a janela for maior que o vale inteiro,
  // porque a câmera não anda além da borda do mundo.
  function dimensionar(){
    const cv=document.getElementById('camp2-canvas'); if(!cv)return;
    const dica=document.getElementById('camp2-hint');
    const faixa=dica&&dica.offsetParent?dica.offsetHeight+(parseFloat(getComputedStyle(dica).marginTop)||0):0;
    const vw=Math.max(260,innerWidth), vh=Math.max(190,innerHeight-faixa);
    const Z=Math.max(1,Math.min(vw,1240)/920,Math.min(vh,1100)/755,vw/worldW,vh/worldH);
    const w=Math.min(worldW,Math.ceil(vw/Z)), h=Math.min(worldH,Math.ceil(vh/Z));
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    cv.style.width=vw+'px'; cv.style.height=vh+'px';
    S.zoom=vw/w; S.dpr=Math.min(2, window.devicePixelRatio||1);
    const hud=document.getElementById('camp2-hud');
    if(hud){
      const hw=Math.round(vw*S.dpr), hh=Math.round(vh*S.dpr);
      if(hud.width!==hw||hud.height!==hh){ hud.width=hw; hud.height=hh; }
      hud.style.width=vw+'px'; hud.style.height=vh+'px';
    }
  }
  // Com um painel aberto o laço está parado: a moldura acompanha a janela e a cena é pintada uma vez.
  window.addEventListener('resize', ()=>{
    if(document.getElementById('camp2-screen')?.style.display!=='flex') return;
    dimensionar();
    const cv=document.getElementById('camp2-canvas');
    if(!S.ativo&&S.ultimo&&cv) desenhar(cv.getContext('2d'),S.ultimo);
  });

  // ── Pet companheiro: anda atras do heroi pelo acampamento ──
  // Duas distancias, nao uma: com um limite so' o pet fica oscilando em cima
  // dele e a animacao pisca. Comeca a seguir aos 34px, so' para aos 18px.
  const {atualizarPet,desenharPet}=window.CampPetSystem.create({
    S,livre,
    getImageSets:()=>typeof PET_IMG_SETS==='undefined'?null:PET_IMG_SETS,
    getCapturedPets:()=>Object.fromEntries(Object.entries(capturedPets).filter(([id,ok])=>ok&&!petMissions[id])),
    getActivePetId:()=>typeof activePetId==='undefined'?null:activePetId,
    getActivePet2Id:()=>petDuplaPronta(activePetId,activePet2Id)?activePet2Id:null,
    getFlyingPets:()=>typeof PET_FLIES==='undefined'?null:PET_FLIES,
    getFlyLift:()=>typeof PET_FLY_LIFT==='undefined'?11:PET_FLY_LIFT,
    getDrawPetImage:()=>typeof drawPetImg==='function'?drawPetImg:null,
  });

  // ── O Arqueiro da fogueira: fica parado, mas vira para quem chega ──
  const ARQ=window.CampLayoutData.ARQ;
  const {desenharArqueiro}=window.CampArcherSystem.create({
    S,ARQ,
    getWorldSize:()=>({width:MW,height:MH}),
    getHeroImageSets:()=>typeof HERO_IMG_SETS==='undefined'?null:HERO_IMG_SETS,
    getHeroImage:()=>typeof heroImg==='function'?heroImg:null,
  });

  const {desenharQuadro,desenharGuerreiro}=window.CampContractBoard.create({
    S,QUADRO,GUERREIRO,
    getWorldSize:()=>({width:MW,height:MH}),
    getHeroImageSets:()=>typeof HERO_IMG_SETS==='undefined'?null:HERO_IMG_SETS,
    getHeroImage:()=>typeof heroImg==='function'?heroImg:null,
  });

  function desenharHeroi(c,cls,dir,flip,x,pesY,andando,t,golpe,angulo){
    if(globalThis.MXAnimation?.camp(c,cls,dir,flip,x,pesY,andando,t,golpe,angulo))return;
    const set=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[cls]:null;
    if(set && typeof heroImg==='function'){
      const idx=Math.floor(t/((typeof HERO_IMG_WALK_MS!=='undefined')?HERO_IMG_WALK_MS:110));
      const im=heroImg(cls,dir,idx,andando?'walkFrame':'idle');
      if(im){
        const w=set.frame, dx=Math.round(x-w/2), dy=Math.round(pesY-set.feet);
        c.save(); c.imageSmoothingEnabled=false;
        if(flip){ c.translate(dx+w,dy); c.scale(-1,1); c.drawImage(im,0,0,w,w); }
        else c.drawImage(im,dx,dy,w,w);
        c.restore(); return;
      }
    }
    if(typeof getHeroVisual!=='function') return;
    const vis=getHeroVisual(cls,dir,andando?(Math.floor(t/160)%3):0);
    const spr=vis&&vis.sprite; if(!spr) return;
    const PX2=2, W=spr[0].length, Hh=spr.length;
    const ox=Math.round(x-W*PX2/2), oy=Math.round(pesY-Hh*PX2);
    for(let r=0;r<Hh;r++)for(let k2=0;k2<spr[r].length;k2++){
      const ch=spr[r][flip?spr[r].length-1-k2:k2]; if(!ch||ch===' ')continue;
      const col=vis.pal[ch]; if(!col)continue;
      c.fillStyle=col; c.fillRect(ox+k2*PX2,oy+r*PX2,PX2,PX2);
    }
  }

  const village=CampVillage.create({S,points:PONTOS,free:livre,size:()=>[worldW,worldH],notify:aviso,
    bedAt:canteiroEm,pause:pausar,resume:retomar,interact:interagirComAlvo});
  function desenharHUD(c,t,W,H){ village.ui.hud(c,W,H,t,sementeAtual()); }

  function atualizar(dt,t){
    let dx=0,dy=0; const k=S.teclas;
    if(k['w']||k['arrowup'])dy=-1; if(k['s']||k['arrowdown'])dy=1;
    if(k['a']||k['arrowleft'])dx=-1; if(k['d']||k['arrowright'])dx=1;
    if(typeof InputManager!=='undefined'&&InputManager.combinarMovimento)
      ({dx,dy}=InputManager.combinarMovimento(dx,dy));
    else { const t=Math.hypot(dx,dy); if(t>1){dx/=t;dy/=t;} }
    const automatic=village.step(dt,dx,dy);
    if(automatic)({dx,dy}=automatic);
    S.andando=(Math.abs(dx)>1e-4||Math.abs(dy)>1e-4); S.correndo=!!(k['shift']&&S.andando);
    // Perto da horta e dos NPCs, magnitude baixa e' o que permite encostar
    // no ponto certo sem passar direto.
    if(typeof InputManager!=='undefined'&&InputManager.direcaoVisual)
      S.dir=InputManager.direcaoVisual(dx,dy,S.dir);
    else if(dy<0)S.dir='up'; else if(dy>0)S.dir='down';
    else if(dx<0)S.dir='left'; else if(dx>0)S.dir='right';
    if(automatic){
      S.x=automatic.x;S.y=automatic.y;S.correndo=true;
    }else{
      const distancia=(S.correndo?218:145)*dt;
      const n=Math.max(1,Math.ceil(distancia/3)),vel=distancia/n;
      for(let i=0;i<n;i++){
        if(Math.abs(dx)>1e-4&&livre(S.x+dx*vel,S.y))S.x+=dx*vel;
        if(Math.abs(dy)>1e-4&&livre(S.x,S.y+dy*vel))S.y+=dy*vel;
      }
    }
    atualizarPet(dt);
    const cant=canteiroEm(S.x,S.y);
    if(cant){
      const cel=celula(cant);
      if(cel){
        S.canteiro=cant;
        S.alvo={id:'canteiro', rotulo:ACAO[cel.state]||'Cuidar',
                cor: cel.state==='ready'?'#8fe07a':'#e0c070', abrir:()=>usarCanteiro(cant)};
        return;
      }
    }
    S.canteiro=null;
    let alvo=null, menor=Infinity;
    for(const p of PONTOS){
      const d=window.CampInteractionData.alcance(p,S.x,S.y);
      if(d<menor){ menor=d; alvo=p; }
    }
    S.alvo=alvo;
  }

  function desenhar(c,t){
    const W=c.canvas.width, H=c.canvas.height;
    const bias=Math.min(.15,Math.max(0,(S.y-640)/1200));
    S.camX=Math.round(Math.max(0,Math.min(worldW-W,S.x-W/2)));
    S.camY=Math.round(Math.max(0,Math.min(worldH-H,S.y-H*(.5+bias))));
    c.imageSmoothingEnabled=false;
    c.fillStyle='#070d08'; c.fillRect(0,0,W,H);
    MXWorld.cfg.motion=GameSettings.getCombatFx().reduzirMovimento;
    MXCampArt.paint(c,S.camX,S.camY);
    if(!MXWorld.cfg.classicCamp)MXLife.camp(c,t,S.camX,S.camY);

    desenharAmbiente(c,t);
    desenharHorta(c,t);
    CampProgressionSystem.drawArtifacts(c,.835*MW,.590*MH,t,S.camX,S.camY);
    village.art.ground(c);

    const conferir=()=>{                                    // [F2] confere colisao
      c.globalAlpha=.35;
      c.fillStyle='#ff3b30';
      for(const b of BLOQUEIOS){ const r=px(b); c.fillRect(r.x-S.camX,r.y-S.camY,r.w,r.h); }
      for(const e of BLOQUEIOS_CIRCULARES){
        c.beginPath();
        c.ellipse(e.fx*MW-S.camX,e.fy*MH-S.camY,e.frx*MW,e.fry*MH,0,0,Math.PI*2);
        c.fill();
      }
      c.fillStyle='#8fe07a';
      for(const k of CANTEIROS){ const r=px(k); c.fillRect(r.x-S.camX,r.y-S.camY,r.w,r.h); }
      c.fillStyle='#38bdf8';
      for(const p of PASSAGENS){ const r=px(p); c.fillRect(r.x-S.camX,r.y-S.camY,r.w,r.h); }
      c.globalAlpha=1; c.fillStyle='#6ad8f0';
      for(const p of PONTOS) c.fillRect(p.fx*MW-S.camX-3,p.fy*MH-S.camY-3,6,6);
      c.globalAlpha=1;
    };

    if(S.alvo && S.alvo.fx!==undefined){
      const onde=window.CampInteractionData.marca(S.alvo,S.x,S.y);
      const x=onde.x-S.camX, y=onde.y-S.camY, p=.5+.5*Math.sin(t*.006);
      c.strokeStyle=S.alvo.cor; c.globalAlpha=.32+.30*p; c.lineWidth=2;
      c.beginPath(); c.ellipse(x,y+8,30+p*5,13+p*2,0,0,Math.PI*2); c.stroke();
      c.globalAlpha=1;
    }

    const hx=Math.round(S.x-S.camX), hy=Math.round(S.y-S.camY);
    const cls=(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
    const dir=S.dir==='up'?'up':(S.dir==='down'?'down':'side');
    const petAtras = S.pet && S.pet.y <= S.y;
    // A opção clássica mantém a ordem dos personagens da arte anterior.
    if(MXWorld.cfg.classicCamp){
      if(ARQ.fy*MH <= S.y) desenharArqueiro(c,t);
      if(QUADRO.fy*MH <= S.y) desenharQuadro(c,t);
      if(GUERREIRO.fy*MH <= S.y) desenharGuerreiro(c,t);
      if(petAtras) desenharPet(c,t);
      if(S.pet2&&S.pet2.y<=S.y) desenharPet(c,t,S.pet2);
    }
    const hero=()=>{
      if(S.sentado && window.MXFogueira?.senta(c,cls,hx,hy,t,village.jogos.falando(),MXWorld.cfg.motion)) return;
      c.fillStyle='rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(hx,hy+7,11,4,0,0,Math.PI*2); c.fill();
      desenharHeroi(c,cls,dir,S.dir==='right',hx,hy+8,S.andando,t,village.jogos.progresso(),S.golpe?.ang);
    };
    const layers=[{y:S.y,draw:hero},...camadasDasPlantas(c,t)];
    if(!MXWorld.cfg.classicCamp){
      layers.push({y:ARQ.fy*MH,draw:()=>desenharArqueiro(c,t)},
        {y:QUADRO.fy*MH,draw:()=>desenharQuadro(c,t)},
        {y:GUERREIRO.fy*MH,draw:()=>desenharGuerreiro(c,t)});
      if(S.pet)layers.push({y:S.pet.y,draw:()=>desenharPet(c,t)});
      if(S.pet2)layers.push({y:S.pet2.y,draw:()=>desenharPet(c,t,S.pet2)});
    }
    village.art.actors(c,layers);
    if(MXWorld.cfg.classicCamp){
      if(!petAtras) desenharPet(c,t);
      if(S.pet2&&S.pet2.y>S.y) desenharPet(c,t,S.pet2);
      if(ARQ.fy*MH > S.y) desenharArqueiro(c,t);
      if(QUADRO.fy*MH > S.y) desenharQuadro(c,t);
      if(GUERREIRO.fy*MH > S.y) desenharGuerreiro(c,t);
    }else{ desenharLuzes(c,t); village.art.light(c); }
    if(S.depurar)conferir();
    const hud=document.getElementById('camp2-hud');
    if(hud && hud.width){
      const hc=hud.getContext('2d'), k=(S.zoom||1)*(S.dpr||1);
      hc.setTransform(1,0,0,1,0,0);
      hc.clearRect(0,0,hud.width,hud.height);
      hc.setTransform(k,0,0,k,0,0);          // segue falando em px de mundo
      desenharHUD(hc,t,W,H);
    } else desenharHUD(c,t,W,H);
  }

  function loop(ts){
    if(!S.ativo) return;
    S.raf=requestAnimationFrame(loop);
    const cv=document.getElementById('camp2-canvas'); if(!cv) return;
    const dt=Math.min(.05,(ts-(S.ultimo||ts))/1000); S.ultimo=ts;
    atualizar(dt,ts);
    village.focus();
    if(typeof MobileTouchSensor!=='undefined'&&MobileTouchSensor.publicarContexto)
      MobileTouchSensor.publicarContexto(S.ativo&&S.alvo?{rotulo:S.alvo.rotulo,executar:interagirComAlvo}:null);
    desenhar(cv.getContext('2d'),ts);
  }

  /* A acao de interagir vive AQUI e e' chamada tanto pela tecla E quanto
     pelo botao contextual do celular. Duplicar a regra nos dois caminhos
     era o jeito de um sair do outro com o tempo. */
  function interagirComAlvo(){
    const a=S.alvo; if(!a) return false;
    if(!S.ativo)return false;
    village.stop();
    if(a.vivo||a.id==='canteiro'||a.id==='resident'||a.id==='coleta'||a.id==='treino'){ a.abrir(); return true; }
    pausar(); S.voltarAoFechar=true; a.abrir();
    return true;
  }

  function aoTeclar(e){
    if(!S.ativo) return;
    const k=e.key.toLowerCase();
    if(!e.repeat&&village.keydown(k)){e.preventDefault();return}
    if(k==='shift'){ S.teclas['shift']=true; return; }
    S.teclas[k]=true;
    // Enter vale o mesmo que E, menos quando um botao esta' com o foco: ai' ele e' do botao.
    const agir=k==='e'||k==='enter'&&!e.target.closest?.('button,input,select,a');
    if(agir&&e.repeat)return;
    if(agir&&S.alvo){ e.preventDefault(); interagirComAlvo(); }
    else if(k==='q'){ e.preventDefault(); trocarSemente(); }
    else if(k==='f2'){ e.preventDefault(); S.depurar=!S.depurar; }
    else if(k==='i'&&!e.repeat){ e.preventDefault(); if(typeof toggleInventory==='function') toggleInventory(); }
    else if(k==='escape'){ e.preventDefault(); sair(); }
  }
  function aoSoltar(e){ S.teclas[e.key.toLowerCase()]=false; }

  function pausar(){ village.stop(); village.ui.hide(); S.ativo=false; if(S.raf){cancelAnimationFrame(S.raf);S.raf=null;} S.teclas={}; }
  function retomar(){ if(S.ativo||village.ui.active())return; dimensionar(); S.ativo=true; S.ultimo=0; S.raf=requestAnimationFrame(loop); }
  function abrir(novaVisita=true){
    if(typeof hideAllScreens==='function') hideAllScreens();
    if(typeof state!=='undefined') state='hub';
    totalCoins=campCoins;
    if(typeof Audio!=='undefined'){Audio.init();Audio.playCampMusic()}
    const el=document.getElementById('camp2-screen'); if(el) el.style.display='flex';
    if(novaVisita && typeof ContractsSystem!=='undefined') ContractsSystem.aoEntrarNoAcampamento();
    if(novaVisita)village.enter();
    dimensionar();
    reposicionarSeBloqueado();
    retomar();
  }
  function sair(){
    pausar(); S.voltarAoFechar=false;
    const el=document.getElementById('camp2-screen'); if(el) el.style.display='none';
    if(typeof goMainMenu==='function') goMainMenu(); else if(typeof showScreen==='function') showScreen('main-menu');
  }

  function acampamentoNaFrente(){
    if(village.ui.active()||document.querySelector('.rv-ledger.open,#contracts-overlay,#warrior-talk'))return false;
    const el=document.getElementById('camp2-screen');
    if(!el || getComputedStyle(el).display==='none') return false;
    for(const o of document.querySelectorAll('.screen')){
      if(o.id==='camp2-screen') continue;
      if(getComputedStyle(o).display!=='none') return false;
    }
    for(const sel of ['#inventory-panel','#crafting-panel','#collection-screen','#pet-sanctuary',
                      '#farm-panel','#cooking-panel','#workshop-panel','#meta-shop',
                      '#expedition-map-panel','#expmap-screen','#fishing-overlay','#fishing-screen','#cookmini','#camp-arq-overlay']){
      const o=document.querySelector(sel);
      if(o && getComputedStyle(o).display!=='none' && o.offsetHeight>0) return false;
    }
    return true;
  }
  function painelAberto(){
    if(village.ui.active()||document.querySelector('.rv-ledger.open'))return true;
    for(const sel of ['#inventory-panel','#crafting-panel','#collection-screen','#pet-sanctuary',
                      '#farm-panel','#cooking-panel','#workshop-panel','#meta-shop',
                      '#expedition-map-panel','#expmap-screen','#fishing-overlay','#fishing-screen','#char-select','#play-menu','#cookmini','#camp-arq-overlay',
                      '#contracts-overlay','#warrior-talk']){
      const o=document.querySelector(sel);
      if(o && getComputedStyle(o).display!=='none' && o.offsetHeight>0) return true;
    }
    return false;
  }

  document.addEventListener('keydown',aoTeclar);
  document.addEventListener('keyup',aoSoltar);
  setInterval(()=>{
    if(S.voltarAoFechar && !painelAberto()){ S.voltarAoFechar=false; abrir(false); return; }
    if(S.voltarAoFechar) return;
    if(!S.ativo && acampamentoNaFrente()) retomar();
    else if(S.ativo && !acampamentoNaFrente()) pausar();
  }, 250);

  return {abrir, sair, pausar, retomar, interagirComAlvo, village, PONTOS, BLOQUEIOS, BLOQUEIOS_CIRCULARES, PASSAGENS, CANTEIROS, S,
          livre,medidas:()=>({MW:worldW,MH:worldH})};
})();
// [/CAMP-V2]
