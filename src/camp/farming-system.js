// CampV2 farming behavior extracted without changing gameplay.
// The CampV2 closure injects only its local state/geometry helpers. Existing
// global farm bindings (farmCells, globalInventory, selectedSeed, activeTool
// and farmAction) keep the same runtime semantics used by the original code.
(function(global){
  'use strict';

  function create(deps){
    const {HORTA,SEMENTES,NOME_SEM,ACAO,S,px,dentro}=deps||{};
    if(!HORTA||!Array.isArray(SEMENTES)||!S||typeof px!=='function'||typeof dentro!=='function')
      throw new TypeError('CampFarmingSystem.create recebeu dependencias invalidas.');

    // A cabana e' desenhada por cima do canto inferior esquerdo da horta: os
    // canteiros da primeira coluna, linhas 1 a 3, ficam atras do telhado, e o
    // bloco de colisao da cabana cobre essa faixa inteira — o jogador nunca
    // pisaria neles. Ficam de fora da grade: sobram 13, todos sobre terra
    // visivel e todos alcancaveis.
    const OCULTOS_PELA_CABANA = (c,r) => c===0 && r>=1;
    const CANTEIROS = (()=>{
      const out=[], cw=HORTA.fw/HORTA.cols, ch=HORTA.fh/HORTA.linhas;
      let n=0;
      for(let r=0;r<HORTA.linhas;r++) for(let c=0;c<HORTA.cols;c++){
        if(OCULTOS_PELA_CABANA(c,r)) continue;
        out.push({fx:HORTA.fx+c*cw, fy:HORTA.fy+r*ch, fw:cw, fh:ch, idx:n++, col:c, lin:r});
      }
      return out;
    })();
    // Direita, esquerda, embaixo, em cima. As linhas têm 4, 3, 3 e 3 canteiros: conta pelo lugar, não pelo número.
    const vizinhas=k=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>CANTEIROS.find(o=>o.col===k.col+x&&o.lin===k.lin+y)?.idx).filter(i=>i!==undefined);

    function canteiroEm(x,y){ return CANTEIROS.find(k=>dentro(x,y+6,k))||null; }
    function celula(k){
      return (typeof farmCells!=='undefined'&&k.idx<farmCells.length)?farmCells[k.idx]:null;
    }
    function estaArado(cell){
      // `state` continua sendo aceito para saves antigos, anteriores ao campo
      // `tilled`. No estado inicial vazio, nada e desenhado sobre camp_bg.png.
      return !!cell&&(cell.tilled===true||cell.state!=='empty');
    }

    function usarCanteiro(k){
      const cell=celula(k); if(!cell) return;
      if(cell.state==='watered'){ aviso('Ja regado. Volte da expedicao.'); return; }
      if(cell.state==='plowed'){
        const sem=sementeAtual();
        if(!sem){ aviso('Sem sementes. Ache-as nas expedicoes.'); return; }
        if(typeof selectedSeed!=='undefined') selectedSeed=sem;
        if(typeof activeTool!=='undefined') activeTool='plant';
      } else if(typeof activeTool!=='undefined'){
        activeTool = cell.state==='empty' ? 'plow' : (cell.state==='ready'?'harvest':'water');
      }
      const antes=cell.state;
      if(typeof farmAction==='function') farmAction(k.idx,vizinhas(k));
      if(cell.state!==antes) aviso(ACAO[antes]+' ok');
    }
    function sementeAtual(){
      if(typeof globalInventory==='undefined') return null;
      if(S.semente && (globalInventory[S.semente]||0)>0) return S.semente;
      return SEMENTES.find(x=>(globalInventory[x]||0)>0)||null;
    }
    function trocarSemente(){
      if(typeof globalInventory==='undefined') return;
      const tem=SEMENTES.filter(x=>(globalInventory[x]||0)>0);
      if(!tem.length){ aviso('Voce nao tem sementes.'); return; }
      const i=tem.indexOf(sementeAtual());
      S.semente=tem[(i+1)%tem.length];
      aviso('Semente: '+NOME_SEM[S.semente]+' ('+globalInventory[S.semente]+')');
    }
    function aviso(t){ S.aviso=t; S.avisoAte=performance.now()+1800; }

    // ── Desenho: um pixel de arte vale dois de mundo, como no cenario ──
    const arte=()=>global.CampCropArt;
    // Canto do canteiro na grade da arte. assets/source/camp.js usa a mesma conta.
    function cantoDe(k){ const b=px(k); return [Math.round(b.x/2),Math.round(b.y/2)]; }
    function foraDaTela(c,x,y){
      const ax=2*x-S.camX, ay=2*y-S.camY;
      return ax>c.canvas.width+40||ay>c.canvas.height+60||ax<-130||ay<-110;
    }
    function quieto(){ return typeof MXWorld!=='undefined'&&!!MXWorld.cfg.motion; }

    function desenharHorta(c,t){
      const A=arte();
      c.save(); c.imageSmoothingEnabled=false;
      for(const k of CANTEIROS){
        const cell=celula(k), [x,y]=cantoDe(k);
        if(foraDaTela(c,x,y)) continue;
        const sx=2*x-S.camX, sy=2*y-S.camY;
        // O solo em descanso ja faz parte do cenario. Arar troca so a terra de
        // dentro das tabuas por tres fileiras; a madeira continua a mesma.
        if(estaArado(cell)){
          const molhada=cell.state==='watered'||cell.state==='ready';
          c.drawImage(A.solo(molhada,k.idx%3),sx+2*A.SOLO.x,sy+2*A.SOLO.y,2*A.SOLO.w,2*A.SOLO.h);
          if(cell.state==='watered'&&!quieto()) for(let i=0;i<3;i++){
            // Reflexo curto da agua correndo nos sulcos.
            const u=(t*.00016+i*.37+k.idx*.21)%1, alfa=Math.sin(u*Math.PI);
            c.fillStyle='rgba(150,214,232,'+(.55*alfa).toFixed(2)+')';
            c.fillRect(sx+2*(6+Math.floor(u*26)),sy+2*(9+7*i),4,2);
          }
        }
        if(S.canteiro===k) marcarCanteiro(c,sx,sy,cell);
      }
      c.restore();
    }
    // Cantoneiras no canteiro que a tecla E vai usar.
    function marcarCanteiro(c,sx,sy,cell){
      c.fillStyle=cell&&cell.state==='ready'?'#b8f58c':'#ffd98a';
      for(const [x,y,dx,dy] of [[-2,-4,1,1],[84,-4,-1,1],[-2,64,1,-1],[84,64,-1,-1]]){
        c.fillRect(sx+x,sy+y,2,2);
        for(let i=1;i<5;i++){ c.fillRect(sx+x+2*i*dx,sy+y,2,2); c.fillRect(sx+x,sy+y+2*i*dy,2,2); }
      }
    }

    // Cada fileira vira uma camada com a profundidade da propria raiz: o heroi
    // passa atras do que esta na frente dele e na frente do que esta atras.
    function camadasDasPlantas(c,t){
      const A=arte(), camadas=[], parado=quieto();
      for(const k of CANTEIROS){
        const cell=celula(k);
        if(!cell||cell.state==='empty'||cell.state==='plowed') continue;
        const [x,y]=cantoDe(k); if(foraDaTela(c,x,y)) continue;
        const semente=A.culturaDe(cell.seed), def=A.CULTURAS[semente], fase=A.faseDe(cell);
        def.fileiras.forEach((f,ordem)=>{
          const raiz=2*(y+A.FILEIRAS[f]);
          camadas.push({y:raiz-8,draw(){
            def.passos.forEach((passo,i)=>{
              const n=k.idx*31+f*7+i, v=Math.floor(A.acaso(n)*4);
              const ax=x+21+passo+(f%2?2:0), mx=2*ax;
              let dobra=0;
              if(!parado){
                // O vento atravessa a horta inteira como uma onda so.
                dobra=def.vento*(.5+.5*fase/4)*Math.sin(t*.0019-mx*.021+f*.6)*(.65+.35*Math.sin(t*.0007+n));
                const dx=mx-S.x, d=Math.hypot(dx,(raiz-8-S.y)*1.6);
                if(d<26) dobra+=(dx<0?-1:1)*3.4*(1-d/26);
              }
              dobra=Math.max(-A.DOBRA,Math.min(A.DOBRA,Math.round(dobra)))||0;
              c.drawImage(A.muda(semente,fase,v,dobra),2*(ax-A.CX)-S.camX,raiz-2*A.BASE-S.camY,2*A.LARG,2*A.ALT);
            });
            if(fase===4&&!parado&&ordem===def.fileiras.length-1) brilhar(c,t,k,x,y,semente,def);
          }});
        });
      }
      return camadas;
    }
    // Pronta para colher: estrelinhas de pixel; o cogumelo tambem solta esporos.
    function brilhar(c,t,k,x,y,semente,def){
      if(typeof MXWorld!=='undefined'&&!MXWorld.cfg.particles) return;
      const A=arte(), q=(ax,ay,w,h)=>c.fillRect(2*ax-S.camX,2*ay-S.camY,2*w,2*h);
      for(let i=0;i<2;i++){
        const ciclo=t*.00055+i*.5+k.idx*.173, u=ciclo%1, n=Math.floor(ciclo)*13+i*7+k.idx;
        if(u>.5) continue;
        const ax=x+6+Math.floor(A.acaso(n)*30), ay=y-4+Math.floor(A.acaso(n+3)*20), braco=u>.15&&u<.35?2:1;
        c.fillStyle=def.brilho; q(ax-braco,ay,2*braco+1,1); q(ax,ay-braco,1,2*braco+1);
        c.fillStyle='#ffffff'; q(ax,ay,1,1);
      }
      if(semente==='semente_cogumelo_lua') for(let i=0;i<5;i++){
        const u=(t*.00022+i*.2+k.idx*.11)%1;
        c.globalAlpha=1-u; c.fillStyle=i%2?'#c9a6ff':'#9ff6ff';
        q(x+8+Math.floor(A.acaso(i+k.idx)*26+Math.sin(u*7+i)*2),y+12-Math.floor(u*18),1,1);
      }
      c.globalAlpha=1;
    }

    return {
      CANTEIROS, canteiroEm, celula, usarCanteiro, sementeAtual, trocarSemente, aviso,
      desenharHorta, camadasDasPlantas
    };
  }

  global.CampFarmingSystem=Object.freeze({create});
})(window);
