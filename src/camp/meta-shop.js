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

// ══════════════════════════════════════════════════════════════
