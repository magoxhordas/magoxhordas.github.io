/* Bônus da vila que agem dentro da partida: Arma de Partida, Solado de Ferro, Bigorna de Viagem,
   runas de Espinhos e do Trovão (Oficina), Segunda Leitura, Padroeiro, Troféu Vivo e Crédito
   (Merlin) e os golpes dos Ecos da Hidra e da Medusa.

   Os preços moram em src/camp/workshop.js e src/progression/persistent-data.js; os números, em
   META_BONUS. As durações contam o tempo de luta: pausa e loja não gastam nada.
   Aqui ficam as regras e a lista de efeitos; o desenho deles mora em bonus-cena.js. */
(function(g){
'use strict';
const {atan2,hypot,min,max,floor:F,round:R,sign}=Math;
const oficina=id=>max(0,Number(workshopUpgrades[id])||0),merlin=id=>max(0,Number(metaUpgrades[id])||0);
const campanha=()=>!bossRushMode&&!g.MXTreino?.ativo;
const agora=()=>g.MXTempo.agora();
const herois=()=>[player,gameMode===2?player2:null].filter(p=>p&&!p.dead);
const chefe=e=>CampProgressionSystem.isBoss(e)||!!e.type?.startsWith?.('boss');
const CFG=Object.freeze({
 bocas:7,bocasDano:.5,bocasPasso:130,       // Eco Três Bocas: de quantos em quantos, força e intervalo
 mare:{raio:240,forca:150,lento:2200},      // Eco Maré Cheia
 olhar:{espera:9000,alcance:260,pedra:1700,dispara:430},     // Eco Olhar de Pedra
 cobra:{espera:3000,alcance:140,dano:.7,morde:190},          // Eco Cabelo Vivo
 pele:{some:1500,estoura:900,raio:110,dano:1},               // Eco Troca de Pele
 trovao:{alcance:190,espera:900},           // o raio não cai duas vezes no mesmo instante
 espinhosNoChefe:600,                       // encostar no chefe fere sem parar; o espinho, não
 solado:{folga:10,frente:34,lado:40},
});
let bigorna=false,leituras=0,trofeus=0,fila=[],fx=[],visto=false;
const cena=()=>g.MXBonusCena;
/* Efeito novo. `atraso` segura a entrada; `avisa` é o letreiro que sai no meio da animação
   (meio pixel para o lado: o centro exato do mapa é reservado aos avisos gerais). */
const poe=o=>{cena()?.baixa();if(fx.length>70)fx.shift();o.ms=-(o.atraso||0);fx.push(o);return o};
const olha=pl=>pl._ladoBonus||1;

/* Golpe extra: fere e entra na conta de quem causou, mas não chama outro golpe extra. */
function fere(pl,e,dano,id,nome){
 if(!e||e.dead||!(e.hp>0)||e.damageable===false||typeof e.takeDmg!=='function')return 0;
 const antes=e.hp;
 e._lastDamageOwner=pl;e._lastDamageSource='oficina';e._runStatsAttackEventId=null;
 e.takeDmg(max(1,R(dano)));
 g.RunStats?.recordDamage({playerIndex:pl.idx||0,hpBefore:antes,hpAfter:Number(e.hp)||0,amount:dano,sourceType:'ability',sourceId:id,sourceName:nome,targetType:chefe(e)?'boss':e.type||'enemy'});
 return max(0,antes-(Number(e.hp)||0));
}
const perto=(x,y,raio,fora)=>allTargets(enemies).filter(e=>!e.dead&&e.hp>0&&e.damageable!==false&&!fora.has(e)&&hypot(e.x-x,e.y-y)<raio)
 .sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y));
function empurra(e,dx,dy,ms){
 if(chefe(e)||e.objectiveTarget)return;
 if(g.MXDevorador)g.MXDevorador.lanca(e,dx,dy,ms,false);else{e.x+=dx;e.y+=dy;clampCampaignEntity(e,e.radius||12)}
}

/* ── Saída ── */
const RARIDADE_DA_SAIDA=['','common','uncommon','uncommon'];
function sorteia(classe,n){
 const l=Object.keys(WEAPON_DEFS).filter(id=>WEAPON_DEFS[id].classId===classe),r=[];
 while(r.length<n&&l.length)r.push(...l.splice(F(Math.random()*l.length),1));
 return r;
}
function entrega(pl,id,raridade){
 addWeapon(id,raridade,pl.idx||0);
 // A bigorna cai do lado de fora de cada um. Na dupla, o segundo aviso sobe uma linha.
 poe({t:'forja',pl,id,lado:pl.idx?-1:1,cor:RARITY_COLORS[raridade],dura:2100,avisa:{em:1060,texto:WEAPON_DEFS[id].name.toUpperCase(),sobe:118+(pl.idx?30:0)}});
}
/* Chamada por beginGame depois de zerar armas e moedas. */
function comeca(lista){
 lista=lista.filter(Boolean);fx=[];visto=false;trofeus=0;fila=[];bigorna=oficina('bigorna_viagem')>0;
 leituras=campanha()?merlin('destino_leitura')*META_BONUS.leitura:0;
 for(const pl of lista){pl._trofeuVivo=0;pl._trovao=0;pl._bocas=0;pl._bocasFila=[];pl._broto=pl._estatica=0;pl._soladoEm=null}
 if(!campanha())return;
 totalCoins=merlin('destino_credito')*META_BONUS.credito;
 if(totalCoins&&lista[0])poe({t:'credito',pl:lista[0],lado:lista.length>1?0:-1,cor:'#ffd65a',dura:1420});
 const nv=min(3,oficina('primeira_arma'));
 if(nv===3)fila=lista;
 else if(nv)for(const pl of lista)entrega(pl,sorteia(pl.classId,1)[0],RARIDADE_DA_SAIDA[nv]);
}
/* Nível 3: as duas armas aparecem quando a cena de abertura termina, uma vez para cada jogador. */
function naLargada(){
 const pl=fila.shift();if(!pl)return false;
 const rar=RARIDADE_DA_SAIDA[3],tipos={melee:'corpo a corpo',ranged:'longo alcance'};
 openCampaignSharedChoice({kicker:'ARMA DE PARTIDA',title:gameMode===2?'Jogador '+((pl.idx||0)+1)+', com qual você vai?':'Com qual você vai?',
  body:'O ferreiro separou duas. A outra volta para a parede, magoada.',
  options:sorteia(pl.classId,2).map(id=>{
   const d=WEAPON_DEFS[id];
   return {id,title:d.name,icone:campaignWeaponIconHtml(id,62,'',RARITY_COLORS[rar]),
    detail:RARITY_NAMES[rar]+' · '+R(campaignWeaponDamage(d,rar))+' de dano a cada '+(campaignWeaponCooldown(d,rar)/1000).toFixed(1).replace('.',',')+' s, '+(tipos[d.type]||'magia'),
    onChoose:()=>{entrega(pl,id,rar);naLargada()}};
  })});
 return true;
}

/* ── Bigorna de Viagem: a primeira fusão da partida anda duas raridades. ── */
function fusao(raridade,gasta=false,quem){
 const uma=nextRarity(raridade),duas=nextRarity(uma);
 if(!bigorna||duas===uma)return uma;
 if(gasta){
  bigorna=false;Audio.reforged('hit');
  // A fusão costuma sair na loja: a bigorna trabalha quando a onda começa.
  const pl=quem&&(quem.pidx?player2:player);if(pl)poe({t:'forja',pl,id:quem.id,dupla:true,lado:pl.idx?-1:1,cor:RARITY_COLORS[duas],dura:2100});
 }
 return duas;
}

/* ── Runa de Espinhos ── */
function espinhos(pl,e,golpe){
 const nv=CampProgressionSystem.talismaNivel('talismã_espinhos');if(!nv||!e||e.dead)return;
 const noChefe=chefe(e),t=agora();
 if(noChefe){if(t<(pl._espinhoEm||0))return;pl._espinhoEm=t+CFG.espinhosNoChefe}
 const k=META_BONUS.espinhos[min(3,nv)-1];
 // Cercado, a sarça já aberta dispara outra vez em vez de nascer por cima dela mesma.
 const lado=e.x<pl.x?-1:1,sarca=fx.find(o=>o.t==='sarca'&&o.pl===pl);
 if(!sarca)poe({t:'sarca',pl,lado,dura:560});else if(sarca.ms>260){sarca.ms=95;sarca.lado=lado}
 const raizes=fx.filter(o=>o.t==='raizes'&&o.alvo===e);
 if(raizes.length){for(const o of raizes)if(o.ms>o.dura*.6)o.ms=100}
 else for(const [dx,dy,atraso] of noChefe?[[-(e.radius||30)*.8,0,0],[(e.radius||30)*.8,3,60],[0,9,110]]:[[0,2,0]])poe({t:'raizes',alvo:e,x:e.x+dx,y:e.y,z:e.y,dx,dy,lado:dx<0?-1:1,atraso,dura:615});
 fere(pl,e,k*((noChefe?0:max(0,golpe))+pl.dmg),'talismã_espinhos','Runa de Espinhos');
}

/* ── Runa do Trovão: conta os acertos de qualquer arma. ── */
function acertou(pl,alvo){
 const nv=pl&&CampProgressionSystem.talismaNivel('talismã_trovao');if(!nv||!alvo)return;
 pl._trovao=(pl._trovao||0)+1;
 const t=agora();if(pl._trovao<META_BONUS.trovao_acertos[min(3,nv)-1]||t<(pl._trovaoEm||0))return;
 pl._trovao=0;pl._trovaoEm=t+CFG.trovao.espera;
 const pegos=new Set([alvo]);let de=alvo,n=0;
 for(;n<2;n++){
  const e=perto(de.x,de.y,CFG.trovao.alcance,pegos)[0];if(!e)break;
  pegos.add(e);raio(de.x,de.y-14,e,n);fere(pl,e,pl.dmg*META_BONUS.trovao_dano,'talismã_trovao','Runa do Trovão');de=e;
 }
 if(!n){raio(alvo.x-26,alvo.y-230,alvo,0,true);fere(pl,alvo,pl.dmg*META_BONUS.trovao_dano,'talismã_trovao','Runa do Trovão')}
 Audio.reforged('pulse',MXWorld.arena);
}
/* Do primeiro alvo ao segundo há um instante: dá para ver o raio pular. */
function raio(x,y,e,n,ceu=false){
 const atraso=n*90,s=F(x+e.x);
 poe({t:'raio',x,y,u:e.x,v:e.y-8,s,ceu,atraso,dura:460});
 poe({t:'descarga',x:e.x,y:e.y+(e.radius||14)*.9,z:e.y,s,atraso:atraso+45,dura:470});
 if(typeof marcarElemento==='function')marcarElemento(e,'electric',460+atraso);
}

/* ── Solado de Ferro: chamado a cada quadro do dash. ── */
function passo(pl){
 const nv=min(3,oficina('solado_ferro'));if(!nv)return;
 if(pl._soladoDe!==pl._rvDash){pl._soladoDe=pl._rvDash;pl._soladoPegos=new Set();pl._soladoEm=null}
 const l=hypot(pl._dashVx,pl._dashVy)||1,dx=pl._dashVx/l,dy=pl._dashVy/l,c=CFG.solado;
 // Um par de sulcos a cada passada; a poeira da freada sai em tick, quando o dash acaba.
 const em=pl._soladoEm;
 if(!em||hypot(pl.x-em.x,pl.y-em.y)>21){if(!em)poe({t:'poeira',x:pl.x-dx*14,y:pl.y+16,lado:dx<0?-1:1,dura:540});pl._soladoEm={x:pl.x,y:pl.y,dx,dy};poe({t:'trilho',x:pl.x,y:pl.y+13,...cena()?.rumo(dx,dy),dura:900})}
 for(const e of allTargets(enemies)){
  if(e.dead||e.damageable===false||pl._soladoPegos.has(e)||hypot(e.x-pl.x,(e.y-pl.y)*1.1)>(e.radius||12)+(pl.radius||14)+c.folga)continue;
  pl._soladoPegos.add(e);
  const lado=sign((e.y-pl.y)*dx-(e.x-pl.x)*dy)||1;
  // No meio da multidão só os três primeiros levantam poeira e clarão; os outros mostram a pancada no corpo.
  const cheio=pl._soladoPegos.size<=3,acerto=g.MXAcertos?.novo('martelo','solar',atan2(dy,dx),{critico:cheio,calmo:MXWorld.cfg?.flash===false});
  poe({t:'batida',alvo:e,x:e.x-dx*8,y:e.y-6,acerto,cheio,dura:acerto?.dur||240});if(cheio)poe({t:'poeira',x:e.x,y:e.y+(e.radius||12)+2,lado:lado>0?1:-1,atraso:40,dura:540});
  empurra(e,dx*c.frente-dy*lado*c.lado,dy*c.frente+dx*lado*c.lado,200);
  if(fere(pl,e,pl.dmg*META_BONUS.solado[nv-1],'solado_ferro','Solado de Ferro')>0)Audio.reforged('hit');
 }
}

/* ── Ecos da Hidra ── */
function atacou(pl,alvo){
 if(!pl._campEchoes?.has('hidra_bocas'))return;
 pl._bocas=(pl._bocas||0)+1;if(pl._bocas<CFG.bocas)return;
 const t=agora(),dx=alvo.x-pl.x,dy=alvo.y-pl.y,d=hypot(dx,dy)||1,lado=dx<0?-1:1,mira=dy/d<-.42?0:dy/d>.42?2:1;
 pl._bocas=0;pl._bocasFila=[1,2].map(i=>({em:t+i*CFG.bocasPasso,alvo}));
 // Cada cabeça abre a boca no instante do seu golpe (130 ms depois de sair das costas).
 for(const ord of [0,1])poe({t:'cabeca',pl,ord,lado,mira,atraso:ord*CFG.bocasPasso,dura:510});
 if(d<150&&!alvo._manualAim)for(const ord of [0,1])poe({t:'dentada',alvo,x:alvo.x+(ord?7:-5),y:alvo.y-8,atraso:10+ord*CFG.bocasPasso,desde:ord*60,dura:ord?450:210});
}
function repete(pl){
 const q=pl._bocasFila;if(!q?.length||agora()<q[0].em)return;
 let {alvo}=q.shift();
 if(alvo.dead&&!alvo._manualAim)alvo=pl.findNearest(enemies);
 if(!alvo)return;
 const inteiro=pl.dmg;pl.dmg=inteiro*CFG.bocasDano;
 try{pl.fireAt(alvo)}finally{pl.dmg=inteiro}
}
function mare(pl){
 const c=CFG.mare;poe({t:'mare',x:pl.x,y:pl.y+12,raio:c.raio,dura:1340,s:F(pl.x)});
 for(const e of allTargets(enemies)){
  const dx=e.x-pl.x,dy=e.y-pl.y,d=hypot(dx,dy)||1;if(e.dead||d>c.raio)continue;
  empurra(e,dx/d*c.forca*(1.15-d/c.raio*.6),dy/d*c.forca*(1.15-d/c.raio*.6),320);
  if(!chefe(e)&&!e.objectiveTarget&&!e.slowImmune&&!e.frozen){e.slowed=true;e.slowTimer=max(e.slowTimer||0,c.lento)}
 }
 triggerScreenShake(6,220);Audio.reforged('rupture');
}

/* ── Ecos da Medusa ── */
const vivo=e=>e&&!e.dead&&e.hp>0;
function gorgona(pl){
 const c=CFG.olhar,alvo=perto(pl.x,pl.y,c.alcance,new Set()).find(e=>!chefe(e)&&!e.objectiveTarget&&!e.frozen&&!e.freezeImmune);if(!alvo)return false;
 poe({t:'gorgona',pl,alvo,lado:alvo.x<pl.x?-1:1,dura:940,faz:{em:c.dispara,fn(){
  if(!vivo(alvo)||alvo.frozen)return;
  alvo.frozen=true;alvo.slowed=false;alvo.frozenTimer=c.pedra;alvo._pedra=true;Audio.reforged('grecia','pedra');
  spawnParts(alvo.x,alvo.y-6,'#d9d4c8',9,46);spawnParts(alvo.x,alvo.y-6,'#c78aee',5,40);
 }}});
 Audio.reforged('grecia','abre');return true;
}
function cobra(pl){
 const c=CFG.cobra,alvo=perto(pl.x,pl.y,c.alcance,new Set())[0];if(!alvo)return false;
 const lado=alvo.x<pl.x?-1:1;
 poe({t:'cobra',pl,alvo,lado,x:pl.x,y:pl.y,u:alvo.x,v:alvo.y-6,s:pl._cobraN=(pl._cobraN||0)+1,dura:560,faz:{em:c.morde,fn(){
  if(!vivo(alvo))return;
  fere(pl,alvo,pl.dmg*c.dano,'medusa_cobras','Cabelo Vivo');spawnParts(alvo.x,alvo.y-6,'#7fd68c',6,44);
  if(typeof marcarElemento==='function')marcarElemento(alvo,'poison',520);
 }}});
 Audio.reforged('grecia','sibilo');return true;
}
/* A casca é um retrato do herói no instante em que ele sai de dentro dela. */
function pele(pl){
 const c=CFG.pele,x=pl.x,y=pl.y;pl.inv=true;pl.invT=max(pl.invT||0,c.some);
 poe({t:'pele',pl,x,y,tela:cena()?.casca(pl)||null,dura:c.estoura+520,faz:{em:c.estoura,fn(){
  for(const e of perto(x,y,c.raio,new Set())){fere(pl,e,pl.dmg*c.dano,'medusa_pele','Troca de Pele');const d=hypot(e.x-x,e.y-y)||1;empurra(e,(e.x-x)/d*46,(e.y-y)/d*46,200)}
  spawnParts(x,y-8,'#e6dce4',14,90);triggerScreenShake(5,180);Audio.reforged('rupture');
 }}});
 Audio.reforged('grecia','sibilo');
}
/* Recarga que só zera quando há em quem usar. */
const recarrega=(pl,id,dt,espera,fn)=>{if(!pl._campEchoes?.has(id))return;const k='_t_'+id;pl[k]=(pl[k]??espera*.4)-dt*1000;if(pl[k]<=0)pl[k]=fn(pl)?espera:220};

/* ── Merlin ── */
const peso=id=>{const nv=min(3,merlin('destino_padroeiro'));return nv&&campanha()&&CampProgressionSystem.patron()===id?META_BONUS.padroeiro[nv-1]:1};
function gastaLeitura(){if(leituras<1)return false;leituras--;return true}
const RELIQUIAS=['skeleton_king','aracne','ice_giant','worm','balrog','hydra'];
function trofeu(onda=wave){
 const nv=min(3,merlin('destino_trofeu'));if(!nv||!campanha())return;
 trofeus++;
 const total=trofeus*META_BONUS.trofeu[nv-1];
 for(const pl of [player,player2])if(pl)pl._trofeuVivo=total;
 // Sai no começo da onda seguinte: o chefe acabou de cair e a tela ainda é dele.
 const id=RELIQUIAS[max(0,min(RELIQUIAS.length-1,R(onda/5)-1))];
 for(const pl of herois())poe({t:'trofeu',pl,id,cor:'#ffab3c',dura:2180,avisa:pl===player?{em:300,texto:'TROFÉU VIVO: +'+porCento(total)+' DE DANO',sobe:126}:null});
}

/* ── Relógio ── */
const temDesenho=()=>['talismã_espinhos','talismã_trovao','solado_ferro','bigorna_viagem','primeira_arma'].some(oficina)||['destino_credito','destino_trofeu'].some(merlin)
 ||herois().some(pl=>['hidra_bocas','hidra_mare','hidra_cabeca','medusa_olhar','medusa_cobras','medusa_pele'].some(id=>pl._campEchoes?.has(id)));
function tick(dt){
 // A folha desce no começo da partida, e só para quem vai usar.
 if(!visto){visto=true;if(temDesenho())cena()?.baixa()}
 const nv=CampProgressionSystem.talismaNivel('talismã_trovao'),pede=nv?META_BONUS.trovao_acertos[min(3,nv)-1]:0;
 for(const pl of herois()){
  repete(pl);recarrega(pl,'medusa_olhar',dt,CFG.olhar.espera,gorgona);recarrega(pl,'medusa_cobras',dt,CFG.cobra.espera,cobra);
  if(pl.dir==='left')pl._ladoBonus=-1;else if(pl.dir==='right')pl._ladoBonus=1;
  // Estática no corpo quando faltam poucos acertos para o raio.
  const falta=pede-(pl._trovao||0);pl._estatica=!pede||falta>3?0:falta>1?1:2;
  if(pl._soladoEm&&!pl._dashActive){const {dx,dy}=pl._soladoEm;poe({t:'poeira',x:pl.x+dx*12,y:pl.y+16+max(0,dy*4),lado:dx<0?-1:1,dura:540});pl._soladoEm=null}
  // Cabeça Nova: o filhote nasce no ombro, fica enquanto a vida volta e some se o herói apanha.
  const volta=!!pl._campEchoState?.regrowing;
  if(volta||pl._broto>0)pl._broto=max(0,min(420,(pl._broto||0)+dt*(volta?1000:-2200)));
  if(volta&&(pl._escama=(pl._escama||0)-dt)<=0){pl._escama=.27;const s=pl._escamas=(pl._escamas||0)+1;poe({t:'escama',pl,dx:(s%2?1:-1)*(6+s*5%8),s,dura:760})}
 }
 if(!fx.length)return;
 for(const o of fx){
  // Bigorna e saco esperam a luta começar para escolher o lugar.
  if(o.x===undefined&&o.pl){o.x=o.pl.x+(o.lado??0)*52;o.y=o.pl.y+(o.t==='credito'?22:15);if(!o.lado&&o.t==='credito')o.y+=16}
  o.ms+=dt*1000;
  if(o.faz&&o.ms>=o.faz.em){const f=o.faz.fn;o.faz=null;f()}
  if(o.avisa&&o.ms>=o.avisa.em){spawnLevelUpNotice(o.pl.x+.5,o.pl.y-o.avisa.sobe,o.avisa.texto,o.pl.idx||0);o.avisa=null}
 }
 fx=fx.filter(o=>o.ms<o.dura);
}
const chao=c=>cena()?.chao(c,fx),desenha=c=>{if(fx.length)cena()?.desenha(c,fx)},ents=c=>cena()?.ents(c,fx,herois(),agora())||[],aro=pl=>fx.length?cena()?.aro(pl,fx)||null:null;

g.MXBonus={CFG,fere,empurra,comeca,naLargada,fusao,espinhos,acertou,passo,atacou,mare,pele,peso,gastaLeitura,trofeu,tick,chao,ents,desenha,aro,
 get leituras(){return leituras},get trofeus(){return trofeus},get efeitos(){return fx}};
})(globalThis);
