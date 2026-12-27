/* Guarda do progresso: recusa ganho que o jogo não consegue dar. Os limites são folgados de
   propósito: quem joga nunca encosta neles. Ao ver uma mudança feita por fora, o jogo para de
   salvar até a página recarregar; o que já estava salvo continua lá (docs/SEGURANCA.md). */
(function(g){
'use strict';
const S=g.SaveSystem,hora=()=>performance.now(),num=v=>{const n=Number(v);return Number.isFinite(n)?n:0},lido=t=>{try{return JSON.parse(t)||{}}catch(_){return {}}};
const max=Math.max,min=Math.min,soma=o=>Object.values(o||{}).reduce((a,v)=>a+num(v),0),ligados=o=>Object.values(o||{}).filter(Boolean).length;
const INTEIRO=1e6;                                     // nenhum estoque honesto chega perto

/* ── Aviso ── */
let caixa=null;
function mostra(texto,fica){
 const poe=()=>{
  caixa?.remove();caixa=document.createElement('div');caixa.id='mx-guarda';caixa.setAttribute('role','status');
  const p=document.createElement('p');p.textContent=texto;caixa.append(p);
  if(fica){const b=document.createElement('button');b.type='button';b.textContent='Recarregar';b.onclick=()=>location.reload();caixa.append(b)}
  else{const c=caixa;setTimeout(()=>c.remove(),9000)}
  document.body.append(caixa);
 };
 if(document.body)poe();else addEventListener('DOMContentLoaded',poe,{once:true});
}
const devolvido=()=>mostra('O salvamento foi mudado por fora do jogo. Voltamos para a última cópia boa.');
let motivo='';
function acusa(porque){
 if(motivo||S.lab)return false;
 motivo=porque;S.tranca();
 mostra('Algo no jogo foi mudado por fora. Nada mais será salvo até você recarregar a página.',true);
 return false;
}

/* ── Ganho com teto ── um balde por recurso: cheio no começo, volta a encher com o tempo.
   `sobra` guarda o que foi gasto, porque o jogo salva o gasto antes de salvar a compra. */
const baldes=new Map();
function cabe(nome,quanto,teto,porSegundo){
 if(quanto<=0)return true;
 const agora=hora(),b=baldes.get(nome)||{v:teto,t:agora};
 b.v=min(teto,b.v+(agora-b.t)/1000*porSegundo);b.t=agora;baldes.set(nome,b);
 if(quanto>b.v)return false;
 b.v-=quanto;return true;
}
const sobra=new Map();
/* Quanto entrou além do que saiu, contando a compra (gasto) e o desfazer (volta). */
function entrou(nome,velho,novo,gasto=0,volta=0){
 const d=novo-velho+gasto-volta,s=sobra.get(nome)||0;
 if(d<=0){sobra.set(nome,s-d);return 0}
 const usa=min(s,d);sobra.set(nome,s-usa);return d-usa;
}

/* ── O que cada salvamento pode ganhar ── */
const melhorias=()=>[...META_UPGRADE_DEFS.map(d=>['metaUpgrades',d]),...Object.values(WORKSHOP_DEFS).flat().map(d=>['workshopUpgrades',d])];
function vila(novo,velho){
 const gasto={},volta={},paga=(o,c)=>{for(const k in c)o[k]=(o[k]||0)+num(c[k])};
 for(const [onde,d] of melhorias()){
  const a=num(velho[onde]?.[d.id]),b=num(novo[onde]?.[d.id]);
  if(b>d.maxLevel||b<0)return 'nível impossível: '+d.id;
  for(let l=a;l<b;l++)paga(gasto,d.cost(l));
  for(let l=b;l<a;l++)paga(volta,d.cost(l));
 }
 const ta=velho.valley?.levels||{},tb=novo.valley?.levels||{};
 for(const k in tb){
  const a=num(ta[k]),b=num(tb[k]);if(b>5)return 'treino impossível: '+k;
  for(let n=a+1;n<=b;n++)paga(gasto,{moedas:Math.floor((n*40+15*n*n)*.85),madeira:2*n+2,pedra:2*n+2});
 }
 let total=0;const ia=velho.inventory||{},ib=novo.inventory||{};
 for(const k of new Set([...Object.keys(ia),...Object.keys(ib),...Object.keys(gasto),...Object.keys(volta)].filter(k=>k!=='moedas'&&!(k in CampProgressionCore.ARTIFACT_DEFS)&&!(k in fishInventory)))){
  const b=num(ib[k]);if(b>INTEIRO||ib[k]===Infinity)return 'estoque impossível: '+k;
  total+=entrou('i:'+k,num(ia[k]),b,gasto[k],volta[k]);
 }
 if(!cabe('materiais',total,400,.5))return 'materiais demais de uma vez';
 if(!cabe('moedas',entrou('moedas',num(velho.campCoins),num(novo.campCoins),gasto.moedas),1500,2))return 'moedas demais de uma vez';
 return '';
}
function ecos(novo,velho){
 const gasto={};let total=0;
 for(const e of CampProgressionCore.ECHO_DEFS)if(novo.echoesUnlocked?.[e.id]&&!velho.echoesUnlocked?.[e.id])gasto[e.artifact]=(gasto[e.artifact]||0)+num(e.cost[e.artifact]);
 for(const k in novo.artifacts||{})total+=entrou('a:'+k,num(velho.artifacts?.[k]),num(novo.artifacts[k]),gasto[k]);
 return cabe('artefatos',total,10,1/30)?'':'artefatos demais de uma vez';
}
let onda=0,vista=0;                                    // a onda de agora e a maior que esta página viu
const REGRAS={
 mago_hordas_v4:vila,
 mvh_camp_progression_v1:ecos,
 mvh_amuletos_v1:(n,v)=>cabe('amuletos',(n.tem?.length||0)-(v.tem?.length||0),3,1/45)?'':'amuletos demais de uma vez',
 mvh_pets:(n,v)=>cabe('pets',ligados(n.capturedPets)-ligados(v.capturedPets),3,1/45)?'':'companheiros demais de uma vez',
 mvh_pet_levels:(n,v)=>Object.values(n.levels||{}).some(l=>num(l)>PET_TRAIN_MAX_LEVEL)?'companheiro acima do nível':cabe('petsNivel',soma(n.levels)-soma(v.levels),12,1/8)?'':'treino de companheiro rápido demais',
 mvh_fish:(n,v)=>cabe('peixes',soma(n)-soma(v),60,1/2)?'':'peixes demais de uma vez',
};
const partida=()=>max(vista,onda)+1;                   // a onda vira antes de o laço passar por aqui
function regra(key,texto,velho){
 if(S.lab)return true;
 if(key==='mvh_max_wave')return num(texto)<=max(num(velho),partida())||acusa('onda que ninguém jogou');
 if(key==='mvh_campaign_complete')return texto!=='1'||velho==='1'||partida()>=CAMPAIGN_LAST_WAVE||acusa('campanha que ninguém jogou');
 const r=Object.hasOwn(REGRAS,key)&&REGRAS[key];if(!r)return true;
 const ruim=r(lido(texto),lido(velho));
 return !ruim||acusa(ruim);
}

/* ── Durante a partida ── as regras do jogo não mudam depois de carregar. */
let base=null,medida=null,espera=0;
const TABELAS=()=>({CLASS_DEFS,DIFF,WEAPON_DEFS,LOOT_DEFS,META_UPGRADE_DEFS,WORKSHOP_DEFS,PET_TRAIN_COSTS,EXPEDITION_REWARDS});
const MOLDES=()=>[Player.prototype,Enemy.prototype];
function resumo(o){
 const ja=new Set();
 return JSON.stringify(o,(k,v)=>{if(typeof v==='function')return String(v);if(v&&typeof v==='object'){if(ja.has(v))return 0;ja.add(v)}return v});
}
const golpes=p=>Object.getOwnPropertyNames(p).filter(k=>typeof Object.getOwnPropertyDescriptor(p,k).value==='function');
function fixa(){base={tabelas:Object.fromEntries(Object.entries(TABELAS()).map(([k,v])=>[k,resumo(v)])),moldes:MOLDES().map(p=>golpes(p).map(k=>[k,p[k]]))}}
function regrasIntactas(){
 for(const [k,v] of Object.entries(TABELAS()))if(resumo(v)!==base.tabelas[k])return acusa('tabela mudada: '+k);
 return true;
}
const herois=()=>[player,gameMode===2?player2:null].filter(Boolean);
function comeca(){
 if(S.lab||!base)return;
 onda=wave;espera=0;regrasIntactas();
 medida={moedas:totalCoins,p:herois().map(p=>({p,vida:p.maxHp,dano:p.dmg,passo:p.speed}))};
}
function tick(dt){
 if(S.lab||motivo||!medida||(espera+=dt)<.5)return;
 espera=0;
 if(g.MXLab)return acusa('laboratório ligado por fora');
 if(wave!==onda){if(wave>onda+1)return acusa('onda pulada');onda=wave;if(!regrasIntactas())return}
 if(!bossRushMode)vista=max(vista,onda);
 if(totalCoins-medida.moedas>3000)return acusa('moedas demais na partida');
 medida.moedas=totalCoins;
 for(const m of medida.p){
  const p=m.p;
  if(p.maxHp>m.vida*60||p.hp>m.vida*60||p.dmg>m.dano*80||p.speed>m.passo*8)return acusa('herói forte demais');
  if(['takeDmg','gainXP','update'].some(k=>Object.hasOwn(p,k)))return acusa('herói trocado');
 }
 MOLDES().forEach((p,i)=>{for(const [k,f] of base.moldes[i])if(p[k]!==f)return acusa('golpe trocado: '+k)});
}

/* Salvamento antigo, de antes do selo, pode ter vindo mexido: os níveis voltam para o máximo de verdade. */
function acerta(){
 for(const [onde,d] of melhorias()){const o=onde==='metaUpgrades'?metaUpgrades:workshopUpgrades,v=o[d.id];if(num(v)>d.maxLevel)o[d.id]=typeof v==='boolean'?v:d.maxLevel}
 for(const k in globalInventory)if(!(num(globalInventory[k])<=INTEIRO))globalInventory[k]=0;
 if(!(campCoins<=INTEIRO))campCoins=0;
}
S.aoMexer=devolvido;if(S.avisos.length)devolvido();
S.vigia(regra);Object.freeze(S);
const fixo=(k,v)=>Object.defineProperty(g,k,{value:v,writable:false,configurable:false,enumerable:true});
fixo('SaveSystem',S);fixo('MXGuarda',Object.freeze({comeca,tick,motivo:()=>motivo}));
acerta();
if(document.readyState==='complete')fixa();else addEventListener('load',fixa,{once:true});
})(window);
