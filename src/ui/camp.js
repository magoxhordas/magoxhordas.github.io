// The panels read the same stores as farming, fishing, cooking and combat.
// Only the selected entry, filter and keyboard focus belong to the UI.
(function(g){
 'use strict';
 const P=CampProgressionSystem, $=id=>document.getElementById(id);
 const sections={
   bag:{root:'inventory-panel',grid:'inv-grid',icon:'chest',title:'Mochila',tag:'Inventário',tabs:{
     all:'Tudo',raw:'Materiais',seed:'Sementes',crop:'Colheitas',fish:'Peixes',artifact:'Artefatos',amuletos:'Amuletos'}},
   forge:{root:'workshop-panel',grid:'ws-grid',icon:'hammer',title:'Oficina',tag:'Forja permanente',tabs:{
     tools:'Ferramentas',arsenal:'Arsenal',enchants:'Runas'}},
   merlin:{root:'meta-shop',grid:'meta-grid',icon:'wizard',title:'Merlin',tag:'Progressão permanente',tabs:{
     alma:'Alma',fazenda:'Fazenda',expedicao:'Expedição',destino:'Destino',gastronomia:'Gastronomia',ecos:'Ecos',maldicao:'Maldições'}}
 };
 let mode,tab,root,selected,query='',owned=false,previous,paused=false;
 const icon=(name,size=32)=>gamePixelIconHtml(name,size);
 const niche=name=>'<span class="rv-nicho">'+icon(name,48)+'</span>';
 const fold=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const find=sel=>root.querySelector(sel);
 const stock=()=>[...Object.keys(LOOT_DEFS),...Object.keys(PET_MATERIALS),...CampFarmingData.SEMENTES,...FISH_DEFS.map(v=>v.id),...Object.keys(P.ARTIFACT_DEFS)];
 const label=id=>id.startsWith('semente_')?'Semente de '+LOOT_DEFS[id.slice(8)].name:P.ingredientName(id);
 const category=id=>id.startsWith('semente_')?'seed':P.ingredientSource(id)!=='global'?P.ingredientSource(id):LOOT_DEFS[id]?.growTime?'crop':'raw';
 const items=()=>stock().map(id=>({id,name:label(id),kind:P.ingredientPixelKind(id),qty:P.quantity(id),group:category(id)}))
   .sort((a,b)=>Number(b.qty>0)-Number(a.qty>0));
 function upgrade(def,forge){
   const id=def.id,level=Number((forge?workshopUpgrades:metaUpgrades)[id])||0;
   const max=level>=def.maxLevel,cost=max?{}:def.cost(level);
   const talisma=forge&&id.startsWith('talismã_');
   return {...def,level,max,cost,ready:!max&&P.canAfford(cost),kind:forge?def.pixelIcon:metaUpgradePixelKind(id),
     talisma,equipped:talisma&&P.levaTalisma(id)};
 }
 function echoes(){
   // `rival`: o Eco do mesmo chefe que está valendo. Equipar este tira aquele.
   const data=P.exportState(),ativos=P.ECHO_DEFS.filter(d=>data.equippedEchoes.includes(d.id));
   return P.ECHO_DEFS.map(d=>({...d,echo:true,kind:P.ARTIFACT_DEFS[d.artifact].pixelKind,
     unlocked:!!data.echoesUnlocked[d.id],equipped:ativos.includes(d),
     rival:ativos.find(v=>v.artifact===d.artifact&&v!==d),ready:P.canAfford(d.cost)}));
 }
 function entries(){
   if(tab==='amuletos')return MXAmuletos.LISTA.map(a=>({...a,amuleto:true,name:a.nome,kind:a.icone,tem:MXAmuletos.tem(a.id),equipped:MXAmuletos.usa(a.id)}));
   if(mode==='bag')return items().filter(d=>(tab==='all'||d.group===tab)&&(!owned||d.qty)&&fold(d.name).includes(fold(query)));
   if(tab==='ecos')return echoes();
   if(tab==='maldicao')return MXMaldicao.LISTA.map(d=>({...d,praga:true,equipped:MXMaldicao.escolhida===d}));
   const forge=mode==='forge';
   return (forge?WORKSHOP_DEFS[tab]:META_UPGRADE_DEFS.filter(d=>d.tree===tab)).map(d=>upgrade(d,forge));
 }
 function origin(id){
   const kind=category(id);
   if(kind==='artifact'){
     const d=P.ARTIFACT_DEFS[id];return d.origin+' · onda '+d.wave;
   }
   if(PET_MATERIALS[id])return 'Missão no santuário · '+Object.keys(EXPEDITION_REWARDS).filter(key=>EXPEDITION_REWARDS[key].items.some(([k])=>id===k)).map(k=>PET_DEFS[k].name).join(' ou ');
   if(kind==='fish')return 'Pesca no lago · '+FISH_DEFS.find(v=>v.id===id).rarity;
   if(kind==='crop')return 'Colha na horta após regar e sobreviver às ondas.';
   if(kind==='seed'){
     const crop=LOOT_DEFS[id.slice(8)],n=Math.max(1,crop.growTime-metaUpgrades.farm_velocidade);
     return 'Encontre nas expedições. Plante e regue para colher '+crop.yield+' em '+n+(n===1?' onda.':' ondas.');
   }
   return 'Recolha nas expedições ou como recompensa de contratos.';
 }
 function uses(id){
   const rows=[];
   function add(area,d,cost){
     if(cost?.[id])rows.push('<li><span>'+d.name+'</span><small>'+area+' · ×'+cost[id]+'</small></li>');
   }
   if(id==='trigo')rows.push('<li><span>Treinamento de pets</span><small>Santuário</small></li>');
   for(const d of Object.values(WORKSHOP_DEFS).flat())add('Oficina',d,upgrade(d,true).cost);
   for(const d of META_UPGRADE_DEFS)add('Merlin',d,upgrade(d,false).cost);
   for(const d of echoes())if(!d.unlocked)add('Eco',d,d.cost);
   for(const d of COOKING_RECIPES)add(P.recipeUnlocked(d)?'Cozinha':'Bloqueada',d,P.recipeCost(d));
   return rows.length?'<h4>Usado em</h4><ul class="rv-usos">'+rows.join('')+'</ul>':'';
 }
 function ingredients(d){
   if(d.max||d.unlocked)return '';
   return '<h4>Materiais <small>Você tem / custa</small></h4><ul class="rv-custo">'+Object.entries(d.cost).map(([id,need])=>{
     const have=P.quantity(id),missing=need-have;
     return '<li class="'+(missing>0?'falta':'')+'" title="'+origin(id)+'">'+niche(P.ingredientPixelKind(id))+'<span>'+label(id)+'</span><b>'+have+' / '+need+
       (missing>0?' <em>'+(missing===1?'falta ':'faltam ')+missing+'</em>':'')+'</b></li>';
   }).join('')+'</ul>';
 }
 function points(d){
   return Array.from({length:d.maxLevel},(_,i)=>'<i class="'+(i<d.level?'lit':'')+'"></i>').join('');
 }
 function summary(d){
   if(d.amuleto)return d.equipped?'Vai com você':d.tem?'Na coleção':'Atrás de alguma porta';
   if(mode==='bag')return sections.bag.tabs[d.group];
   if(d.praga)return MXMaldicao.riscos(d)[0];
   if(d.echo)return d.equipped?'Equipado':d.unlocked?'Desperto':'Adormecido';
   return (d.max?'Máximo':'Nível '+d.level+' / '+d.maxLevel)+' <span class="rv-points">'+points(d)+'</span>';
 }
 function tile(d){
   if(d.amuleto)return '<button type="button" data-entry="'+d.id+'" aria-pressed="'+(d.id===selected)+'"'+(d.tem?'':' class="rv-falta"')+'><span class="rv-nicho">'+MXAmuletos.joia(d.id)+'</span>'+
     '<span>'+(d.tem?d.name:'???')+'<small>'+summary(d)+'</small></span><b>'+(d.equipped?'Usando':'')+'</b></button>';
   const status=mode==='bag'?'×'+d.qty:d.praga?(d.equipped?'Aceita':''):d.equipped?(d.talisma?'Vai':'Ativo'):d.max||d.unlocked?'✓':d.ready?'Pronto':'';
   return '<button type="button" data-entry="'+d.id+'" aria-pressed="'+(d.id===selected)+'">'+niche(d.kind)+
     '<span>'+d.name+'<small>'+summary(d)+'</small></span><b class="'+(d.qty===0?'empty':d.max||d.unlocked?'ouro':'')+'">'+status+'</b></button>';
 }
 // Cabeçalho do chefe na aba Ecos: de quem são os três e qual deles vale.
 function chief(d,rows){
   const vale=rows.find(v=>v.artifact===d.artifact&&v.equipped);
   return '<h4 class="rv-chefe'+(vale?' tem':'')+'">'+icon(d.kind,24)+'<span>'+d.origin+'</span><small>'+(vale?'Escolhido':'Escolha um')+'</small></h4>';
 }
 function details(d){
   const bag=mode==='bag',forge=mode==='forge',seed=d?.group==='seed';
   const detail=find('article');
   if(!d){detail.innerHTML='<p>Nenhum item encontrado. Altere a busca ou os filtros.</p>';return;}
   if(d.praga){praga(detail,d);return}
   if(d.amuleto){amuleto(detail,d);return}
   const atCamp=state==='hub'&&g.CampV2;
   const title=bag?'Em estoque · '+d.qty:d.echo?d.origin:(d.max?'Nível máximo':'Nível '+d.level+' → '+(d.level+1));
   let description=bag?origin(d.id):forge?d.desc(Math.min(d.level,d.maxLevel-1)):d.desc;
   if(forge&&d.level&&!d.max)description='<small>Atual</small>'+d.desc(d.level-1)+'<small>Próximo nível</small>'+description;
   if(mode==='merlin'&&!d.echo){
     const value={
       vida_base:n=>'+'+META_BONUS.vida_base*n+' de vida',dano_base:n=>'+'+porCento(META_BONUS.dano_base*n)+' de dano',velocidade:n=>'+'+porCento(META_BONUS.velocidade*n)+' de velocidade',
       sorte_loot:n=>porCento(SAQUE_BASE+META_BONUS.sorte_loot*n)+' de chance base',exp_recuperacao:n=>porCento(META_BONUS.exp_recuperacao*n)+' de vida por onda',
       farm_raridade:n=>'+'+porCento(META_BONUS.farm_raridade*n)+' de chance relativa',exp_resistencia:n=>porCento(META_BONUS.exp_resistencia*n)+' de redução',
       farm_velocidade:n=>n+(n===1?' onda a menos':' ondas a menos'),destino_reviver:n=>n+(n===1?' retorno':' retornos'),
       destino_credito:n=>META_BONUS.credito*n+' moedas na saída',destino_leitura:n=>META_BONUS.leitura*n+(n===1?' troca por partida':' trocas por partida'),
       destino_padroeiro:n=>{const k=n?META_BONUS.padroeiro[n-1]:1;return Math.round(100*k/(14+k))+'%'},
       destino_trofeu:n=>'+'+porCento(n?META_BONUS.trofeu[n-1]:0)+' de dano por chefe'
     }[d.id];
     if(value)description+='<small>'+value(d.level)+(d.max?'':' → '+value(d.level+1))+'</small>';
   }
   const action=bag?(atCamp&&seed&&d.qty?'Selecionar semente':''):d.echo&&d.unlocked?(d.equipped?'Desequipar':d.rival?'Trocar '+d.rival.name+' por este':'Equipar'):
     d.max?'Nível máximo':!d.ready?'Faltam materiais':d.echo?'Despertar Eco':forge?'Forjar nível '+(d.level+1):'Adquirir nível '+(d.level+1);
   detail.innerHTML='<div class="rv-detail">'+(forge?'<div class="rv-forja"><canvas aria-hidden="true"></canvas></div>':'')+'<div class="rv-item-head"><div class="rv-seal">'+icon(d.kind,96)+'</div><div><small>'+title+'</small><h3>'+d.name+'</h3></div></div>'+
     '<p>'+description+'</p>'+(d.id==='destino_padroeiro'&&d.level?gods():'')+(bag?uses(d.id):ingredients(d))+'</div>'+
     '<div class="rv-acoes">'+(action?'<button class="rv-spend" '+(!bag&&(d.max||(!d.unlocked&&!d.ready))?'disabled':'')+'>'+action+'</button>':'')+(bag||d.echo?'':carryButton(d)+undoButton(d))+'</div>';
   undoAction(detail,d);carryAction(detail,d);godAction(detail);
   if(forge)scene={kind:d.kind,state:d.max?'maximo':d.ready?'pronto':'falta'};
   const button=detail.querySelector('.rv-spend');
   if(button)button.onclick=e=>{
     if(e.detail>1||d.id!==selected)return;
     if(bag){CampV2.S.semente=d.id;selectedSeed=d.id;toggleInventory();return;}
     let ok,verb;
     if(d.echo){
       ok=d.unlocked?P.toggleEcho(d.id).ok:P.unlockEcho(d.id);
       verb=d.equipped?'Desequipado':!d.unlocked?'Desperto':d.rival?'Entrou no lugar de '+d.rival.name:'Equipado';
       refresh();
     }else{
       ok=forge?buyWorkshop(d.id,tab):buyMetaUpgrade(d.id);
       verb='Nível '+(d.level+1);
       if(forge&&ok)strike();
       if(!ok)refresh();
     }
     notice(ok?d.name+' · '+verb:'Confira os materiais.');
     find('[data-entry="'+selected+'"]')?.focus({preventScroll:true});
   };
 }
 /* Runas (`talismã_` nos salvamentos): a mochila leva três. Aqui se escolhe quais. */
 function carryButton(d){
   if(!d.talisma||!d.level)return '';
   const cheio=!d.equipped&&P.talismas().length>=TALISMAS_POR_PARTIDA;
   return '<button class="rv-leva" aria-pressed="'+d.equipped+'" '+(cheio?'disabled':'')+'>'+(d.equipped?'Deixar em casa':cheio?'Mochila cheia':'Levar na partida')+'</button>';
 }
 function carryAction(detail,d){
   const el=detail.querySelector('.rv-leva');if(!el||el.disabled)return;
   el.onclick=e=>{
     if(e.detail>1)return;
     const r=P.toggleTalisma(d.id);Audio.reforged(r.equipped?'hit':'paw');refresh();
     notice(d.name+(r.equipped?' vai na próxima partida.':' fica em casa. Dramático, mas fica.'));
     find('.rv-leva')?.focus({preventScroll:true});
   };
 }
 /* Deus Padroeiro: as quinze divindades do Véu, uma escolhida. */
 function gods(){
   const id=P.patron(),deuses=MagoBlessingData.DEITIES,d=deuses.find(v=>v.id===id);
   return '<h4>Padroeiro <small>'+(d?d.name+' · '+d.title:'Escolha uma divindade')+'</small></h4><div class="rv-deuses">'+deuses.map(v=>
     '<button data-deus="'+v.id+'" aria-pressed="'+(v.id===id)+'" title="'+v.name+' · '+v.title+'" style="--deus:'+v.color+'">'+icon(v.glyph,32)+'<span>'+v.name+'</span></button>').join('')+'</div>';
 }
 function godAction(detail){
   const box=detail.querySelector('.rv-deuses');if(!box)return;
   box.onclick=e=>{
     const el=e.target.closest('[data-deus]');if(!el||e.detail>1)return;
     const id=el.dataset.deus,larga=P.patron()===id;
     P.setPatron(larga?null:id);Audio.reforged(larga?'paw':'hit');refresh();
     const d=MagoBlessingData.DEITIES.find(v=>v.id===id);
     notice(larga?d.name+' anotou a sua ingratidão.':d.name+' vai atender primeiro.');
     find('[data-deus="'+id+'"]')?.focus({preventScroll:true});
   };
 }
 /* Desfazer pede dois toques: o primeiro mostra o que volta e quanto custa. */
 const undoInfo=d=>mode==='forge'?workshopUndoInfo(d.id):metaUndoInfo(d.id);
 function undoButton(d){
   const u=undoInfo(d);if(!u)return '';
   const pobre=campCoins<u.taxa;
   return '<button class="rv-undo" '+(u.impede||pobre?'disabled':'')+'>'+(u.impede||'Desfazer · '+(pobre?'custa '+u.taxa+', você tem '+campCoins:u.taxa+' moedas'))+'</button>';
 }
 function undoAction(detail,d){
   const el=detail.querySelector('.rv-undo');if(!el||el.disabled)return;
   el.onclick=e=>{
     if(e.detail>1)return;
     const u=undoInfo(d);
     if(!el.classList.contains('certeza')){
       el.classList.add('certeza');el.textContent='Confirmar: pagar '+u.taxa+' moedas';
       notice('Volta: '+Object.entries(u.volta).map(([id,n])=>n+' '+label(id)).join(', '));return;
     }
     const ok=mode==='forge'?undoWorkshop(d.id):undoMetaUpgrade(d.id);
     notice(ok?d.name+' · nível '+u.level+' desfeito, materiais de volta':'Não deu para desfazer agora.');
     find('[data-entry="'+selected+'"]')?.focus({preventScroll:true});
   };
 }
 /* Amuletos: três espaços próprios. Os vazios aparecem no detalhe, e tocar num cheio esvazia. */
 function amuleto(detail,d){
   const A=MXAmuletos,usados=A.usados,cheio=!d.equipped&&usados.length>=A.ESPACOS,naLuta=state!=='hub'&&state!=='menu';
   detail.innerHTML='<div class="rv-detail"><h4>Vão com você <small>'+usados.length+' de '+A.ESPACOS+'</small></h4><div class="rv-espacos">'+Array.from({length:A.ESPACOS},(_,i)=>{
       const a=A.POR.get(usados[i]);return '<button data-tira="'+(a?.id||'')+'" '+(a&&!naLuta?'':'disabled')+' aria-label="'+(a?'Tirar '+a.nome:'Espaço vazio')+'">'+(a?A.joia(a.id):'')+'<span>'+(a?a.nome:'Vazio')+'</span></button>'}).join('')+'</div>'+
     '<div class="rv-item-head"><div class="rv-seal'+(d.tem?'':' rv-falta')+'">'+A.joia(d.id)+'</div><div><small>'+summary(d)+'</small><h3>'+(d.tem?d.nome:'???')+'</h3></div></div>'+
     (d.tem?'<p>'+d.fala+'</p><ul class="rv-usos rv-bom"><li><span>'+d.bom+'</span></li></ul><ul class="rv-usos rv-ruim"><li><span>'+d.ruim+'</span></li></ul>'
       :'<p>Entre duas ondas, às vezes aparece uma porta antiga. Atrás dela há um puzzle. Quem resolve escolhe um amuleto.</p>')+'</div>'+
     (d.tem?'<button class="rv-spend" '+(cheio||naLuta?'disabled':'')+'>'+(naLuta?'Troque no acampamento':d.equipped?'Tirar':cheio?'Os três espaços estão cheios':'Usar')+'</button>':'');
   const muda=id=>{
     const r=A.troca(id);if(!r.ok)return;marca();Audio.reforged(r.usa?'hit':'paw');refresh();
     notice(A.POR.get(id).nome+(r.usa?' vai na próxima partida.':' voltou para a coleção. Fez cara feia.'));
     find('[data-entry="'+selected+'"]')?.focus({preventScroll:true});
   };
   const b=detail.querySelector('.rv-spend');if(b)b.onclick=e=>{if(e.detail<2&&d.id===selected)muda(d.id)};
   detail.querySelector('.rv-espacos').onclick=e=>{const id=e.target.closest('[data-tira]')?.dataset.tira;if(id&&e.detail<2)muda(id)};
 }
 // Maldição: o que piora, o que paga, e um botão que aceita ou devolve.
 function praga(detail,d){
   const itens=(rows,cls)=>'<ul class="rv-usos '+cls+'">'+rows.map(v=>'<li><span>'+v+'</span></li>').join('')+'</ul>';
   detail.innerHTML='<div class="rv-detail"><div class="rv-item-head"><div class="rv-seal">'+icon(d.kind,96)+'</div><div><small>Vale por uma partida da campanha</small><h3>'+d.name+'</h3></div></div>'+
     '<p>'+d.desc+'</p><h4>Preço</h4>'+itens(MXMaldicao.riscos(d),'rv-ruim')+'<h4>Prêmio</h4>'+itens(MXMaldicao.premios(d),'rv-bom')+'</div>'+
     '<button class="rv-spend">'+(d.equipped?'Desistir da maldição':'Aceitar maldição')+'</button>';
   detail.querySelector('.rv-spend').onclick=e=>{
     if(e.detail>1||d.id!==selected)return;
     const agora=MXMaldicao.escolhe(d.id);
     Audio.reforged(agora?'hit':'paw');refresh();
     notice(agora?d.name+' vale na próxima partida. Boa sorte.':'Maldição devolvida. Merlin ficou triste.');
     find('[data-entry="'+selected+'"]')?.focus({preventScroll:true});
   };
 }
 // Oficina por dentro: a peça escolhida na bigorna e, ao forjar, as marteladas.
 let scene,struck=-1e9,raf=0;
 function strike(){
   struck=performance.now();
   for(let i=0;i<ForgeView.GOLPES;i++)setTimeout(()=>{if(mode==='forge')Audio.reforged('hit')},ForgeView.PASSO*(i+.45));
 }
 function paintForge(now){
   if(mode!=='forge'){raf=0;return}
   raf=requestAnimationFrame(paintForge);
   const cv=root.querySelector('.rv-forja canvas'),box=cv?.parentElement.clientWidth;
   if(!box||!scene)return;
   const px=2*(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--um'))||2),w=Math.ceil(box/px);
   if(cv.width!==w||cv.height!==ForgeView.ALT){cv.width=w;cv.height=ForgeView.ALT;cv.style.width=w*px+'px';cv.style.height=ForgeView.ALT*px+'px'}
   const still=document.body.classList.contains('rv-still');
   ForgeView.cena(cv,{icone:scene.kind,estado:scene.state,golpe:still?-1:now-struck,t:now,parado:still});
 }
 /* Atalho do acampamento: abre a Mochila já na aba dos amuletos. O número diz quantos vão com você;
    aceso, há espaço vazio e amuleto parado na coleção. */
 function amuletos(){if(mode==='bag'){show('bag','amuletos');return}if(!inventoryOpen)toggleInventory();show('bag','amuletos')}
 function marca(){
   const b=$('camp-amuletos'),A=g.MXAmuletos;if(!b||!A)return;
   const n=A.usados.length,tem=A.colecao.length;b.dataset.conta=tem?n+'/'+A.ESPACOS:'';b.classList.toggle('falta-usar',n<A.ESPACOS&&tem>n);
   b.title='Amuletos'+(tem?': '+n+' de '+A.ESPACOS+' com você':'');b.setAttribute('aria-label',b.title);
 }
 function notice(msg){find('[role=status]').textContent=msg;}
 function refresh(reset=false){
   const list=find('.rv-list'),old=reset?0:list.scrollTop,rows=entries();
   const d=rows.find(v=>v.id===selected)||rows[0];selected=d?.id;
   const count=tab==='amuletos'?MXAmuletos.colecao.length+' / '+MXAmuletos.LISTA.length+' amuletos':mode==='bag'?items().filter(v=>v.qty).length+' / '+stock().length+' tipos':
     tab==='ecos'?P.exportState().equippedEchoes.length+' / '+P.echoLimit()+' chefes':
     tab==='enchants'?P.talismas().length+' / '+TALISMAS_POR_PARTIDA+' na mochila':
     tab==='maldicao'?(MXMaldicao.escolhida?'1 aceita':'nenhuma aceita'):
     rows.reduce((n,v)=>n+v.level,0)+' / '+rows.reduce((n,v)=>n+v.maxLevel,0)+' níveis';
   find('.rv-count').textContent=count;
   list.innerHTML=rows.map((d,i)=>(d.echo&&d.artifact!==rows[i-1]?.artifact?chief(d,rows):'')+tile(d)).join('')||'<p>Lista vazia</p>';
   list.scrollTop=old;details(d);
   find('nav').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.group===tab));
   const filtro=find('.rv-filter');if(filtro)filtro.hidden=tab==='amuletos';
   if(tab==='amuletos')notice('Toque num amuleto para ver o que ele faz.');
   else if(mode==='bag')notice('Refeições '+activeCookingBuffs.length+' / '+P.mealLimit()+'   ·   Ecos '+P.exportState().equippedEchoes.length+' / '+P.echoLimit());
   else if(tab==='ecos')notice('Ecos ativos · '+(rows.filter(v=>v.equipped).map(v=>v.name).join('  ·  ')||'nenhum'));
   else if(tab==='maldicao')notice(MXMaldicao.escolhida?'Na próxima partida: '+MXMaldicao.escolhida.name:'Escolha uma, ou nenhuma. Merlin não insiste. Muito.');
   else if(tab==='enchants')notice('Vão com você · '+(rows.filter(v=>v.equipped).map(v=>v.name.replace(/^Runa \S+ /,'')).join('  ·  ')||'nenhum'));
   else {const n=rows.filter(v=>v.ready).length;notice(!n?'Faltam materiais para as melhorias desta aba':n===1?'Uma melhoria pronta nesta aba':n+' melhorias prontas nesta aba');}
 }
 function show(key,group='all'){
   const s=sections[key];
   if(mode===key){
     const changed=tab!==group;
     if(changed)selected=null;
     tab=group;refresh(changed);return;
   }
   if(mode)return;
   previous=document.activeElement;
   if(state==='hub')CampV2.pausar();
   if(state==='playing'){
     paused=pauseGame();$('pause-menu').style.display='none';
     g.releaseMobileControls?.();
   }
   mode=key;tab=group;root=$(s.root);query='';owned=false;selected=null;
   root.innerHTML='<div class="rv-book"><header>'+icon(s.icon,48)+'<div><h2>'+s.title+'</h2><small>'+s.tag+'</small></div>'+
     '<strong class="rv-count"></strong><button class="rv-exit" aria-label="Fechar">'+icon('cross',24)+'</button></header>'+
     '<nav aria-label="Categorias">'+Object.entries(s.tabs).map(([k,v])=>'<button data-group="'+k+'" id="'+(mode==='forge'?'ws-tab-':mode==='merlin'?'meta-tab-':'bag-tab-')+k+'">'+v+'</button>').join('')+'</nav>'+
     '<div class="rv-pages"><div class="rv-entries">'+(mode==='bag'?'<div class="rv-filter"><input type="search" placeholder="Buscar item" aria-label="Buscar item"><label><input type="checkbox"> Em estoque</label></div>':'')+
     '<div class="rv-list" id="'+s.grid+'"></div></div><article></article></div>'+
     '<footer><span role="status" aria-live="polite"></span><button class="rv-back">Voltar <kbd>Esc</kbd></button></footer></div>';
   const dismiss=()=>({bag:toggleInventory,forge:closeWorkshopPanel,merlin:closeMetaShop})[key]();
   find('.rv-exit').onclick=find('.rv-back').onclick=dismiss;
   find('nav').onclick=e=>{
     const k=e.target.dataset.group;if(!k)return;
     if(mode==='bag')show('bag',k);
     else if(mode==='forge')wsSetTab(k);
     else metaSetTree(k);
   };
   find('.rv-list').onclick=e=>{
     const el=e.target.closest('[data-entry]');if(!el)return;
     selected=el.dataset.entry;
     find('.rv-list [aria-pressed=true]')?.setAttribute('aria-pressed',false);
     el.setAttribute('aria-pressed',true);details(entries().find(d=>d.id===selected));
   };
   if(key==='bag'){
     find('[type=search]').oninput=e=>{query=e.target.value;refresh(true)};
     find('[type=checkbox]').onchange=e=>{owned=e.target.checked;refresh(true)};
   }
   refresh(true);root.classList.add('open');
   if(key==='forge'&&!raf){struck=-1e9;raf=requestAnimationFrame(paintForge)}
   find('[data-entry]')?.focus({preventScroll:true});
 }
 function close(key){
   if(mode!==key)return;
   root.classList.remove('open');root.replaceChildren();mode=null;
   if(paused){paused=false;resumeGame();}
   else if(state==='hub'&&!CampV2.S.voltarAoFechar)CampV2.retomar();
   if(previous?.isConnected)previous.focus({preventScroll:true});
 }
 window.addEventListener('keydown',e=>{
   if(!mode){
     if(e.key==='Escape'&&state==='hub'&&!document.querySelector('#cookmini.open,#meal-replace-overlay')){
       const panel=document.querySelector('#farm-panel.open,#pet-sanctuary.open,#cooking-panel.open,#fishing-overlay.open,#expedition-map-panel.open');
       if(panel){
         e.preventDefault();e.stopPropagation();
         ({'farm-panel':closeFarm,'pet-sanctuary':closePetSanctuary,'cooking-panel':closeCookingPanel,'fishing-overlay':closeFishing,'expedition-map-panel':closeExpeditionMap})[panel.id]();
       }
     }
     return;
   }
   e.stopPropagation();
   const typing=e.target.type==='search';
   if(e.key==='Escape'||(mode==='bag'&&!typing&&(e.key.toLowerCase()==='i'||g.GameSettings?.matchesAction('inventory',e)))){
     e.preventDefault();if(!e.repeat)find('.rv-exit').click();return;
   }
   if(e.key==='Tab'){
     const links=[...root.querySelectorAll('button:enabled,input')],i=links.indexOf(document.activeElement);
     if(e.shiftKey?i<=0:i===links.length-1){e.preventDefault();links[e.shiftKey?links.length-1:0].focus()}
   }
   if(e.target.dataset.entry&&['ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();const links=[...find('.rv-list').querySelectorAll('[data-entry]')],next=links[links.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)];
     if(next){next.focus();next.click();}
   }
 },true);
 for(const btn of document.querySelectorAll('#camp-shortcuts button'))btn.insertAdjacentHTML('afterbegin',icon(btn.dataset.glyph,24));

 // Each investment lights a stone on the corresponding pavilion.
 // As flâmulas de progresso ficam encostadas na fachada: `x`,`y` é a soleira da casa.
 function insignia(c,casa,x,y,s){
   const t=s*4;
   function banner(x,y,levels,max,color){
     if(!levels)return;
     const box=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(u,v,w,h)};
     box(x-3,y,6,74,'#231921');box(x-1,y,2,74,'#ba7750');
     box(x-19,y+5,38,5,'#381d29');box(x-18,y+6,36,2,'#f5c169');
     for(let i=0;i<24;i++){
       const w=i<17?12:12-(i-17)*2,dx=Math.round(Math.sin(t-i*.23)*i*.16);
       box(x+dx-w-1,y+9+i*2,w*2+2,2,'#e3ad5f');box(x+dx-w,y+9+i*2,w*2,2,'#391d37');
     }
     for(let j=0;j<5;j++){
       const lit=j<Math.ceil(levels*5/max),a=y+15+j*7,u=x+Math.round(Math.sin(t-j*.8)*2);
       box(u-2,a-2,4,5,lit?color:'#75434a');box(u-4,a,8,2,lit?color:'#75434a');
       if(lit)box(u-1,a-1,2,2,'#ffefd1');
     }
   }
   if(casa==='oficina')banner(x+22,y-78,Object.values(workshopUpgrades).reduce((n,x)=>n+Number(x),0),Object.values(WORKSHOP_DEFS).flat().reduce((n,d)=>n+d.maxLevel,0),'#ff7631');
   if(casa==='merlin')banner(x+44,y-78,META_UPGRADE_DEFS.reduce((n,d)=>n+Number(metaUpgrades[d.id]||0),0),META_UPGRADE_DEFS.reduce((n,d)=>n+d.maxLevel,0),'#b993ff');
 }
 marca();
 g.MXCampUI={show,close,notice,insignia,amuletos,marca};
})(globalThis);
