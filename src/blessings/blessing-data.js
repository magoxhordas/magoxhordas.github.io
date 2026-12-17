// Corte do Véu. Os mesmos parâmetros alimentam o Códice, as ofertas e o combate.
(function(global){
'use strict';
const RARITY_ORDER=['comum','incomum','rara','epica','lendaria'];
const RARITY_META={
 comum:{label:'COMUM',color:'#cfcedc'},incomum:{label:'INCOMUM',color:'#74e099'},
 rara:{label:'RARA',color:'#73beff'},epica:{label:'ÉPICA',color:'#d399ff'},lendaria:{label:'LENDÁRIA',color:'#ffd375'}
};
const triggers={
 hit:'A cada 5 acertos', focus:'Ao acertar o mesmo alvo 3 vezes', dash:'Ao usar o dash',
 wound:'Ao sofrer dano', veil:'Ao desviar de um golpe com o dash', step:'A cada 320 px percorridos',
 far:'A cada 3 acertos além de 130 px', close:'A cada 3 acertos em até 130 px',
 crit:'Ao causar um crítico', cycle:'A cada 6 s em combate', turn:'Ao trocar de alvo ou acertar um chefe 4 vezes',
 hunt:'A cada 3 abates ou 6 acertos em chefes', low:'Ao atingir um inimigo com até 40% de vida',
 high:'Ao atingir um inimigo com pelo menos 80% de vida', risk:'Ao acertar com até metade da vida',
 calm:'Após 5 s sem sofrer dano', wave:'Ao terminar uma onda', death:'Ao receber um golpe fatal'
};
// Nome de exibição, glifo, descrição, unidade e intervalo mínimo em segundos.
const actions={
 nova:['Explosão','chama','explode num raio de 104 px','% de dano'],
 echo:['Eco','wave','projeta dois ecos no alvo ou no inimigo mais próximo','% por eco'],
 well:['Vórtice','orb','abre um poço que atrai a horda e pulsa 3 vezes','% por pulso'],
 thorn:['Espinhos','broto','raízes ferem e prendem a horda por 1,2 s','% de dano'],
 arc:['Corrente','bolt','lança um arco que atravessa até 4 inimigos','% por alvo'],
 ray:['Perfuração','arrow','perfura a fileira com um raio de 380 px','% de dano'],
 fang:['Caçada','paw','envia uma fera ao inimigo mais ferido da região','% de dano'],
 drain:['Sifão','drop','drena um inimigo e recupera 2% da vida máxima','% de dano',3],
 seal:['Marca','eye','marca os alvos próximos, aumentando o dano por 4 s','% de dano'],
 power:['Potência','espada','fortalece seus golpes por 3 s','% de dano'],
 rhythm:['Ritmo','wind','acelera seus ataques por 3 s','% de cadência'],
 guard:['Proteção','shield','reduz o dano recebido por 3 s','% de redução'],
 heart:['Cura','heart','restaura uma parte da vida máxima','% de vida',4],
 luck:['Precisão','target','eleva a chance de crítico por 3 s',' p.p. de crítico'],
 spring:['Passo','time','antecipa a recarga atual do dash',' ms de recarga'],
 spur:['Impulso','star','acelera o movimento por 3 s','% de velocidade'],
 ward:['Refúgio','castle','bloqueia o próximo golpe em até 4 s e retalia em área','% de dano',6],
 life:['Retorno','crown','renasce uma vez por onda com parte da vida máxima','% de vida']
};
const DEITIES=[],ASCENSIONS={};
const lastWords={
 nival:['Esta é a terceira travessia. Agora já conheces o caminho sem mim.','Fica com o remo ou com a moeda. Um arrasta os vivos. A outra traz de volta os mortos.'],
 velis:['Aquela asa no teu ombro é minha. Não te mexas. Ela está lendo o que vem depois.','Podes soltar o enxame ou abrir teu casulo. Nos dois futuros, sobrevives a esta noite.'],
 orun:['Acendeste dois ramos da minha galhada. Falta uma chama para amanhecer.','Leva o bosque aonde pisares ou chama o sol depois de cada batalha.'],
 kavra:['O metal já cantou duas vezes. Mais uma pancada e sai a lâmina.','Queres o calor que guardo no peito ou o que escapa pelos punhos?'],
 sovel:['Tuas pegadas já soam como chuva nas telhas. Ouve o trovão que vem atrás.','Divido contigo o raio. Escolhe o clarão ou a velocidade.'],
 mirea:['A torre está subindo. Até os peixes se calaram para ouvir.','O sino chama pela maré. O coro chama pelos feridos. Qual dos dois vais atender?'],
 tulmo:['Olha. Teus mortos já estão brotando.','A primavera é tua. Podes fazer o vale florescer ou colher os últimos frutos.'],
 sira:['Meu rastro acaba aqui. O teu continua dos dois lados do espelho.','Liberta tua outra metade ou quebra o espelho sobre teus inimigos.'],
 zhara:['Ainda há areia para um último pacto. Estende a mão.','Posso te dar mais um minuto ou uma pele capaz de resistir à passagem das horas.'],
 corim:['Este risco no mapa era uma montanha. Agora é a estrada que abriste.','Traça uma linha até o horizonte ou deixa que os caminhos se cruzem aos teus pés.'],
 yss:['A cicatriz está firme. Ainda me resta um fio.','Posso guardá-lo para a hora da tua morte ou passá-lo pelo coração da horda.'],
 brum:['Duas voltas na chave. Consegues ouvir o que se move atrás da pedra?','Uma porta protege quem está dentro. A outra prende quem tenta sair. Escolhe.'],
 laume:['Já temos a melodia. Escuto a tua parte até quando paras de tocar.','Toca comigo até o fim ou leva o ritmo nos pés.'],
 oth:['Desta vez teu coração bate mais alto que o meu.','Um sol basta para apagar o dia. Mas por que parar se há tantas estrelas?'],
 ereme:['A página já não está em branco. Lê comigo a última linha.','Queres escrever uma história sem fim ou descobrir o nome que a encerra?']
};
function patron(id,name,title,color,glyph,root,notes,dialogues,entries){
 const deity={id,name,title,color,glyph,root,notes,dialogues:[...dialogues,...lastWords[id]],icon:'✧',image:'assets/veil/'+id+'.png',boons:[]};
 DEITIES.push(deity);ASCENSIONS[id]=[];
 entries.forEach(([name,trigger,action,base,extra,add],i)=>{
  const asc=i>=5,[role,sign,desc,unit,minimum=0]=actions[action];
  const cd=Math.max(minimum,actions[extra]?.[4]||0,({high:2,low:2,turn:1.5,crit:1.2,risk:2,veil:1,hit:.5,focus:.65,far:.8,close:.8})[trigger]||0);
  const detail=extra?' e '+actions[extra][2]+' ('+add+actions[extra][3]+')':'';
  const text=triggers[trigger]+', '+desc+detail+'.';
  const values=asc?[base]:[1,1.2,1.45,1.75,2.15].map(k=>Math.round(base*k*10)/10);
  (asc?ASCENSIONS[id]:deity.boons).push({
   id:id+(asc?'_asc_'+(i-4):'_'+(i+1)),deityId:id,name,trigger,action,extra,add,cd,
   desc:(text+(cd>=1?' Recarga de '+String(cd).replace('.',',')+' s.':'')).replace(/(\d) (s|px)\b/g,'$1\u00a0$2'),unit,
   values,role:role.toUpperCase(),sign,icon:asc?'✦':'✧',type:action,isAscension:asc,standalone:asc
  });
 });
}
patron('nival','Nival','O barqueiro sem rosto','#70f1de','moon',110,[0,7,3,14],[
 'Uma moeda para cruzar o rio. Para voltar, traga o nome de quem te mandou para lá.',
 'O rio levou meu rosto. Desde então, vejo com os olhos de quem atravessa.'
],[
 ['Remo de osso','dash','well',32],['Segunda margem','focus','echo',31],['Óbolo frio','hunt','drain',104],
 ['Vau dos perdidos','turn','seal',14],['Manto de bruma','step','guard',13],
 ['Travessia final','dash','echo',95,'well',42],['Passagem de volta','death','life',38,'nova',310]
]);
patron('velis','Vélis','A mariposa dos presságios','#e0a4ff','eye',164.81,[12,8,7,0],[
 'Basta uma asa para apagar uma vela. Imagine o que duas fazem a uma profecia.',
 'Vi teu fim em mil casulos. Em um deles, a noite terminava primeiro.'
],[
 ['Pó de sonho','cycle','seal',18],['Asa falsa','dash','luck',9],['Luz oblíqua','crit','ray',68],
 ['Casulo de seda','calm','ward',88],['Olhos de vidro','turn','echo',26],
 ['Enxame de luas','crit','arc',105,'seal',25],['Metamorfose','calm','power',35,'luck',23]
]);
patron('orun','Orun','O cervo das vigílias','#f8d77e','tree',146.83,[0,4,7,11],[
 'Apaguei uma estrela para cada fogueira perdida. Ainda há tempo de salvar a tua.',
 'As raízes ouvem tua marcha. Hoje elas andam contigo.'
],[
 ['Coroa de raízes','step','thorn',72],['Lume manso','wave','heart',7],['Semente de sol','focus','drain',97],
 ['Galhada de âmbar','wound','guard',18],['Voto do bosque','close','seal',15],
 ['Bosque errante','step','drain',182,'thorn',125],['Solstício','wave','heart',20,'ward',260]
]);
patron('kavra','Kavra','A sentinela de escória','#ff825a','hammer',82.41,[0,1,7,12],[
 'Meu coração foi a primeira forja do vale. Encosta tua arma aqui. Ainda está quente.',
 'Deixa a horda bater. Cada pancada dá outra forma ao metal.'
],[
 ['Forja viva','wound','nova',126],['Crosta rubra','close','guard',14],['Martelo oco','hit','power',13],
 ['Marca de brasa','high','seal',16],['Vulcão surdo','cycle','well',48],
 ['Câmara de pressão','wound','well',102,'ward',220],['Sol de ferro','close','nova',127,'power',25]
]);
patron('sovel','Sovel','O corvo que rouba trovões','#83caff','bolt',196,[7,0,2,10],[
 'Guardei um temporal debaixo da língua. Ao meu sinal, corre.',
 'As torres da cripta têm bons sinos. Prefiro o som de um céu rachando.'
],[
 ['Bico de prata','far','ray',75],['Salto de faísca','turn','arc',48],['Ninho de chuva','step','rhythm',15],
 ['Pena condutora','crit','spring',335],['Céu partido','veil','nova',152],
 ['Canto da tempestade','turn','ray',153,'arc',92],['Bando azul','hit','spring',470,'rhythm',33]
]);
patron('mirea','Mírea','A dama do sino afogado','#69e1ff','sound',123.47,[0,12,10,5],[
 'Enterraram a torre no lago. Quando o sino tocar, saberás quem ainda me escuta.',
 'Um dia a água irá embora. As vozes vão ficar.'
],[
 ['Badalada funda','cycle','nova',136],['Maré baixa','low','well',39],['Voz de nácar','dash','echo',37],
 ['Canção submersa','wave','ward',160],['Onda reversa','wound','spring',785],
 ['Catedral inundada','cycle','echo',165,'well',82],['Coro das fossas','low','arc',112,'drain',190]
]);
patron('tulmo','Tulmo','O jardineiro de ossos','#adf388','broto',130.81,[0,3,2,7],[
 'Que belo cemitério tu me deixaste. Amanhã dará flores.',
 'Há um fio de vida sob cada lápide. Posso puxá-lo, se quiseres.'
],[
 ['Jardim noturno','hunt','thorn',90],['Esporo azul','high','well',31],['Caldo de musgo','calm','heart',2],
 ['Raiz parasita','risk','drain',123],['Safra tardia','low','power',12],
 ['Primavera pálida','hunt','heart',4,'thorn',178],['Colheita voraz','risk','fang',230,'guard',30]
]);
patron('sira','Sira','A raposa do espelho','#9bb6ff','paw',220,[12,7,8,3],[
 'No gelo, teu reflexo chega um passo antes. Deixa que ele ataque primeiro.',
 'Se vires duas de mim, segue a que não projeta sombra.'
],[
 ['Finta boreal','veil','echo',78],['Dente de gelo','turn','fang',109],['Pista de cristal','dash','spur',14],
 ['Reflexo intacto','calm','luck',11],['Estilhaço duplo','far','arc',44],
 ['Duas caçadoras','dash','fang',168,'echo',77],['Palácio de geada','far','thorn',126,'luck',18]
]);
patron('zhara','Zhara','A serpente da ampulheta','#ffba71','time',138.59,[7,3,0,-2],[
 'Cada grão é um instante que alguém desperdiçou. Usa os meus.',
 'O deserto não enterra o tempo. Guarda tudo para a próxima volta.'
],[
 ['Areia veloz','hit','spring',312],['Presa do meio-dia','high','fang',128],['Poente lento','low','thorn',73],
 ['Pele trocada','veil','heart',3],['Espiral de cobre','focus','rhythm',12],
 ['Minuto roubado','focus','spring',580,'power',21],['Relógio de escamas','cycle','ward',250,'spur',35]
]);
patron('corim','Corim','O cartógrafo cego','#8cf3b6','target',174.61,[0,2,9,14],[
 'Tracei estes caminhos no escuro. Só faltava alguém para percorrê-los.',
 'Nem toda estrada quer ser encontrada. Esta aqui pediu teu nome.'
],[
 ['Norte oculto','far','luck',8],['Linha do horizonte','step','ray',101],['Escala perdida','high','arc',49],
 ['Mapa de pele','wound','seal',21],['Atalho verde','hunt','spur',18],
 ['Rota impossível','far','echo',80,'ray',120],['Meridiano','step','arc',87,'seal',22]
]);
patron('yss','Yss','A costureira de feridas','#ff82aa','heart',155.56,[0,7,8,15],[
 'Fica quieto. É difícil costurar uma sombra que não para de lutar.',
 'Um ponto para fechar a pele. Outro para prender a dor do lado de fora.'
],[
 ['Fio de pulso','risk','rhythm',19],['Agulha curva','close','drain',85],['Bainha de aço','dash','guard',13],
 ['Sutura viva','hunt','heart',2.5],['Retalho carmim','wound','echo',71],
 ['Último ponto','death','life',45,'guard',48],['Bordado de veias','close','echo',69,'drain',115]
]);
patron('brum','Brum','O guardião das portas ocas','#d7c3a5','key',73.42,[0,5,6,12],[
 'Ouves as batidas por dentro da porta? Eu também. Há trezentos anos.',
 'Empresto uma chave. O que sair de lá fica por tua conta.'
],[
 ['Ferrolho','cycle','guard',21],['Pedra angular','wound','ward',120],['Dobradiça','turn','power',12],
 ['Umbral estreito','close','ray',62],['Peso do portão','focus','thorn',55],
 ['Bastião ambulante','step','ward',240,'nova',141],['Chave da cela','focus','well',54,'guard',27]
]);
patron('laume','Laume','A harpista das ausências','#feb9e7','note',246.94,[0,3,7,10],[
 'Cada corda tem a voz de alguém que não voltou ao vale. Conheces esta?',
 'Dá três passos. Ouviste? A terra já sabe o refrão.'
],[
 ['Corda solta','hit','echo',44],['Compasso leve','dash','rhythm',13],['Nota aguda','crit','arc',46],
 ['Pausa breve','calm','power',16],['Acorde partido','hunt','seal',18],
 ['Dueto impossível','hit','echo',95,'luck',21],['Ritmo da marcha','step','rhythm',32,'spring',595]
]);
patron('oth','Oth','O lince que devora sóis','#ff796f','cranio',98,[3,0,6,7],[
 'Até o sol corre quando me vê chegar. Quero ver o que a horda faz.',
 'O cheiro do medo mudou. Agora vem do outro lado.'
],[
 ['Rastro quente','low','fang',145],['Garra solar','crit','nova',68],['Salto faminto','dash','arc',44],
 ['Olho do predador','hunt','luck',10],['Dorso em chamas','risk','power',20],
 ['Eclipse voraz','low','nova',159,'fang',190],['Fome de estrelas','crit','drain',150,'rhythm',33]
]);
patron('ereme','Ereme','A arquivista do vazio','#b39aff','livro',116.54,[0,8,11,15],[
 'Tua história termina numa página arrancada. Trouxe tinta para outra.',
 'Encontrei teu nome num livro que ainda não escrevi.'
],[
 ['Tinta de abismo','hit','well',29],['Página rasgada','turn','ray',83],['Glosa proibida','focus','seal',14],
 ['Memória longa','cycle','luck',14],['Letra morta','high','echo',40],
 ['Livro sem fim','hit','nova',127,'well',51],['Nome verdadeiro','high','seal',30,'echo',98]
]);
global.MagoBlessingData={DEITIES,ASCENSIONS,RARITY_ORDER,RARITY_META};
})(window);
