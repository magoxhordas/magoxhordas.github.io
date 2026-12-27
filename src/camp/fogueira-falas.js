/* O que os heróis falam em volta da fogueira sobre a última partida, e o que está escrito nos
   troféus. Uma cena por bloco, separada por linha em branco. H é quem está jogando; quem está
   com esse herói nunca encontra o próprio personagem sentado no banco, então cada assunto tem
   cenas para todas as combinações (scripts/verify-novidades-acampamento.mjs confere).
   Entre chaves: {onda} {abates} {combo} {moedas} {limpas} {tempo} {oChefe}.
   Jeito de cada um: Mago é o sabichão cheio de diploma; Arqueiro é vaidoso da franja; Viking
   grita e cita a avó; Necromante é agente funerário educado; Guerreiro leva tudo ao pé da letra. */
(function(g){
 'use strict';
 const cenas=texto=>texto.trim().split(/\n\s*\n/).map(b=>b.trim().split('\n').map(l=>{
   const i=l.indexOf(':');return [l.slice(0,i).trim(),l.slice(i+1).trim()];
 }));
 const CENAS={
 // Ninguém saiu em expedição ainda.
 primeira:`
   Necromante: Rosto novo. Medidas comuns. Perfeito.
   H: Medidas para quê?
   Necromante: Curiosidade profissional. E o ombro? É largo assim mesmo?
   Viking: ELE MEDIU O MEU TAMBÉM! VOU GANHAR UM CASACO!
   Necromante: Sim. Um casaco de madeira.

   Mago: Primeira expedição? Escrevi um guia. Quatrocentas páginas.
   H: Qual é o resumo?
   Mago: "Não morra."
   Necromante: Eu pulo direto para o último capítulo. É o meu favorito.

   Viking: NUNCA ATRAVESSOU O PORTAL? EU EMPURRO!
   H: Não precisa.
   Mago: Ele empurrou o último. O último ainda está girando.
   Viking: GIRANDO E FELIZ!

   Arqueiro: Dica de veterano: corra para longe dos monstros.
   H: E depois?
   Arqueiro: Não tem depois. É o plano inteiro.
   Viking: COVARDE DE CAPUZ!
   Arqueiro: Covarde com todos os dentes.

   Arqueiro: Olha só, gente nova. Já sabe segurar a arma?
   H: Pelo cabo.
   Mago: Acertou de primeira. O Arqueiro levou um mês.
   Arqueiro: A flecha tem dois lados, está bem?!`,
 // Caiu até a onda 4.
 cedo:`
   Viking: JÁ VOLTOU? EU AINDA NEM SENTEI!
   H: Foi estratégico.
   Necromante: Anotei: "onda {onda}". A tinta da sua entrada ainda estava molhada.
   Viking: HÁ! A MINHA AVÓ DEMORA MAIS PARA ESPIRRAR!

   Mago: Onda {onda}. Fascinante. Existe um nome técnico para isso.
   H: Qual?
   Mago: "Vexame."
   Necromante: Nós chamamos de "cliente com pressa".

   Mago: Cronometrei a sua expedição. Cabe numa música curta.
   Viking: QUAL MÚSICA?
   Mago: Só o refrão.
   H: Eu escorreguei.
   Viking: ESCORREGOU NO INIMIGO! DE CARA!

   Arqueiro: Eu ia pedir para você trazer pão na volta.
   H: E?
   Arqueiro: E você voltou antes de eu terminar a frase.
   Necromante: Sem pão. Com arranhões. Cobro só pelos arranhões.

   Arqueiro: Esqueceu alguma coisa em casa?
   H: Não. Morri.
   Arqueiro: Na onda {onda}?! Ali só tem o pessoal da recepção!
   Mago: Perdeu para o comitê de boas-vindas. Vou publicar um artigo.`,
 // Caiu entre a 5 e a 14, sem chefe na conta.
 meio:`
   Necromante: Onda {onda}. Já dá uma lápide com duas linhas.
   H: O que diria?
   Necromante: "Aqui jaz alguém que voltou para pegar uma moeda."
   Viking: PELO MENOS ERA UMA MOEDA BONITA?
   H: Era.
   Viking: ENTÃO VALEU!

   Mago: Fiz um gráfico da sua última partida.
   H: Ele só desce.
   Mago: Está de cabeça para baixo. Do outro lado ele desce também.
   Necromante: Eu mandaria emoldurar.

   Viking: {abates} INIMIGOS! ISSO É UM ALMOÇO DE DOMINGO!
   Mago: Na sua família, talvez.
   Viking: NA MINHA FAMÍLIA É O CAFÉ!
   H: E eu ainda morri.
   Viking: DE BARRIGA CHEIA!

   Arqueiro: Soube que cercaram você na onda {onda}.
   H: Eram muitos.
   Arqueiro: Eram. E todos acertaram. Dá para dizer o mesmo de você?
   Necromante: Dos {abates} que chegaram aqui, nenhum reclamou do atendimento.

   Mago: Segundo a física, basta não estar onde o golpe está.
   H: Valeu. Ajudou demais.
   Arqueiro: Esse aí explica tudo e não desvia de nada.
   Mago: Eu recolho dados. Com o rosto.`,
 // Caiu da 15 em diante, sem chefe na conta.
 longe:`
   Viking: ONDA {onda}! QUASE CHOREI!
   H: De orgulho?
   Viking: DE FOME! VOCÊ DEMOROU DEMAIS!
   Necromante: Eu já tinha encomendado as flores. Murcharam todas.

   Mago: Onda {onda}. Devo admitir que me impressionei.
   H: Sério?
   Mago: Com a demora. Mas sim.
   Necromante: Ele torceu. Eu vi. Caiu até o chapéu.
   Mago: Foi alergia.

   Mago: Faltou pouco. Estatisticamente, foi azar.
   Viking: FALTOU BATER MAIS!
   Mago: É a mesma coisa, com menos sílabas.
   H: Da próxima vez eu ganho.
   Viking: DA PRÓXIMA VEZ EU GRITO DAQUI! AJUDA MUITO!

   Arqueiro: Onda {onda}. Eu contava vantagem da minha. Agora parei.
   H: Qual foi a sua?
   Arqueiro: Bonita noite, não é?
   Necromante: Onda nove. Tenho a ficha dele aqui.

   Arqueiro: Chegou na onda {onda} com esse cabelo? Que coragem.
   H: Eu estava lutando pela minha vida.
   Arqueiro: Eu também luto. Com um pente.
   Mago: E perde as duas lutas.`,
 vitoria:`
   Viking: GANHOU! GANHOU! QUEBREI UM BANCO DE TANTA ALEGRIA!
   Necromante: E eu perdi uma venda. Parabéns. Sinceros. Quase.
   H: Você apostou contra mim?
   Necromante: Eu reservei uma vaga. É diferente.

   Mago: Você venceu. Refiz a conta três vezes. Continua estranho.
   H: Talvez seja talento.
   Mago: Vou procurar uma quarta explicação.
   Necromante: Guardei o caixão no depósito. Não estraga.

   Viking: HOJE TEM FESTA! A AVÓ MANDOU UM JAVALI!
   Mago: Vivo.
   Viking: VIVO E COM RAIVA! É A BRINCADEIRA DEPOIS DA JANTA!
   H: Eu acabei de salvar o mundo.
   Viking: ENTÃO O JAVALI É FÁCIL!

   Arqueiro: Ganhou, é? Nem vi. Eu estava ocupado torcendo.
   H: Então você viu.
   Arqueiro: Vi de costas. Com estilo.
   Necromante: Ele gritou tão alto que acordou dois clientes meus.

   Arqueiro: Fiz um verso sobre a sua vitória.
   Mago: Por favor, não.
   Arqueiro: "Venceu a campanha inteirinha, com uma flecha que era minha."
   H: Você não me emprestou flecha nenhuma.
   Mago: Licença poética. Cassem a licença dele.

   Viking: CONTA DE NOVO A PARTE DA HIDRA!
   H: Ela tinha três cabeças.
   Viking: TRÊS! E VOCÊ COM UMA SÓ, E NEM USA!
   H: Ei!
   Necromante: Foi um elogio. Dentro do possível.`,
 chefao_vitoria:`
   Viking: DERRUBOU TODO MUNDO EM FILA! IGUAL À MINHA AVÓ NO BANCO!
   Mago: Na fila do banco?
   Viking: NO BANCO! DE MADEIRA! NA CABEÇA DELES!
   H: Eu gosto dessa avó.

   Necromante: Todos os chefes, um atrás do outro. Nem deu tempo de varrer.
   Viking: DEIXA SUJO! É TROFÉU!
   H: Alguém viu a minha bota?
   Necromante: Dentro do quinto.

   Mago: Eu tinha uma lista de chefes. Você riscou todos.
   H: Era para riscar?
   Mago: Era um livro da biblioteca.
   Necromante: Os personagens também foram riscados. Belo trabalho.`,
 chefao_derrota:`
   Viking: FOI BRIGAR COM TODOS OS CHEFES? POR GOSTO?
   H: Parecia uma boa ideia.
   Mago: Tenho um diagrama de "boa ideia". Você não aparece nele.

   Necromante: Modo Chefão. Adoro. É praticamente uma assinatura mensal.
   H: Você ganha comissão?
   Necromante: Por cabeça.
   Viking: ENTÃO A HIDRA VALE POR TRÊS!

   Mago: Os chefes têm fila, senha e horário. Você furou os três.
   H: Eles também me furaram.
   Necromante: Eu contei. Sete furos. Dá uma flauta.`,
 // Combo de 60 para cima.
 combo:`
   Viking: {combo} DE COMBO! EU SÓ SEI CONTAR ATÉ MACHADO!
   H: Machado não é número.
   Viking: É DEPOIS DO DEZ!
   Necromante: Faz mais sentido quando ele explica segurando um.

   Mago: Combo de {combo}. Eu nem pisquei.
   Necromante: O senhor estava dormindo.
   Mago: De olhos abertos. É uma técnica.
   H: Você babou no grimório.

   Arqueiro: Combo de {combo}! Ensinei direitinho.
   H: Você nunca me ensinou nada.
   Arqueiro: Ensinei pelo exemplo. De longe. Muito longe.
   Mago: Do lado de cá do portal, para ser exato.`,
 // Combo baixo mesmo passando da onda 4.
 fraco:`
   Viking: SEU MAIOR COMBO FOI {combo}! EU ESPIRRO MAIS QUE ISSO!
   H: Eu estava economizando.
   Necromante: Economizou até o fim. Muito responsável.

   Arqueiro: Combo de {combo}. Você luta em prestações?
   Mago: Sem juros, pelo visto.
   H: Eu gosto de pensar entre um golpe e outro.
   Arqueiro: Eles também. E pensaram mais rápido.`,
 // Terminou com muita moeda no bolso.
 rico:`
   Necromante: Partiu com {moedas} moedas no bolso. Adoro clientes assim.
   H: Eu estava guardando para uma arma.
   Viking: TACA AS MOEDAS NELES! TAMBÉM DÓI!

   Arqueiro: {moedas} moedas sobrando e nenhuma no figurino. Que tristeza.
   H: Esqueci de gastar.
   Mago: O portal cobra imposto de gente distraída. Cem por cento.`,
 // Mais de 250 inimigos.
 faxina:`
   Viking: {abates} INIMIGOS! SOBROU ALGUM PARA MIM?
   H: Um. Fugiu.
   Viking: QUAL É O NOME DELE?
   Mago: Agora ele não dorme enquanto não achar. Muito obrigado.

   Necromante: {abates} serviços numa noite. Estou com cãibra na caneta.
   Mago: Já ouviu falar em carimbo?
   Necromante: Carimbo não tem calor humano.
   H: Eles eram esqueletos.

   Arqueiro: {abates} no chão e nem um pingo no meu capuz.
   H: Você passou a luta aqui na fogueira.
   Arqueiro: E impecável.
   Necromante: Alguém aqui trabalhou. Alguém aqui passou creme.`,
 // Várias ondas sem levar um golpe.
 limpo:`
   Viking: {limpas} ONDAS SEM LEVAR UM TAPA? QUE COISA SEM GRAÇA!
   H: A ideia é não levar.
   Viking: E COMO VOCÊ SABE QUE ESTÁ ACORDADO?
   Necromante: Ele guarda os próprios dentes num pote. De lembrança.

   Mago: {limpas} ondas sem um arranhão. Preciso estudar os seus pés.
   H: Prefiro que não.
   Arqueiro: Eu já estudei os meus. São perfeitos.
   Mago: Foi uma leitura curta e perturbadora.`,
 // Três derrotas seguidas.
 seguidas:`
   Viking: TRÊS DERROTAS SEGUIDAS! JÁ PODE PEDIR MÚSICA!
   H: Que música?
   Necromante: Eu tenho uma marcha. É lenta, mas emociona.
   Viking: EU TOCO O TAMBOR!

   Mago: Três derrotas. O número perfeito, segundo os antigos.
   H: Perfeito para quê?
   Mago: Para parar.
   Arqueiro: Ou para mudar de penteado. Comigo funcionou.`,
 // Conversa fiada, quando a partida já rendeu o que tinha.
 prosa:`
   Viking: SE EU JOGAR O MAGO NO FOGO, ELE VIRA MAGIA?
   Mago: Viro processo.
   H: Eu pago para ver.
   Mago: Você é testemunha ou cúmplice? Escolha rápido.

   Viking: NECRO! LEVANTA UM MORTO PARA JOGAR CARTAS!
   Necromante: Da última vez ele ganhou de você.
   Viking: ELE ROUBOU! TINHA UMA CARTA NA COSTELA!
   H: Eu vi. Era o seis.

   Mago: Meu diploma tem moldura de ouro.
   Necromante: O meu tem sete palmos.
   H: De altura?
   Necromante: De profundidade.

   Arqueiro: Se eu morrer, quero um caixão com espelho.
   Necromante: Por dentro ou por fora?
   Arqueiro: Os dois. Penso nos fãs.
   Necromante: Que fãs?

   Arqueiro: Silêncio. Estou ouvindo o vento.
   Viking: EU TAMBÉM! O QUE ELE DISSE?
   Arqueiro: Nada. Você gritou por cima.
   Viking: ENTÃO ELE QUE FALE MAIS ALTO!

   Mago: Por que o capuz, se você se orgulha tanto do cabelo?
   Arqueiro: Suspense.
   H: Alguém aqui já viu o cabelo dele?
   Mago: O Merlin viu. Passou três dias sem dormir.`
 };
 // Quando a partida foi com o mesmo herói que está sentado aqui.
 const CLASSE={
 mage:`
   Viking: MAGO! POR QUE VOCÊ CAI SEMPRE COM O LIVRO NA MÃO?
   H: Para não perder a página.
   Necromante: Devolvo sempre com marcador. Cortesia da casa.

   H: Tecnicamente, eu não perdi. Eu colhi resultados negativos.
   Arqueiro: Colheu um tabefe.
   H: Um tabefe de alto valor acadêmico.
   Viking: QUER MAIS CULTURA? EU TENHO DUAS MÃOS!

   H: Meu feitiço foi impecável. O chão é que explodiu errado.
   Arqueiro: E a sua barba? Explodiu certo?
   H: A barba foi voluntária.
   Necromante: Uma barba muito corajosa. Fiz uma plaquinha para ela.`,
 warrior:`
   Mago: Você perdeu a cabeça lá dentro?
   H: Não. Está aqui.
   Mago: É uma expressão.
   H: A minha expressão também está aqui.
   Viking: EU ENTENDO TUDO O QUE ELE DIZ!

   Necromante: Descanse em paz.
   H: Não estou cansado.
   Arqueiro: Ele é imune a piada. Já tentei de arco e tudo.
   H: Piadas não atravessam armadura.

   Arqueiro: Mandaram você segurar a linha. E você segurou o quê?
   H: A linha. Era de costura. Guardei.
   Mago: Vou precisar de um capítulo só para isso.`,
 archer:`
   H: Eu caí num ângulo ótimo. Alguém viu?
   Mago: Vi. Foi de costas, correndo.
   H: É o meu melhor lado!
   Viking: E O MAIS RÁPIDO!

   H: Que fique registrado: a franja chegou intacta.
   Necromante: O resto chegou em três pacotes.
   H: Três pacotes lindos.
   Viking: EU CARREGUEI A FRANJA!

   H: Errei a flecha de propósito. Para dar esperança a eles.
   Mago: Você deu esperança quarenta vezes seguidas.
   Necromante: Um coração enorme. E uma pontaria pequena.`,
 viking:`
   H: EU NÃO PERDI! EU DEITEI NO CHÃO COM RAIVA!
   Mago: Por quarenta minutos?
   H: ERA MUITA RAIVA!
   Necromante: Eu esperei. Educadamente. Com a pá.

   H: CONTEI TUDO PARA A MINHA AVÓ! ELA RIU!
   Arqueiro: Ela riu da luta ou de você?
   H: DE MIM! QUE MULHER!
   Mago: Isso explica tanta coisa.

   Arqueiro: Dá para gritar menos? A minha franja está tremendo.
   H: ISTO É O MEU SUSSURRO!
   Necromante: Dois clientes pediram para morrer de novo.`,
 necromancer:`
   H: Morri outra vez. Entreguei o cartão da casa para mim mesmo.
   Mago: E fez desconto?
   H: Dez por cento. Valorizo a fidelidade.
   Viking: EU QUERO DESCONTO TAMBÉM!
   H: O senhor eu faço por quilo.

   Arqueiro: Os seus esqueletos sumiram no meio da luta.
   H: Horário de almoço. Eles têm sindicato.
   Mago: Esqueleto não almoça.
   H: E é justamente por isso que protestam.

   Viking: TEU EXÉRCITO É MAGRO DEMAIS!
   H: São ossos, meu caro.
   Viking: ENTÃO DÁ UMA SOPA PARA ELES!
   Arqueiro: Já deram. Vazou tudo.`
 };
 // Quem derrubou você na última partida.
 const ALGOZ={
 skeleton_king:`
   Necromante: O Rei Cadáver mandou lembranças. Dentro de um crânio.
   H: De quem era o crânio?
   Viking: NÃO OLHA PARA MIM! O MEU ESTÁ AQUI! *toc toc*
   Necromante: Oco. Confirmo.

   Mago: Perder para um monte de osso. Sem músculo. Sem cérebro.
   H: Ele tem uma espada enorme.
   Arqueiro: E uma coroa. Admita: ele se veste melhor que você.`,
 aracne:`
   Viking: A ARANHA PEGOU VOCÊ? QUANTAS PATAS ELA TINHA?
   H: Oito.
   Viking: E VOCÊ, COM DUAS, QUIS APOSTAR CORRIDA!
   Necromante: Ela já devolve o cliente embrulhado. Que profissional.

   Arqueiro: Tem teia no seu ombro. E no nariz. E na dignidade.
   H: A Aracne é rápida!
   Mago: Ela tem oito olhos. E mesmo assim escolheu você.`,
 ice_giant:`
   Necromante: O Gigante de Gelo entrega tudo bem conservado. Um primor.
   H: Ainda não sinto os dedos.
   Viking: ISSO É FRIO? LÁ EM CASA ISSO É PRAIA!

   Mago: Congelamento. A solução é simples: calor.
   H: E por que você não avisou antes?
   Mago: Você parecia à vontade. De braço aberto e tudo.
   Arqueiro: Virou o cabide mais feio do acampamento.`,
 worm:`
   Viking: O VERME ENGOLIU VOCÊ? COMO É LÁ DENTRO?
   H: Úmido. Tem uma bota. Acho que é sua.
   Viking: A MINHA BOTA! EU SABIA!
   Necromante: Morte e enterro no mesmo lugar. Serviço completo.

   Arqueiro: Você cheira a areia, minhoca e derrota.
   H: Ele saiu de baixo do chão!
   Mago: É o que vermes fazem. Está na capa do livro.`,
 balrog:`
   Necromante: O Balrog já entrega cremado. Concorrência desleal.
   H: Minha sobrancelha ficou lá.
   Viking: FICOU MELHOR ASSIM! AGORA DÁ MEDO!

   Mago: Fogo, chifre e chicote. Qual dos três foi surpresa?
   H: O chicote.
   Arqueiro: Sempre é o acessório. Eu avisei.`,
 hydra:`
   Viking: CORTOU UMA CABEÇA E VEIO OUTRA?
   H: Vieram três.
   Viking: EU QUERO CASAR COM ELA!
   Necromante: São três bocas reclamando no café. Pense bem.

   Mago: Chegou até a Hidra e caiu ali. É quase bonito.
   Arqueiro: "Quase" é a palavra bordada na sua capa.
   H: Eu não tenho capa.
   Arqueiro: Quase tem.`,
 medusa:`
   Viking: É SÓ NÃO OLHAR PARA ELA! EU OLHEI! FOI ÓTIMO!
   H: Fiquei duas horas de pedra.
   Viking: EU APOIEI O MEU COPO EM VOCÊ!
   Necromante: Pela primeira vez, você segurou alguma coisa.

   Mago: Ela petrifica com o olhar. Você levou um espelho?
   H: Levei um pente.
   Arqueiro: Boa. As cobras deviam estar precisando.
   Mago: Eu desisto de vocês.`,
 brute:`
   Viking: O BRUTAMONTES É MEU PRIMO!
   H: Ele me bateu com um tronco.
   Viking: É ASSIM QUE ELE DIZ OI!
   Necromante: E o "tchau" sou eu que escrevo.

   Mago: O Brutamontes conhece quatro palavras.
   H: E a quarta foi no meu queixo.
   Arqueiro: Pelo menos agora o seu queixo tem assunto.`,
 hunter_spider:`
   Viking: A CAÇADORA CAÇOU VOCÊ! ESTAVA NO NOME!
   H: Achei que era sobrenome.
   Necromante: Ela pediu o recibo em nome de "jantar".

   Arqueiro: Uma aranha que caça melhor que eu. Não gostei.
   Mago: Ela acertou todas. Você devia sentar e anotar.
   H: Eu era o alvo. Alguém lembra?`,
 white_wolf:`
   Viking: LOBO BRANCO! EU TINHA UM! ELE ME MORDIA TODO DIA!
   H: E o que você fazia?
   Viking: MORDIA DE VOLTA!
   Necromante: Os dois eram meus clientes. O lobo pagava em dia.

   Arqueiro: Você tentou fazer carinho nele, não tentou?
   H: ...Talvez.
   Mago: Metade lobo, metade homem. E você agradou a metade errada.`,
 dune_breaker:`
   Necromante: O Quebra-Dunas deixou você bem fino. Passa por baixo da porta.
   H: Ele vira areia! Não é justo!
   Viking: ENTÃO LEVA UM BALDE!

   Mago: Areia se resolve com água. Você tinha água?
   H: Eu tinha suor.
   Arqueiro: E medo. Que também escorre.`,
 borralho:`
   Viking: PERDEU PARA O BORRALHO? ELE É FOFO!
   H: Ele explode.
   Viking: FOFO E EXPLODE! IGUAL À MINHA IRMÃ!
   Necromante: Deixei um potinho separado com o seu nome.

   Arqueiro: Ele pediu um abraço e você foi. Eu vi daqui.
   H: Ele tinha olhinhos!
   Mago: Mil graus e olhinhos. A armadilha perfeita.`,
 kraken:`
   Viking: NO BARCO NÃO SE PISA NO POLVO! REGRA NÚMERO UM!
   H: Qual é a regra número dois?
   Viking: VOLTA PARA A UM!
   Necromante: Enterro no mar sai mais barato. Fica a dica.

   Mago: Oito braços. Quantos tapas você levou?
   H: Nove.
   Mago: Interessante. Um deles repetiu.`,
 chimera:`
   Viking: PERDEU PARA UM BODE!
   H: Era um leão! Com um bode nas costas!
   Viking: ENTÃO PERDEU PARA UM BODE A CAVALO!
   Necromante: Reservei um lugar para você. O bode já pagou.

   Arqueiro: Qual das três cabeças acertou você?
   H: A do bode.
   Arqueiro: A gente não conta isso para ninguém. Combinado?
   H: O Viking já contou.
   Arqueiro: Pediu bis. Que plateia boa.`,
 fera:`
   Viking: APANHOU DE UM BICHINHO? EU CHORO DE RIR!
   H: Era selvagem!
   Necromante: Coleira, ração e lápide. Eu monto o pacote.

   Arqueiro: Perdeu para {oChefe}, que pesa menos que a sua mochila.
   H: Aquilo cospe magia!
   Mago: Eu também cuspo magia, e ninguém perde para mim.
   Arqueiro: Exato.`
 };
 // Placa e herói diante de cada troféu. A primeira cena conta o melhor tempo da luta.
 const TROFEUS={
 skeleton_king:`
   Placa: Rei Cadáver. {tempo} A coroa não ajudou.
   H: Ele piscou para mim.
   Placa: É o verme do olho esquerdo. Paga aluguel.

   H: Bela coroa. Será que serve em mim?
   Placa: Serviu no último que perguntou. Repare no que sobrou da cabeça.`,
 aracne:`
   Placa: Aracne. {tempo} Ainda deve oito meias na loja.
   H: Ela está me olhando com os oito olhos?
   Placa: Com dois. Os outros seis têm vergonha de você.

   H: Esse bicho morreu mesmo?
   Placa: Morreu. A pata mexe por causa do vento.
   H: Não está ventando.
   Placa: ...`,
 ice_giant:`
   Placa: Gigante de Gelo. {tempo} Só sobrou a mão.
   H: Ela está fazendo o quê?
   Placa: Acenando. Vamos dizer que é isso.

   H: Isso não derrete do lado da fogueira?
   Placa: Derrete desde ontem. Por que você acha que pisou no molhado?`,
 worm:`
   Placa: Verme Devorador. {tempo} Boca em tamanho real.
   H: Tem um anel ali no fundo!
   Placa: Põe a mão. Vai. Ninguém está olhando.

   H: Que mau hálito.
   Placa: Ele morreu faz dias. E o seu, qual é a desculpa?`,
 balrog:`
   Placa: Balrog. {tempo} Continua quente.
   H: Dá para acender uma vela nele?
   Placa: Já acendemos o jantar. Duas vezes.

   H: Os chifres parecem menores de perto.
   Placa: Ele dizia a mesma coisa de você.`,
 hydra:`
   Placa: Hidra dos Afogados. {tempo} Duas cabeças estão em reforma.
   H: Ela não vai crescer de novo?
   Placa: Só se você regar.

   H: Foi a luta mais difícil da minha vida.
   Placa: Ela disse o mesmo do café da manhã. E era você.`,
 medusa:`
   Placa: Medusa. {tempo} Pode olhar. Agora pode.
   H: Uma das cobras piscou para mim.
   Placa: Ela é simpática. As outras trinta e nove, não.

   H: Por que a placa está de costas para ela?
   Placa: Eu também não quero arriscar.`
 };
 for(const b of [CENAS,CLASSE,ALGOZ,TROFEUS])for(const k in b)b[k]=cenas(b[k]);
 g.MXFogueiraFalas=Object.freeze({CENAS,CLASSE,ALGOZ,TROFEUS});
})(globalThis);
