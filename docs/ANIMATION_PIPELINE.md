# Pipeline de animação

## Heróis

O desenho parado de cada classe (`assets/heroes/<classe>/idle_*.png`) é a única fonte. O gerador recorta esses pixels em cabeça, tronco, braços, pernas, capa e penacho, move as peças e grava os quadros prontos. O jogo só escolhe o quadro: nada é pintado ou montado durante a partida.

| Arquivo | Papel |
| --- | --- |
| `scripts/lib/herois-cortes.cjs` | Retângulos de cada parte do corpo, por classe e direção |
| `scripts/lib/herois-boneco.cjs` | Boneco articulado e desenho das armas |
| `scripts/lib/herois-poses.cjs` | Poses, os três golpes de cada classe e a pescaria |
| `scripts/lib/herois-cenas.cjs` | A morte e a volta de cada classe, quadro a quadro |
| `scripts/build-herois.cjs` | Grava as folhas, `heroes.js` e os quadros soltos `walk_*` e `atk_*` |
| `src/animation/poses.js` | Escolhe o quadro pelo estado do herói |
| `src/animation/controller.js` | Estados, passo por distância, alternância dos golpes, acampamento e pesca |
| `src/animation/actors.js` | Desenho na arena, rastro da esquiva e companheiros |
| `src/player/queda-e-volta.js` | A cena da morte e a da volta: tempo, câmera, sons e o que vem buscar o herói |

| Ação | Quadros | Duração |
| --- | --- | --- |
| Parado | 8 | 140 ms cada |
| Andar | 8 | Um ciclo a cada 64 unidades percorridas |
| Preparar o golpe | 3 | Até 135 ms, com alvo perto no fim da recarga |
| Golpe | 8, em três versões por classe | O tempo do ataque da arma |
| Esquiva | 4 | 140 ms |
| Pousar | 3 | 180 ms |
| Levar golpe | 4 | 200 ms |
| Morte | 18, em uma vista só | 1,95 s, mais 0,6 s antes da tela de fim |
| Volta | 16, em uma vista só | 1,35 s, depois de 1 s de queda |
| Pescar | 7: lançar, esperar e puxar | Segue a pescaria |

No golpe, o corpo e as pernas são camadas separadas (`atk` e `base_atk`). Andando, as pernas usam `passo`, que volta quando o herói recua. A arma acerta no mesmo instante em que o jogo solta o projétil. O fio do machado é virado para o lado em que a arma gira. A direita é o espelho da esquerda.

O golpe segue o ângulo do inimigo em oito direções: de frente, de costas, de lado e nas diagonais. Nas diagonais, a pose de lado gira o braço e a arma para baixo (`side_D_`) ou para cima (`side_U_`), sobre as mesmas pernas. A maior parte dos quadros fica no instante do corte (`CORTE`, em `herois-poses.cjs`), para a arma ser vista passando pelo inimigo.

Em `heroes.js`, cada quadro é `[x, y, largura, altura, dx, dy]`, com `dx` e `dy` contados a partir do pé. `pesca` traz o quadro e o ponto em que a mão segura a vara.

### Morte e volta

A regra do golpe fatal não muda: `damage-system.js` decide se o herói morre, gasta o Fio do Destino ou é salvo por uma bênção. Só depois `MXQueda` toca a cena, com o mundo parado, e a partida continua ou termina.

- `MXQueda.morre(p,fim)` toca a morte e só então chama `fim()`, que abre a tela de fim.
- `MXQueda.volta(p,{fio:true})` é o Fio do Destino. `MXQueda.volta(p,{cor})` é a bênção, na cor do patrono. A vida já devolvida fica guardada, e a barra enche enquanto ele levanta.
- `MXQueda.limpa()` interrompe sem abrir a tela de fim. A saída para o menu e a partida nova chamam.
- No cooperativo, a primeira queda não para o jogo: o corpo cai e o que sobrou fica no chão.
- A Masmorra tem laço próprio e usa `MXQueda.avulsa(tipo)` com `MXQueda.pinta(...)`.

Para mudar uma cena, edite `scripts/lib/herois-cenas.cjs` e rode `node scripts/build-herois.cjs <classe>`. `scripts/verify-queda-e-volta.mjs` confere as regras.

## Morte dos chefes

Cada chefe, mini chefe e criatura do Modo Chefão tem uma morte só dele, com o mundo parado, a câmera perto e o fundo escuro. A onda, o troféu, a vitória ou o próximo duelo só acontecem quando a cena acaba.

| Arquivo | Papel |
| --- | --- |
| `src/bosses/queda-dos-chefes.js` | `MXDerrota`: tempo, câmera, sons e desenho por cima do mundo |
| `src/bosses/quedas-cenas.js` | As cenas, uma por tipo de chefe |
| `src/bosses/golpe-final.js` | A morte da Medusa, a única com a participação do herói |
| `scripts/lib/quedas*.cjs` | O desenho quadro a quadro de quem usa folha, montado com a arte do próprio chefe |
| `assets/bosses/quedas/` e `src/bosses/quedas-folhas.js` | Folhas e medidas, geradas por `node scripts/build-quedas.cjs [cena]` |

- Verme, Hidra, Kraken, Quebra-Dunas, Borralho, Quimera e Medusa usam o corpo da própria luta, movido pela cena.
- `MXDerrota.toca(b,fim,vale)` devolve `false` quando não há cena ou a folha não chegou; quem chamou segue direto.
- `MXDerrota.limpa()` interrompe sem chamar o fim. Saída, partida nova e troca de mapa chamam.
- A folha baixa durante a luta (`prepara`) e sai da memória quando a cena acaba.

`scripts/verify-morte-dos-chefes.mjs` confere que ninguém ficou sem cena, que nenhuma se repete e que o fim vem uma vez só.

### O golpe final na Medusa

Quem deu o último golpe salta nas costas dela, segura as cobras, ergue a arma da própria classe e corta o pescoço num risco de luz, sem sangue. O corpo vira pedra e desaba, e a plateia joga rosas. A cena se espelha conforme o lado de onde o herói vem.

- Os quadros do herói são o grupo `final` de cada atlas, desenhados em `scripts/lib/herois-final.cjs`.
- Os da Medusa são `tonto2`, `presa2` e `queda2`, na folha da segunda fase.
- Os tempos ficam em `T`, no topo de `golpe-final.js`. Os avisos de conquista esperam a cena acabar.

## Morte da horda

Todo inimigo comum tem a linha `morte` na própria folha, com 8 ou 10 quadros em três vistas. `game-loop.js` guarda quem caiu em `MXRun.deaths`, e `scene.js` toca os quadros enquanto o corpo some.

| Quem | Como cai |
| --- | --- |
| Caranguejo de Casco | A popa racha, arrebenta em tábuas, o mastro tomba e o bicho se esparrama no meio (`scripts/lib/caranguejo.cjs`) |
| Aranha Cuspidora | Rola de costas, esperneia e fecha as patas, com a ampulheta à mostra |
| Cogumelo Esporo | Incha, estoura em esporos, tomba e murcha |
| Escorpião de Obsidiana | A cauda desaba atrás dele, as placas racham e a brasa apaga |
| Verme de Areia | Empina, bate a cabeça no chão e a duna engole o corpo |
| Esqueleto Arqueiro | Os ossos se soltam e a caveira quica para fora do monte |

- `desaba()`, em `scripts/lib/boneco.cjs`, quebra qualquer figura em cacos inteiros. Hoplita, Cria de Argos, caranguejo e esqueleto usam.
- `caiDeLado()` vira de perfil quem tomba duro: de frente ou de costas, cair para longe parecia só um agachar.
- `node scripts/build-bonecos.cjs <pasta>` refaz a folha. `verify-normal-enemy-art.mjs` recusa inimigo sem queda e queda que termina parecendo o bicho em pé.

## A horda da arena

Hoplita, Carpideira, Cria de Argos e Minotauro têm um arquivo cada em `scripts/lib/gregos/`, com quadros de 120 px e o pé na linha 97. O corpo é esculpido em `talhe.cjs`; rosto, elmo de perfil e emblema são carimbos de letras (`carimbo`, em `gregos/base.cjs`), fáceis de editar pixel a pixel. `desaba` quebra a figura em cacos e `rui` a desfaz em pixels. Depois de mexer: `node scripts/build-bonecos.cjs hoplita` (ou o nome do bicho). Rachadura, poeira, queimado e os rostos do grito são desenhados em `src/enemies/greeks.js`.

## Tela de abertura

`src/core/abertura.js` e `src/ui/abertura.css` cobrem a página enquanto os scripts são lidos, e saem quando o menu está pronto. O desenho fica dentro do próprio estilo: para mudar, edite e rode `node scripts/build-abertura.cjs`, depois `node scripts/marcar-versao.mjs`, que também conta os scripts da barra.

## Arena das Górgonas

| Arquivo | Papel |
| --- | --- |
| `scripts/lib/medusa.cjs`, `quimera.cjs` e `serpe.cjs` | Escultura quadro a quadro dos dois chefes e das cobras do cabelo |
| `scripts/lib/medusa-pecas.cjs` | O que os golpes dela deixam na arena: bloco, lasca, cinzel, espelho e cobra que fura o chão |
| `scripts/build-gorgonas.cjs [quimera] [medusa] [serpes]` | Grava as folhas em `assets/bosses/` e os mapas de quadros |
| `scripts/lib/grecia.cjs` | Os quatro inimigos: Hoplita de Pedra, Carpideira, Cria de Argos e Minotauro |
| `scripts/build-grecia.cjs` | Grava o cenário em `assets/grecia/` e o horizonte: muros, plateia, trono, estátuas, o círculo do piso (`mosaico.png`) e só a luz dos sulcos dele (`selo.png`) |
| `assets/source/greece-ground.js` | Monta o piso em anéis, pulsa o círculo, move a plateia e acende os muros |
| `src/rendering/serpents.js` | `MXSerpe`: cobras vivas, usadas no cabelo da Medusa, no laço da Quimera e no Eco Cabelo Vivo |
| `scripts/build-travessia-arena.cjs` e `src/campaign/arena-crossing.js` | A abertura do Capítulo VII: a górgona de pedra que é a fachada do coliseu acorda e a boca vira portão |

A arena e a abertura usam a mesma pedra fria, o mesmo eclipse e os mesmos estandartes. O fogo fica só nos muros: não há braseiro no piso, e o círculo do centro não recebe objeto nem armadilha nos tamanhos de mapa 4, 6 e 9.

Das ondas 31 a 34 ela assiste sentada no trono (`vulto.png`, 8 quadros de 64×44). O desenho acaba na linha 43, atrás da sacada.

A Quimera anda em quatro patas e tem três zonas de pele: leão, bode e escama. `pose()` diz onde ficam as patas, o peito e cada cabeça, e as pernas dobram sozinhas. Juba, barba e lã param no chão. Os estados `sopro`, `chifre`, `berro`, `laco`, `bola` e `final` mostram qual cabeça está trabalhando, e `briga` é a brecha: o bode dá uma cabeçada no leão. As peças dos golpes (argola, chifre, letra, poça e jorro) ficam em `scripts/lib/grecia-pecas.cjs`. A poça tem duas camadas, beira e miolo, para o rastro parecer um só.

A Medusa tem dois corpos em `medusa.cjs`. Na primeira fase, a Escultora: máscara de porcelana com lágrima de ouro, quíton de marfim, martelo e cinzel. Na segunda, a caveira com um caco da máscara, capelo de naja, garras e língua partida. `pose(est,i)` devolve a pose de cada quadro (os estados com `2` no fim são da fúria), e `ponto` diz onde ficam boca, mãos e nuca, para a língua, o martelo e o herói do golpe final. A cauda do anel, da varrida e da trança é desenhada ao vivo por `MXSerpe`, com as peles `cauda`, `alva` e `verde`; `emenda` tira o contorno da ponta que continua em outro pedaço, e `px` deixa o pixel do mesmo tamanho do corpo dela (`CFG.esc`). O chocalho, o ferrão e a ponta da língua são as quatro últimas linhas de `serpes.png`, coladas no fim da curva por `MXSerpe.ponta`. Nos quadros em que a cauda é ao vivo (`gira` 1 a 8 e `aperta2`), o corpo esculpido para no chão (`curto`) ou entra num buraco da laje (`toca`). As cópias de mármore usam o próprio quadro do herói, clareado na hora.

Cada fase da Medusa tem a própria folha (`corpo.png` e `corpo_furia.png`), e a Quimera tem a dela com a juba acesa. A segunda começa a baixar quando a vida cai abaixo de 75%, para a transformação não esperar. Depois de mudar um desenho, rode `node scripts/marcar-versao.mjs` e `node scripts/verify-grecia.mjs`.

### Como mudar uma animação

1. Ajuste a pose em `scripts/lib/herois-poses.cjs`. Um corpo novo começa pelos `idle_*.png` e pelos retângulos de `herois-cortes.cjs`.
2. Rode `node scripts/build-herois.cjs`, com o nome da classe para refazer só uma.
3. Rode `node scripts/marcar-versao.mjs` e `node scripts/verify-herois-animados.mjs`.
4. Veja no laboratório (`?lab=1`) as três direções, parado e andando.

## O golpe acertando

Cada família de arma tem uma animação de oito quadros no corpo de quem apanha, em cinco inclinações espelhadas para todos os lados. A espada abre um corte longo, o machado racha, a flecha fica cravada e vibra, a magia estilhaça em cristais e o Necromante rasga com três garras. No crítico, as armas de corte cruzam um segundo talho.

| Arquivo | Papel |
| --- | --- |
| `scripts/lib/acertos.cjs` | Desenho de cada família, em duas partes: `corpo` e `fora` |
| `scripts/build-acertos.cjs` | Grava `assets/effects/acertos.png` e `src/rendering/acertos-atlas.js` |
| `src/rendering/acertos.js` | Pinta a família na cor da arma ou do elemento, uma vez, e desenha os quadros |
| `src/combat/combat-juice-system.js` | Escolhe a família pela arma e desenha `fora`, no ponto do contato |
| `src/rendering/body-fx.js` | Desenha `corpo` só por cima da silhueta e empurra o corpo para longe do golpe |

Nada disso altera dano, alcance ou posição. Com os clarões reduzidos, o estalo branco do começo não aparece. Enquanto a folha não carrega, vale o traço antigo. Depois de mudar um desenho, rode `node scripts/build-acertos.cjs`, `node scripts/marcar-versao.mjs` e `node scripts/verify-acertos.mjs`.

## Os bônus da vila em ação

A sarça dos Espinhos, o raio do Trovão, o rastro do Solado, a bigorna, o saco de moedas, o troféu em chamas e os Ecos da Hidra e da Medusa são esculpidos quadro a quadro, com 1 pixel de arte por pixel do mundo. As cabeças das Três Bocas, da Maré e da Cabeça Nova usam a mesma escultura do chefe (`scripts/lib/hidra.cjs`), em outro tamanho e outra pele.

| Arquivo | Papel |
| --- | --- |
| `scripts/lib/bonus-oficina.cjs` | Espinhos, Trovão e Solado de Ferro |
| `scripts/lib/bonus-hidra.cjs` | Três Bocas, Maré Cheia e Cabeça Nova |
| `scripts/lib/bonus-medusa.cjs` | Olhar de Pedra, Cabelo Vivo e Troca de Pele |
| `scripts/lib/bonus-forja.cjs` | Bigorna, saco, troféu, ferramentas e itens da coleta |
| `scripts/build-bonus.cjs` | Grava `assets/effects/bonus.png` e `coleta.png`, com os atlas |
| `src/combat/bonus-da-vila.js` | Regras e a lista de efeitos, no tempo de luta |
| `src/combat/bonus-cena.js` | Tempo de cada quadro e a camada: chão, corpos por profundidade ou por cima |
| `src/camp/village-art.js` | Golpe, aparas e itens da coleta no vale |

A folha da luta só é baixada por quem comprou algum desses bônus. Sem ela, a partida segue igual, sem o desenho. A troca de divindade da Segunda Leitura vira as cartas em `src/blessings/veil.css`; com movimento reduzido, a troca é direta. Depois de mudar um desenho, rode `node scripts/build-bonus.cjs`, `node scripts/marcar-versao.mjs` e `node scripts/verify-bonus-da-vila.mjs`.

## Inimigos, chefes e cenário

[Prévia das classes](evidence/0.1.2/classes.gif) · [Amostras de movimento](evidence/0.1.2/motion.json) · [Combate](evidence/0.1.2/duelo.jpg)

O esqueleto, a aranha, o espectro e o escorpião estendem as mãos, as patas ou as pinças na direção do contato. O Rei Cadáver recompõe o corpo e recupera a coroa. A Aracne orienta as patas pela teia, o gigante ergue os punhos, o verme abre as mandíbulas antes do ácido, o Balrog chama lava e o Brutamontes ergue a pedra. Quando um gesto usa braços articulados, o desenho do tronco é recortado para não duplicar os membros. As indicações de área ficam nas coordenadas do mundo.

Os inimigos usam o relógio de cada ataque e a posição do contato para os gestos de picada e investida. Garras, caudas, asas e pingentes têm pontos de articulação próprios. Nos chefes, o corpo reage a preparação, impacto e quebra de postura. A transformação do corpo termina antes do desenho dos avisos de área e dos projéteis. Os controles de movimento, partículas e clarões modulam as camadas novas. Reduzir movimento mantém os sinais necessários ao combate e os quadros básicos de ação.

O módulo `src/animation/life.js` compartilha a grade do terreno. As âncoras de estandartes, fendas, olhos e rios de lava são registradas na geração de cada região. O relógio de apresentação movimenta os detalhes sem sortear novos valores na sequência da partida. O acampamento clássico preserva o fundo alternativo.

### Reprodução das verificações

Com o ambiente descrito no README, defina `$env:MXH_EVIDENCE='0.1.2'` no PowerShell. Os dois comandos abaixo usam servidor temporário em loopback e perfis de navegador isolados.

- `node scripts/check-motion.cjs` compara oito instantes por ação e entidade, verifica posição e vida dos inimigos e chefes, testa as seis vistas animadas e confere os painéis móveis. Cada valor em motion.json conta imagens distintas nas amostras. O valor 1 em reduced indica que a nova camada de cenário ficou imóvel.
- `node scripts/motion-reel.cjs` usa também Sharp 0.35.5 para gravar a demonstração das cinco classes. São 78 quadros de 70 ms, com poses sincronizadas para comparação. A montagem usa o renderizador do jogo e tempos de demonstração.

## Objetos de cenário

As miniaturas usam a fonte desenhada em código em `assets/source/props.js`. A folha `ruins.png` tem células de 32 × 32 com âncora em 16, 30, e `node scripts/export-atlas.cjs` a exporta para inspeção (precisa de Chrome e Playwright, conforme as [instruções](../README.md)). Para alterações de nomes ou séries de imagens, execute `node scripts/catalog.cjs`.

## Ruínas do Véu

Salas, porta, espelhos, lajes, estátuas e os efeitos dos amuletos na arena são esculpidos em `scripts/lib/ruinas.cjs`, com o material de `vila.cjs`. Um pixel da folha vale dois na sala de 960×540. Depois de mudar um desenho, rode `node scripts/build-ruinas.cjs`, `node scripts/marcar-versao.mjs` e `node scripts/verify-ruinas.mjs`. Cada material tem oito tons em quatro temperaturas, do luar ao fogo: a luz da sala escolhe o tom e o fogo troca a temperatura. As salas de runas, blocos, sombras, canos e eco têm cenário próprio em `scripts/lib/ruinas-cenarios.cjs` (`clareira`, `deposito`, `teatro`, `cisterna`, `espelhado`), que parte do mesmo muro e piso e troca o material tom a tom; as peças delas ficam em `scripts/lib/ruinas-pecas.cjs`. A gárgula do teatro (`totem`) é desenhada por ângulo, em 12 quadros. Luz no chão, faíscas, poeira e o que se mexe no cenário saem de `brilho`, `solta`, `nuvem` e `ambiente` em `ruinas.js`; com "menos movimento" ligado, tudo isso para. As lajes do piso seguem as casas do puzzle dos espelhos (32×26). A arte grande de cada amuleto fica em tiras de oito (`joias`, `joias2`, `joias3`), na ordem de `MXAmuletos.LISTA`; se a folha mudar de largura, ajuste `.am-joia` em `ruinas.css`. A cópia do Passo Fantasma e a sombra usam a silhueta do próprio herói, pintada uma vez por pose.

## Santuários da arena

O templo e a pedra em pé das cinco primeiras regiões são esculpidos em `scripts/lib/santuario.cjs` e exportados por `node scripts/build-santuarios.cjs` para `assets/santuarios/` (com `prancha` no fim, o script gera a folha de conferência). Cada folha tem o templo na linha de cima (quadro 0 apagado, 1 a 4 aceso) e a pedra na de baixo. `src/world/santuarios.js` guarda as medidas e a animação da cura. Depois de usados, os dois ficam de pé, apagados e sólidos (`gasto`).

## Colisão dos objetos

A posição de quem anda fica na altura do peito, uns 12 px acima do pé. Por isso `espacoDoCorpo`, em `src/world/arena-collision.js`, usa uma elipse achatada: o herói encosta o pé na frente do objeto e para no mesmo lugar por trás e dos lados. Quem é mais largo que fundo leva `meia` (meia largura) e quem é alto leva `alto`, para nada nascer escondido atrás. Chefes continuam com um círculo. O modo de teste desenha esse contorno em verde, e `node scripts/verify-colisao-cenario.mjs` confere tudo.

## Transições

A prioridade do controlador é morte, esquiva, reação ao dano, ataque ou invocação, movimento e repouso. O som do passo toca a cada quatro quadros. Ataques dependem da lógica da arma para acionar dano. Os quadros soltos aparecem enquanto a folha carrega.

A entrada de inimigos visíveis usa até 430 ms. A queda da horda dura 750 ms e some no último quinto de segundo, com até 40 na tela. Nem toda mudança lógica de estado possui desenho independente. A primeira entrega não inclui esqueletos 3D, rig, arquivos Blender ou uma coleção redesenhada de chefes e pets.

## Itens da loja no corpo do herói

Cada um dos 48 itens aparece no herói que o comprou. A arte sai do mesmo gerador das animações.

- `scripts/lib/herois-itens.cjs` diz o que cada item vira: `TODOS` são os oito que servem a qualquer classe (o lugar
  em cada herói está em `LUGAR`) e `DOCLASSE` são os oito de cada classe. Um item pode pintar as peças do boneco
  (cabeça, tronco, mãos, pés), criar uma peça nova nas costas ou nos ombros, mudar a cor do braço, da arma ou do orbe.
- `node scripts/build-herois.cjs [classe...]` desenha cada quadro com e sem o item e guarda só a diferença em
  `assets/atlases/itens-<classe>.png` e `.js`. Leva cerca de 25 segundos por classe, três ao mesmo tempo. Depois,
  `node scripts/marcar-versao.mjs`.
- `src/player/roupa.js` (`MXRoupa`) baixa a folha da classe quando a partida começa. A cada compra ele costura, uma
  vez, uma folha nova com o herói e as peças; por isso o herói vestido custa o mesmo por quadro. Item épico ou
  lendário cintila de tempos em tempos.
- `src/shop/provador.js` mostra o herói no alto da loja. Passar por uma oferta veste a peça antes da compra.
- Configurações > Vídeo > Visual do herói liga e desliga tudo isso (`GameSettings.itensNoCorpo`). Desligado, o herói
  fica com o visual original, a loja não mostra o herói e a arte dos itens nem é baixada. Vale na hora.
- A ordem em `ordem(classe)` é a ordem em que as peças se cobrem: capas e escudo primeiro, amuleto e trevo por último.

Item novo na loja: acrescente a peça em `herois-itens.cjs` e gere de novo. `scripts/verify-itens-no-corpo.mjs` falha
se um item vendido não tiver desenho.

## Círculos do chão

A regra e o bote ficam em `src/world/armadilhas.js`; o aro, em `footfalls.js`; o laço no corpo, em `body-fx.js`.

- O círculo mede pelo **pé** (`pe(e)`), não pelo peito, e vale para heróis, horda e exército do Necromante. Chefes e elites que nada segura passam.
- Castelo e vulcão ferem; as outras regiões prendem por 1,25 s, e a esquiva arrebenta o laço.
- Cada disparo pega uma vez, contado pela volta do relógio. Quem está piscando de outro golpe não gasta o disparo.
- O bote é uma folha de 8 quadros por região, desenhada uma vez, com metade atrás e metade na frente de quem está dentro.
- Na horda, o laço sai de um carimbo guardado; em herói, é desenhado ponto a ponto. O desenho é o mesmo.

## As ults

As regras ficam em `src/combat/ult.js`; a cena e o desenho, em `src/combat/ult-cena.js`. A carga, a força e os limites estão em `docs/BALANCING.md`.

- **Pose:** clipe `ult`, 30 quadros por herói, em `scripts/lib/herois-ults.cjs`. Nenhum herói segura a pose parado: sempre há antecipação, peso, respiração ou pano em movimento. Já sai com os itens da loja no corpo. O golpe parte no ponto `SOLTA` de `ult-cena.js`, que precisa ser o mesmo da pose.
- **Peças:** espadas, labaredas, bola, cristais, flecha, fendas, cratera, abalo, pisada, pedra, queimado, bafo, alma, corte e geada em `scripts/lib/ults.cjs`. `node scripts/build-ults.cjs` gera `assets/ults/ults.png` e `src/combat/ults-atlas.js`; depois, `node scripts/marcar-versao.mjs`.
- **Cena inteira:** no primeiro uso de cada herói na partida, cerca de 2,9 s com câmera, nome e fala. No instante do golpe a câmera dá um tranco e traços correm para o herói; com "reduzir flashes" os traços não aparecem. O nome fica rente à faixa de baixo e desvia dos cartões da HUD e do minimapa (`piso`). Apertar a tecla de novo pula. Do segundo em diante a pose passa em meio segundo. Com "reduzir movimento" a câmera não se mexe.
- **No chão:** `marcas` guarda o que fica depois do golpe (queimado das espadas, geada da bola), com teto de 110; `soltos` guarda o que se move, com teto de 260. O que está em `RENTE` é pintado por baixo de todo mundo, para não cobrir ninguém. Em aparelho lento (`pobre`) os números caem.
- **Durante a cena** o mundo para, como na queda do herói e na dos chefes. O laço chama `passo`, `relogio`, `sobre` e `tela`.
- **Viking:** cresce só no desenho (`MXUlt.escala`). Enquanto está gigante, cada passo levanta pó, os ombros soltam bafo quente e a machadada racha o chão. O corpo de colisão é o mesmo.
- **Necromante:** o espírito usa o retrato que o chefe já tem na abertura (`MXAudienceArt.actor`), pintado à parte numa cor só. Chefe novo entra em `CHEFES` (`ult.js`); se o tamanho ou o chão ficar errado, acerte em `MEDIDA` (`ult-cena.js`). `scripts/verify-ult.mjs` reprova chefe que ficar de fora.
