/* ════════════════════════════════════════════════════
   HUD DO COMBO — elemento pequeno, canto inferior direito.

   O que ela precisa comunicar, em ordem de importancia:
     1. o numero (recorde, satisfacao);
     2. QUANTO TEMPO FALTA antes de comecar a perder — e' o que faz o
        jogador decidir "preciso voltar a acertar alguma coisa";
     3. o marco atual, quando existe.

   Sem decimais: por dentro o combo e' float (0.58 por ciclo do Arco
   Curto), mas mostrar "34.7281" nao diz nada a ninguem. A HUD arredonda
   para baixo.

   A cor sobe junto do marco, na paleta do jogo — nada de copiar outro
   jogo. Em coop cada jogador tem a sua linha, empilhada e curta.

   Script classico, como o resto do projeto.
   ════════════════════════════════════════════════════ */
(function(global){
  'use strict';

  // Paleta por marco. Neutra ate' 20, depois esquenta.
  const CORES=[
    {corpo:'#8b95a3',borda:'#5a626d',texto:'#c8cfd8'},   // sem marco
    {corpo:'#f2e6c0',borda:'#8a7c56',texto:'#fff6da'},   // AQUECENDO
    {corpo:'#f0c64a',borda:'#8a6c20',texto:'#ffe89a'},   // EM RITMO
    {corpo:'#ef8b34',borda:'#8a4718',texto:'#ffc489'},   // IMPLACAVEL
    {corpo:'#e8503c',borda:'#7d2118',texto:'#ffd06a'},   // LENDARIO
  ];

  const LARGURA=62, ALTURA_BARRA=3;

  function texto(ctx,s,x,y,cor,tamanho,alinhamento){
    ctx.font=tamanho+'px "Press Start 2P", monospace';
    ctx.textAlign=alinhamento||'right';
    ctx.textBaseline='top';
    ctx.fillStyle='#000000';
    ctx.fillText(s,x+1,y+1);
    ctx.fillStyle=cor;
    ctx.fillText(s,x,y);
  }

  /* Desenha a linha de UM jogador e devolve a altura ocupada, para o
     chamador empilhar o segundo em coop sem calcular nada. */
  function linha(ctx,C,jogador,x,y,rotulo){
    const pontos=C.pontuacaoExibida(jogador);
    if(pontos<=0)return 0;

    const idx=C.tier(jogador);
    const cor=CORES[Math.min(idx,CORES.length-1)];
    const info=C.tierInfo(jogador);
    const restante=C.fracaoDeGraca(jogador);
    const caindo=C.decaindo(jogador);

    // Tremor curto ao levar dano: avisa a perda sem texto gigante.
    const tremor=C.tremor(jogador);
    const dx=!global.MXWorld?.cfg.motion&&tremor>0?(Math.random()-0.5)*2.4*(tremor/340):0;

    // Pulso ao subir de marco. Nao repete a cada ponto — so' na mudanca.
    const brilho=C.brilho(jogador);
    const pulso=!global.MXWorld?.cfg.motion&&brilho>0?1+0.18*(brilho/1400):1;

    // Plaquinha em pixel art (vigil-canvas.js): "COMBO" pequeno, número
    // grande na cor do marco e a barra do tempo que falta antes de cair.
    const VC=global.VigilCanvas;
    const num='x'+pontos,rot=rotulo?rotulo+' ':'';
    const larg=VC?Math.max(LARGURA+16,Math.ceil(VC.width(ctx,num,16)+VC.width(ctx,rot+'COMBO',8))+22):LARGURA+16;
    const alt=info&&info.nome?40:31;
    ctx.save();
    ctx.translate(Math.round(x+dx-larg),Math.round(y-alt));
    if(pulso!==1){ctx.translate(larg,alt);ctx.scale(pulso,pulso);ctx.translate(-larg,-alt)}
    if(VC){
      VC.frame(ctx,0,0,larg,alt,'plate');
      VC.text(ctx,rot+'COMBO',6,13,'#8fadcc');
      VC.text(ctx,num,larg-6,20,caindo?'#b06a60':cor.texto,16,'right');
      VC.bar(ctx,6,23,larg-12,4,restante,{back:'#0d1014',base:cor.corpo,top:'#ffffff',dark:cor.borda});
      if(info&&info.nome)VC.text(ctx,info.nome,larg-6,36,cor.corpo,8,'right');
    }else{
      ctx.fillStyle='#081b31eb';ctx.fillRect(0,0,larg,alt);
      texto(ctx,'COMBO x'+pontos,larg-4,4,cor.texto,8,'right');
    }
    ctx.restore();
    return alt+2;
  }

  /* Painel de depuracao. Fora da UI normal — so' aparece com
     ComboSystem.definirDepuracao(true). Mostra o que o balanceamento
     precisa: arma, cooldown efetivo, valor do ciclo, id e se validou. */
  function depuracao(ctx,C,jogador,x,y){
    const d=C.estadoDepuracao(jogador);
    if(!d)return;
    const linhas=['COMBO DEBUG',
      'pontos '+d.pontos+'  ('+d.exibido+')',
      'tier '+d.tier+(d.decaindo?'  DECAINDO':''),
      'graca '+d.graca+'ms  resta '+Math.round(d.restanteDaGraca*100)+'%'];
    if(d.ultimoEvento){
      const e=d.ultimoEvento;
      linhas.push('arma '+e.arma);
      linhas.push('CD '+e.cd+'ms  ganho '+e.ganho);
      linhas.push('evento #'+e.id+'  '+(e.validado?'VALID':'—')+'  '+e.origem);
    }
    ctx.save();
    ctx.globalAlpha=0.82;
    ctx.fillStyle='#05070a';
    ctx.fillRect(x-4,y-4,150,linhas.length*9+8);
    ctx.globalAlpha=1;
    linhas.forEach((l,i)=>texto(ctx,l,x,y+i*9,i===0?'#f0c64a':'#c8cfd8',5,'left'));
    ctx.restore();
  }

  /* Ponto de entrada. Recebe a lista de jogadores para nao precisar
     conhecer player/player2 nem o modo de jogo. */
  function desenhar(ctx,jogadores,W,H){
    const C=global.ComboSystem;
    if(!C||!ctx||!jogadores||!jogadores.length)return;
    const coop=jogadores.length>1;
    // k (vigil.js): no celular cada pixel do combo vale 2 do jogo, como o painel do chefe.
    const hk=global.VigilCanvas?.k||1;
    if(hk!==1){ctx.save();ctx.scale(hk,hk);W/=hk;H/=hk}
    // Fica logo acima do mapa (scene.js publica onde ele começa); sem mapa, no canto.
    const mapa=global.VigilCanvas&&global.VigilCanvas.map;
    const temMapa=mapa&&mapa.top&&performance.now()-mapa.at<400,x=W-6-(temMapa?mapa.right||0:0);
    let y=temMapa?mapa.top-3:H-6;
    for(let i=0;i<jogadores.length;i++){
      const alt=linha(ctx,C,jogadores[i],x,y,coop?('P'+(i+1)):'');
      if(alt>0)y-=alt;
    }
    if(C.depurando())depuracao(ctx,C,jogadores[0],10,60);
    if(hk!==1)ctx.restore();
  }

  global.ComboHUD={desenhar,CORES};
})(typeof window!=='undefined'?window:globalThis);
