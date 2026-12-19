# Estrutura de codigo (migracao segura)

O jogo nasceu como um unico `index.html` e foi modularizado de forma incremental para nao alterar gameplay nem visual.

## Regra da refatoracao

Cada extracao deve preservar comportamento, ser protegida pelos verificadores existentes e evitar uma reescrita geral do jogo. O `index.html` continua sendo a entrada oficial.

## Dominios extraidos

### Core

- `core/save-system.js`: mecanismo compativel de leitura, escrita, fallback e protecao de dados persistidos.
- `core/input-system.js`: estado central de teclado, escopos prioritarios e fontes virtuais dos controles moveis.
- `core/audio-system.js`: geracao procedural, volumes, mute, troca de temas, fades, musica e efeitos sonoros.

Os contratos e os limites intencionais destes modulos estao descritos em [`core/README.md`](core/README.md).

### Combate

- `combat/status-effects.js`: elementos, duracoes, lentidao, congelamento e ticks de dano continuo.
- `combat/damage-system.js`: pipeline compartilhado de dano, defesa, revive e morte.
- `combat/combat-system.js`: cura, recuo e efeitos de acerto especificos das classes.

Esses modulos nao criam estado paralelo e mantem os wrappers globais usados pelo jogo atual. Os contratos e os limites desta fase estao descritos em [`combat/README.md`](combat/README.md).

### Armas

- `weapons/weapon-data.js`: catalogo canonico das 32 armas de classe e seus cinco estagios de raridade.
- `weapons/weapon-system.js`: despacho e comportamento dos ataques, com dependencias de combate injetadas.
- `weapons/projectile-system.js`: inicializacao e atualizacao dos projeteis de armas e flechas.

Os valores, cooldowns, elementos, efeitos e wrappers globais foram preservados. O desenho e a colisao final continuam no loop legado nesta etapa. Os contratos estao descritos em [`weapons/README.md`](weapons/README.md).

### Bênçãos

- `blessings/blessing-data.js`: catálogo canônico de 15 patronos do Véu, 75 bênçãos, cinco raridades e 30 Ascensões.
- `blessings/blessing-system.js`: aplicação e ganchos de runtime das bênçãos, incluindo ofertas sem repetição.

Dados e execução agora possuem fronteira explícita, mantendo os contratos globais existentes. O palco e os efeitos de combate ficam em `blessings/veil-stage.js`. Consulte [`blessings/README.md`](blessings/README.md).

### Loja

- `shop/shop-data.js`: 32 buffs de classe, oito itens universais e três poções.
- `shop/shop-system.js`: efeitos, ofertas, preços, raridades, P1/P2, proteção contra repetição e compras.

A marcação e o CSS permanecem intactos. Os contratos e limites estão descritos em [`shop/README.md`](shop/README.md).

### Campanha, ondas e chefes

- `campaign/chapter-data.js`: configuração canônica dos cinco capítulos e biomas.
- `campaign/campaign-system.js`: progressão, transições, ondas e escalonamento dos chefes.
- `campaign/boss-data.js`: catálogo do Modo Chefão e suas arenas.
- `campaign/boss-rush-system.js`: execução isolada do Modo Chefão e telas de vitória.
- `campaign/boss-system.js`: comportamento e desenho individual dos chefes.

A campanha mantém os marcos 1/6/11/16/21, os chefes 5/10/15/20/25 e a conclusão após o Balrog. Consulte [`campaign/README.md`](campaign/README.md).

### Masmorra

- `dungeon/dungeon-system.js`: geração, salas, inimigos, chefes, equipamentos, relíquias, recompensas, progressão, controles e transições do modo Masmorra.

O módulo preserva `window.DNG`, `window.startDungeonMode`, os catálogos consumidos pelo Códex e a persistência do Bosque da Fenda. Consulte [`dungeon/README.md`](dungeon/README.md).

### Interface

- `ui/menu-codex-system.js`: seleção, roteamento de telas, inventário da loja e Códex.
- `ui/campaign-overlays.js`: anúncios de onda, avisos de chefes e overlay de nevasca.
- `ui/settings-system.js`: áudio, controles, ataque, resolução e skins.

A marcação continua no `index.html` e o CSS base fica em [`styles/`](styles/README.md); os módulos mantêm os mesmos nomes globais e os mesmos pontos de carregamento. Consulte [`ui/README.md`](ui/README.md).

### Acampamento

- `camp/collision-map.js`: dados dos colliders e footprint do personagem no acampamento.
- `camp/layout-data.js`: dados estaticos de layout do acampamento (horta, luzes e posicao do arqueiro).
- `camp/farming-data.js`: catalogo puro de sementes, nomes, icones e rotulos de acao.
- `camp/crop-art.js`: desenho da terra arada e das cinco culturas, fase por fase.
- `camp/fish-art.js` e `camp/fishing-view.js`: desenho dos peixes e da tela de pesca (`camp/fishing.css`).
- `camp/forge-view.js`: a bigorna e a cena da forja, no mapa e na Oficina.
- `ui/ledger.css`: estilo único da Oficina, do Merlin e da Mochila; `camp/contracts.css`: Quadro de Contratos.
- `camp/farming-system.js`: regras dos canteiros, troca/uso de sementes e renderizacao das culturas, com estado local do CampV2 injetado.
- `camp/interaction-data.js`: geometria, texto e cor dos pontos de interacao; callbacks continuam injetados pelo CampV2.
- `camp/environment-renderer.js`: agua, fogueira, luzes, vagalumes e portal, preservando desenho e timings.
- `camp/pet-system.js`: movimento e desenho do companheiro no acampamento, usando o mesmo `S.pet` e os estados globais existentes.
- `camp/archer-system.js`: renderer do arqueiro do acampamento; dialogos e interacao continuam no `ArqueiroNPC` original.

O acampamento jogável (`CampV2`), o arqueiro, a cozinha e a pesca saíram do `index.html` e estão listados abaixo, em "Código que morava no index.html".

## Código que morava no index.html

O `index.html` agora só monta a página: marcação das telas, a ordem dos estilos e a ordem dos scripts. O CSS e os 29 blocos de JavaScript que ficavam dentro dele foram separados em arquivos, sem reescrever nada. São scripts clássicos que compartilham as mesmas variáveis globais (`state`, `player`, `enemies`, `wave`…), por isso **a ordem das tags no `index.html` é a ordem de execução** e não pode ser trocada à toa. A lista completa, na ordem de carga, está em [`../scripts/lib/index-split.json`](../scripts/lib/index-split.json).

| Pasta | Arquivos |
| --- | --- |
| `core/` | `nova-tentativa` (arquivo recusado pelo servidor é pedido de novo; precisa ser o primeiro script da página), `update-check` (aviso de versão nova), `feature-flags` (recursos ligados/desligados), `event-bus`, `game-runtime` (relógio e pausa ao perder o foco), `canvas-manager`, `scene-manager`, `object-pool`, `spatial-hash`, `game-state` (canvas e estado central da partida), `game-flow` (menu, pausa e retomada), `game-loop`, `game-session` (início e fim da partida), `campaign-input` (teclas da campanha), `boot` (inicialização), `audio-hooks` (sons ligados aos eventos), `responsive-canvas` (tamanho da tela e supersampling), `touch-controls` (controles de toque) |
| `player/` | `dash`, `player` (classe `Player`) |
| `classes/` | `class-defs` (`CLASS_DEFS`), `hero-sprites`, `hero-visuals` (skins, retratos e efeitos de ataque), `necromancer/necromancer-summons`, `necromancer/bone-totem-fx` (desenho do totem) |
| `enemies/` | `enemy` (classe `Enemy`), `spawn`, `enemy-projectiles`, `enemy-sprites`, `biome-enemy-sprites` |
| `bosses/` | `boss-state`, `boss-orc`, `boss-skeleton`, `boss-spider` |
| `combat/` | `melee-anim`, `campaign-damage`, `projectile`, `fire-patches`, `class-combat`, `collision` |
| `weapons/` | `campaign-weapons`, `weapon-inventory`, `weapon-effects`, `class-attacks`, `weapon-projectiles` |
| `world/` | `arena-collision` (limites e corpos do cenário), `coins`, `structures` (estruturas de defesa) |
| `rendering/` | `screen-shake`, `pixel-draw`, `palettes`, `sprite-renderer`, `backgrounds`, `particles`, `pixel-fx` (formas de efeito em blocos), `body-fx` (golpe, gelo, fogo, teia e os outros estados no corpo), `status-fx`, `ambient-particles` |
| `ui/` | `char-select`, `main-menu`, `main-menu-stars`, `menu-hero`, `hud-update`, `ability-hud`, `hp-bars`, `coin-fly`, `wave-countdown`, `duplo-clique`, `mini-mapa` |
| `campaign/` | `temple`, `boss-modifiers-setup`, `tremor-fx` |
| `blessings/` | `blessing-runtime` (oferta, HUD e efeitos das bênçãos na partida) |
| `progression/` | `persistent-data` (inventário e progresso salvos), `rarity`, `item-defs`, `level-up` |
| `pets/` | `companions` (pets, santuário e encontros), `pet-sprites` |
| `camp/` | `hub` (acampamento clássico), `cooking`, `workshop`, `expedition-map`, `hub-farm`, `meta-shop`, `fishing-minigame`, `contracts-setup`, `archer-npc`, `camp-v2` (acampamento jogável), `camp-v2.css`, `cook-minigame`, `camp-url-entry` |
| `dungeon/` | `biomes`, `shadow-ally`, `shadow-upgrades`, `crafting-data`, `shadow-system`, `crafting`, `extraction`, `dungeon-sprites` |
| `styles/` | as 22 camadas do CSS base, numeradas na ordem em que se sobrepõem ([`styles/README.md`](styles/README.md)) |

### Regras para mexer daqui em diante

- Código novo vai para um arquivo em `src/`, carregado com `<script src>` ou `<link rel="stylesheet">`. `scripts/verify-index-split.mjs` falha se voltar a existir `<script>` ou `<style>` com código dentro do `index.html`.
- A arena ocupa a janela inteira, então a largura e a altura visíveis mudam de uma tela para outra. Use `W` e `H` (ou `MXView.w` e `MXView.h`), nunca 640 e 480 fixos. Quem mede é `MXView.medir`, em `camera/controller.js`; `core/responsive-canvas.js` aplica, e `scripts/verify-tela-cheia.mjs` confere.
- Antes de publicar, rode `node scripts/marcar-versao.mjs`. Ele põe em cada `.js` e `.css` do `index.html` a marca do conteúdo (`?v=1a2b3c4d`), e o navegador do jogador baixa só o que mudou. `scripts/verify-versao-dos-arquivos.mjs` falha se alguma marca estiver velha. Arquivo carregado durante o jogo usa `'?v='+MXBuild`. O aviso de versão nova fica em `core/update-check.js`.
- Uma função só pode ser **chamada durante o carregamento** se o arquivo dela vier antes. Chamadas feitas depois (num clique ou num quadro do jogo) funcionam em qualquer ordem.
- Dois scripts clássicos não podem declarar o mesmo nome com `let`, `const` ou `class`; o verificador confere isso.
- Caminhos em `url()` dentro de um `.css` partem da pasta do próprio `.css` (por isso `styles/` usa `../../assets/…`).
- Os verificadores leem o código com `readGameHtml()` de [`../scripts/lib/game-html.cjs`](../scripts/lib/game-html.cjs), que devolve o `index.html` com esses arquivos de volta no lugar. Assim as checagens de conteúdo valem esteja o código onde estiver.

O inventário dos contratos globais está em [`../docs/global-inventory.md`](../docs/global-inventory.md), e o histórico da modularização em [`../docs/refactor-final-report.md`](../docs/refactor-final-report.md).

## Verificação geral

`node scripts/verify-all.mjs` executa, em ordem determinística, todos os verificadores especializados do pacote oficial.
