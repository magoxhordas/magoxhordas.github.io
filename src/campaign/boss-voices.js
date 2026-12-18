// Quem é cada chefe, as falas de base dele e o sorteio de todas as conversas.
// As falas de cada herói ficam em voices/<herói>.js; as demais dos chefes, em voices/bosses.js.
(function(g){
'use strict';
const classes=['mage','warrior','archer','viking','necromancer'];
const names=['Mago','Guerreiro','Arqueiro','Viking','Necromante'];
const book={},heroes={};
function voice(id,name,title,region,color,call,rematch,answer,high,low){
 book[id]={id,name,title,region,color,answer,high,low,duo:[],long:[],hurt:[],
  call:Object.fromEntries(classes.map((hero,i)=>[hero,[call[i]]])),
  won:[rematch[0]],lost:[rematch[1]],again:[rematch[2]]};
}
// Lembranças na ordem de uma vitória do herói, uma derrota e um reencontro sem desfecho.
voice('boss_skel_king','Rei Cadáver','A coroa afogada','crypt','#80f5dc',
 ['Mago. Ouvi teu cajado bater na ponte. Três vezes, como Merlin fazia.',
  'Guerreiro, a espada na tua mão tem a marca da minha guarda.',
  'Arqueiro, tens uma flecha a menos. Achei a outra entre as minhas costelas.',
  'Viking, tua gente me pôs duas moedas nos olhos. Vim cobrar a terceira.',
  'Necromante. Eu estava sonhando com a minha rainha quando me chamaste.'],
 ['Ainda tenho a fenda que abriste na coroa, {nome}.','Desta vez, {nome}, trouxe uma pá do teu tamanho.','O barqueiro me avisou que voltarias, {nome}.'],
 ['Então ajoelha. É mais fácil ouvir os mortos junto à terra.','A barca só leva um de nós.','Guarda uma moeda para a volta.'],
 ['Guardas, cerrem os portões!','Ouves os sinos debaixo do rio?'],
 ['Minha coroa pesa menos sem a cabeça.','Nem a morte me tirou deste trono!']);
voice('boss_aracne','Aracne Ancestral','A tecelã de destinos','forest','#ff9ab8',
 ['Mago, um fio do teu manto ficou preso no bosque. Teci um sonho com ele.',
  'Guerreiro, sempre entras com o pé esquerdo. Foi ali que prendi o primeiro fio.',
  'Arqueiro, que bela corda. Conheço a filha que a teceu.',
  'Viking, o machado corta árvores. Quantos fios podes cortar de uma vez?',
  'Necromante, um dos teus mortos se mexeu na minha teia. Queres de volta?'],
 ['Costurei cada corte que me deste, {nome}. A seda ficou mais forte.','Teu casulo ainda está morno, {nome}.','Fiz um nó a cada noite de espera, {nome}. Olha quantos.'],
 ['Meus olhos também piscam. Nunca todos juntos.','Puxa. Quero ver quem cai primeiro.','Cada fio partido chama uma filha.'],
 ['Senti teu pulso na teia.','Minhas filhas têm fome!'],
 ['Agora o bosque fecha os olhos.','Puxa mais um fio. Só mais um.']);
voice('boss_frost','Gigante de Gelo','Guardião do último degelo','snow','#90e7ff',
 ['Mago, reconheço esse fogo. Uma faísca tua já me custou um verão.',
  'Guerreiro, a neve guardou cada passo da tua marcha.',
  'Arqueiro, no frio tua mão treme antes de soltar a corda. Eu vi.',
  'Viking, cantei teu nome nas montanhas quando eras pequeno.',
  'Necromante, os que dormem sob o gelo pediram silêncio.'],
 ['Fui água por um dia, {nome}. A noite me fez inteiro.','Tua última pegada acaba aqui, {nome}.','Guardei a tua voz no gelo, {nome}. Ainda queres ouvi-la?'],
 ['A primavera está presa no meu peito. Tira-a daqui.','Quando eu erguer a mão, prende a respiração.','Já congelei exércitos com menos pressa.'],
 ['O chão também é meu escudo.','Respira. Sente o frio entrar.'],
 ['As rachaduras cantam!','A montanha vai descer comigo!']);
voice('boss_sandworm','Verme Devorador','A fome sob as dunas','desert','#ffce74',
 ['Mago… teu pulso vibra na areia. Tem o mesmo ritmo do teu cajado.',
  'Guerreiro… ouço o atrito da cota. Cada elo toca um sino.',
  'Arqueiro, podes esconder teus passos. Ainda ouço teu coração.',
  'Viking… teu machado bate no chão como um tambor de jantar.',
  'Necromante… os ossos que levas eram meus. Devolve.'],
 ['Deixaste um dente meu na areia, {nome}. Nasceram dez.','Reconheço o gosto da tua armadura, {nome}.','O vento apagou teus passos, {nome}. Eu os decorei.'],
 ['Escuta bem. Agora a areia respira.','Abrirei a boca até não veres o sol.','Dá um passo. Basta um.'],
 ['Por baixo de ti…','Até as dunas têm dentes.'],
 ['Vou engolir o horizonte!','A fome cavou mais fundo!']);
voice('boss_balrog','Balrog','O coração da forja','volcano','#ff9550',
 ['Mago, a primeira chama que roubaste de Merlin saiu desta forja.',
  'Guerreiro, fui eu quem temperou tua lâmina. Conheço o ponto em que quebra.',
  'Arqueiro, tua primeira flecha virou cinza antes de tocar minha asa.',
  'Viking, ainda escuto tua canção de guerra no metal das correntes.',
  'Necromante, procuras almas onde só deixei cinzas.'],
 ['Tua vitória durou até a primeira brasa despertar, {nome}.','Achei tua sombra impressa na pedra, {nome}.','O fogo me disse teu nome outra vez, {nome}.'],
 ['Lá de cima verão tua última centelha.','Então chega perto. Há lugar na forja.','As correntes já estão vermelhas.'],
 ['Ferro e fogo!','Vê a montanha se abrir!'],
 ['Minhas correntes cederam!','QUEIME COMIGO!']);
voice('boss_brute','Brutamontes da Guerra','O quebra-muralhas','snow','#ffbc77',
 ['Mago! Merlin te ensinou a aparar uma pedra com esse graveto?',
  'Guerreiro, vi tua guarda no treino. Cotovelo alto demais.',
  'Arqueiro, guardei as flechas que mandaste. Vou devolver todas de uma vez.',
  'Viking! Apostei meu elmo que teu machado era maior.',
  'Necromante, se eu derrubar teus amigos, eles levantam de novo? Ótimo!'],
 ['Ainda sinto aquele golpe quando chove, {nome}.','Já consertaram o buraco que fiz contigo no chão, {nome}.','Finalmente! A pedra ficou pesada de tanto esperar, {nome}.'],
 ['Heh. Gostei de ti. Vou usar as duas mãos.','Segura essa pra mim!','A muralha também achou que aguentava.'],
 ['Pés no chão! Quero sentir o impacto.','Corre que eu já vou!'],
 ['Chega de aquecimento!','Ainda tenho um punho inteiro!']);
voice('ignis','Ignis','Cérbero vulcânico','volcano','#ff9560',
 ['Mago, trago no focinho a fumaça do teu acampamento.','Guerreiro, guardas a porta como eu guardo a minha.','Arqueiro, três focinhos farejam tuas flechas.','Viking, um dos meus irmãos quer brincar com teu machado.','Necromante, cheiro a passagem dos mortos em tuas mãos.'],
 ['Minhas três cabeças concordam. Mereces outra prova, {nome}.','Desta vez, cuidado com a terceira mordida, {nome}.','Voltaste pelo rastro das brasas, {nome}.'],
 ['Primeiro, atravessa o fogo.','Veremos se a tua chama dura.','Mostra quem protege a matilha!'],
 ['Três bocas, uma fome.','As pedras estão fervendo.'],['A cratera acordou!','Ainda resta uma brasa.']);
voice('zefiro','Zéfiro','Roc da tempestade','desert','#86eaff',
 ['Mago, vi tua torre do alto. O telhado ainda guarda meu raio.','Guerreiro, teu elmo brilha até acima das nuvens.','Arqueiro, conheço as penas das tuas flechas. Eram minhas.','Viking, empurrei tua vela naquela noite sem lua.','Necromante, o vento me trouxe os nomes que sussurras.'],
 ['Tocaste o céu uma vez, {nome}. Sobe de novo.','A queda te ensinou a voar, {nome}?','O vento mudou. Teu assobio continua igual, {nome}.'],
 ['Então acompanha o trovão.','Tenta me alcançar antes da chuva.','Abre os braços. A rajada vem aí.'],
 ['Olha pro alto!','Uma asa basta!'],['Vem, tempestade!','O céu acaba de se partir.']);
voice('aurora','Aurora','Loba do inverno eterno','snow','#a0eeff',
 ['Mago, segui o calor das tuas mãos pela neve.','Guerreiro, vi quando deste teu manto a quem tremia.','Arqueiro, conheço a trilha que segues na mata.','Viking, teu grito lembra o uivo da minha primeira alcateia.','Necromante, conheço as vozes que chamaste na nevasca.'],
 ['A neve cobriu minhas feridas, {nome}.','Ainda sinto teu medo no vento, {nome}.','Meu uivo te trouxe de volta, {nome}.'],
 ['Então prova que aguentas a neve.','Acompanha meu passo.','Mostra a quem dás abrigo.'],
 ['Ouço teu coração.','Não percas meu rastro.'],['A lua chama a caçada!','Resta o último uivo.']);
voice('umbra','Umbra','Pantera do eclipse','crypt','#d7a2ff',
 ['Mago, tua sombra me contou onde escondes o medo.','Guerreiro, entrei contigo pela fresta do elmo.','Arqueiro, vi quando miraste em mim. Acertaste a sombra.','Viking, tua sombra dança antes de cada golpe.','Necromante, sou a sombra que se recusou a levantar.'],
 ['Venceste uma das minhas sombras, {nome}. Conta as caudas.','Ainda procuras a cauda que te derrubou, {nome}?','Nunca fui embora, {nome}. Olha para os pés.'],
 ['Fecha os olhos e tenta outra vez.','Na próxima piscada, estarei atrás de ti.','Então conta até três.'],
 ['Aqui. Ou ali?','A segunda cauda mente.'],['Apaga-se a lua.','Encontra a verdadeira!']);
voice('aegis','Aegis','Leão solar blindado','forest','#ffdc79',
 ['Mago, tua luz chegou aqui antes do amanhecer.','Guerreiro, vi quem proteges quando ergues o escudo.','Arqueiro, reconheço a flecha que desviou do filhote.','Viking, ouvi teu juramento junto às brasas.','Necromante, até os mortos procuram teu abrigo.'],
 ['A marca na minha armadura ainda leva teu nome, {nome}.','Ergue-te, {nome}. Hoje podes resistir.','Ainda honras o juramento, {nome}?'],
 ['Então sustenta o olhar do sol.','Fica de pé quando eu rugir.','Que a luz pese teu coração.'],
 ['Firmes como o dia!','Meu escudo é o sol.'],['A última luz é minha!','Agora, sem armadura!']);
// Adversários que também podem surgir nas ondas extras.
voice('boss_orc','Capitão Orc','A guarda do portão','crypt','#ffab69',
 ['Mago, queimaste meu estandarte!','Guerreiro, já vi tua guarda.','Arqueiro, olha o furo no meu elmo!','Viking, ainda queres meu machado?','Necromante, larga meus soldados!'],
 ['Vim retomar o portão, {nome}.','Já te expulsei daqui, {nome}.','Sabia que virias, {nome}.'],
 ['Vem buscar a chave.','Em formação!','Passa por mim primeiro.'],
 ['Quebrem as fileiras!','Avançar!'],['A guarda não recua!','Até o fim!']);
voice('boss_skel','Sentinela de Ossos','O último juramento','crypt','#c4b6ff',
 ['Mago, lembro da tua torre.','Guerreiro, marchamos juntos um dia.','Arqueiro, reconheço a tua mira.','Viking, enterraste meu escudo.','Necromante, chamaste meu nome?'],
 ['Juntei os ossos que espalhaste, {nome}.','Uma cova só não bastou, {nome}?','Outra ronda, {nome}.'],
 ['Ainda ouço a corneta.','Ainda tenho ordens.','Falta a última ronda.'],
 ['Às armas!','Ossos ao chão!'],['Ainda estou de pé.','Por meu rei!']);
voice('spider','Fiandeira','Vigia da teia','forest','#ff9edb',
 ['Mago, vi tua chama no bosque.','Guerreiro, teu passo puxa a seda.','Arqueiro, teci tua corda.','Viking, teu barco levou minha cria.','Necromante, trouxeste meu jantar?'],
 ['Refiz a teia, {nome}.','Gostaste do casulo, {nome}?','Senti os fios tremerem, {nome}.'],
 ['Toma o lugar deles.','Tenta acertar o nó.','Dança comigo.'],
 ['Um laço!','Seda viva!'],['Aperta o nó!','Fio por fio!']);
// Reações a uma luta prolongada e a um herói em perigo.
const reactions={
 boss_skel_king:['A corte espera. Quanto dura um suspiro?','Nival já vem te buscar.'],
 boss_aracne:['Cada volta tua tece outro nó.','Teu pulso quase sumiu dos fios.'],
 boss_frost:['A neve já cobriu nossas pegadas.','Ainda sentes as mãos?'],
 boss_sandworm:['Ouço teus passos em círculos.','Teu coração perdeu uma batida.'],
 boss_balrog:['A forja devora até o tempo.','Vejo tua luz vacilar.'],
 boss_brute:['Podia lutar contigo até o inverno!','Levanta a guarda, depressa!'],
 ignis:['Até a lava esfriou. E tu continuas.','Cuidado. A brasa morde.'],
 zefiro:['Já cruzamos a mesma nuvem duas vezes.','Abre as asas antes de cair.'],
 aurora:['Até a lua parou para assistir.','Não durmas na neve.'],
 umbra:['Tua sombra se cansou de correr.','Mal consigo ver tua sombra.'],
 aegis:['O sol já mudou de lugar.','Apoia o peso nos calcanhares.'],
 boss_orc:['A primeira fila já cansou.','Há uma brecha na guarda!'],
 boss_skel:['Vivo, eu já teria cansado.','Sinto cheiro de terra fresca.'],
 spider:['A teia está quase pronta.','O laço já aperta.']
};
for(const [id,[long,hurt]] of Object.entries(reactions)){book[id].long.push(long);book[id].hurt.push(hurt)}

const rows=text=>text.split('\n').map(line=>line.trim()).filter(Boolean);
// Falas de um herói. "deixa » fala" só entra depois que o chefe disser aquele trecho.
function hero(id,{heard,says,...groups}){
 for(const [boss,text] of Object.entries(heard))book[boss].call[id].push(...rows(text));
 const own=heroes[id]={says:{},cued:{}};
 for(const [group,text] of Object.entries(groups))own[group]=rows(text);
 for(const [boss,text] of Object.entries(says)){
  own.says[boss]=[];own.cued[boss]=[];
  for(const line of rows(text)){
   const [cue,reply]=line.split(' » ');
   if(reply)own.cued[boss].push({cues:cue.toLowerCase().split('/'),text:reply});
   else own.says[boss].push(line);
  }
 }
}
function more(all){
 for(const [id,groups] of Object.entries(all))
  for(const [group,text] of Object.entries(groups))book[id][group].push(...rows(text));
}

// Sorteio como num baralho: nenhuma fala volta antes de todas as do grupo saírem.
// deck guarda, por grupo, o índice das que já foram ditas. Cada grupo é [chave, falas, peso].
const spent=(deck,key)=>Array.isArray(deck[key])?deck[key]:[];
const fresh=(deck,[key,pool])=>pool.map((_,i)=>i).filter(i=>!spent(deck,key).includes(i));
function draw(deck,groups,random,restart=[]){
 groups=groups.filter(([,pool])=>pool.length);
 let ready=groups.filter(group=>fresh(deck,group).length);
 if(!ready.length){
  // Recomeça, mas sem abrir com a última que foi dita.
  for(const [key,pool] of groups)deck[key]=pool.length>1?spent(deck,key).slice(-1):[];
  for(const key of restart)delete deck[key];
  ready=groups;
 }
 let ticket=random()*ready.reduce((sum,[,,weight])=>sum+weight,0);
 const group=ready.find(([,,weight])=>(ticket-=weight)<0)||ready.at(-1);
 const left=fresh(deck,group),pick=left[Math.floor(random()*left.length)];
 deck[group[0]]=[...spent(deck,group[0]),pick];
 return group[1][pick];
}
// Abertura do chefe, resposta do herói e última palavra do chefe.
function lines(id,hero,{other='',pet='',memory={},deck={},random=Math.random}={}){
 const b=book[id],own=heroes[hero],duo=other&&other!==hero,title=c=>names[classes.indexOf(c)];
 const fill=text=>text.replaceAll('{nome}',title(hero)).replaceAll('{outro}',title(other)).replaceAll('{pet}',pet);
 // Só lembra do último encontro quem esteve nele.
 const met=memory.visits>0&&(memory.party||[memory.hero]).includes(hero);
 const result=met&&['won','lost'].includes(memory.outcome)?memory.outcome:'';
 const opening=[[id+'/call/'+hero,b.call[hero],met?2:5]];
 if(duo)opening.push([id+'/duo',b.duo,4]);
 if(met)opening.push([id+'/again',b.again,2]);
 if(result)opening.push([id+'/'+result,b[result],5]);
 let greeting=fill(draw(deck,opening,random));
 // Um save antigo lembra a última abertura, mas ainda não tem baralho.
 if(greeting===memory.last)greeting=fill(draw(deck,opening,random));

 const key=hero+'/'+id,cued=own.cued[id],heard=greeting.toLowerCase();
 const answerTo=cued.findIndex((line,i)=>!spent(deck,key+'/cue').includes(i)&&line.cues.some(cue=>heard.includes(cue)));
 let reply;
 if(answerTo>=0){
  deck[key+'/cue']=[...spent(deck,key+'/cue'),answerTo];reply=cued[answerTo].text;
 }else{
  const replies=[[key,own.says[id],5],[hero+'/any',own.any,2]];
  if(result)replies.push([hero+'/'+result,own[result],4]);
  if(duo)replies.push([hero+'/duo',own.duo,3]);
  if(pet)replies.push([hero+'/pet',own.pet,1.5]);
  reply=draw(deck,replies,random,[key+'/cue']);
 }
 return [greeting,fill(reply),draw(deck,[[id+'/answer',b.answer,1]],random)];
}
// Provocação no meio da luta: high, low, long ou hurt.
function taunt(id,kind,deck={},random=Math.random){
 return draw(deck,[[id+'/'+kind,book[id][kind],1]],random);
}
g.MXBossVoices={book,heroes,classes,names,hero,more,lines,taunt};
})(globalThis);
