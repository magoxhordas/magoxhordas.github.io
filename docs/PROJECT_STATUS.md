# Mago X Hordas — Reforged · 0.1.13

## 0.1.13 · Memórias dos Chefes · 17 de dezembro de 2026

[Entradas em movimento](evidence/0.1.13/encontros.gif) · [Conversa em dupla](evidence/0.1.13/dupla.jpg) · [Provocação em combate](evidence/0.1.13/provocacao.jpg) · [Mapas I e II](evidence/0.1.12/vigias.gif)

Extraia a pasta completa e abra **index.html** para jogar. Em **Modo Chefão → Encontros** ou no arquivo **Ver-Chefes.html**, use as setas para escolher um adversário, troque a classe pelo botão com o nome do herói e use **Revanche** para simular uma volta. A galeria não altera as lembranças nem desbloqueia lutas.

O Rei Cadáver emerge entre espadas, Aracne desce por fios e as sombras de Umbra se juntam diante do eclipse. Cada adversário tem uma entrada própria. A galeria reúne os seis chefes principais, cinco formas selvagens e três chefes antigos. Os três antigos conservam as regras de aparição da campanha.

- Use **Espaço**, **Enter** ou toque para completar a fala e avançar. **Esc** ou **Pular** leva à luta. Enquanto a conversa está aberta, o relógio da onda e os ataques ficam parados.
- As cinco classes têm saudações próprias. O segundo jogador pode responder. O adversário lembra se venceu ou perdeu no último encontro e reage a ferimentos, ao tempo da luta e à própria vida.
- As lembranças são locais. Para mantê-las, use o mesmo navegador e endereço. Os treinos do laboratório começam direto na luta.
- As falas são escritas. A entrada de cada chefe tem um efeito sonoro. A opção de movimento reduzido exibe a cena completa sem animação de entrada.

O [teste de encontros](evidence/0.1.13/encontros.json) conta 266 falas e reações nos 14 conjuntos de diálogos. Confere os cumprimentos das cinco classes, os seis encontros da campanha, a dupla, uma forma selvagem e a sucessão de dois adversários no Modo Chefão. Exercita a ressurreição do rei, a vitória, a derrota e o recarregamento do jogo no Chrome. Os formatos de celular foram emulados. Para repetir o teste do pacote, use `node scripts/check-encounters.cjs --quick` com Playwright, Chrome e Sharp.

## 0.1.12 · Vigias do Véu · 17 de dezembro de 2026

[Capas e arenas em movimento](evidence/0.1.12/vigias.gif) · [Castelo em combate](evidence/0.1.12/combate-crypt.jpg) · [Bosque em combate](evidence/0.1.12/combate-forest.jpg)

Extraia a pasta e abra **Ver-Mapas.html** para explorar as regiões. **Ver-Capitulos.html** exibe as capas e **index.html** inicia o jogo.

- [O Castelo dos Mortos](evidence/0.1.12/capa-crypt.jpg) ganhou um portão em forma de caveira coroada. Três bandos de morcegos passam diante da lua, arcos de magia ligam as torres e espectros rondam as muralhas.
- [A Teia Ancestral](evidence/0.1.12/capa-forest.jpg) tem trilhas de terra mais largas, clareiras verdes e raízes nas bordas. Os olhos de âmbar piscam nos troncos e acompanham o herói mais próximo.

No Chrome, a média de cinza na mesma área de 735 × 215 pixels das capturas da floresta passou de 60,6 para 102,5 em uma escala de 0 a 255. O teste `scripts/check-watchers.cjs` registra o [resultado](evidence/0.1.12/vigias.json), confere a mudança de olhar e a piscada e captura as duas aberturas em 1366 × 768 e 390 × 844. Os testes de regiões cobriram os quatro tamanhos das cinco arenas e o modo de movimento reduzido. A posição e o tamanho das colisões foram preservados.

## 0.1.11 · Atlas do Véu · 17 de dezembro de 2026

[Capítulo IV em movimento](evidence/0.1.11/cemiterio.gif) · [Onda 16](evidence/0.1.11/deserto.jpg) · [As cinco arenas](evidence/0.1.11/regioes.gif) · [Vale da Fogueira](evidence/0.1.11/atlas-camp.jpg)

Extraia a pasta inteira. Abra **Ver-Mapas.html** para navegar pelas regiões. Use as setas ou toque em uma região. **Explorar bioma** abre o mapa em modo de teste com progresso separado. Para jogar a campanha, abra **index.html**. **Ver-Capitulos.html** mostra as aberturas.

O Cemitério dos Dragões ganhou uma nova ossada de frente, presas lascadas e chifres com aros de bronze. Na abertura e nas ondas 16 a 20, o sol se põe à esquerda das costelas. Os olhos se acendem e rajadas de areia passam pelas ruínas.

| Região | O que procurar |
| --- | --- |
| [Castelo dos Mortos](evidence/0.1.11/atlas-crypt.jpg) | Um barqueiro no rio, almas entre os túmulos e reflexos nos passos |
| [Teia Ancestral](evidence/0.1.11/atlas-forest.jpg) | Casulos suspensos, lanternas, raízes e aranhas descendo dos fios |
| [Reino Congelado](evidence/0.1.11/atlas-snow.jpg) | Neve, aurora, cristais flutuantes e pegadas no gelo |
| [Cemitério dos Dragões](evidence/0.1.11/atlas-desert.jpg) | Colunas aos pares, placas de arenito, inscrições, ventos e uma sombra sobre as dunas |
| [Coração da Montanha](evidence/0.1.11/atlas-volcano.jpg) | Caldeira em erupção, colunas de basalto e veios de lava |
| [Vale da Fogueira](evidence/0.1.11/atlas-camp.jpg) | Caminhos de pedra, cascata na cabeceira do rio, borboletas e luar no lago |

Os obstáculos quebram com duas esquivas. As armadilhas têm desenhos regionais e mantêm o contorno de aviso na distância real de perigo. As opções de partículas e de movimento reduzido continuam disponíveis.

Os [testes de mapa](evidence/0.1.11/terrenos.json) cobrem as áreas 2, 4, 6 e 9 nas cinco arenas. O [teste de regiões](evidence/0.1.11/regioes.json) verifica rastros, armadilhas, objetos, duas esquivas por ruína e o caminho do atlas até a onda 16. Os testes usam perfis descartáveis do Chrome e avançam as ondas por código. As telas de celular são emuladas.

Para gerar a arte em Node com Sharp, execute `node scripts/build-crossings.cjs` para as aberturas e `node scripts/build-crossings.cjs --panoramas` para os cinco horizontes. Adicione `--desert` a qualquer comando para atualizar apenas o capítulo IV. Os PNGs já estão incluídos na distribuição.

## 0.1.10 · Travessias do Véu · 16 de dezembro de 2026

[Cinco cenas em movimento](evidence/0.1.10/travessias.gif) · [Campanha em dupla](evidence/0.1.10/dupla.jpg) · [Celular em pé](evidence/0.1.10/vertical.jpg) · [Celular deitado](evidence/0.1.10/horizontal.jpg)

Extraia a pasta inteira. Abra **Ver-Capitulos.html** para passear pelas cinco regiões com o mago e Umbra. Use as setas ou os botões da tela. **Rever** repete a chegada com som. **Menu** ou Esc sai da galeria. Para começar uma partida, abra **index.html**.

A campanha mostra a sua equipe e o pet equipado nas ondas 1, 6, 11, 16 e 21. As cenas duram seis segundos e mantêm a onda pausada. Para entrar logo na luta, use **Pular**, Espaço, Enter ou Esc. O modo de chefes continua direto para a arena.

Cada paisagem tem céu, região e primeiro plano desenhados em pixel art. O letreiro usa o alfabeto do menu e os selos indicam o caminho percorrido. O enquadramento se adapta à orientação da tela e respeita a preferência por movimento reduzido.

| Onda | Travessia | Voz da Corte | Detalhe da cena |
| --- | --- | --- | --- |
| 1 | [O Castelo dos Mortos](evidence/0.1.10/apresentacao-1.jpg) | Nival | Fogos-fátuos nas lápides e bandeiras sob a lua |
| 6 | [A Teia Ancestral](evidence/0.1.10/apresentacao-2.jpg) | Vélis | Mariposas e lanternas entre os fios |
| 11 | [O Reino Congelado](evidence/0.1.10/apresentacao-3.jpg) | Sira | Estilhaços suspensos diante da fortaleza |
| 16 | [O Cemitério dos Dragões](evidence/0.1.10/apresentacao-4.jpg) | Zhara | O olho da ossada desperta na tempestade de areia |
| 21 | [O Coração da Montanha](evidence/0.1.10/apresentacao-5.jpg) | Kavra | A caldeira lança brasas sobre o rio de lava |

Os 47 verificadores de `node scripts/verify-all.mjs` e 60 verificações de `node scripts/playtest.cjs` passaram. O [teste das travessias](evidence/0.1.10/travessias.json) exercita as cinco entradas no Chrome, a troca de música, o cronômetro, os atalhos, o toque simulado e a navegação na galeria. Os tamanhos móveis foram emulados. O teste avança para as ondas de capítulo por código.

Para repetir o teste visual, use `node scripts/check-crossings.cjs` com Chrome, Playwright e Sharp. Para redesenhar as 15 camadas a partir das sementes, execute `node scripts/build-crossings.cjs` com Sharp. O jogo distribuído já inclui essas imagens.

## 0.1.9 · Corte do Véu · 16 de dezembro de 2026

[O barqueiro em movimento](evidence/0.1.9/barqueiro.gif) · [Bênçãos](evidence/0.1.9/escolha.jpg) · [Ascensão](evidence/0.1.9/legado.jpg) · [Combate](evidence/0.1.9/luta.jpg) · [Toque](evidence/0.1.9/toque.jpg)

**Para testar**, extraia a pasta inteira e abra **Treinar-Veu.html**. Use as setas para visitar os 15 patronos. Escolha três bênçãos do mesmo patrono, aceite um dos dois legados e entre na cripta. **Lutar agora** encerra a escolha antecipadamente. O treino grava em espaço próprio. Para a campanha com sorteios normais, abra **index.html**.

A Corte do Véu substitui o elenco anterior com 75 bênçãos e 30 Ascensões. As cinco raridades foram mantidas. Cada patrono tem quatro falas, uma frase musical, um retrato e 12 poses em pixel art. Os efeitos de combate identificam a origem do poder. O contador acima do herói acompanha a duração dos bônus durante a luta.

O Códex apresenta todos os valores por raridade. A seleção aceita toque, mouse, setas, números de 1 a 3 e Enter. A oferta mantém três opções distintas mesmo ao atingir dois pontos de afinidade. No cooperativo, as escolhas valem para a dupla e as recargas são individuais.

### Verificação local

- `node scripts/verify-all.mjs` executa 47 verificadores. O de bênçãos percorre 375 variações e 30 Ascensões em simulação, além de testar chefe, invocações, reinício e dupla.
- `node scripts/playtest.cjs` e `node scripts/check-lunar.cjs` verificam partida, telas, Códex, áudio e controles em Chrome. As resoluções de referência são 1280 × 720, 390 × 844 e 844 × 390.
- `node scripts/check-veil.cjs` percorre o treino, confirma o dano de um dash em inimigos reais do jogo, verifica o fim de um bônus e renderiza 15 chegadas e quatro sinais de áudio. [Medições](evidence/0.1.9/sons-veu.json).
- Celular emulado. O equilíbrio das combinações em campanhas completas ainda depende de partidas humanas. A arte retirada de circulação continua no repositório local. O pacote exclui as pastas dos retratos antigos.

## 0.1.8 · Vale da Fogueira · 16 de dezembro de 2026

[Travessia com Umbra](evidence/0.1.8/vale.gif) · [Mapa](evidence/0.1.8/mapa.jpg) · [Diário](evidence/0.1.8/amizade.jpg) · [Pesca](evidence/0.1.8/fisgada.jpg) · [Treino](evidence/0.1.8/atributos.jpg)

Extraia a pasta inteira e abra **index.html**. Entre em **Acampamento** ou use `?acampamento=1` no servidor local. O portal continua disponível desde a chegada. As atividades do vale são opcionais.

| Controle | Ação |
| --- | --- |
| J ou Missões | Consultar os oito moradores, escolher um pedido e encontrar quem o oferece |
| F | Conversar com o morador próximo e abrir **Missões e amizade** |
| M | Visitar 12 destinos, três áreas de coleta ou consultar o caderno em **Coleta e pesca** |
| E | Interagir, cuidar de canteiros ou coletar materiais |
| Clique ou toque | Escolher um destino ou caminhar até um recurso e coletá-lo |
| WASD, setas ou Shift | Assumir a caminhada, cancelar uma rota ou correr |
| R | Reunir os seis moradores da roda na fogueira ou encerrar o encontro |
| Q ou I | Trocar a semente ou abrir a mochila |

Cada morador oferece três missões em sequência. O progresso começa quando você aceita o pedido. Os itens coletados continuam na mochila. A conversa, o presente favorito e o favor se renovam depois de uma campanha encerrada em vitória ou derrota. Com dois corações você conhece uma história pessoal. Com três recebe favores, com quatro pode resolver pedidos por carta e com cinco ganha um benefício permanente.

**Coleta.** Há 47 pontos de sete tipos. Os recursos voltam em 50 a 75 segundos. A cada oito coletas você ganha um nível até o quinto. Ervas ao amanhecer e cogumelos à noite dão uma coleta de qualidade.

**Pesca.** No píer, escolha uma região e pressione Espaço ou toque em Lançar quando a força estiver na faixa dourada. Espere a mordida e fisgue. Segure para subir a faixa verde e solte para descer. Acompanhe o peixe para ganhar prata ou ouro, moedas extras e recordes de tamanho.

**Casa de Treino.** Cruze a ponte leste ou selecione o destino 12. Use moedas da vila, madeira e pedra para treinar saúde, força, velocidade, resistência e sabedoria. Cada atributo tem cinco níveis. Os efeitos se aplicam aos dois jogadores na próxima expedição.

## 0.1.7 · Vila da Fogueira · 15 de dezembro de 2026

[Ver a vila em movimento](evidence/0.1.7/vila.gif) · [Mapa](evidence/0.1.7/mapa.jpg) · [Conversa](evidence/0.1.7/conversa.jpg) · [Píer à noite](evidence/0.1.7/lago.jpg)

Extraia a pasta inteira, abra **index.html** e escolha **Acampamento**. Com o servidor local do jogo, acrescente `?acampamento=1` ao endereço para entrar direto na vila.

| Controle | Ação |
| --- | --- |
| Clique ou toque | Caminhar até um lugar, visitar um morador ou abrir uma estação ao chegar |
| WASD ou setas | Assumir o movimento e cancelar a rota automática |
| Shift | Correr |
| M | Consultar os 11 destinos e encontrar moradores pelo retrato |
| R | Reunir seis moradores na fogueira ou encerrar a roda |
| F | Conversar com o morador próximo |
| E | Usar a estação ou o canteiro por perto |
| Q e I | Trocar semente e abrir a mochila |

A vila passa por entardecer, noite, amanhecer e dia enquanto você a explora. Brina, Dália, Iara, Bento, Merlin e Nara alternam trabalho, passeios e encontros. As conversas lembram a última resposta. Uma campanha que termina com vitória ou derrota libera outra história por morador. Cada vínculo acende uma pedra no caminho do portal, com até três níveis de brilho. Você pode partir direto para a próxima expedição.

### Verificação local da vila

[Resultados](evidence/0.1.7/village.json) · [Tela estreita](evidence/0.1.7/mapa-mobile.jpg) · [Roda de histórias](evidence/0.1.7/roda.jpg)

O teste cobre 492 percursos entre a entrada, as estações e as paradas dos moradores. Também verifica os quatro períodos, o revezamento das seis falas, persistência, pausa, retorno dos painéis, expedições e toque emulado. A campanha e o laboratório usam espaços de salvamento separados. O teste de toque rodou no Chrome, sem aparelho físico.

Use `node scripts/check-village.cjs` com Playwright e Chrome. Com sharp instalado, `node scripts/check-village.cjs --capture` grava a demonstração em um perfil isolado e `node scripts/build-residents.cjs` desenha os seis atlas originais.

## 0.1.6 · Companheiros · 14 de dezembro de 2026

[Escolher um duelo](../Treinar-Pets.html) · [Dez formas em movimento](evidence/0.1.6/pets.gif) · [Zéfiro contra o Cérbero](evidence/0.1.6/cerbero.gif)

Extraia a pasta inteira. Abra **index.html** para jogar a campanha ou **Treinar-Pets.html** para escolher qualquer companheiro e chefe. O duelo usa o Mago e um salvamento de treino separado. Para mudar de classe, abra **Treinar com outro herói** e escolha as opções em **Duelo solo**.

Os cinco companheiros receberam novos desenhos, movimentos, sons e ataques. Eles também enfrentam chefes. Cada forma selvagem tem quatro golpes, com a área de perigo marcada antes do impacto. Abaixo de 40% de vida, o chefe entra em fúria e usa sequências mais rápidas. Ataque durante a recuperação para aproveitar o bônus de contra-ataque.

| Companheiro | Ataque e especial | Forma selvagem | Três golpes novos |
| --- | --- | --- | --- |
| Ignis | Mordida e três brasas teleguiadas | Cérbero Vulcânico | Uma cabeça de cada vez, Vai buscar!, Pegadas em brasa, O chão é lava |
| Zéfiro | Rajada e raio em cadeia | Roc da Tempestade | Varal de raios, Para-raios, Olho da tempestade, Rasante em oito |
| Aurora | Lasca de gelo e cristais em área | Loba do Inverno Eterno | Estátua!, Floco gigante, Bola de neve, Lago congelado |
| Umbra | Garras e execução de alvos feridos | Pantera do Eclipse | Sombra atrasada, Apagou a luz, Três luas, Toca de gato |
| Aegis | Patada, escudo de um golpe e repulsão | Leão Solar Blindado | Relógio de sol, Dê a volta, Sol a pino, Selos do rei |

A versão preserva capturas, expedições e o bônus de treino de 15% por nível. A captura acontece na campanha. Vencer no laboratório ou no Modo Chefão mantém a coleção intacta.

### Verificação local

- [Companheiros e áudio](evidence/0.1.6/familiars.json) e [35 golpes em 14 chefes](evidence/0.1.6/duels.json). Os testes simulam acerto, desvio, pausa, captura, escudo, retorno da expedição e fim de duelo. As 25 combinações foram verificadas no seletor.
- 47 verificadores especializados, 60 testes de partida, 18 cenários e a bateria de animação passaram. O seletor foi medido em larguras de 360, 768 e 1280 px no Chrome. Sem teste em aparelho móvel físico.
- Com Playwright e Chrome, execute `node scripts/check-familiars.cjs` e `node scripts/check-duels.cjs`. A opção `--capture` requer sharp e grava as animações. O script `node scripts/build-familiars.cjs` redesenha os dez atlas de 8 × 11 quadros, ícones e prévias a partir das formas programadas.

## 0.1.5 · Duelos · 14 de dezembro de 2026

[Doze golpes dos chefes principais](evidence/0.1.5/golpes.gif) · [Saltos](evidence/0.1.5/saltos.gif) · [Arqueiro contra Balrog](evidence/0.1.5/duelo.gif)

Extraia a pasta inteira e abra **Jogar-Reforged.cmd** ou **index.html**. Para treinar sem mexer na campanha, abra `index.html?lab=1` no navegador, escolha o herói e use **Duelo solo → Chefe → Treinar**. A opção **Invulnerável** permite observar os ataques. Com o servidor local em execução, [entre no laboratório](http://127.0.0.1:8753/?lab=1) ou [enfrente Balrog](http://127.0.0.1:8753/?lab=1&duelo=balrog).

O contorno marca o alcance do ataque. O traço claro indica quanto falta para o impacto. Ao aparecer **Contra-ataque**, cada jogador tem 0,76 s para acertar um golpe com 25% de dano extra. Quebrar a postura antes do impacto interrompe a sequência.

| Chefe | Primeiro golpe | Segundo golpe |
| --- | --- | --- |
| Rei Cadáver | Corte dos espectros abre um leque depois do corte central | Sentença real faz espadas caírem no centro e nos flancos |
| Aracne Ancestral | Fio da caçadora combina uma investida com uma teia no destino | Ninhada explosiva fecha as saídas laterais antes de atingir o centro |
| Gigante de Gelo | Presas de gelo cruza duas fileiras de cristais e ataca a transversal | Maré glacial passa do centro para um anel com interior seguro. Depois ganhou Bola de neve, Pedra de curling e Jaula de cristal |
| Verme Devorador | Fenda faminta faz mandíbulas brotarem em sequência | Bile cruzada alterna duas faixas perpendiculares |
| Balrog | Sol partido intercala dois leques de fogo | Eclipse de cinzas fecha o cerco de fora para dentro. Depois ganhou Corda de fogo, Rachadura gulosa e Três arautos |
| Brutamontes | Abalo sísmico cria uma sequência de fissuras | Investida brutal termina em uma pancada no solo |

Também há um golpe para cada um dos cinco pets selvagens e três para os minichefes do código legado, um por tipo. A fila de treino inclui os seis principais e os cinco pets. Os minichefes legados foram verificados por simulação.

Os passos acompanham a distância percorrida. Cada golpe fixa a direção da mira. Aracne e Brutamontes percorrem arcos visíveis e deixam a sombra no chão. Os três botes do Verme partem da posição anterior. A câmera dá mais espaço à parte superior do chefe e mantém a prioridade dos jogadores em dupla. Os sprites vêm dos arquivos da própria cópia Reforged.

A primeira marca dos novos ataques dura pelo menos 0,82 s. Os impactos de uma mesma sequência podem causar dano uma vez por jogador. Antes dos modificadores de ameaça e defesa, o dano dos novos golpes fica limitado a 14,5% da vida máxima, ou 17,5% na fase agressiva. Os ataques diretos que passam pela rotina de dano dos chefes têm teto de 38% no Modo Chefão e 50% na campanha. Perigos contínuos seguem a regra anterior. O gelo pode pausar um novo golpe por até 0,54 s. Após o degelo há 2,4 s de resistência a novo congelamento.

### Verificação

[Golpes, esquivas e som](evidence/0.1.5/duels.json) · [Movimento](evidence/0.1.5/motion.json) · [Encontros](evidence/0.1.5/encounters.json) · [Partidas](evidence/0.1.5/playtestchrome.json) · [Verificadores do projeto](evidence/0.1.5/verification.txt)

O Chrome executou 20 golpes em 14 tipos de chefe, as transições para o repertório antigo, a interrupção por postura, a retomada após o gelo, o contra-ataque em dupla e a esquiva perfeita. Os sons de preparação e impacto dos seis chefes foram renderizados no Web Audio, incluindo um teste com ataques silenciados. Os GIFs de golpes e saltos usam cenas de teste com passo fixo. O duelo com Balrog foi capturado no jogo em execução. Os testes não substituem uma campanha completa com jogadores nem uma avaliação em telefone físico.

Para repetir com Node, Chrome e Playwright, defina `MXH_EVIDENCE=0.1.5`. Execute `node scripts/check-duels.cjs`, `node scripts/verify-all.mjs`, `node scripts/encounters.cjs`, `node scripts/playtest.cjs` e `node scripts/check-motion.cjs`. A opção `node scripts/check-duels.cjs --capture` usa também Sharp e um servidor temporário de loopback para gerar os GIFs.

## 0.1.4 · Luar · 13 de dezembro de 2026

[Menu](evidence/0.1.4/luar-menu.jpg) · [Heróis](evidence/0.1.4/luar-herois-1280.jpg) · [HUD](evidence/0.1.4/luar-hud.jpg) · [Divindade](evidence/0.1.4/luar-artemis-1280.jpg) · [Bênçãos](evidence/0.1.4/luar-bencaos-1280.jpg) · [Ascensão](evidence/0.1.4/luar-ascensao.jpg) · [Loja](evidence/0.1.4/luar-loja.jpg) · [Acampamento](evidence/0.1.4/luar-camp.jpg)

Extraia a pasta inteira e abra **Jogar-Reforged.cmd** ou **index.html**. No menu inicial, use **Ouvir tema** para escutar sem entrar na partida. O áudio começa após uma interação. Em **Configurações → Áudio**, música, efeitos sonoros e ataques têm volumes independentes. À direita do menu, **Silenciar música** mantém os efeitos. A opção de movimento reduzido interrompe as luzes e o movimento nos menus.

[Ouvir a trilha, 61 s](evidence/0.1.4/luar.wav) · [Ouvir efeitos, 5 s](evidence/0.1.4/efeitos.wav) · [Controles de áudio](evidence/0.1.4/luar-audio.jpg)

### Direção de arte

- Cenário original em 512 × 288 com a cidadela, o mago na ponte, o luar, as lanternas e partículas em uma camada independente. As letras do título e as 41 máscaras de ícones foram desenhadas em grade.
- Molduras de prata e fundo azul aplicados à navegação, às fichas das classes, à pausa, às configurações, ao códex, ao acampamento, à loja, às conquistas e ao resumo da partida. Vida, XP, esquiva e equipamentos continuam vinculados aos jogadores. Os indicadores dos chefes, do mapa e das ondas acompanham a nova paleta.
- As 15 divindades preservam suas ilustrações do projeto. Cada audiência tem cor e selo próprios. As 75 bênçãos e 30 ascensões usam ícones por família de efeito. Os ícones se repetem em poderes relacionados. A escolha mantém texto da raridade, valor, confirmação e estado selecionado.
- O aviso de conquista na loja aparece acima dos itens. As grades menores mantêm os controles de navegação acessíveis. [Heróis no celular](evidence/0.1.4/luar-herois-390.jpg) · [Dificuldade na horizontal](evidence/0.1.4/luar-dificuldade-844.jpg) · [Diálogo na vertical](evidence/0.1.4/luar-zeus-390.jpg)

### Som

A trilha é sintetizada offline com Web Audio. O arquivo WAV serve para ouvir uma seleção da trilha fora do jogo. O menu, acampamento, cinco biomas, loja e audiência divina receberam nove composições. Os chefes ganharam arranjos que usam os motivos do projeto. O ritmo do combate acompanha a pressão da horda. Há reverberação estéreo e variações de ambiente por bioma. Numa troca de cenário, o agendamento anterior é cancelado e o barramento de saída daquela cena perde volume.

| Trecho | Início na amostra |
| --- | --- |
| Menu | 0 s |
| Acampamento | 16 s |
| Cripta | 21 s |
| Floresta | 26 s |
| Gelo | 31 s |
| Deserto | 36 s |
| Vulcão | 41 s |
| Loja | 46 s |
| Divindade | 51 s |
| Chefe | 56 s |

Os efeitos de navegação, seleção de bênção, confirmação, passos, esquiva, lançamento de magia, impacto, crítico, coleta e evolução têm intervalos mínimos por grupo. Não há download de áudio durante o jogo. O progresso continua no espaço de armazenamento do Reforged.

### Verificação

[47 verificadores](evidence/0.1.4/verification.txt) · [151 verificações da interface](evidence/0.1.4/lunar.json) · [Medições de áudio](evidence/0.1.4/audio.json) · [60 verificações gerais](evidence/0.1.4/playtestchrome.json) · [41 do acampamento](evidence/0.1.4/camp.json) · [18 de encontros](evidence/0.1.4/encounters.json)

Foram testadas as resoluções 1280 × 720, 390 × 844 e 844 × 390 no Chrome. Os ensaios incluem passagem de cada divindade e das escolhas de ascensão, concessão de bênção, loja, retomada da música, preferências após recarregar e saída de áudio por canal. Os picos dos trechos renderizados em volumes padrão ficaram abaixo de 1 e o teste mudo retornou zero. Os testes por toque usaram emulação. Não houve medição em alto-falantes de um telefone físico. As ondas e os encontros foram verificados em condições controladas.

Para reproduzir os testes, use Node, Chrome e Playwright. Defina MXH_EVIDENCE como 0.1.4. Execute `node scripts/verify-all.mjs`, `node scripts/check-lunar.cjs`, `node scripts/check-moon-audio.cjs`, `node scripts/playtest.cjs`, `node scripts/check-camp-ui.cjs` e `node scripts/encounters.cjs`.

## 0.1.3 · Gestos de combate e acampamento · 12 de dezembro de 2026

[Cinco classes](evidence/0.1.3/classes.gif) · [Seis chefes](evidence/0.1.3/chefes.gif) · [Combate na Cripta](evidence/0.1.3/combate.gif) · [Mochila](evidence/0.1.3/mochila.jpg) · [Oficina](evidence/0.1.3/oficina.jpg) · [Merlin](evidence/0.1.3/merlin.jpg)

Entre no **Acampamento** pelo menu. Os atalhos no canto inferior direito abrem a mochila, a oficina e Merlin. Também é possível andar até a construção e usar **E**. A tecla **I** abre a mochila e pausa uma expedição em andamento. Use **Esc** para voltar.

A mochila mostra 33 tipos de recursos e permite buscar por nome, filtrar o estoque e escolher uma semente. A oficina e Merlin mostram os materiais disponíveis, os custos e os efeitos de cada nível. Os estandartes das duas tendas se iluminam conforme as compras.

### O que mudou no acampamento

- A mochila reúne cinco colheitas, cinco sementes, madeira, pedra, seis materiais de missões, dez peixes e seis artefatos. A lista de usos considera o estoque compartilhado, a próxima melhoria e os descontos da cozinha.
- A oficina salva imediatamente. A reabertura volta a Ferramentas. A Runa de Gelo agora tem 20% de chance nos acertos que aplicam o efeito de classe a inimigos comuns. Os três níveis congelam por 0,50 s, 0,75 s e 1 s, preservando imunidades. Os outros talismãs descrevem o dano e a redução já aplicados na expedição.
- Merlin mostra o avanço da árvore e os Ecos separados por chefe: cabe um de cada, e escolher outro do mesmo chefe troca. Ao encontrar um artefato novo, a próxima conversa abre a aba Ecos. A seleção e o desbloqueio usam os registros existentes.
- A pesca e os contratos alimentam um saldo persistente no acampamento, separado do ouro de cada partida. O painel da fazenda permite comprar até duas expansões de cinco parcelas por 150 moedas cada. A horta no mapa mantém os 13 canteiros alcançáveis. O painel permite administrar todas as parcelas, inclusive as adicionais.
- O treino cobra o trigo colhido indicado no santuário. Os pets em missão não podem ser equipados e a coleta de recompensa não duplica mais os itens no inventário de criação. Refresco do Bosque, Geleia Solar e Infusão Umbral aproveitam os seis materiais de missão. Há 19 receitas com bônus de qualidade no total.
- Fechar a pescaria interrompe o lançamento, a fisgada e os controles do minijogo. As mensagens de captura indicam receitas existentes. A cozinha permite filtrar o que já é possível preparar.
- A revisão de animação combina desenhos em pixel art com os rostos e partes da armadura dos sprites atuais. Quatro inimigos de contato e seis chefes ganharam gestos específicos. O modo de movimento reduzido mantém a animação básica. [Detalhes](ANIMATION_PIPELINE.md).

### Validação local

Os testes no Chrome usam perfis próprios. As capturas do acampamento com recursos e compras mostram estoques de teste. Os painéis centrais foram avaliados em 390 × 844, 844 × 390 e 1280 × 720. A simulação por toque não substitui uma partida em telefone físico. As ondas e a vitória foram testadas em condições controladas. O equilíbrio da economia em campanhas completas ainda requer avaliação prolongada.

[47 verificadores](evidence/0.1.3/verification.txt) · [41 verificações do acampamento](evidence/0.1.3/camp.json) · [60 verificações gerais](evidence/0.1.3/playtestchrome.json) · [18 verificações de encontros](evidence/0.1.3/encounters.json) · [Movimento](evidence/0.1.3/motion.json) · [Captura em combate](evidence/0.1.3/choreography.json)

## 0.1.2 · Animação e HUD de combate · 12 de dezembro de 2026

[Ver as cinco classes em movimento](evidence/0.1.2/classes.gif) · [Duelo no vulcão](evidence/0.1.2/duelo.jpg) · [Galeria animada](http://127.0.0.1:8753/?mapas=1) · [Controle por toque](evidence/0.1.2/horizontal.jpg)

A HUD reúne vida, XP e esquiva junto ao retrato. A faixa de cima identifica a região e a onda. No confronto com um chefe, a faixa vermelha indica vida, o azul mostra o escudo e o filete dourado acompanha a postura. A marca na barra antecipa a fúria dos chefes que têm essa fase.

As cinco classes ganharam gestos próprios. O Mago folheia um grimório, o Arqueiro tem um falcão, o Guerreiro usa uma pluma articulada, os pingentes do Viking acompanham a passada e o Necromante conjura uma caveira. Os golpes acompanham a direção do alvo. As novas camadas usam as folhas de sprites existentes e desenho em tempo real.

### Cenários e criaturas

- A Cripta ganhou estandartes, morcegos e aparições no portão. Na floresta, olhos piscam entre as árvores e mariposas circulam por cima das raízes.
- A aurora atravessa o céu do castelo, as aves planam sobre o deserto e a lava corre pelos canais do vulcão. No acampamento, os peixes, a fumaça, a fogueira e o portal são animados também na galeria.
- Os inimigos reagem ao impacto e ao contato. Os chefes mostram gestos específicos, como o movimento dos fragmentos de gelo, a preparação da Aracne e a abertura das asas de fogo. Há efeitos adicionais em companheiros, criaturas selvagens e invocações.
- A configuração de movimento reduzido estabiliza as novas camadas de ambiente e preserva a indicação dos ataques.

[Detalhes da animação](ANIMATION_PIPELINE.md) · [Quadros amostrados](evidence/0.1.2/motion.json) · [Verificações](evidence/0.1.2/verification.txt) · [Campanha](evidence/0.1.2/playtestchrome.json) · [Encontros](evidence/0.1.2/encounters.json)

As ondas foram iniciadas individualmente. A vitória foi testada com condições controladas. O teste de toque usa emulação em Chrome. A orientação recomendada continua sendo horizontal.

## 0.1.1 · Mapas em pixel art · 12 de dezembro de 2026

Os cinco biomas e o acampamento foram redesenhados na escala dos objetos. A campanha mantém a área ampliada, as colisões e os objetivos. A opção Acampamento clássico fica em Configurações → Vídeo.

[Galeria local](http://127.0.0.1:8753/?mapas=1) · [Antes e depois](mapas.html) · [Evidências](evidence/maps.json)

A galeria abre cada cenário no laboratório com progresso separado e invulnerabilidade nas arenas. A nova composição substitui as faixas espelhadas da versão anterior. Os relatórios de desempenho da 0.1 são históricos.

## Registro da versão 0.1


**Alfa local jogável, 11 de dezembro de 2026.** O recorte mais desenvolvido é a Cripta. A aprovação artística integral, a campanha contínua e o equilíbrio comercial continuam em aberto.

[Abrir instruções](../README.md) · [Jogo em arquivo](../index.html) · [Prévia local](http://127.0.0.1:8753/) · [Laboratório](http://127.0.0.1:8753/?lab=1) · [Comparar capturas](comparativo.html)

## Preservação

A revisão inicial é `e76c34ff5e58a86b226c5244bf969c6e5ca59319`. A pasta irmã mago-x-hordas-original é o snapshot de leitura. O trabalho fica em mago-x-hordas-reforged, branch reforged, com repositório próprio. Ambos estão sem remotos e com push padrão desativado. Nenhuma publicação ou alteração no repositório de origem. Dungeon e skins continuam desativados. O prefixo `mxh_reforged_v1_` isola a edição e o laboratório recebe separação adicional. O progresso clássico permanece separado.

## Situação por fase

| Fase | Entregue | Pendência principal |
| --- | --- | --- |
| Preservação e auditoria | Snapshot, base registrada, levantamento estrutural e testes da base | Rastrear a licença de cada arte herdada antes de distribuir. |
| Mundo | Área delimitada 4× nos cinco biomas, opções 2×, 4×, 6× e 9× no laboratório, câmera em dupla, minimapa, cenário e descobertas | Validar qualquer semente e ampliar variedade de módulos. |
| Cripta | Mago, três espécies em confronto, Rei Cadáver integrado, luz, sombra, feedback, interface e juramento | Revisar o capítulo completo sem atalhos, novas poses e telegrafia individual de cada inimigo. |
| Arquitetura | Novos módulos de mundo, câmera, renderização, animação, IA, combate e depuração | Migrar o estado global e o relógio misto. O HTML ainda contém partes importantes da simulação. |
| Hordas | Lotes e composição adaptativos, desvio e separação espacial | Avaliar cercos e progressão econômica em partidas completas. |
| Combate | Seis reações, passivas de cinco classes, esquiva perfeita, postura, uma relíquia e dois caminhos do cajado | Estender escolhas a outras armas e verificar combinações avançadas. |
| Arte e som | Cinco folhas de personagens com camadas novas sobre a arte existente, objetos, ambientes, efeitos e sons sintetizados | Redesenho completo de personagens, chefes e pets, ambientes próprios em todos os capítulos e revisão auditiva. |
| Interface | Menu, seleção, HUD, arsenal, guia no Códex, configurações, resumo e painel do acampamento | Terminar superfícies antigas, progressão permanente e fluxos de inventário e oficina. |
| Otimização | Canvas com cache e descarte, perfis, benchmarks e testes no Chrome e Edge | Hardware móvel, compatibilidade não Chromium, estabilidade prolongada e memória de GPU. |

## Resultados e decisão

Passaram os 47 verificadores, os mesmos 60 testes de navegador no Chrome e no Edge e 18 verificações adicionais de encontros. Foram avaliados 200 mapas e 4.200 pontos de surgimento. Todas as 45 aberturas simuladas terminaram a primeira onda. A sessão controlada de 125 s terminou sem exceções. O teste da vitória usa dano forçado. O Arqueiro atravessou nove trajetórias horizontais sem dano, sinal para testar outras rotas antes de ajustar a classe.

A comparação com passo fixo registrou cerca de 6 ms no código do loop a 1.000 inimigos. O custo e o heap aumentaram em relação à base. PixiJS reduziu o custo de envio em cargas altas na demonstração isolada, sem vantagem consistente de FPS. Canvas 2D permanece como renderizador. O teste móvel foi emulado.

## Como retomar

1. Ler [auditoria](AUDIT.md), [arquitetura](ARCHITECTURE.md) e [testes](TEST_REPORT.md). Executar `node scripts/verify-all.mjs` na cópia Reforged. Para a prévia, executar `node scripts/serve.cjs 8753` se ainda não estiver ativa.
2. Reproduzir a Cripta no laboratório com Mago, área 4× e semente 761. Conferir colisões e postura. Abrir a edição normal separadamente e completar as ondas 1 a 5 sem atalhos. Instrumentar os intervalos sem alvos e as compras.
3. Seguir o [roteiro de entregas](DEVELOPMENT_ROADMAP.md). A próxima mudança estrutural recomendada é unificar o tempo da simulação antes de ampliar os efeitos de impacto.

## Documentação

[Design](GAME_DESIGN.md) · [Direção de arte](ART_DIRECTION.md) · [Pipeline de animação](ANIMATION_PIPELINE.md) · [Mundo e mapas](WORLD_AND_MAPS.md) · [Combate](COMBAT_SYSTEM.md) · [Hordas](HORDE_DIRECTOR.md) · [Balanceamento](BALANCING.md) · [Desempenho](PERFORMANCE.md) · [Histórico](CHANGELOG.md) · [Procedência dos arquivos](ASSET_LICENSES.md)
