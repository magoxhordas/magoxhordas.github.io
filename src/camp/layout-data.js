// Static CampV2 layout data. No rendering or gameplay state lives here.
(function(global){
  'use strict';

  // Medida na propria arte (assets/camp/camp_bg.png, 1447x1087): os
  // canteiros desenhados ocupam x 293..631 e y 147..409, em 4 colunas por
  // 4 linhas. Os valores antigos (x 437..799, 5x3) jogavam metade da grade
  // na grama a direita da horta.
  const HORTA=Object.freeze({
    fx:.2025, fy:.1352, fw:.2336, fh:.2410, cols:4, linhas:4
  });

  // Janelas, forno, forja e cristais das construções: posição, cor, raio e fase.
  const LUZES_ACAMPAMENTO = [
    [314,478,'#ffc04a',34,0],[120,520,'#ff9b28',26,.8],
    [374,888,'#ff8a2a',40,.4],[173,868,'#ffc04a',26,2.2],[280,868,'#ffc04a',26,1.7],
    [1310,236,'#7fd8ff',30,.2],[1224,384,'#ffc04a',24,1.2],[1314,384,'#ffc04a',24,2.4],[1338,560,'#c175ff',24,.7],
    [1108,880,'#45ff9b',30,.3],[1252,880,'#45ff9b',30,1.4],
    [1670,472,'#ffc04a',30,.9],[1906,472,'#ffc04a',30,2.1],
  ];

  // Posicao visual/interativa do arqueiro. Mantida exatamente como no CampV2.
  const ARQ = {fx:.452, fy:.560};

  /* Quadro de Contratos e o Guerreiro que toma conta dele.
     Ficam na faixa aberta entre a plantacao e a lagoa, no lado esquerdo do
     caminho central, para o mural nao bloquear a passagem ate o pier. */
  const QUADRO    = {fx:.480, fy:.245};
  const GUERREIRO = {fx:.487, fy:.281};

  // Limpeza visual da loja do Merlin: estes upgrades antigos nao possuem efeito
  // de runtime e nao devem mais ocupar espaco na interface.
  const HIDDEN_MERLIN_UPGRADE_IDS=new Set(['arma_sword','arma_bow','arma_axe','farm_parcelas']);
  const HIDDEN_MERLIN_UPGRADE_NAMES=new Set(['Desbloquear Espada','Desbloquear Arco','Desbloquear Machado','Nova Parcela']);

  function installMerlinUiCleanup(){
    // Remove as definicoes da lista renderizada quando o binding global estiver disponivel.
    try{
      if(typeof META_UPGRADE_DEFS!=='undefined'&&Array.isArray(META_UPGRADE_DEFS)){
        for(let index=META_UPGRADE_DEFS.length-1;index>=0;index--){
          if(HIDDEN_MERLIN_UPGRADE_IDS.has(META_UPGRADE_DEFS[index]?.id))META_UPGRADE_DEFS.splice(index,1);
        }
      }
    }catch(_error){}

    if(typeof document==='undefined')return;

    // Fallback visual: garante que os cards nao reaparecam caso a lista seja recriada.
    const hideLegacyCards=()=>{
      document.querySelectorAll('#meta-grid .meta-card').forEach(card=>{
        const name=card.querySelector('.meta-card-name')?.textContent?.trim();
        if(name&&HIDDEN_MERLIN_UPGRADE_NAMES.has(name))card.remove();
      });
    };
    const grid=document.getElementById('meta-grid');
    if(grid){
      hideLegacyCards();
      new MutationObserver(hideLegacyCards).observe(grid,{childList:true});
    }

    // Compacta somente o resumo de Ecos/artefatos mostrado no topo da aba Ecos.
    if(!document.getElementById('merlin-compact-echo-hud-style')){
      const style=document.createElement('style');
      style.id='merlin-compact-echo-hud-style';
      style.textContent=`
        .echo-summary{
          width:min(900px,calc(100% - 24px));
          justify-self:center;
          box-sizing:border-box;
          padding:5px 8px;
          font-size:11px;
          line-height:1.1;
        }
        .echo-summary strong{font-size:14px;letter-spacing:1px;}
        .echo-artifacts{gap:4px;margin-top:4px;}
        .artifact-count{padding:2px 5px;font-size:10px;line-height:1.1;}
        #necromancer-resource-hud .necro-resource-guide{display:none!important;}
        @media(max-width:700px){
          .echo-summary{width:100%;padding:4px 6px;font-size:10px;}
          .echo-summary strong{font-size:12px;}
          .artifact-count{font-size:9px;padding:2px 4px;}
        }
      `;
      document.head.appendChild(style);
    }
  }

  // A horda consulta getEnemyAggroTarget uma vez para cada inimigo em todo frame.
  // O metodo original percorre states/summons e usa Math.hypot em cada candidato.
  // Mantemos o mesmo raio e a mesma escolha de alvo, mas montamos a lista de
  // summons ativos uma unica vez apos o update e comparamos distancia ao quadrado.
  function installNecromancerCpuPerformanceFix(){
    const patch=()=>{
      const original=global.NecromancerSystem;
      if(!original||typeof original.update!=='function'||typeof original.getEnemyAggroTarget!=='function')return false;
      if(original.__necroCpuPerfFix)return true;

      let activeSummons=[];
      const refreshActiveSummons=()=>{
        const next=[];
        const stateMap=original.states;
        if(stateMap&&typeof stateMap.values==='function'){
          for(const state of stateMap.values()){
            if(!state?.summons)continue;
            for(const summon of state.summons)if(summon&&!summon.dead)next.push(summon);
          }
        }
        activeSummons=next;
      };

      const originalUpdate=original.update;
      const optimizedUpdate=(dt)=>{
        const result=originalUpdate(dt);
        refreshActiveSummons();
        return result;
      };

      const isBossFast=enemy=>!!enemy&&(
        enemy.isBoss||
        enemy.type?.startsWith?.('boss')||
        enemy.constructor?.name?.includes?.('Boss')
      );

      const optimizedAggro=(enemy,_players=[])=>{
        if(!enemy||isBossFast(enemy)||activeSummons.length===0)return null;
        const enemyX=enemy.x,enemyY=enemy.y;
        let best=null,bestDistanceSq=125*125;
        for(let index=0;index<activeSummons.length;index++){
          const summon=activeSummons[index];
          if(!summon||summon.dead)continue;
          const dx=enemyX-summon.x,dy=enemyY-summon.y;
          const distanceSq=dx*dx+dy*dy;
          if(distanceSq<bestDistanceSq){best=summon;bestDistanceSq=distanceSq;}
        }
        return best;
      };

      refreshActiveSummons();
      const optimized=Object.freeze({
        ...original,
        update:optimizedUpdate,
        getEnemyAggroTarget:optimizedAggro,
        get states(){return original.states;},
        __necroCpuPerfFix:true,
      });
      global.NecromancerSystem=optimized;
      return true;
    };

    if(patch())return;
    if(typeof global.addEventListener==='function')global.addEventListener('load',patch,{once:true});
  }

  installMerlinUiCleanup();
  installNecromancerCpuPerformanceFix();

  global.CampLayoutData=Object.freeze({HORTA,LUZES_ACAMPAMENTO,ARQ,QUADRO,GUERREIRO});
})(window);
