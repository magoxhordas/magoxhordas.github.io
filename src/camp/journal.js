// Interfaces de missões, presentes, rotas e treino. Os dados são consultados
// ao abrir cada página, inclusive após trocas e ao voltar de uma expedição.
(function(g){
 'use strict';
 const B=CampBonds,{data,level,task,ready,itemName}=B;
 const events={pesca:'Pescar no píer',prata:'Pescar no píer',rio:'Pescar no rio',abismo:'Pescar no abismo',
   colheita:'Cuidar da horta',roda:'Reunir a vila',expedicao:'Ir ao portal',abates:'Ir ao portal'};
 const target={pesca:'lago',prata:'lago',rio:'lago',abismo:'lago',colheita:'fazenda',expedicao:'portal',abates:'portal'};
 const hearts=id=>'♥'.repeat(level(id))+'♡'.repeat(5-level(id));
 function create({S,m,neighbors,chat,request,round,notify,go,gather},{show,close,modal,btn,el,portrait}){
   const icon=(kind,size=27)=>{
     const wrap=el('span','vale-icon');wrap.innerHTML=gamePixelIconHtml(kind,size);return wrap;
   };
   const reward=a=>a[4]+' moedas  ·  '+itemName(a[5])+' ×2  ·  +1 ♥';
   function track(id){
     const key=task(id)[2];data.pin=id;B.save();
     close(()=>{
       if(key==='roda'){round();return}
       if(target[key]){request(target[key]);return}
       const z=B.zones[key];
       if(z){go({x:z[1],y:z[2]});return}
       const node=B.closest(key,S);
       if(node)gather(node);else notify('As plantas e os depósitos se renovam em até 75 s.');
     });
   }
   function trail(key){return events[key]||B.zones[key]?.[0]||'Buscar recurso'}
   function journal(id=data.pin||'cozinha',visit=null,feedback=''){
     const p=neighbors.find(p=>p.id===id)||neighbors[0];
     id=p.id;
     const local=p===visit,v=data.friends[id],a=task(id),n=level(id),b=B.bonds[id];
     const again=msg=>journal(id,visit,msg);
     show('vale-journal','Diário da vila');
     const total=Object.values(data.friends).reduce((s,v)=>s+v.done,0);
     const head=modal.querySelector('header');
     head.insertBefore(el('small','vale-count',total+' / 24 missões'),head.lastChild);
     const page=el('div','vale-page'),nav=el('nav','vale-roster'),main=el('section','vale-entry');
     for(const o of neighbors){
       const u=data.friends[o.id];
       const link=btn('',()=>journal(o.id,visit));
       link.dataset.friend=o.id;link.setAttribute('aria-pressed',String(p===o));
       const words=el('span','');
       words.append(el('strong','',o.name),el('small','',ready(o.id)?'Receber prêmio':u.active?'Em andamento':u.done===3?'Concluídas':'Missão disponível'));
       link.append(portrait(o),words,el('b','',level(o.id)+' ♥'));nav.append(link);
     }
     main.style.setProperty('--tint',p.color);
     const line=el('div','vale-name'),title=el('div','');
     title.append(el('small','',p.trade),el('h3','',p.name));
     line.append(portrait(p),title,el('span','vale-hearts',hearts(id)));
     main.append(line);
     if(feedback)main.append(el('div','vale-result',feedback));
     const quest=el('article','vale-quest'),buttons=el('div','vale-buttons');
     if(a){
       const status=ready(id)?'Pronta para entregar':v.active?'Em andamento':'Novo pedido';
       quest.append(el('small','',status+'   ·   '+(v.done+1)+' de 3'),el('h3','',a[0]),el('p','',a[1]));
       if(v.active){
         const bar=el('div','vale-meter'),fill=el('i','');
         fill.style.width=(v.progress/a[3]*100)+'%';bar.append(fill);
         quest.append(bar,el('small','',v.progress+' / '+a[3]+'   ·   '+(ready(id)?(local||n>=4?'Recompensa disponível':'Volte a falar com '+p.name):trail(a[2]))));
       }
       const loot=el('div','vale-prize');loot.append(icon('coin',21),el('span','',reward(a)));quest.append(loot);
       if(!v.active&&(local||n>=4))buttons.append(btn(local?'Aceitar missão':'Aceitar por carta',()=>{if(B.accept(id))again('Anotado no diário. A contagem começa agora.')},'vale-accept'));
       if(ready(id)&&(local||n>=4))buttons.append(btn(local?'Receber recompensa':'Receber por carta',()=>{if(B.claim(id))again('Recebeu '+reward(a))},'vale-claim'));
       if(v.active&&!ready(id))buttons.append(btn(trail(a[2]),()=>track(id),'vale-track'));
     }else quest.append(el('h3','','Três pedidos atendidos'),el('p','',p.answer));
     if(!local)buttons.append(btn('Encontrar '+p.name,()=>close(()=>chat(p)),'vale-find'));
     else buttons.append(btn('Voltar à conversa',()=>close(()=>chat(p)),'vale-return'));
     quest.append(buttons);main.append(quest);
     const panel=el('section','vale-relation');
     panel.append(el('h3','','Laços de amizade'),el('small','','Converse ou dê um presente a cada expedição. As missões também aumentam a amizade.'));
     function option(label,fn,enabled,kind){
       const k=btn(label,fn,kind);k.disabled=!enabled;panel.append(k);
     }
     if(n<5)option(v.gift===m.returnId?'Presente entregue':'Dar '+itemName(b[0])+'   ·   '+globalInventory[b[0]]+' na mochila',
       ()=>{if(B.gift(id))again(p.name+' adorou o presente.  +1 ♥')},local&&v.gift!==m.returnId&&globalInventory[b[0]]>0,'vale-gift');
     option('2 ♥   '+b[1],()=>{v.story=true;B.save();Audio.reforged('neighbor',id);again(b[2])},local&&n>=2,'vale-memory');
     option('3 ♥   '+(v.received===m.returnId?'Favor recebido':b[3]+'  ·  '+itemName(b[4])+' ×2'),
       ()=>{if(B.receive(id))again('Recebeu '+itemName(b[4])+' ×2. Volte após a próxima expedição.')},local&&n>=3&&v.received!==m.returnId,'vale-favor');
     panel.append(el('small',n>=4?'vale-letter':'','4 ♥   Aceitar pedidos e receber prêmios por carta'+(n>=4?'   ·   ativo':'')));
     panel.append(el('small',n===5?'vale-result':'','5 ♥   '+b[5]+(n===5?'   ·   ativo':'')));
     main.append(panel);page.append(nav,main);modal.append(page);
     modal.scrollTop=0;
     if(feedback)main.querySelector('.vale-result').scrollIntoView({block:'nearest'});
   }
   function training(feedback=''){
     show('vale-school','Casa de Treino');
     const top=el('div','vale-funds');
     for(const [key,n] of [['coin',campCoins],['wood',globalInventory.madeira],['stone',globalInventory.pedra]]){
       const item=el('span','');item.append(icon(key,25),el('strong','',n+' '+(key==='coin'?'moedas':itemName(key==='wood'?'madeira':'pedra'))));top.append(item);
     }
     const classe=selectedClass.p1||'mage',rec=g.MXTreino.recorde(classe),pratica=el('div','vale-boneco');
     const dito=el('div','');dito.append(el('strong','','Boneco de treino'),el('small','',rec?'Seu recorde com '+CLASS_DEFS[classe].name+': '+rec+' de dano por segundo':'Bata nele e veja o seu dano por segundo. Dá para testar todas as armas.'));
     const vai=btn('Bater no boneco',()=>close(()=>g.MXTreino.entra('boneco')),'vale-accept');vai.dataset.boneco='1';
     pratica.append(dito,vai);
     modal.append(top,pratica,el('p','','Cada nível é permanente e vale para os dois heróis a partir da próxima expedição. O nível 5 pede uma prova curta.'));
     if(feedback)modal.append(el('div','vale-result',feedback));
     const grid=el('div','vale-levels');
     for(const [id,name,desc,symbol,color] of B.skills){
       const v=data.levels[id],c=B.cost(id);
       const row=el('div','vale-skill');row.style.setProperty('--tint',color);
       const title=el('div','');title.append(el('strong','',name),el('small','',desc+' por nível'));
       const ticks=el('div','vale-ticks');ticks.setAttribute('aria-label',v+' de 5');
       for(let i=0;i<5;i++)ticks.append(el('i',i<v?'lit':''));
       const prova=B.faltaProva(id)&&g.MXTreino.PROVAS[id];
       const cost=el('small','',prova?'Prova: '+prova.nome+'. '+prova.dica:v===5?'Treino completo':c.coins+' moedas · '+c.madeira+' madeira · '+c.pedra+' pedra');
       const buy=btn(v===5?'Máximo':'Treinar',()=>{if(B.train(id))training(name+' alcançou o nível '+(v+1)+'. '+desc+'.')});
       buy.dataset.train=id;buy.disabled=v===5||campCoins<c.coins||globalInventory.madeira<c.madeira||globalInventory.pedra<c.pedra;
       if(prova){buy.textContent='Fazer a prova';buy.disabled=false;buy.classList.add('vale-prova');buy.onclick=()=>close(()=>g.MXTreino.entra(id))}
       row.append(el('b','',symbol),title,ticks,cost,buy);grid.append(row);
     }
     const routes=el('div','vale-buttons');
     for(const id of ['madeira','pedra']){
       const n=B.closest(id,S);
       if(n)routes.append(btn('Buscar '+itemName(id),()=>close(()=>gather(n))));
     }
     modal.append(grid,routes);
   }
   function fieldGuide(){
     show('vale-guide','Caderno de campo');
     modal.append(el('h3','','Coleta  ·  nível '+B.rank()+' / 5'),el('p','','Toque no recurso ou use E de perto. A cada 15 coletas a chance de qualidade aumenta. O que você colhe volta depois da próxima expedição; cogumelos e raízes levam duas. Cogumelos brilham à noite e ervas ao amanhecer.'));
     const grid=el('div','vale-species');
     for(const id of new Set(CampValley.nodes.map(n=>n.item))){
       const n=B.closest(id,S),all=CampValley.nodes.filter(o=>o.item===id);
       const k=btn('',()=>close(()=>gather(n)));k.disabled=!n;
       k.append(icon(CampProgressionSystem.ingredientPixelKind(id)),el('strong','',itemName(id)),
         el('small','',all.filter(B.ripe).length+' / '+all.length+' · '+(n?'Buscar':'Volta após lutar')));
       grid.append(k);
     }
     modal.append(grid,el('h3','','Pesca  ·  '+data.fishXp+' capturas  ·  '+Object.values(data.records).filter(Boolean).length+' / 10 espécies'));
     const fish=el('div','vale-species');
     for(const f of FISH_DEFS){
       const k=btn('',()=>close(()=>request('lago',true)));
       k.append(icon('peixe:'+f.id),el('strong','',f.name),el('small','',(FISH_LOC_INFO[f.loc]?.label||'Todos')+' · '+(data.records[f.id]?data.records[f.id]+' cm':'Sem registro')));fish.append(k);
     }
     modal.append(fish);
   }
   return {journal,training,fieldGuide};
 }
 g.CampJournal={create,hearts};
})(globalThis);
