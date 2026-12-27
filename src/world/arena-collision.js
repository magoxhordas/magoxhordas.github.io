// Limites exclusivos da campanha. O cenário é visual, mas áreas altas, bordas e
// rios de lava não podem receber jogadores, inimigos ou chefes.
const CAMPAIGN_ARENA_BOUNDS=Object.freeze({
  // A muralha do castelo termina em y~228 no fundo oficial. A folga extra
  // impede inimigos e chefes de entrarem no portao/parede antes do combate.
  crypt:  {left:38,right:38,top:240,bottom:24},
  forest: {left:38,right:38,top:205,bottom:24},
  snow:   {left:38,right:38,top:205,bottom:24},
  desert: {left:38,right:38,top:205,bottom:24},
  volcano:{left:48,right:48,top:205,bottom:28},
  // As amuradas ficam dentro da margem: ninguém cai no mar.
  ship:   {left:56,right:56,top:205,bottom:44},
  // O fundo é mais alto aqui para a arquibancada caber inteira em cima do muro.
  greece: {left:56,right:56,top:250,bottom:52},
  castle: {left:38,right:38,top:205,bottom:24},
});

/* Nenhum chefe divide o mesmo lugar com o heroi. Sem isto o mago entrava
   POR DENTRO do desenho do chefe e a briga virava dois sprites empilhados,
   sem dar para ver quem estava onde.
   Empurra so' o jogador, nunca o chefe: varios deles tem posicao encenada
   (salto, investida, arena) que seria quebrada se fossem deslocados.
   A distancia e' o raio de acerto do chefe mais o do heroi — no maximo 66px,
   contra um alcance corpo a corpo de 92 a 130px, entao guerreiro e viking
   continuam alcancando. */
const _pontoSeparacao={x:0,y:0,radius:0};
const SAIDA_DO_CORPO=11; // px por quadro: mais rapido que andar, mais lento que um salto
function separarDosCorpos(){
  const chefes=[bossOrc,bossSkel,bossSpider,bossMajor,petBoss];
  /* Altares, fogueiras, ninhos, obeliscos, baus, o casulo e o objeto do
     evento da vez tambem barram o heroi: sao coisas fisicas, e atravessa-las
     denunciava que nao eram nada alem de desenho. Quem decide o que e' solido
     sao os proprios modulos — a fissura infernal, que e' uma rachadura no
     chao, fica de fora. */
  const corpos=chefes.concat(corposDeCenario());
  for(const pl of [player,player2]){
    if(!pl||pl.dead)continue;
    for(const corpo of corpos){
      if(globalThis.MXDuels?.airborne(corpo))continue;
      const x=pl.x,y=pl.y;
      const ehChefe=chefes.includes(corpo);
      if(!empurrarParaForaDe(pl,corpo,!ehChefe)||!ehChefe)continue;
      // Chefe que salta ou investe para cima do heroi abre o espaco aos poucos.
      // De uma vez, o heroi era teleportado ate' 50 px num quadro so'.
      const d=Math.hypot(pl.x-x,pl.y-y);
      if(d>SAIDA_DO_CORPO){pl.x=x+(pl.x-x)*SAIDA_DO_CORPO/d;pl.y=y+(pl.y-y)*SAIDA_DO_CORPO/d;clampCampaignEntity(pl);}
    }
  }
}

/* ══ CENARIO SOLIDO: UMA LISTA SO' ══
   Os objetos do objetivo da onda MAIS o no' do evento ativo. Precisa ser a
   MESMA lista para o heroi e para os inimigos: se divergissem, o inimigo
   empurraria o heroi para dentro de um objeto que so' ele atravessa, e o
   heroi sairia por um lado que o inimigo ocupa. */
function corposDeCenario(){
  const doObjetivo=(typeof campaignObjectives!=='undefined'&&campaignObjectives.getSolidTargets)
    ?campaignObjectives.getSolidTargets():[];
  const doEvento=(typeof campaignEvents!=='undefined'&&campaignEvents.getSolidBodies)
    ?campaignEvents.getSolidBodies():[];
  const extra=globalThis.MXWorld?.props.filter(p=>!p.dead)||[];
  return doObjetivo.concat(doEvento,extra);
}

/* ══ O PE' DO OBJETO ══
   Quem anda tem o corpo na altura do peito, uns 12 px acima do pe', e a arena
   e' vista de cima e de frente. Com um circulo em volta do objeto, o heroi que
   chegava PELA FRENTE parava uns 40 px antes, encostado no ar; por tras e dos
   lados o circulo ja' estava certo. O objeto do cenario usa entao uma elipse:
   o mesmo encosto por tras e dos lados, e o pe' do heroi junto do pe' do
   objeto na frente. 'meia' e' a meia largura de quem e' mais largo que fundo
   (o templo), e ai' os cantos sao mais cheios que os de uma elipse. */
const PE_ALTURA=.7, PE_SOBE=.3;
const _espaco={x:0,y:0,ax:0,ay:0,n:2};
function espacoDoCorpo(ent,corpo,chao){
  const er=Number(ent.radius)||0, m=(Number(corpo.radius)||0)+er, meia=chao?Number(corpo.meia)||0:0;
  _espaco.x=corpo.x; _espaco.y=chao?corpo.y-m*PE_SOBE:corpo.y;
  _espaco.ax=meia?meia+er*.8:m; _espaco.ay=chao?m*PE_ALTURA:m; _espaco.n=meia?3:2;
  return _espaco;
}
const ladoDoEspaco=(u,v,n)=>n===2?Math.hypot(u,v):Math.cbrt(Math.abs(u)**3+Math.abs(v)**3);

/* Empurra UMA entidade para fora de UM corpo. Mesma busca em arco do heroi:
   a saida reta nem sempre cabe na arena, e sem o contorno o inimigo preso
   entre o objeto e a parede voltava a ser devolvido para dentro do objeto.
   Devolve true quando mexeu. */
function empurrarParaForaDe(ent,corpo,chao=false){
  if(!ent||ent.dead||!corpo||corpo.dead||corpo===ent)return false;
  const raioCorpo=Number(corpo.radius)||0;
  // Corpo sem raio nao e' corpo. Somar os dois raios e testar a soma deixava
  // um objeto de raio zero empurrando pelo raio de QUEM ESBARRA nele.
  if(!(raioCorpo>0))return false;
  const minimo=raioCorpo+(Number(ent.radius)||0);
  if(!(minimo>0))return false;
  const {x:cx,y:cy,ax,ay,n}=espacoDoCorpo(ent,corpo,chao);
  let dx=(ent.x-cx)/ax, dy=(ent.y-cy)/ay;
  const d=ladoDoEspaco(dx,dy,n);
  if(d>=1)return false;
  if(d<0.0001){ dx=0; dy=1; }
  const ang0=Math.atan2(dy,dx);
  let achouX=null, achouY=null;
  for(let passo=0;passo<=12&&achouX===null;passo++){
    for(const lado of (passo===0?[0]:[1,-1])){
      const ang=ang0+lado*passo*(Math.PI/12);
      const u=Math.cos(ang), v=Math.sin(ang), k=1/ladoDoEspaco(u,v,n);
      const px=cx+u*k*ax, py=cy+v*k*ay;
      _pontoSeparacao.x=px; _pontoSeparacao.y=py; _pontoSeparacao.radius=ent.radius;
      clampCampaignEntity(_pontoSeparacao);
      if(Math.abs(_pontoSeparacao.x-px)<0.01&&Math.abs(_pontoSeparacao.y-py)<0.01){
        achouX=px; achouY=py; break;
      }
    }
  }
  if(achouX===null){ const u=Math.cos(ang0),v=Math.sin(ang0),k=1/ladoDoEspaco(u,v,n); achouX=cx+u*k*ax; achouY=cy+v*k*ay; }
  ent.x=achouX; ent.y=achouY;
  clampCampaignEntity(ent);
  return true;
}

/* Os inimigos tambem esbarram no cenario. Sem isto, o altar barrava o heroi
   e os inimigos entravam por dentro dele para acerta-lo — o objeto virava
   cobertura so' para um lado, e ficava evidente que era desenho.
   Os CHEFES ficam de fora, como ja' ficavam para o heroi: eles tem coreografia
   propria (salto, investida) que deslocar quebraria. */
function separarInimigosDoCenario(){
  const corpos=corposDeCenario();
  if(!corpos.length)return;
  for(const e of enemies){
    if(!e||e.dead)continue;
    if(e.isSpecter&&e.phased)continue;   // espectro em fase atravessa: e' o poder dele
    for(const corpo of corpos) empurrarParaForaDe(e,corpo,true);
  }
}

/* O exercito do Necromante anda no mesmo chao que a horda: tambem contorna. */
function separarAliadosDoCenario(){
  if(typeof NecromancerSystem==='undefined')return;
  let corpos=null;
  for(const estado of NecromancerSystem.states?.values?.()||[])for(const s of estado.summons){
    if(s.dead||s.spawnAnim>0)continue;
    corpos=corpos||corposDeCenario();
    for(const corpo of corpos) empurrarParaForaDe(s,corpo,true);
  }
}

function clampCampaignEntity(entity,padding=0){
  if(!entity) return entity;
  const bounds=CAMPAIGN_ARENA_BOUNDS[currentArena]||CAMPAIGN_ARENA_BOUNDS.castle;
  const radius=Math.max(0,Number(entity.radius)||0);
  // Os limites-base consideram o raio do mago (16 px). Entidades maiores
  // recebem margem adicional para que o corpo inteiro permaneça na arena.
  const effectiveRadius=Math.max(radius,Number(padding)||0);
  const margin=Math.max(0,effectiveRadius-16);
  const left=bounds.left+margin, right=MXWorld.w-bounds.right-margin;
  const top=bounds.top+margin, bottom=MXWorld.h-bounds.bottom-margin;
  entity.x=Math.max(left,Math.min(right,Number.isFinite(entity.x)?entity.x:MXWorld.w/2));
  entity.y=Math.max(top,Math.min(bottom,Number.isFinite(entity.y)?entity.y:MXWorld.h/2));
  return entity;
}

// ═══════════════════════════════════════════════════════
