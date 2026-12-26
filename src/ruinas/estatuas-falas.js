/* Quem fala nas Ruínas: a porta, as três estátuas e o próprio puzzle quando dá certo ou errado.
   {X} é a outra estátua citada na frase. */
(function(g){
'use strict';
g.MXRuinasFalas=Object.freeze({
 porta:[
  'Uma porta no meio do nada. Ela pigarreia: "Estão atrasados. Não sei para quê, mas estão."',
  'A porta abre um olho: "Mais heróis. O último que passou aqui ainda está procurando a saída."',
  '"Batam antes de entrar", diz a porta. "Brincadeira. Se baterem em mim, eu bato de volta."',
  'A porta cheira vocês de longe: "Sangue, suor e zero preparo. Podem entrar."',
  '"Lá dentro é tudo na cabeça", avisa a porta. "Então vocês estão em desvantagem."',
  'A porta suspira: "Três mil anos guardando tesouro e me aparece ISSO."',
  '"Não tem monstro lá dentro", jura a porta. "Só puzzle. Alguns preferiam o monstro."',
  'A porta estava dormindo. Agora está acordada e de mau humor.',
 ],
 entrar:['"Limpem os pés."','"Boa sorte. Falo por educação."','"Se quebrar, pagou."','"Vão, vão. Fecha o vento."'],
 recusa:['"Sábia decisão. Covarde, mas sábia."','"Eu nem queria abrir mesmo."','"Volta aqui! Eu tinha uma charada ótima!"'],
 certo:['A porta engole o orgulho e abre.','"Foi sorte", resmunga a porta. Mas abre.','A porta finge que ia abrir de qualquer jeito.'],
 errado:['"Eu avisei que era na cabeça", diz a porta, já empurrando vocês para fora.','"Não fiquem tristes. Fiquem lá fora."','A porta anota mais um na lista. A lista é comprida.','"Quase! Mentira, nem perto."'],
 volta:['Certo. As pedras estão surpresas.','"Bateram na certa sem querer", diz a porta.','Uma pedra assobiou. Agora vem mais comprido.'],
 // No meio do tempo, a porta comenta o desempenho.
 meio:{
  runas:['"Isso foi música ou briga?" Escute de novo.','"Ouvido de pedra. E as pedras se ofenderam." De novo.','"Errou na parte fácil", canta a porta. De novo.'],
  blocos:['"São três pedras. Uma delas é você?"','"O sino está ali. Sem vergonha nenhuma. Quer dizer, com."','"Já vi musgo empurrar melhor."'],
  sombras:['"Virou arte moderna", diz a porta. "Continue. Ou não."','"A sombra é a única coisa grande em você."','"Bonito. Errado, mas bonito."'],
  canos:['"Se inundar, você enxuga."','"Meu primo é ralo e entende mais que você."','"A água está com pena. Eu, não."'],
  eco:['"Seu eco reclamou de você. Baixinho, mas reclamou."','"Os dois perdidos. Que sintonia."','"Ele copia você. Coitado."'],
 },
 nomes:['Dona Pluma','Barão Papada','Frei Costela'],
 insulto:[[
  'Vou falar devagar, porque vi a sua cara.','Li dois mil livros. Você parece ter comido um.','Uma pergunta por vez. Pensar dói, eu sei.',
  'Eu giro a cabeça toda e ainda assim não vejo o seu talento.','Uh-uh. É o som da minha decepção.','O Barão ali tem cérebro de mosca. Do jantar.',
  'Frei Costela perdeu o juízo junto com a pele.','Se eu piscar, é de tédio.',
 ],[
  'Ajoelhe-se. Já que caiu aí, aproveite.','Sou nobre. Você é, no máximo, visita.','Croac. É "saia da frente" em latim.',
  'Já engoli heróis maiores. E mais bem vestidos.','A coruja fala bonito porque ninguém janta com ela.','O frade está em dieta. Há seiscentos anos.',
  'Este monóculo aumenta tudo, menos a minha paciência.','Que cheiro! Ah, é a coragem saindo de você.',
 ],[
  'Irmão, eu perdoo a sua cara.','Fiz voto de silêncio. Quebrei para rir de você.','Já estou morto e ainda tenho mais cor que você.',
  'Reze. Não ajuda, mas me diverte.','A coruja é só um travesseiro com opinião.','O Barão pecou por gula. E por existir.',
  'Meu estômago caiu em 1212. Minha fé em você, agora há pouco.','O fim está próximo. O seu, eu digo.',
 ]],
 frase:{
  eu:['A chave está comigo.','Quem guarda a chave sou eu.'],
  eunao:['Comigo a chave não está.','Não sou eu quem guarda a chave.'],
  com:['A chave está com {X}.','Quem guarda a chave é {X}.'],
  sem:['A chave não está com {X}.','{X} não guarda chave nenhuma.'],
  mente:['{X} está mentindo.','Não acredite em {X}: é mentira.'],
  sincera:['{X} diz a verdade.','Desta vez, {X} está falando a verdade.'],
 },
 achou:['Tá, tá. Leve a chave e o ego junto.','Argh! Alguém soprou a resposta.','Parabéns. Vou fingir que não vi.'],
 nada:['Aqui só tem pedra. E deboche.','Errou! Que delícia.','Procure no seu cérebro. Também está vazio.'],
});
})(globalThis);
