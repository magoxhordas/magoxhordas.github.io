# Acampamento

## Vale da Fogueira

- `collision-map.js` define o mundo em unidades de simulação. A horta e os serviços antigos continuam referenciados na escala de 1.447 × 1.087. A câmera e o mapa usam a extensão de 2.080 × 1.512. O índice espacial e a grade de caminhos usam a mesma geometria.
- `valley.js` guarda os pedidos, favores, recordes e o treino em `valley` no salvamento `mago_hordas_v4`. A carga mantém os vínculos de conversa anteriores. Os prêmios e custos usam o inventário global e o saldo da vila.
- `journal.js` renderiza as telas do diário, do caderno de campo e da casa. `fishing.js` calcula a mira, o movimento do peixe e a física da faixa.
- A tela da pescaria é `fishing-minigame.js`, com estilo em `fishing.css`. `fish-art.js` tem o desenho das dez espécies numa grade de 40 × 26 (quatro quadros de nado) e serve à pesca, ao diário e aos ícones (`gamePixelIconHtml('peixe:truta',48)`). `fishing-view.js` pinta os cartões das águas, a coluna da briga, a vara e a boia. `scripts/verify-pesca.mjs` confere os desenhos e a posição da boia.
- Execute `node scripts/check-village.cjs` para a simulação de trajetos e `node scripts/check-valley.cjs --capture` para o fluxo completo no navegador. `node scripts/check-valley-return.cjs` testa a migração, as campanhas, o correio e os guardas. `node scripts/record-valley.cjs` grava a caminhada da Umbra.

## Vila da Fogueira

- `paths.js` consulta a função de colisão do CampV2 para calcular rotas. O controle manual interrompe a caminhada automática.
- `residents.js` define os postos de trabalho, pontos de encontro, conversas individuais e histórias em grupo.
- `village.js` atualiza a rotina, os deslocamentos e a roda da fogueira enquanto o acampamento está ativo. O vínculo usa a chave `mvh_camp_friends_v1` em SaveSystem. A identificação da última campanha vem do histórico do próprio jogo.
- `village-art.js` compõe personagens, decoração e luz. As folhas de 48 × 56 pixels por quadro são geradas por `scripts/build-residents.cjs`. Cada linha contém oito quadros, em repouso frontal, lateral e de costas, caminhada nas três direções, trabalho e cumprimento.
- `village-ui.js` e `village.css` controlam o mapa, o diálogo, os atalhos e os indicadores. Usam as ações das estações do CampV2.


## collision-map.js

Lista única do que existe no vale. `CampValley.objetos` diz o nome e o pé de cada peça, `BASES` diz a parte sólida desse pé, e tanto o desenho quanto a colisão leem daí. Para mudar uma casa, um poste ou uma árvore de lugar, altere só esta lista.

- Nenhum desenho encosta em outro: lâmpada, planta, recurso, pedra, árvore, casa, ponte e píer têm cada um o seu espaço. `scripts/verify-acampamento.mjs` mede a tinta de cada peça e reprova a que encostar.
- `flora` são as plantas de enfeite. Elas não têm colisão e ficam fora das estradas.
- `estradas` guarda os pontos e a largura de cada caminho; o chão é pintado por essa lista.

- Só a base é sólida. Telhado, copa e arco do portal são apenas desenho, e o herói passa por trás deles.
- Rio e lago bloqueiam; pontes e píer abrem passagem.
- `ninhos` são os lugares onde ficam os pets soltos, e `nodes` são os recursos para coletar.
- Quem carrega um salvamento dentro de um bloqueio volta para `chegada`.

No acampamento, **F2** mostra as bases sólidas por cima da cena.

## valley-scene.js

Junta as peças altas, o herói e os moradores por profundidade, abre a porta de quem se aproxima e deixa translúcida a peça que esconde o herói. `vista()` devolve o retrato do vale usado no mapa. As casas vêm de `assets/camp/casas.png`, gerado por `node scripts/build-casas.cjs` junto com `casas-atlas.js`. Portal, fogueira, lâmpadas, árvores, plantas, recursos, pontes e objetos vêm de `assets/camp/objetos.png`, gerado por `node scripts/build-objetos.cjs` junto com `objetos-atlas.js`; os desenhos estão em `scripts/lib/vila-objetos.cjs` e `scripts/lib/vila-natureza.cjs`.

O chão é pintado uma vez por `assets/source/camp.js`, que coloca a mata da borda com os mesmos pinheiros da folha. O retrato de `vista()` sai sem a chama da fogueira; quem o mostra acende o fogo com `MXLife.fogo`.

## passatempos.js

Banco, caldeirão, bigorna, boneco de treino, alvo, cristal, espantalho e carinho nos pets. As falas de cada classe ficam em `passatempos-falas.js`. O recorde do alvo e a maior série do boneco usam a chave `mvh_camp_passatempos_v1`.

`node scripts/verify-acampamento.mjs` confere se tudo é alcançável a pé, se não há parede invisível, se a água está fechada, se nada ficou grudado ou escondido e se os passatempos funcionam.

## layout-data.js

Dados estaticos de posicionamento do acampamento ficam separados da logica de desenho e gameplay. A primeira extracao e a grade 5x3 da horta, preservando exatamente as coordenadas existentes.

O footprint de colisao do jogador tambem passa a ser propriedade de `collision-map.js`, mantendo os mesmos seis pontos usados anteriormente dentro de `livre()`.

## farming-data.js

Catalogo de sementes, nomes, icones e rotulos da horta. O modulo continua sendo apenas dados puros; o comportamento foi separado em `farming-system.js`.

Os pontos de luz e a posicao do arqueiro tambem foram movidos para `layout-data.js`. As coordenadas e valores permanecem identicos.

## farming-system.js

Contem a implementacao dos canteiros, selecao e troca de sementes, acionamento de `farmAction` e a montagem da horta na tela. O modulo recebe `HORTA`, dados das sementes, estado `S` e os helpers `px`/`dentro` do CampV2, com os mesmos bindings globais de inventario e ferramentas. O solo em descanso e as tabuas vem do cenario (`assets/source/camp.js`); `desenharHorta` troca so a terra de dentro quando o canteiro esta arado, e `camadasDasPlantas` devolve uma camada por fileira, para o heroi passar atras e na frente das plantas.

Save, `farmCells`, `globalInventory`, `selectedSeed`, `activeTool` e `farmAction` nao foram reescritos nem duplicados.

## crop-art.js

Desenho em pixel da terra arada e das cinco culturas, na mesma grade de dois pixels do cenario. Cada planta tem cinco fases (`faseDe` le as ondas ja passadas) e e pintada uma vez por fase, variacao e inclinacao do vento. Para uma cultura nova, acrescente a funcao de pintura e a linha em `CULTURAS`. `scripts/verify-horta.mjs` confere os limites de cada desenho.

## forge-view.js

A bigorna em pixel, usada pelo mapa (`village-art.js`) e pela tela da Oficina, e a cena da forja com fornalha, peça escolhida e marteladas. O estado vem de fora (`pronto`, `falta`, `maximo`); o arquivo só desenha. `scripts/verify-oficina.mjs` confere a grade, os estados e o arquivo de estilo único dos painéis (`src/ui/ledger.css`).

## contracts-ui.js

O Quadro de Contratos e a conversa do Guerreiro usam `contracts.css`. A caixa mora em `#camp2-palco`, mede em % do palco e em `--um`. O mural do mapa é `contract-board-renderer.js`.

## interaction-data.js

Centraliza somente os dados dos onze pontos de interacao (id, coordenadas, raio, rotulo e cor). As acoes reais continuam criadas dentro do CampV2 e sao injetadas no modulo, preservando exatamente os mesmos callbacks.

## pet-system.js

Controla somente o companheiro que acompanha o heroi dentro do acampamento: selecao do pet ativo, estado em `S.pet`, distancia de seguimento, direcao, animacao e desenho. O estado global de captura/selecao, os sprites e a colisao continuam sendo os sistemas reais do jogo e chegam ao modulo por injecao de dependencias.

A ordem de profundidade permanece no `desenhar()` do CampV2, que continua decidindo se o pet aparece antes ou depois do heroi pela coordenada `Y`.

## archer-system.js

Renderiza o arqueiro parado no acampamento, incluindo sombra, direcao do olhar, respiracao e espelhamento do sprite. A posicao continua vindo de `layout-data.js` e o CampV2 continua decidindo a profundidade pela coordenada `Y`.

O `ArqueiroNPC`, seus dialogos e callbacks de interacao permanecem no sistema original; este modulo nao cria nem duplica gameplay do NPC.
