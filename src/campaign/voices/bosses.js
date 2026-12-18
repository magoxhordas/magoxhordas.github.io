// Falas dos CHEFES que servem para qualquer herói. Uma fala por linha; todas se somam às de boss-voices.js.
// won = o herói venceu o último encontro · lost = o herói perdeu · again = reencontro sem desfecho
// duo = entrada para dois heróis · answer = última fala antes da luta
// high = passou de 68% da vida · low = chegou a 30% · long = luta demorada · hurt = herói quase caindo
MXBossVoices.more({
boss_skel_king:{
won:`
Mandei polir a coroa, {nome}. Ficou a marca do teu golpe.
Meus súditos contam tua vitória, {nome}. Cortei algumas línguas.
Caí uma vez, {nome}. O rio também só me levou uma.`,
lost:`
Guardei teu lugar no jantar, {nome}. O teu prato está frio.
Ainda te ouço cair pelas escadas, {nome}. Que música.
Volta à fila, {nome}. Os derrotados entram pela direita.`,
again:`
{nome}. A maré te trouxe de novo.
Os sinos tocaram teu nome, {nome}. Eu não mandei.
Outra noite, outro herói. Ah, não. É {nome} outra vez.`,
duo:`
{nome} e {outro}. Duas moedas, então.
Dois vivos na minha sala. {nome}, {outro}, ninguém vos ensinou a bater à porta?
Ajoelhai os dois. {nome} à esquerda, {outro} à direita.`,
answer:`
A maré sobe. Ninguém sai.
Ajusta a tua mortalha. Vais ser recebido pela corte.
Que entrem os arqueiros!
Meu reino não tem manhã. Vais gostar.
Fala com respeito. Estás pisando em mim.
Tua coragem vai boiar.
Um rei só ouve até aqui.
Então vem tirar a coroa. Todos tentam com as mãos tremendo.
Sentes a água nos pés? Ela também é minha súdita.
A última audiência termina agora.`,
high:`
De pé, meus mortos!
Ainda nem me levantei do trono.
A espada volta. Ela sempre volta.
Rufai os tambores afogados!`,
low:`
Um rei não… não sangra água…
Segurem o portão! Segurem!
Rainha… ainda não. Mais uma noite.
Leva a coroa, se aguentas o peso!`,
long:`
Meus guardas já apostam em ti. Traidores.
Nem o rio demorou tanto.
O século virou enquanto dançávamos.`,
hurt:`
Já sentes o gosto do rio?
Baixa a cabeça. Assim, como um súdito.
A barca encostou. É a tua.`
},
boss_aracne:{
won:`
Deixaste um buraco na teia, {nome}. Plantei minhas filhas nele.
Perdi uma pata contigo, {nome}. Cresceram duas.
Teci a tua vitória num pano, {nome}. Depois o desfiz.`,
lost:`
Ainda tens seda nos cabelos, {nome}.
Minhas filhas perguntaram por ti, {nome}. Ficaram com fome.
Saíste do casulo, {nome}. Que teimosa a tua borboleta.`,
again:`
Puxei um fio e vieste, {nome}.
{nome}, teu passo já tem um lugar na minha teia.
O bosque prendeu a respiração. Deve ser {nome}.`,
duo:`
{nome} e {outro}, presos pelo mesmo fio. Que nó perfeito.
Dois corações. {nome} bate depressa, {outro} finge que não.
Posso tecer um casulo para dois, {nome}. {outro} cabe.`,
answer:`
Não te mexas. Estraga o desenho.
Minhas filhas já escolheram os lugares à mesa.
Ouve. O bosque inteiro está se aproximando.
Que palavras bonitas. Vou bordá-las.
Teu fio é curto. Acabei de medir.
Vem. A teia já sabe o teu peso.
Dança mais um pouco. Gosto de ver o nó se fechar.
Cada passo teu me pertence desde a orla.
Silêncio, meninas. A comida quer brincar.
Eu teço. Tu cais. Sempre foi assim.`,
high:`
Eclodi, minhas pequenas!
Prendi a tua sombra. Falta o resto.
Esse fio era de estimação.
Salta comigo!`,
low:`
Não… os fios estão se calando…
Vinde todas! A mãe precisa de vós!
Ainda tenho patas bastantes!
Se eu cair, o bosque cai no mesmo nó!`,
long:`
Já teci três mantos à tua espera.
Cansei de contar os teus passos. Minhas filhas, não.
Nem a chuva insiste tanto.`,
hurt:`
Que pulso fraco. Quase um sussurro.
Deita. A seda é macia.
Minhas filhas sentem o cheiro.`
},
boss_frost:{
won:`
Rachaste meu peito, {nome}. Entrou um passarinho. Deixei ficar.
Derreti e voltei, {nome}. É o que o inverno faz.
Tua vitória durou uma estação, {nome}.`,
lost:`
Deixaste um dedo de luva no gelo, {nome}.
A neve decorou a forma da tua queda, {nome}.
Achei que dormirias mais, {nome}.`,
again:`
{nome}. Outra vez o mesmo calor na minha porta.
Contei cem nevascas desde ti, {nome}.
O vento trouxe teu nome, {nome}. Vinha quebrado.`,
duo:`
{nome} e {outro}, colados um no outro. O frio entra assim mesmo.
Duas fogueiras. {nome}, {outro}, sopro as duas.
Dois rastros na neve. {nome} pisa fundo, {outro} pisa perto.`,
answer:`
A nevasca não responde. Ela cobre.
Fica. O gelo já está desenhando o teu rosto.
Falaste. Agora ouve a montanha.
Dá um passo e o chão te segura para sempre.
Devagar. O inverno também vem devagar.
Nenhuma chama chegou à noite.
Terás um belo lugar, bem ao lado do exército.
A passagem está fechada. Eu sou a porta.
Teu calor é bonito. Vai fazer falta.
Um sopro. Só preciso de um.`,
high:`
Levanta-te, gelo!
O vento obedece a mim.
Rachou a casca. O frio está por baixo.
A montanha acordou de mau humor.`,
low:`
Está… quente aqui dentro…
Não deixes o sol entrar!
Se eu derreter, a passagem se afoga!
Ainda sou inverno!`,
long:`
Teus dedos já não dobram, dobram?
Uma geleira tem paciência. Tu tens pulmões.
O sol se pôs duas vezes.`,
hurt:`
Para de tremer. Facilita.
O sono que sentes sou eu.
Tua respiração está ficando pequena.`
},
boss_sandworm:{
won:`
Cuspiste em mim e foste embora, {nome}… Guardei o gosto.
Dormi em cima da tua vitória, {nome}. Era macia.
{nome}… teu nome ainda arranha a minha garganta.`,
lost:`
Faltou mastigar melhor, {nome}…
{nome}… ficou um pedaço da tua bota comigo.
Voltaste, {nome}. A comida nunca volta sozinha.`,
again:`
Um passo. Dois passos. {nome}…
{nome}… a duna inteira reconheceu o teu peso.
Sonhei com um jantar, {nome}. Tinha os teus pés.`,
duo:`
{nome}… e {outro}… Prato principal e sobremesa.
Quatro pés… {nome}, {outro}, quem corre primeiro?
Dois corações, {nome}. O de {outro} bate mais alto.`,
answer:`
Conversa faz fome…
Sentes? Já estou debaixo de ti.
Fica parado. Ou corre. Dá no mesmo.
O chão é minha língua.
Que voz saborosa.
Vou descer. Conta até três.
Nada do que pisa aqui continua pisando.
Teu eco desce primeiro. Depois, tu.
A areia já abriu os braços.
Mil dentes te desejam boa viagem.`,
high:`
Esquerda… direita… embaixo!
A areia virou boca!
Arranhaste uma escama. Tenho léguas delas.
Sente o tremor. É a minha risada.`,
low:`
Minha fome… está sangrando…
Vou cavar até o fundo do mundo!
Mais fundo! Mais fundo!
Se eu cair, o deserto cai em cima!`,
long:`
Corres em volta como o ponteiro de um relógio.
Perdi o apetite. Voltou.
Nem os dragões cansaram tanto a minha boca.`,
hurt:`
Gotejas. A areia bebe por mim.
Teu passo ficou torto… delicioso.
Cheira a fim.`
},
boss_balrog:{
won:`
Me apagaste uma vez, {nome}. Foi a noite mais longa da montanha.
Guardei o teu golpe na brasa, {nome}. Ele ainda arde.
De joelhos eu aprendi teu nome, {nome}. Agora o grito.`,
lost:`
Ainda cheiras a fumaça, {nome}. A minha.
Fiz um elo da corrente com a tua derrota, {nome}.
Pensei que fosses cinza, {nome}. Que bom. Queima duas vezes.`,
again:`
A forja soltou uma faísca com a tua cara, {nome}.
{nome}. O metal te anunciou antes da porta.
Mais lenha para a montanha. Chega, {nome}.`,
duo:`
{nome} e {outro}. Duas velas num incêndio.
Um para a bigorna, outro para o martelo. {nome}, {outro}, escolhei.
{nome}, {outro}, vou fundir os dois num só grito.`,
answer:`
Chega de ar frio. Respira fogo.
Vou marcar o teu nome no ferro.
A montanha está ouvindo. Faz um grito bonito.
Tudo que brilha aqui sou eu.
Vem medir a tua sombra contra a minha.
O chicote já escolheu o lado.
Arde primeiro. Depois conversamos.
Dou-te um conselho: não sues. Evapora.
Nenhuma promessa sai inteira daqui.
A bigorna está posta. Deita a cabeça.`,
high:`
Estala, corrente!
Chovei, pedras do meu céu!
Isso foi uma faísca. Olha um incêndio!
O chão te quer assado!`,
low:`
Nenhum mar me apaga!
A forja sou eu! EU!
Quebrem-se todas as correntes!
Caio… mas levo a montanha!`,
long:`
O ferro já esfriou duas vezes. Tu ainda não.
Resistes como minério ruim.
Até a lava bocejou.`,
hurt:`
Já vejo a brasa no teu peito.
Amoleceste. O ferro também faz isso, antes do fim.
Só mais um sopro e apagas.`
},
boss_brute:{
won:`
{nome}! Contei pra todo mundo que deixei tu ganhares!
Aquela tua pancada foi linda, {nome}. Faz outra!
Meu elmo amassou do teu lado, {nome}. Ficou mais bonito.`,
lost:`
{nome}! Ainda tem a tua forma ali no muro, olha!
Desamassaram a tua cara, {nome}? Bom trabalho!
Volta, {nome}, que eu guardei a outra metade da surra!`,
again:`
{nome}! Já estava falando sozinho com as pedras.
Olha quem veio! {nome}! Escolhe um escombro e senta.
Senti o chão tremer. Era eu, de alegria. Oi, {nome}!`,
duo:`
{nome} e {outro}! Um pra cada mão!
Dois! {nome}, fica aí. {outro}, espera a tua vez. Brincadeira!
Trouxeste {outro}, {nome}? Então hoje tem festa!`,
answer:`
Boa! Agora segura essa!
Falou bonito. Bate bonito também?
Um, dois, três e… PEDRA!
Se eu te jogar longe, volta, tá?
Cuspi na mão. Agora é sério.
Vou contar até um!
Ninguém sai daqui sem um galo na cabeça!
Adoro quando vocês respondem!
Cuidado com a parede. Digo, com o que sobrou dela.
Três pulos e a gente conversa!`,
high:`
Essa doeu! Gostei!
Olha o salto! Olha o salto!
Mais uma pedra, saindo do forno!
Agora eu tirei a mão do bolso!`,
low:`
Haha… ha… estás cansado também, né?
Não cheguei até aqui pra cair sentado!
A muralha aguenta! Eu sou a muralha!
Última pedra! Mentira, tenho outra!`,
long:`
Já perdi a conta das pedras. Começa de novo!
Pausa pra beber água? Não? Tá bom!
Que briga boa! Minha mãe ia gostar de ti!`,
hurt:`
Ei, ei! Respira! Não vale cair agora!
Estás mais pálido que a pedra!
Fica de pé! Ainda tenho um golpe guardado!`
},
ignis:{
won:`
Uma cabeça te admira, {nome}. Duas querem revanche.
A cratera ainda fala de ti, {nome}. Com fumaça.
Levaste a nossa brasa, {nome}. Queremos outra prova.`,
lost:`
Ainda mancas, {nome}? Foi a cabeça do meio.
Tua bota está enterrada ali, {nome}. Guardamos bem.
A terceira mordida pediu desculpas, {nome}. Não pediu, não.`,
again:`
Três focinhos, um cheiro: {nome}.
{nome}! Até as pedras abanaram o rabo.
Estávamos discutindo se voltarias, {nome}. Ganhei. Todos ganhamos.`,
duo:`
{nome} e {outro}. Sobra uma cabeça para vigiar a saída.
Dois cheiros novos! {nome} é brasa, {outro} é lenha.
Uma mordida para {nome}, uma para {outro}, uma para depois.`,
answer:`
Três latidos e começa.
Corre pela brasa. Queremos ver teus pés.
Nenhuma porta se abre sem dentes.
Uma ladra, uma morde, uma lembra.
O fogo também brinca. Cuidado.
Nossa cratera, nossas regras.
Olha nos olhos. São seis, escolhe.
Se fores bom, guardaremos o teu lado da porta.
Fareja o ar. É a tua prova chegando.`,
high:`
As três acordaram!
Cospe fogo tu, que eu estou sem ar!
Pegamos teu rastro!
A lava late junto!`,
low:`
Uma cabeça já sentou. As outras, não!
Não largamos a porta!
O fogo está baixinho… mas morde!
Mais uma volta! Só mais uma!`,
long:`
A do meio dormiu. Acorda, do meio!
Nunca brincamos tanto com alguém.
Já marcaste três territórios correndo.`,
hurt:`
Estás mancando. Conhecemos esse passo.
Se caíres, a gente senta do lado.
Três narizes sentem teu medo. Um lambe.`
},
zefiro:{
won:`
Perdi uma pena contigo, {nome}. O vento me devolveu dez.
{nome}, desde aquele dia o trovão pergunta por ti.
Desceste o céu até mim, {nome}. Agora ele subiu.`,
lost:`
Caíste bonito, {nome}. Como folha.
Ainda há um raio com o teu nome, {nome}.
Subiste pouco, {nome}. A queda ajudou.`,
again:`
Uma nuvem em forma de {nome}. Eu sabia.
{nome}. O vento virou assim que chegaste.
Voltas como a chuva, {nome}. Sem avisar.`,
duo:`
{nome} e {outro}. Duas folhas na mesma rajada.
Cada asa leva um. {nome}, {outro}, segurem firme.
Dois raios, dois alvos. {nome}, {outro}, quem corre mais?`,
answer:`
O céu começa agora.
Segura o chapéu. Segura tudo.
Trovão, conta para mim!
Não olhes para baixo. Nem para cima.
Uma volta inteira antes do primeiro raio.
Minha sombra chega primeiro. Saúda-a.
Quem pisca perde a tempestade.
Voa ou cai. O vento não vota.
Ouve o silêncio? É o raio escolhendo.`,
high:`
Mais alto!
Rajada pela esquerda!
Perdi uma pluma. Achaste?
As nuvens fecharam o círculo!`,
low:`
Minhas asas… pesam…
O trovão não se rende!
Uma última volta no céu!
Vento, não me solta agora!`,
long:`
Demos a volta na tempestade inteira.
Teus pés aprenderam a música.
Até a chuva parou para respirar.`,
hurt:`
Teu passo já não acompanha o vento.
Vejo a queda nos teus joelhos.
Agacha. O próximo raio é alto.`
},
aurora:{
won:`
Lambi aquela ferida um inverno inteiro, {nome}.
Correste mais que eu, {nome}. Só uma vez.
{nome}, desde ti a neve cai mais devagar.`,
lost:`
Cobri-te de neve para não morreres, {nome}. Não me agradeças.
{nome}, deixaste o calor da tua mão na pedra.
Fugiste na direção errada, {nome}. Deixei.`,
again:`
Conheço esse passo. {nome}.
A lua te trouxe pela coleira, {nome}.
{nome}, uivei três noites. Vieste na quarta.`,
duo:`
{nome} e {outro}. Começa assim, uma alcateia.
Caminham juntos. {nome} olha para a frente, {outro} olha para ti.
Dois rastros, {nome}. Que {outro} não se perca no branco.`,
answer:`
Corre. Eu dou a vantagem de um uivo.
O inverno inteiro está olhando.
Sem mentiras na neve. Ela mostra tudo.
Uma volta ao redor da lua.
Quero ver se esperas por quem cai.
Mostra os dentes, se tens.
Meu frio não odeia. Só pergunta.
Fecha o casaco e abre os olhos.
A caçada é curta. A lembrança, não.`,
high:`
O branco te engoliu!
Uivem comigo, ventos!
Sigo o calor dos teus passos.
Boa caçada! Mais perto!`,
low:`
Minha alcateia… ainda corro por vós!
A neve está ficando vermelha…
Um uivo. Só mais um.
Não me olhes com pena!`,
long:`
Corremos tanto que a lua mudou.
Já sabes o caminho melhor que eu.
Faz tempo que ninguém me acompanha.`,
hurt:`
Levanta. A neve mente que é cama.
Tens os olhos de quem vai cair.
Encosta numa árvore. Respira. Depois corre.`
},
umbra:{
won:`
Apagaste uma de mim, {nome}. A que eu menos usava.
{nome}, tua luz me fez cócegas por semanas.
Escolheste a cauda certa, {nome}. Foi sorte?`,
lost:`
{nome}, guardei o teu susto num pote.
Ainda olhas para trás, {nome}. Que hábito lindo.
Dormiste no escuro comigo, {nome}. Roncas.`,
again:`
Já estava aqui quando chegaste, {nome}.
{nome}, a tua sombra chegou cinco minutos antes.
Fingi que não te vi, {nome}. Finge também.`,
duo:`
{nome} e {outro}. Duas sombras. Agora são três.
Atrás de {nome} está {outro}. Atrás de {outro}, estou eu.
{nome}, tens certeza de que esse é {outro}?`,
answer:`
Um. Dois. Onde estou?
Pisca. Vai. Só uma vez.
A noite não tem lado certo.
Deixa a luz acesa. Gosto de ter onde me esconder.
Não fui eu que falei. Ou fui?
Atrás de ti. Brincadeira. Ou não.
O eclipse abriu um olho.
Segue a cauda que não se mexe.
Silêncio. Estou escolhendo de onde sair.`,
high:`
Erraste de gato.
A lua acabou de piscar.
Três caudas, três portas!
Tocaste em mim. Parabéns. Eu acho.`,
low:`
Está claro demais…
Só resta uma. Adivinha qual.
Não acendas nada, por favor.
O escuro também se cansa!`,
long:`
Tua sombra já me obedece um pouco.
Ganhei três vezes. Tu não notaste.
Que paciência. Quase de gato.`,
hurt:`
Tua sombra está soltando dos pés.
Senta. O escuro não morde. Eu mordo.
Estás ficando transparente.`
},
aegis:{
won:`
Curvaste a minha juba, {nome}. Poucos amanhecem com essa história.
A honra foi tua naquele dia, {nome}. Defende-a hoje.
{nome}, deixei a marca na armadura para não esquecer.`,
lost:`
Caíste de frente, {nome}. Por isso ainda te recebo.
{nome}, o sol se pôs contigo no chão. Ele voltou. Tu também.
Quem se levanta já venceu metade, {nome}. Falta a outra.`,
again:`
O dia trouxe {nome} outra vez.
{nome}, tua sombra cresceu desde o último encontro.
Conheço esse brilho nos olhos, {nome}. Sustenta-o.`,
duo:`
{nome} e {outro}. Quem de vós se põe na frente?
Dois juramentos. {nome}, responde por {outro}. {outro}, por {nome}.
A luz cai igual sobre {nome} e {outro}. O peso, também.`,
answer:`
Então que o dia seja testemunha.
Fica entre mim e a tua fogueira.
Um rugido. Se ainda estiveres aí, começamos.
Coragem não grita. Responde.
Mostra o que a tua arma defende.
Levanta o queixo. O sol não fala com o chão.
Minha armadura é pesada. Meu dever, mais.
Não quero a tua força. Quero a tua firmeza.
Que nenhuma sombra te empurre.`,
high:`
De pé! De pé!
O sol subiu mais um palmo!
Bom golpe. Agora, outro com o coração.
Que a juba seja minha bandeira!`,
low:`
O ocaso também é do sol!
Ainda guardo a porta do dia!
Minha armadura parte. Eu, não!
Mostra-me que posso descansar…`,
long:`
O meio-dia passou e nenhum de nós cedeu.
Isto já não é luta. É vigília.
Poucos ficaram tanto tempo de pé.`,
hurt:`
Ergue-te. Alguém conta contigo.
Teu joelho tocou o chão. Só o joelho.
Respira comigo. Depois, luta.`
},
boss_orc:{
won:`
Meu elmo novo é por tua causa, {nome}.
Perdi o turno, {nome}. O portão, não.`,
lost:`
Limpei a lança depois de ti, {nome}.
Da outra vez saíste rolando, {nome}.`,
again:`
{nome} no portão! Outra vez!
Anota aí: {nome}, de novo.`,
duo:`
{nome} e {outro}? Um de cada vez na fila!
Dois invasores! {nome}, {outro}, armas no chão!`,
answer:`
Fecha o portão!
Homens, comigo!
Ninguém passa no meu turno.
Lança em riste!
Vai doer. É o regulamento.`,
high:`
Segunda fila, à frente!
Quem furou o meu escudo?`,
low:`
O portão… ainda está fechado!
Capitão não senta!`,
long:`
Meu turno acabou faz uma hora!`,
hurt:`
Está cambaleando! Apertem!`
},
boss_skel:{
won:`
Remontei tudo, {nome}. Sobrou um osso.
Outra vez o teu rosto, {nome}. Desta vez trouxe escudo.`,
lost:`
Fechei a tua cova cedo demais, {nome}.
Cumpri a ordem contigo, {nome}. Volto a cumprir.`,
again:`
Quem vem lá? Ah. {nome}.
Ronda da noite, {nome}. Como sempre.`,
duo:`
{nome} e {outro}. Mostrem o salvo-conduto.
Duas tochas na muralha. {nome}, {outro}, alto!`,
answer:`
Senha incorreta.
Jurei até o fim. Ainda não vi o fim.
O posto é meu.
Em guarda, vivo.
Pela última muralha.`,
high:`
Toque de alarme!
Um osso a menos, um passo a mais.`,
low:`
Minha ronda… está no fim?
Não me dispensem ainda!`,
long:`
Já fiz vigílias mais curtas.`,
hurt:`
Eu caí desse mesmo jeito.`
},
spider:{
won:`
Teia nova, {nome}. Mais funda.
Arrancaste meu melhor nó, {nome}.`,
lost:`
Sobrou seda do teu tamanho, {nome}.
Escapaste por um fio, {nome}. Literalmente.`,
again:`
Um puxão conhecido. {nome}.
A teia fez cócegas. É {nome}.`,
duo:`
{nome} e {outro}. Um novelo duplo!
Dois almoços, {nome}. {outro} fica para depois.`,
answer:`
Pisa aqui. Isso.
Já estou atrás da folha.
Um fio no tornozelo, outro no pulso.
Shhh. A mãe está dormindo.
Enrola, enrola, enrola.`,
high:`
Mais fio! Mais fio!
Cortaste o andaime!`,
low:`
Mãe! Mãe, acorda!
Ainda me restam seis patas!`,
long:`
Minhas patas estão com cãibra.`,
hurt:`
Já posso ir enrolando?`
}
});
