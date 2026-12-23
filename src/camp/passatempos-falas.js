/* Conversas dos passatempos do acampamento. Uma cena por bloco, separada por linha em branco.
   H é o herói; os outros nomes são moradores ou as próprias coisas.
   Jeito de cada um: Mago é o sabichão cheio de diploma; Guerreiro leva tudo ao pé da letra;
   Arqueiro é vaidoso da franja; Viking grita e cita a avó; Necromante é agente funerário educado. */
(function(g){
 'use strict';
 const cenas=texto=>texto.trim().split(/\n\s*\n/).map(b=>b.trim().split('\n').map(l=>{
   const i=l.indexOf(':');return [l.slice(0,i).trim(),l.slice(i+1).trim()];
 }));
 const FALAS={
 banco:{todos:`
   Brina: Sentou? Então agora é seu o turno da louça.
   H: Que louça?
   Brina: A que você vai sujar.

   Bento: Esse banco aguenta três bigornas.
   H: E por que está rangendo?
   Bento: Você jantou.

   Iara: O fogo hoje está com cara de peixe.
   H: Você acha que tudo tem cara de peixe.
   Iara: Você principalmente. De baiacu.

   Merlin: Eu previ que você ia sentar exatamente aí.
   H: Só tem dois bancos.
   Merlin: A magia raramente é um espetáculo.`,
 mage:`
   H: Eu poderia acender uma fogueira melhor com um estalo.
   Brina: Da última vez você acendeu a cortina.
   H: Tecnicamente, ela iluminou.

   H: Sentar é uma postura de profunda reflexão arcana.
   Bento: Você roncou ontem.
   H: Reflexão profunda, eu disse.`,
 warrior:`
   Dália: Relaxa um pouco, lata de sardinha.
   H: Estou relaxado.
   Dália: Você está sentado em posição de sentido.
   H: Sim. Relaxado.

   Bento: Puxa um banco e quebra o gelo.
   H: Não há gelo. Há fogo.
   Bento: Esquece.`,
 archer:`
   H: O lado esquerdo do fogo valoriza meu cabelo.
   Nara: Você está de capuz.
   H: O fogo sabe.

   H: Cuidado com a faísca. Essa franja tem fã-clube.
   Brina: Tem é caspa.
   H: Isso é purpurina de batalha!`,
 viking:`
   H: MINHA AVÓ SENTAVA EM CIMA DO FOGO!
   Brina: E não queimava?
   H: QUEIMAVA! Mas era teimosa. Que mulher!

   H: ESTE BANCO É PEQUENO PARA A MINHA GLÓRIA!
   Bento: Não é bem a glória que não está cabendo.
   H: HÁ! Gostei de você, seu toco de barba!`,
 necromancer:`
   H: Que brasa bonita. Já pensou em cremação?
   Brina: Estou fazendo sopa.
   H: Temos um pacote que inclui a sopa.

   H: Assento firme, madeira nobre. Dá uma ótima tampa.
   Bento: Tampa de quê?
   H: Vamos deixar essa surpresa para o fim.`},
 caldo:{todos:`
   H: Isso é sopa ou cola de portal?
   Brina: É o que sobrou do último crítico de comida.
   H: ...Está bem temperado.

   H: Tem alguma coisa se mexendo aqui dentro.
   Brina: É o ingrediente secreto fugindo. Fecha a boca e mastiga.

   H: Quente! Quente! QUENTE!
   Brina: Fogo embaixo, sopa em cima. Quem diria, gênio.

   H: Falta sal.
   Brina: Falta é respeito. Quer sal? Chora aí dentro.`,
 mage:`
   H: Detecto notas de louro, cebola e incompetência.
   Brina: E eu detecto alguém que vai dormir sem janta.
   H: Retiro a terceira nota.`,
 warrior:`
   Brina: Então? Está de comer rezando?
   H: Comi. Não rezei. Preciso repetir?
   Brina: Você é a pessoa mais literal que já alimentei.`,
 archer:`
   H: Uma colherada só. Preciso caber na armadura.
   Brina: Sua armadura é um lençol verde.
   H: É ALTA-COSTURA!`,
 viking:`
   H: MINHA AVÓ FAZIA SOPA DE PEDRA!
   Brina: E era boa?
   H: ERA PEDRA! Perdi dois dentes e nunca reclamei!`,
 necromancer:`
   H: Excelente. Quantos clientes esse caldo já me mandou?
   Brina: Nenhum! Ainda.
   H: Deixo meu cartão ao lado do saleiro.`},
 ferro:{todos:`
   Bento: Isso foi uma martelada ou um pedido de desculpas?
   H: Foi técnica.
   Bento: Foi pena. Eu vi o ferro ficar com pena de você.

   Bento: Bate no ferro, não na bigorna!
   H: Qual é a diferença?
   Bento: O ferro chora. A bigorna ri.

   Bento: Bonito ritmo. Parece um cavalo caindo da escada.
   H: É jazz.
   Bento: É prejuízo.`,
 mage:`
   H: Força bruta é o plano B de quem não estudou.
   Bento: E qual é o plano A?
   H: Pedir para você bater.`,
 warrior:`
   Bento: Malha enquanto está quente!
   H: Não vou malhar. Já treinei hoje.
   Bento: O FERRO, criatura!`,
 archer:`
   H: Será que suja a mão?
   Bento: É uma forja.
   H: Então segura meu casaco, meu anel e minha dignidade.`,
 viking:`
   H: ESSE MARTELO É DE BRINQUEDO!
   Bento: É o maior que eu tenho.
   H: A AVÓ PALITAVA OS DENTES COM UM DESSES!`,
 necromancer:`
   H: Faria alças para mim? Seis. Bem resistentes.
   Bento: Alças de baú?
   H: Digamos que sim. Um baú comprido.`},
 boneco:{todos:`
   Boneco: Minha avó é de feno e bate mais forte.
   H: Boneco não fala.
   Boneco: E você não acerta. Cada um com seu defeito.

   Boneco: Ui. Uma cócega. Que medo.
   H: Esse foi o aquecimento!
   Boneco: O meu também. Estou parado há doze anos.

   Boneco: Já apanhei de galinha com mais intenção.
   H: Você tem algo contra mim?
   Boneco: Um poste nas costas e zero paciência.

   Boneco: Continua, que eu estava com uma coceira aí.

   Boneco: Você luta como quem espanta mosca.
   H: E você cheira a estábulo!
   Boneco: É perfume. Chama-se "vencedor".`,
 mage:`
   Boneco: Largou o livro para me dar um tapa?
   H: Isso foi uma tese aplicada.
   Boneco: Tirou nota dois.`,
 warrior:`
   Boneco: Você bate feito uma porta.
   H: Portas não batem. Pessoas batem portas.
   Boneco: Meu poste tem mais assunto que você.`,
 archer:`
   Boneco: Cuidado para não quebrar a unha, princesa.
   H: Já quebrei. E valeu cada pedacinho!`,
 viking:`
   H: TOMA! E ESSA É PELA VOVÓ!
   Boneco: A vovó pediu para parar. Está passando vergonha.
   H: HAHAHA! Boneco atrevido! Casa com a minha prima!`,
 necromancer:`
   H: O senhor já fez seu testamento?
   Boneco: Eu sou um saco de palha.
   H: Então será uma cerimônia simples.`},
 cristal:{todos:`
   Cristal: "...eu disse que era para a ESQUERDA!"
   H: Essa voz é a minha?
   Cristal: É. Três segundos antes de você ir para a direita.

   Cristal: "Socorro! Socorro! Ah, é só um morcego."
   H: Apaga isso.
   Cristal: Já mandei para a vila inteira.

   Cristal: Eu guardo os ecos de todas as batalhas.
   H: E o que se ouve mais?
   Cristal: "Ai."`,
 mage:`
   Cristal: "Segundo meus cálculos, isto é perfeitamente seg—"
   H: Os cálculos estavam certos!
   Cristal: A explosão discordou.`,
 warrior:`
   Cristal: "..." "..." "..."
   H: Está quebrado?
   Cristal: Não. É a sua última conversa.`,
 archer:`
   Cristal: "Meu cabelo! O MEU CABELO!"
   H: Foi um momento difícil da campanha.
   Cristal: O Rei Esqueleto ainda comenta.`,
 viking:`
   Cristal: "VOVÓÓÓÓÓ!"
   H: UM GRITO DE GUERRA MAGNÍFICO!
   Cristal: Você tinha visto uma aranha. Pequena.`,
 necromancer:`
   Cristal: "Com licença, o senhor pretende morrer hoje?"
   H: Atendimento é tudo.
   Cristal: Você perguntou isso a um porco-espinho.`},
 espantalho:{todos:`
   Espantalho: Bu.
   H: Não me assustou.
   Espantalho: Nem os corvos. Eles me pagam aluguel.

   H: Muito trabalho hoje?
   Espantalho: Fiquei de pé. Você sabe como é, nunca fez outra coisa.

   Espantalho: Pisa no meu repolho e eu desço daqui.
   H: Você está pregado num pau.
   Espantalho: Estou me segurando. É diferente.

   Espantalho: Bonita roupa. O dono sabe que você pegou?`,
 mage:`
   Espantalho: Dois de chapéu na mesma horta. Um de nós vai ter que ir embora.
   H: O meu tem poderes.
   Espantalho: O meu tem ninho. Ganhei.`,
 warrior:`
   Espantalho: Concurso de ficar parado. Valendo.
   H: Aceito.
   Espantalho: ...
   H: ...
   Espantalho: Finalmente alguém do meu nível.`,
 archer:`
   H: Esse chapéu com essa camisa? Coragem.
   Espantalho: E essa franja com essa cara? Também.`,
 viking:`
   H: MAGRELO! VAI COMER ALGUMA COISA!
   Espantalho: Eu sou recheado de palha.
   H: ENTÃO COME PALHA!`,
 necromancer:`
   H: O senhor está com ótima aparência para um falecido.
   Espantalho: Eu nunca estive vivo.
   H: Ah. Cliente antigo.`}
 };
 // O que o herói diz ao mexer com cada pet, e a reação dele.
 const PETS={
  ignis:`
   H: Quem é o cãozinho mais quentinho?
   Ignis: *três rabos imaginários abanando*

   H: Ai! Minha sobrancelha!
   Ignis: *espirra mais uma brasa, orgulhoso*`,
  zefiro:`
   H: Posso?
   Zéfiro: *vira o melhor perfil e permite*

   H: Você voou em cima do varal de novo?
   Zéfiro: *finge que não é com ele. Está de meia na cabeça*`,
  aurora:`
   H: Que pelo gelado!
   Aurora: *suspira. Você tem dez segundos*

   H: Boa menina.
   Aurora: *olhar de quem já comeu alguém por menos*`,
  umbra:`
   H: Vem cá, bichano.
   Umbra: *não vem. Você que vá*

   H: Só um carinho.
   Umbra: *aceita. Morde. Aceita de novo*`,
  aegis:`
   H: Que juba é essa!
   Aegis: *ruge baixinho: "acredite em si mesmo"*

   H: Você usou meu pente?
   Aegis: *a juba está impecável. O pente, não*`
 };
 for(const bloco of Object.values(FALAS))for(const k in bloco)bloco[k]=cenas(bloco[k]);
 for(const k in PETS)PETS[k]=cenas(PETS[k]);
 // Comentário do Arqueiro da fogueira no fim de cada rodada do alvo, pela soma dos três tiros.
 const PLACAR=[
   [30,'Três no miolo! Vou fingir que ensinei.'],[24,'Isso é mira de gente grande. Irritante, até.'],
   [16,'Dá para o gasto. Se o gasto for barato.'],[8,'O alvo está ótimo, obrigado por perguntar.'],
   [1,'A flecha tentou. Você, eu já não sei.'],[0,'Parabéns. Matou um arbusto inocente.']
 ];
 g.CampPassatemposFalas=Object.freeze({FALAS,PETS,PLACAR});
})(globalThis);
