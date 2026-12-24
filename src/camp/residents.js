// O primeiro ponto é o posto de trabalho. Os demais são paradas livres.
(function(g){
 'use strict';
 const cast=[
   {id:'cozinha',name:'Brina',trade:'Cozinheira',color:'#ff9870',
    stops:[[400,556],[290,600],[444,626],[530,640]],gather:0,seat:[685,680],
    chore:'Mexendo o caldo',hello:'Uma tigela antes de partir?',answer:'Guardei o fundo da panela pra você.',
    topics:[
      ['Tem gente que mede o sal. Eu conto as tigelas vazias. Quer provar o caldo de hoje?', 'Mais pimenta','Você e o ferreiro vão acabar incendiando a cabana.','Um pouco de mel','Boa ideia. A Dália sempre traz um pote escondido.'],
      ['Quando voltei da minha primeira expedição, achei que não ia conseguir segurar uma colher. Sabe quem me serviu?', 'O Merlin?','Tentou. Transformou a concha num sapo.','A Dália?','Foi. Sentou aqui do meu lado e esperou a mão parar de tremer.'],
      ['Hoje você escolhe o nome do prato da casa. O que escrevo na lousa?', 'Caldo da volta','Fechado. Quem voltar tarde ainda vai encontrar um prato quente.','Sopa de estrelas','Vou cortar as cenouras em pontas. Ninguém vai acreditar.']
    ]},
   {id:'fazenda',name:'Dália',trade:'Agricultora',color:'#bcf493',
    stops:[[523,434],[830,400],[684,384],[470,436]],gather:2,seat:[697,663],
    chore:'Separando sementes',hello:'Cuidado com os brotos!',answer:'Olha só o que nasceu!',
    topics:[
      ['Achei uma semente azul na sua pegada. Se der uma árvore gigante, onde a gente põe?', 'Perto do lago','Sombra pros peixes. A Iara vai gostar.','Ao lado da cozinha','A Brina vai subir nela pra colher temperos.'],
      ['Ontem o canteiro inteiro virou pro sul de uma vez. O sol já tinha se posto.', 'Foi o portal?','Acho que sim. As raízes sentem quando alguém está voltando.','Algum pet passou?','O Ignis espirrou. Nunca vi tanta folha se mexer de uma vez.'],
      ['Separei um canto do jardim só para flores. Qual cor combina com a vila?', 'Dourado','Pra lembrar que sempre amanhece.','Lilás','A mesma cor dos livros que o Merlin deixa abertos.']
    ]},
   {id:'lago',name:'Iara',trade:'Pescadora',color:'#83ddff',
    stops:[[956,283],[1002,329],[1060,384],[955,455]],gather:1,seat:[835,673],
    chore:'De olho na boia',hello:'Ouviu o mergulho?',answer:'Os peixes sentiram sua falta.',
    topics:[
      ['Toda noite, a lua se parte em duas bem aqui. Quando levanto a linha, falta a isca.', 'Jogue mais longe','Se pegar uma estrela, divido com você.','Deixe o peixe ganhar','Uma vez só. Ele já está ficando folgado.'],
      ['Pesquei um sino de cobre. O estranho é que ele toca debaixo da água.', 'Toque de novo','Escuta. Tem outro sino respondendo lá no fundo.','Mostre a Merlin','Ele disse que é o alarme de uma cidade submersa.'],
      ['Tem um barco no fundo desse lago. Quando eu tirar ele de lá, pra onde vamos?', 'Rumo ao nascente','Levo café e duas varas. Você acorda cedo?','Até a outra margem','Uma viagem curta também rende uma boa história.']
    ]},
   {id:'oficina',name:'Bento',trade:'Ferreiro',color:'#ffbe74',
    stops:[[458,976],[350,1000],[540,960],[566,870]],gather:0,seat:[835,673],
    chore:'Trabalhando na bigorna',hello:'Chegou na hora da pausa.',answer:'Reconheço esse passo de longe.',
    topics:[
      ['Cada pessoa bate na porta da oficina num ritmo diferente. O seu eu reconheço de olhos fechados.', 'Como é o meu?','Duas batidas curtas e um chute. Quase sempre vem com pressa.','E o da Brina?','Uma pancada de panela. É o melhor som do dia.'],
      ['Meu avô fazia sinos. Disse que um bom sino se ouve mesmo quando a vila dorme.', 'Ele tinha razão?','Tem um no portal. É assim que sei que alguém voltou.','Que som ele fazia?','Grave, igual ao trovão que chega antes da chuva.'],
      ['Sobrou cobre para uma placa nova. O que fica melhor na entrada?', 'Um sol','Vou polir bem. Até de noite ele vai brilhar.','Uma lua','Ótimo. Tenho uma pedra azul que parece um pedacinho dela.']
    ]},
   {id:'merlin',name:'Merlin',trade:'Guardião dos ecos',color:'#ddb0ff',
    stops:[[1150,640],[1096,560],[1130,500],[1084,630]],gather:3,seat:[860,609],
    chore:'Decifrando ecos',hello:'Um instante, viajante.',answer:'Encontrei a nossa página.',
    topics:[
      ['O portal não é muito bom com nomes. Para ele, você é uma cor. Qual acha que é?', 'Violeta','Quase. É a luz entre duas faíscas violetas.','Azul','Azul de mar profundo. Ele sente saudade de algum lugar.'],
      ['Tem uma página neste livro que só aparece quando alguém volta da batalha. Ela está em branco.', 'Me dê uma pena','A tinta apareceu antes de você encostar. Que letra bonita.','Leia contra a luz','Ah! É o mapa do acampamento, visto lá de cima.'],
      ['Guardei um eco do dia em que você chegou. Quer ouvir?', 'Quero ouvir','Passos, o estalo de um galho e uma respiração aliviada.','Deixe para amanhã','Ele pode esperar. Algumas memórias ficam melhores assim.']
    ]},
   {id:'santuario',name:'Nara',trade:'Cuidadora dos pets',color:'#91f6ca',
    stops:[[1040,980],[1010,900],[1120,1016],[760,742]],gather:1,seat:[679,674],
    chore:'Preparando a ração',hello:'Vem devagarinho.',answer:'Olha quem eles reconheceram!',
    topics:[
      ['Quando o portal acende, todos levantam as orelhas. Adivinha qual deles chega primeiro?', 'Zéfiro','Ele voa mais rápido, mas sempre dá uma volta pra avisar os outros.','Umbra','Acertou. Finge que já estava ali o tempo todo.'],
      ['Encontrei marcas de patas no meu diário, bem em cima do seu nome.', 'Foi o Aegis?','O tamanho bate. E tem um fio de juba entre as folhas.','Guarde a página','Vou emoldurar. É a primeira assinatura que recebo deles.'],
      ['Quero decorar o santuário antes da próxima lua. Alguma sugestão?', 'Fitas nas colunas','O Zéfiro pode prender as pontas lá em cima.','Luzes na entrada','A Aurora vai adorar ver a luz atravessar os cristais.']
    ]}
 ];
 const banter=[
   ['Bento, sobrou pão!','Já estou a caminho, Brina.'],
   ['Nara, quem roubou a isca?','Uma certa raposa de gelo…'],
   ['Até as flores acordaram cedo!',''],
   ['As estrelas mudaram de lugar.','']
 ];
 const names={fazenda:'Horta',cozinha:'Cozinha',merlin:'Torre de Merlin',oficina:'Oficina',santuario:'Santuário',fogueira:'Fogueira',portal:'Portal',lago:'Píer',arqueiro:'Arqueiro',contratos:'Contratos',guerreiro:'Guerreiro',treino:'Casa de Treino'};
 const destinations={fazenda:[475,450],cozinha:[232,570],merlin:[1262,622],oficina:[228,946],santuario:[1180,1002],fogueira:[765,624],portal:[749,1070],lago:[981,287],arqueiro:[647,642],contratos:[691,272],guerreiro:[709,319],treino:[1788,566]};
 const phases=['Entardecer','Noite','Amanhecer','Dia'];
 // As posições deixam o caminho da fogueira livre para o herói.
 const circle=[[689,678],[640,552],[813,482],[841,670],[903,552],[790,692]];
 const stories=[
   [[2,'Ontem pesquei uma chave.'],[4,'De prata, com três dentes?'],[1,'Vejo um fio de barba lilás.'],[0,'Merlin… de novo?'],[3,'O que é que ela abre?'],[5,'A despensa. A culpa foi da Umbra!']],
   [[0,'Quem levou meu pão de mel?'],[3,'Eu vi patinhas no balcão.'],[5,'O Ignis não faria isso.'],[1,'E a fumaça no guardanapo?'],[2,'Achei migalhas no píer.'],[4,'Está bem. Fui eu.']],
   [[1,'A primeira flor abriu de noite.'],[4,'As outras vão seguir a lua.'],[5,'A Aurora dormiu no canteiro.'],[2,'Então foi por isso que brilhou!'],[3,'Vou fazer uma placa pra ela.'],[0,'Escreve “Jardim da Aurora”.']]
 ];
 g.CampResidents={cast,names,banter,phases,destinations,circle,stories};
})(globalThis);
