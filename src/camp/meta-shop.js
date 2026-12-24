// ══════════════════════════════════════════════
// META-SHOP (Mago Merlin)
// ══════════════════════════════════════════════
function openMetaShop(){
  const discovery=CampProgressionSystem.hasNewDiscoveries();
  if(discovery) metaCurrentTree='ecos';
  renderMetaShop();
  if(discovery){
    MXCampUI.notice('Novo artefato encontrado. Veja os Ecos disponíveis.');
    CampProgressionSystem.markDiscoveriesSeen();
  }
}
function closeMetaShop(){ MXCampUI.close('merlin'); }

function canAffordMeta(costObj){
  return CampProgressionSystem?CampProgressionSystem.canAfford(costObj):Object.entries(costObj).every(([key,val])=>(globalInventory[key]||0)>=val);
}

let metaCurrentTree = 'alma';
function metaSetTree(tree){ metaCurrentTree=tree; renderMetaShop(); }

function metaUpgradePixelKind(id){
  return ({
    vida_base:'heart',
    dano_base:'sword',
    velocidade:'boots',
    sorte_loot:'leaf',
    arma_sword:'sword',
    arma_bow:'bow',
    arma_axe:'axe',
    farm_velocidade:'sprout',
    farm_raridade:'root',
    farm_parcelas:'plot',
    exp_resistencia:'shield',
    exp_eventos:'dice',
    exp_recuperacao:'heart',
    destino_reviver:'heart',
    destino_credito:'credito',
    destino_leitura:'leitura',
    destino_padroeiro:'padroeiro',
    destino_trofeu:'trofeu',
    destino_eco:'eco4',
    gastro_maestria:'bowl',
    gastro_precisao:'target',
    gastro_mesa:'feast',
    gastro_mares:'fishing',
    gastro_profundezas:'abyss',
    gastro_conservacao:'chest',
  })[id]||'spark';
}

function renderMetaShop(){ MXCampUI.show('merlin',metaCurrentTree); }

function buyMetaUpgrade(id){
  const def = META_UPGRADE_DEFS.find(d=>d.id===id);
  if(!def) return;
  const currentLevel = (typeof metaUpgrades[id]==='boolean') ? (metaUpgrades[id]?1:0) : (metaUpgrades[id]||0);
  if(currentLevel >= def.maxLevel) return;
  const cost = def.cost(currentLevel);
  if(!canAffordMeta(cost)) return;
  if(!CampProgressionSystem.consume(cost)) return;
  // Apply upgrade
  if(def.maxLevel===1) metaUpgrades[id]=true;
  else metaUpgrades[id]=(currentLevel+1);
  savePersistentData(true);
  renderMetaShop();
  return true;
}

/* Desfazer: o último nível volta inteiro para o estoque e a taxa sai do cofre da vila.
   Níveis altos custam mais para desfazer, senão trocar de ideia a cada partida seria de graça. */
const TAXA_DE_DESFAZER=20;
function metaUndoInfo(id){
  const def=META_UPGRADE_DEFS.find(d=>d.id===id),level=def?Number(metaUpgrades[id])||0:0;
  if(!level) return null;
  const mesaCheia=id==='gastro_mesa'&&activeCookingBuffs.length>3,ecosCheios=id==='destino_eco'&&CampProgressionSystem.exportState().equippedEchoes.length>3;
  return {level,taxa:TAXA_DE_DESFAZER*level,volta:def.cost(level-1),
    impede:mesaCheia?'Há 4 refeições na mesa. Use uma antes de desfazer.':ecosCheios?'Há 4 Ecos ativos. Desequipe um antes de desfazer.':''};
}
function undoMetaUpgrade(id){
  const info=metaUndoInfo(id);
  if(!info||info.impede||campCoins<info.taxa||state==='playing') return false;
  campCoins-=info.taxa;totalCoins=campCoins;
  metaUpgrades[id]=META_UPGRADE_DEFS.find(d=>d.id===id).maxLevel===1?false:info.level-1;
  CampProgressionSystem.giveBack(info.volta);
  savePersistentData(true);
  renderMetaShop();
  return true;
}

// ══════════════════════════════════════════════
// MALDIÇÕES DO MERLIN
// ══════════════════════════════════════════════
/* Uma por partida, e só na campanha: piora um número e paga em dobro de dois jeitos. "achados"
   soma na chance de cair material; "porOnda" são moedas da vila por onda vencida, pagas no fim.
   Quem desiste no meio não recebe. Risco: vida e dano (inimigos), chefe (vida de chefes e
   minichefes), ritmo (pressa da horda), ouro (moedas da partida) e passo (seu andar). */
const MXMaldicao=(()=>{
  const LISTA=Object.freeze([
    {id:'bolso',kind:'pouch',name:'Bolso Furado',ouro:.5,achados:.4,porOnda:3,desc:'Metade do ouro some no caminho. Merlin jura que o buraco já estava lá.'},
    {id:'chumbo',kind:'boot',name:'Bota de Chumbo',passo:.86,achados:.4,porOnda:3,desc:'Suas botas pesam o mesmo que a sua consciência.'},
    {id:'fila',kind:'time',name:'Fila do Inferno',ritmo:1.35,achados:.35,porOnda:4,desc:'A horda chega mais depressa e ninguém respeita a vez.'},
    {id:'mimado',kind:'crown',name:'Chefe Mimado',chefe:1.55,achados:.45,porOnda:5,desc:'Chefes e minichefes foram bem alimentados. Por você, da última vez.'},
    {id:'vidro',kind:'bone',name:'Ossos de Vidro',dano:1.35,achados:.6,porOnda:5,desc:'Tudo dói mais. Não espirre perto de esqueletos.'},
    {id:'teimosia',kind:'skulls',name:'Horda Teimosa',vida:1.35,achados:.6,porOnda:5,desc:'Os inimigos leram um livro de autoajuda e agora não desistem.'},
    {id:'letras',kind:'dice',name:'Letras Miúdas',sorteio:2,achados:1.1,porOnda:9,desc:'Assine sem ler. Merlin sorteia duas maldições na saída e ainda ri.'},
  ].map(Object.freeze));
  const pct=(v,base=1)=>Math.round(Math.abs(v-base)*100)+'%';
  const RISCO={vida:m=>'+'+pct(m.vida)+' vida dos inimigos',dano:m=>'+'+pct(m.dano)+' dano recebido',chefe:m=>'+'+pct(m.chefe)+' vida dos chefes',
    ritmo:m=>'horda '+pct(m.ritmo)+' mais rápida',ouro:m=>'−'+pct(m.ouro)+' moedas na partida',passo:m=>'−'+pct(m.passo)+' velocidade sua',
    sorteio:m=>m.sorteio+' maldições sorteadas'};
  const riscos=m=>Object.keys(RISCO).filter(k=>m[k]).map(k=>RISCO[k](m));
  const premios=m=>['+'+pct(m.achados,0)+' achados na partida',m.porOnda+' moedas da vila por onda vencida'];
  const acha=id=>LISTA.find(m=>m.id===id)||null;
  let contrato=null,ativas=[],ultimo=null;
  const o={LISTA,riscos,premios,
    get escolhida(){return acha(CampProgressionSystem.curse())},
    escolhe(id){const m=acha(id);CampProgressionSystem.setCurse(m&&this.escolhida!==m?m.id:null);return this.escolhida},
    // Sai para a partida: gasta a escolha do Merlin e já pesa no herói.
    comeca(herois){
      contrato=null;ativas=[];ultimo=null;
      if(typeof bossRushMode!=='undefined'&&bossRushMode)return null;
      contrato=this.escolhida;if(!contrato)return null;
      CampProgressionSystem.setCurse(null);
      const sorte=LISTA.filter(m=>!m.sorteio);
      if(contrato.sorteio)while(ativas.length<contrato.sorteio)ativas.push(...sorte.splice(Math.floor(Math.random()*sorte.length),1));
      else ativas=[contrato];
      for(const pl of herois)if(pl)pl.speed*=o.passo;
      return contrato;
    },
    get contrato(){return contrato},get ativas(){return ativas},get ultimo(){return ultimo},
    get achados(){return contrato?contrato.achados:0},
    paga(ondas){
      if(!contrato)return null;
      ultimo={nome:contrato.name,ondas:Math.max(0,ondas|0),moedas:contrato.porOnda*Math.max(0,ondas|0)};
      campCoins+=ultimo.moedas;contrato=null;ativas=[];
      return ultimo;
    }};
  for(const k of ['vida','dano','chefe','ritmo','ouro','passo'])Object.defineProperty(o,k,{get:()=>ativas.reduce((v,m)=>v*(m[k]||1),1)});
  return Object.freeze(o);
})();
globalThis.MXMaldicao=MXMaldicao;

// ══════════════════════════════════════════════════════════════
