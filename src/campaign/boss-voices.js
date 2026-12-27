// Quem é cada chefe e o sorteio das conversas.
// As cenas de cada herói ficam em voices/<herói>.js; as provocações da luta, em voices/bosses.js.
(function(g){
'use strict';
const classes=['mage','warrior','archer','viking','necromancer'];
const names=['Mago','Guerreiro','Arqueiro','Viking','Necromante'];
const kinds=['high','low','long','hurt'];
const book={},heroes={};
// O jeito de cada um é o que segura a piada. Antes de escrever uma cena, leia esta linha.
function voice(id,name,title,region,color,jeito){
 book[id]={id,name,title,region,color,jeito,high:[],low:[],long:[],hurt:[]};
}
voice('boss_skel_king','Rei Cadáver','A coroa afogada','crypt','#80f5dc','rei esnobe, obcecado por etiqueta e pela coroa');
voice('boss_aracne','Aracne Ancestral','A tecelã de destinos','forest','#ff9ab8','sogra que critica a roupa e quer casar as filhas');
voice('boss_frost','Gigante de Gelo','Guardião do último degelo','snow','#90e7ff','síndico rabugento: multa, barulho e porta aberta');
voice('boss_sandworm','Verme Devorador','A fome sob as dunas','desert','#ffce74','crítico gastronômico que avalia o herói como prato');
voice('boss_balrog','Balrog','O coração da forja','volcano','#ff9550','estrela do metal, dramática e fácil de ofender');
voice('boss_brute','Brutamontes da Guerra','O quebra-muralhas','snow','#ffbc77','valentão de bom coração que não sabe contar e aposta tudo');
voice('boss_white_wolf','Lobo Branco','O uivo da nevasca','snow','#cfe9ff','fera orgulhosa que jura não ser cachorro, mas abana o rabo sem querer');
voice('boss_dune_breaker','Quebra-Dunas','O martelo do deserto','desert','#ffe08a','mestre de obras míope que constrói castelos de areia e jura enxergar muito bem');
voice('boss_borralho','Borralho','O abraço mais quente do vulcão','volcano','#ffc05a','grandão carente que só quer um abraço, faz drama e não entende por que todo mundo foge');
voice('boss_kraken','Kraken do Porão','O antiquário das profundezas','ship','#ff9fb6','antiquário acumulador que põe preço em tudo e em todos');
voice('boss_hydra','Hidra dos Afogados','O tribunal do abismo','ship','#8ff0dc','três juízas que falam por uma: tudo vira sentença, sempre por três votos a zero');
voice('boss_chimera','Quimera','A estrela da arena','greece','#ffb65a','leão ator que finge não ter um bode nas costas; o bode só diz "bééé", e quase sempre tem razão');
voice('boss_medusa','Medusa','A escultora da arena','greece','#e0a6ff','escultora solitária que critica a pose de todo mundo, se ofende porque ninguém a olha nos olhos e discute com o próprio cabelo');
voice('ignis','Ignis','Cérbero vulcânico','volcano','#ff9560','três cabeças que discutem entre si');
voice('zefiro','Zéfiro','Roc da tempestade','desert','#86eaff','celebridade vaidosa que só pensa no próprio ângulo');
voice('aurora','Aurora','Loba do inverno eterno','snow','#a0eeff','fala pouco, seca e corta fundo');
voice('umbra','Umbra','Pantera do eclipse','crypt','#d7a2ff','gato preguiçoso que despreza todo mundo');
voice('aegis','Aegis','Leão solar blindado','forest','#ffdc79','palestrante motivacional vaidoso da juba');
voice('boss_orc','Capitão Orc','A guarda do portão','crypt','#ffab69','guarda burocrata que exige formulário');
voice('boss_skel','Sentinela de Ossos','O último juramento','crypt','#c4b6ff','plantonista exausto, sem folga há trezentos anos');
voice('spider','Fiandeira','Vigia da teia','forest','#ff9edb','estagiária fofoqueira e insegura da Aracne');

const rows=text=>(Array.isArray(text)?text:text.split('\n')).map(line=>line.trim()).filter(Boolean);
// Uma cena por bloco, separados por linha em branco. "C:" é o chefe e "H:" é o herói.
function script(text=''){
 return text.split(/\n\s*\n/).map(block=>rows(block).map(line=>{
  const [,who,said]=line.match(/^([CH]): (.+)$/)||[];
  if(!said)throw new Error('Cena mal escrita: '+line);
  return {who:who==='C'?'boss':'hero',text:said};
 })).filter(scene=>scene.length);
}
/* fight: o que o herói responde no meio da luta. duo: o que ele solta sobre o parceiro
   depois da conversa. O resto são as cenas com cada chefe: any, won (o herói venceu da
   última vez) e lost (perdeu). */
function hero(id,{fight,duo,...bosses}){
 const own=heroes[id]={scenes:{},fight:{},duo:{}};
 for(const kind of kinds)own.fight[kind]=rows(fight[kind]);
 for(const [other,text] of Object.entries(duo))own.duo[other]=rows(text);
 for(const [boss,{any,won,lost}] of Object.entries(bosses))
  own.scenes[boss]={any:script(any),won:script(won),lost:script(lost)};
}
function taunts(all){
 for(const [id,groups] of Object.entries(all))
  for(const [kind,text] of Object.entries(groups))book[id][kind].push(...rows(text));
}

// Sorteio como num baralho: nada volta antes de todo o grupo sair.
// deck guarda, por grupo, o índice do que já foi dito. Os grupos vêm em ordem de preferência.
const spent=(deck,key)=>Array.isArray(deck[key])?deck[key]:[];
const fresh=(deck,[key,pool])=>pool.map((_,i)=>i).filter(i=>!spent(deck,key).includes(i));
function draw(deck,groups,random){
 groups=groups.filter(([,pool])=>pool.length);
 let group=groups.find(item=>fresh(deck,item).length);
 if(!group){
  // Recomeça, mas sem abrir com a última que saiu de cada grupo.
  for(const [key,pool] of groups)deck[key]=pool.length>1?spent(deck,key).slice(-1):[];
  group=groups[0];
 }
 const left=fresh(deck,group),pick=left[Math.floor(random()*left.length)];
 deck[group[0]]=[...spent(deck,group[0]),pick];
 return group[1][pick];
}
// A conversa inteira, já na ordem: quem fala ('boss', 'hero' ou 'other') e o que diz.
function scene(id,hero,{other='',memory={},deck={},random=Math.random}={}){
 const own=heroes[hero].scenes[id],key=hero+'/'+id+'/';
 // Só lembra do último encontro quem esteve nele.
 const met=memory.visits>0&&(memory.party||[memory.hero]).includes(hero);
 const past=met&&['won','lost'].includes(memory.outcome)?memory.outcome:'';
 const groups=[[key+'any',own.any]];
 if(past)groups.unshift([key+past,own[past]]);
 const said=[...draw(deck,groups,random)];
 // Na dupla, o parceiro fecha implicando com quem respondeu.
 if(other&&other!==hero)said.push({who:'other',text:draw(deck,[[other+'/duo/'+hero,heroes[other].duo[hero]]],random)});
 return said;
}
// No meio da luta: provocação do chefe e a resposta do herói.
const taunt=(id,kind,deck={},random=Math.random)=>draw(deck,[[id+'/'+kind,book[id][kind]]],random);
const retort=(hero,kind,deck={},random=Math.random)=>draw(deck,[[hero+'/fight/'+kind,heroes[hero].fight[kind]]],random);
g.MXBossVoices={book,heroes,classes,names,kinds,hero,taunts,scene,taunt,retort};
})(globalThis);
