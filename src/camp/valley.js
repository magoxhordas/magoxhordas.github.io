// O mesmo salvamento guarda progresso dos pedidos, custos, prêmios e atributos.
(function(g){
 'use strict';
 const guards=[
   {id:'arqueiro',name:'Arqueiro',hero:'archer',trade:'Vigia das trilhas',task:'Olhando a mata',color:'#b3e798',
    hello:'A mata mudou desde a última chuva. Quer conferir as trilhas?',answer:'Reconheci seus passos na ponte.',
    topics:[
     ['Quando a mata fica quieta, o que você escuta primeiro?','O rio','Bom. Dá para achar o caminho mesmo de olhos fechados.','Meus passos','Pise com o lado do pé. Tente outra vez.'],
     ['Quem roubou as penas das minhas flechas?','Zéfiro','Veio me devolver uma. Não era dele.','Um esquilo','Olhe ali em cima. Que ninho elegante!'],
     ['Pensei em deixar uma marca na ponte.','Uma folha','Para ninguém esquecer o bosque.','Uma estrela','Vai guiar quem voltar de noite.']
    ]},
   {id:'guerreiro',name:'Guerreiro',hero:'warrior',trade:'Guarda da vila',task:'Cuidando do quadro',color:'#ffc887',
    hello:'Já viu a construção além do rio?',answer:'Guardei um lugar para você na ronda.',
    topics:[
     ['Qual parte da guarda prefere?','A madrugada','É quando as estrelas parecem mais perto.','A última hora','Brina já está assando pão. Também prefiro.'],
     ['Minha primeira armadura era de madeira.','Pesava muito?','Só quando chovia.','Ainda tem ela?','Virou a porta da oficina.'],
     ['Ouvi um rugido no bosque. Me acompanha?','Vamos juntos','Combinado. Traga uma luz.','Leve a Nara','Ela já foi. Era o Aegis bocejando.']
    ]}
 ];
 const friends=[...CampResidents.cast,...guards];
 const zones={
   bosque:['Bosque de Âmbar',484,1226],pedreira:['Pedreira da Lua',1814,166],
   campina:['Prado das Flores',1198,1276],treino:['Casa de Treino',1788,588],
   ponte:['Ponte do Nascente',CampValley.river(616),616],travessia:['Ponte das Folhas',CampValley.river(1210),1210]
 };
 // Título, pedido, evento, quantidade, pagamento e presente de conclusão.
 const tasks={
   cozinha:[
     ['Pão para a ronda','Colha dois feixes de trigo silvestre para testar a minha receita.','trigo',2,18,'semente_trigo'],
     ['Caldo de domingo','Pesque um peixe para eu provar um tempero.','pesca',1,26,'tomate'],
     ['Mesa comprida','Ouça uma história completa com a vila na fogueira.','roda',1,44,'raiz_sangue']],
   fazenda:[
     ['Sementes ao vento','Procure duas touceiras de erva mágica no vale.','erva',2,16,'semente_tomate'],
     ['A primeira safra','Colha um canteiro da horta. As plantas crescem durante as ondas.','colheita',1,32,'semente_erva'],
     ['Horta lunar','Encontre dois cogumelos da lua no bosque ou na vila.','cogumelo_lua',2,48,'semente_cogumelo_lua']],
   lago:[
     ['Linha na água','Pesque um exemplar em qualquer lugar do píer.','pesca',1,18,'erva'],
     ['Água corrente','Pesque dois exemplares na região do rio.','rio',2,33,'madeira'],
     ['Sem soltar a linha','Consiga uma captura de prata ou ouro. Mantenha o peixe dentro da faixa.','prata',1,52,'cogumelo_lua']],
   oficina:[
     ['Escoras novas','Recolha madeira em três troncos caídos.','madeira',3,20,'pedra'],
     ['Pedra de amolar','Extraia pedra de três depósitos.','pedra',3,30,'madeira'],
     ['Ferro temperado','Visite a pedreira e veja se a passagem da mina está livre.','pedreira',1,42,'raiz_sangue']],
   merlin:[
     ['Tinta violeta','Ache um cogumelo da lua. O chapéu brilha mais à noite.','cogumelo_lua',1,18,'erva'],
     ['Runas no rio','Vá até o meio da ponte sul para ler as runas.','travessia',1,28,'semente_erva'],
     ['Luz do abismo','Capture um peixe no abismo do píer.','abismo',1,54,'semente_raiz_sangue']],
   santuario:[
     ['Rastros no prado','Siga as pegadas da Umbra até o prado.','campina',1,16,'trigo'],
     ['Lanche da matilha','Apanhe tomates silvestres em dois arbustos.','tomate',2,30,'erva'],
     ['As três caudas','Procure três raízes de sangue pelo vale. Uma para cada cauda.','raiz_sangue',3,48,'cogumelo_lua']],
   arqueiro:[
     ['Trilha das folhas','Faça o reconhecimento do bosque ao sul da oficina.','bosque',1,16,'madeira'],
     ['Vista da ponte','Atravesse até o centro da ponte do nascente.','ponte',1,28,'trigo'],
     ['Olhos de águia','Derrote 25 inimigos em campanhas e volte à vila.','abates',25,50,'semente_cogumelo_lua']],
   guerreiro:[
     ['Primeiro turno','Visite a entrada da Casa de Treino, além do rio.','treino',1,18,'pedra'],
     ['Mãos à obra','Recolha materiais em quatro pontos de coleta.','coleta',4,30,'madeira'],
     ['Volte inteiro','Conclua uma campanha com vitória ou derrota e volte para contar.','expedicao',1,55,'raiz_sangue']]
 };
 // Favorito, convite, memória, gesto de retribuição e ensinamento permanente.
 const bonds={
   cozinha:['tomate','Dividir o pão','Brina põe um pão redondo na mesa. “Minha mãe deixava o primeiro pedaço na janela para os viajantes. Hoje ele é seu.”','Montar uma cesta','trigo','+1 trigo por feixe'],
   fazenda:['trigo','Trocar sementes','Dália abre a mão. “Este grão veio no bolso de uma criança. A vila inteira comeu da primeira safra.”','Pedir mudas','semente_tomate','Sementes extras nas plantas silvestres'],
   lago:['erva','Escutar o sino','Vocês encostam o ouvido no píer. O sino no fundo do lago responde três vezes. Iara sorri. “Ele conhece você.”','Preparar isca','erva','Faixa de pesca 12% maior'],
   oficina:['pedra','Afinar o sino','Bento bate no metal ainda quente. “O som leva um segundo para chegar à ponte. Um dia você vai ouvi-lo de casa.”','Separar sobras','pedra','+1 pedra por depósito'],
   merlin:['cogumelo_lua','Ler um eco','Uma letra acende no livro. “Era a primeira de um nome esquecido. Agora sei de quem era a casa além do rio.”','Copiar a fórmula','cogumelo_lua','+1 cogumelo por coleta'],
   santuario:['raiz_sangue','Chamar a Umbra','Três pontas violetas surgem na janela. Nara sussurra. “Uma para o sono, uma para a lua e outra para guiar a gente de volta.”','Abrir a despensa','raiz_sangue','+1 raiz por coleta'],
   arqueiro:['madeira','Partilhar a vigília','O Arqueiro aponta para a árvore mais alta. “Eu observava daqui quando chegou. Agora também cuida de quem vem depois.”','Preparar gravetos','madeira','+1 madeira por tronco'],
   guerreiro:['trigo','Assumir a ronda','O Guerreiro entrega a chave do salão. “Hoje posso dormir antes do amanhecer. Faz anos que não sei como é.”','Recolher provisões','tomate','Treinos custam 15% menos moedas']
 };
 const skills=[
   ['vida','Saúde','+4 de vida máxima','♥','#ff9287'],['dano','Força','+2% de dano','✦','#ffd07a'],
   ['passo','Velocidade','+1% de velocidade','»','#88e8db'],['guarda','Resistência','−1% de dano recebido','◆','#a2bafa'],
   ['mente','Sabedoria','+2% de experiência','✧','#dbacff']
 ];
 const int=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const old=obj(villageSave);
 const data=villageSave={friends:{},levels:{},provas:{},boneco:{},records:{},cool:{},xp:int(old.xp),fishXp:int(old.fishXp),espera:Math.min(60,int(old.espera)),pin:'',
   trips:int(old.trips),iscas:{run:old.iscas?.run,uso:int(old.iscas?.uso)}};
 for(const p of friends){
   const v=obj(old.friends?.[p.id]);
   data.friends[p.id]={done:Math.min(3,int(v.done)),active:!!v.active&&int(v.done)<3,progress:int(v.progress),
     gift:v.gift,received:v.received,story:!!v.story,affection:Math.min(5,int(v.affection))};
 }
 // O nível 5 pede a prova daquela habilidade (treino.js). Quem já tinha o nível 5 fica com a prova vencida.
 for(const [id] of skills){data.levels[id]=Math.min(5,int(old.levels?.[id]));data.provas[id]=old.provas?.[id]===true||data.levels[id]===5}
 // Recorde de dano por segundo no boneco: classe:arma:raridade.
 for(const [k,n] of Object.entries(obj(old.boneco)))if(/^[a-z]+:[a-z_]+:[a-z]+$/.test(k)&&int(n))data.boneco[k]=n;
 // Cada ponto volta depois de um número de expedições. Salvamento antigo guardava a hora: conta como pronto.
 for(const n of CampValley.nodes){const v=int(old.cool?.[n.id]);data.cool[n.id]=v>data.trips+2?0:v}
 for(const f of FISH_DEFS)data.records[f.id]=int(old.records?.[f.id]);
 if(data.friends[old.pin]?.active)data.pin=old.pin;
 const current=()=>g.CampV2?.village?.m;
 const level=id=>Math.min(5,(current()?.visits[id]?.level||0)+data.friends[id].done+data.friends[id].affection);
 const task=id=>tasks[id][data.friends[id].done];
 const ready=id=>data.friends[id].active&&data.friends[id].progress>=task(id)[3];
 const itemName=id=>LOOT_ITEM_NAME(id);
 const add=(id,q)=>globalInventory[id]=int(globalInventory[id])+q;
 const save=()=>savePersistentData(true);
 const cue=()=>Audio.reforged('bless');
 function event(key,q=1){
   const completed=[];
   for(const {id,name} of friends){
     const v=data.friends[id],a=task(id);
     if(!v.active||!a||a[2]!==key||v.progress>=a[3])continue;
     v.progress=Math.min(a[3],v.progress+int(q));
     if(ready(id))completed.push(name);
   }
   if(completed.length){cue();g.CampV2?.village?.notify('Missão pronta · '+completed.join(' e '))}
 }
 data.lastRun=old.lastRun;data.lastAbate=old.lastAbate||old.lastRun;
 /* Abate vale sempre, mesmo quando a partida terminou pelo menu; cada partida conta uma vez só. */
 function abates(todas){
   for(const r of todas){if((r.id||r.date)===data.lastAbate)break;event('abates',r.kills)}
   if(todas.length)data.lastAbate=todas[0].id||todas[0].date;
 }
 function enter(m,runs,todas=runs){
   abates(todas);
   if(data.lastRun===m.returnId){save();return}
   // Entre visitas pode haver várias expedições. Nunca conte de novo uma
   // partida já creditada, nem use abandonos ou treino como progresso.
   for(const r of runs){
     if((r.id||r.date)===data.lastRun)break;
     data.trips++;event('expedicao');
   }
   data.lastRun=m.returnId;save();
 }
 function accept(id){
   const v=data.friends[id];if(v.active||!task(id))return false;
   v.active=true;v.progress=0;data.pin=id;save();cue();return true;
 }
 function claim(id){
   if(!ready(id))return false;
   const v=data.friends[id],a=task(id);
   v.done++;v.active=false;v.progress=0;
   if(data.pin===id)data.pin=friends.find(p=>data.friends[p.id].active)?.id||'';
   campCoins+=a[4];totalCoins=campCoins;add(a[5],2);save();cue();return true;
 }
 function gift(id){
   const v=data.friends[id],item=bonds[id][0],run=current().returnId;
   if(v.gift===run||!globalInventory[item]||level(id)>=5)return false;
   globalInventory[item]--;v.gift=run;v.affection++;save();cue();return true;
 }
 function receive(id){
   const v=data.friends[id],run=current().returnId;
   if(level(id)<3||v.received===run)return false;
   v.received=run;add(bonds[id][4],2);save();cue();return true;
 }
 function cost(id){
   const n=data.levels[id]+1;
   return {coins:Math.ceil((n*40+15*n*n)*(level('guerreiro')===5?.85:1)),madeira:2*n+2,pedra:2*n+2};
 }
 const faltaProva=id=>data.levels[id]===4&&!data.provas[id];
 function train(id){
   if(!Object.hasOwn(data.levels,id)||data.levels[id]>=5||faltaProva(id))return false;
   const c=cost(id);
   if(campCoins<c.coins||globalInventory.madeira<c.madeira||globalInventory.pedra<c.pedra)return false;
   campCoins-=c.coins;totalCoins=campCoins;globalInventory.madeira-=c.madeira;globalInventory.pedra-=c.pedra;
   data.levels[id]++;save();cue();return true;
 }
 const trained=new WeakSet();
 function applyTraining(p){
   if(trained.has(p))return;
   trained.add(p);
   const n=data.levels;
   p.maxHp+=4*n.vida;p.hp+=4*n.vida;p.dmg*=1+.02*n.dano;p.speed*=1+.01*n.passo;
   if(n.guarda)reforcaDefesa(p,.01*n.guarda);
   if(n.mente)p.xpGainMult=(p.xpGainMult||1)*(1+.02*n.mente);
 }
 /* A vila só rende de novo depois de lutar: os pontos comuns voltam na próxima expedição e os
    raros na outra. Antes bastava esperar pouco mais de um minuto. */
 const falta=n=>Math.max(0,(data.cool[n.id]||0)-data.trips),ripe=n=>!falta(n);
 const COLETAS_POR_NIVEL=15,rank=()=>Math.min(5,Math.floor(data.xp/COLETAS_POR_NIVEL));
 // Iscas da visita: a Iara separa um punhado por expedição, e a vara melhor aproveita mais.
 const iscasMax=()=>8+2*Math.min(3,Number(workshopUpgrades.vara_pesca)||0);
 function iscas(){const run=current()?.returnId||'first';return Math.max(0,iscasMax()-(data.iscas.run===run?data.iscas.uso:0))}
 function usarIsca(){
   if(!iscas())return false;
   const run=current()?.returnId||'first';
   if(data.iscas.run!==run)data.iscas={run,uso:0};
   data.iscas.uso++;save();return true;
 }
 function collect(n,m){
   if(!ripe(n))return;
   const key=n.item,lv=rank(),night=m.phase===1,boost=night&&key==='cogumelo_lua'||m.phase===2&&key==='erva';
   const expert={trigo:'cozinha',madeira:'arqueiro',pedra:'oficina',cogumelo_lua:'merlin',raiz_sangue:'santuario'}[key];
   const rare=boost||Math.random()<.08+.04*lv;
   const ferramenta=key==='madeira'||key==='pedra'?Math.min(3,Number(workshopUpgrades.machado_picareta)||0)*META_BONUS.coleta:0;
   const q=1+Number(rare)+Number(lv>=3)+Number(!!expert&&level(expert)===5)+ferramenta;
   data.cool[n.id]=data.trips+(key==='cogumelo_lua'||key==='raiz_sangue'?2:1);
   add(key,q);data.xp++;campCoins+=rare?3:1;totalCoins=campCoins;
   const seed='semente_'+key,bonus=Object.hasOwn(globalInventory,seed)&&(level('fazenda')===5||Math.random()<.25);
   if(bonus)add(seed,1);
   m.pickup={n,start:m.time,q,rare};
   Audio.reforged(rare?'bless':'select');
   g.CampV2.village.notify((rare?'★ ':'')+'+'+q+' '+itemName(key)+' · +'+(rare?3:1)+(rare?' moedas':' moeda')+(bonus?' · +1 semente':''));
   event(key);event('coleta');save();
 }
 function closest(key,from){
   return CampValley.nodes.filter(n=>(key==='coleta'||n.item===key)&&ripe(n))
     .sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0];
 }
 // Paciência com o Peixe Celestial: lançamentos seguidos sem ele aparecer.
 const curiosidade=()=>data.espera*.2;
 function lancou(veio,n=1){data.espera=veio?0:Math.min(60,data.espera+n);save()}
 function catchFish(fish,qty,location,ratio,power){
   const quality=ratio>=.91&&power>.65?2:ratio>=.67?1:0;
   const cm=Math.round((12+fish.spd*14)*(1+power*.64+Math.random()*.32+quality*.11));
   const record=cm>data.records[fish.id];if(record)data.records[fish.id]=cm;
   data.fishXp+=qty;event('pesca',qty);event(location,qty);if(quality)event('prata',qty);
   return {cm,record,quality,extra:Math.round(fish.value*qty*quality*.25)};
 }
 g.CampBonds={friends,guards,skills,zones,bonds,data,level,task,ready,event,enter,accept,claim,gift,receive,
   itemName,save,train,faltaProva,cost,applyTraining,ripe,falta,iscas,usarIsca,curiosidade,lancou,collect,closest,rank,catchFish};
})(globalThis);
