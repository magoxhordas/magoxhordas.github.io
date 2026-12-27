# Arquitetura da edição local

A entrada é index.html com scripts clássicos e imagens relativas. O jogo funciona sem empacotador ou instalação de bibliotecas em tempo de execução. As dependências de captura e análise estão separadas. O servidor de prévia usa Node e escuta apenas em 127.0.0.1. Ele expõe a entrada, os scripts do jogo e as imagens permitidas. Os relatórios podem ser abertos na pasta docs.

| Componente | Responsabilidade |
| --- | --- |
| src/core/save-system.js | Conversão de chaves lógicas em físicas, manifesto, cópia de dados inválidos e recuperação. |
| src/world/atlas.js | Área, limites, origem, aleatoriedade, perfis gráficos e colocação de objetos. |
| src/world/expedition.js | Entrada de capítulo, zonas, escolhas, companheiro e ligação entre simulação e câmera. |
| src/camera/controller.js | Projeção, inversão, visibilidade, enquadramento e restrição de distância. |
| src/ai/director.js | Pressão da horda, lotes, composição, busca de posições e separação local. |
| src/combat/resonance.js | Estado da partida, marcas, reações, postura, relíquia e evolução do cajado. |
| src/animation/controller.js | Estados de personagem, passo por distância, alternância dos golpes e desenho do quadro escolhido. |
| src/rendering/scene.js | Textura de terreno, iluminação, objetos, surgimento, morte, sinais e minimapa. |
| src/ui/reforged.js e .css | Identidade, resumo do grupo, controles de vídeo, guia de reações e ativação do laboratório. |
| src/debug/ | Ferramentas opcionais, catálogo de prévias, grade, corpos, geração de encontros e leitura de métricas. |

## Nomes compartilhados

Um `const`, `let` ou `class` no topo de um script vale para todos os outros pelo nome, mas não aparece em `globalThis`. Quem lê por `g.Nome` só acha o que foi publicado com `globalThis.Nome=Nome`, como `Audio` e `GameSettings`. O `?.` esconde a falta: foi assim que os sons dos chefes ficaram mudos. `scripts/verify-nomes-soltos.mjs` confere isso em todos os arquivos.

## Ciclo de vida

1. O carregamento cria o adaptador de saves, as definições do jogo, os módulos e os controles. No início de uma partida, MXRun.start limpa as estatísticas transitórias. MXRun.enter configura um bioma uma única vez por troca, posiciona a equipe e centraliza a câmera.
2. Enquanto o estado permite jogar, o relógio avança em segundos com teto de 50 ms por atualização. Os objetivos e eventos podem interromper o quadro. MXRun.tick calcula pressão e zonas. Seguimos com jogadores, invocações, IA, separação, projéteis, chefes e colisões. MXRun.after aplica descobertas e atualiza animação e câmera.
3. MXScene.frame controla a cadência de desenho. A resolução simulada, dano e raio de contato independem de perfil gráfico. Terreno em cache, camadas de solo, entidades ordenadas, efeitos, HUD em tela e controles HTML compartilham o mesmo quadro.
4. O resumo usa o adaptador RunStats. Objetos do mapa não são gravados como progresso permanente. O acampamento permanece separado e acessa o mesmo progresso da edição.

## Persistência e proteção

As chaves físicas começam por `mxh_reforged_v2_`. No laboratório começam por `mxh_reforged_v2_lab_`. O progresso guardado com o prefixo antigo (`mxh_reforged_v1_`) é trazido uma única vez, na primeira abertura; o selo e a conferência estão em [SEGURANCA.md](SEGURANCA.md). O manifesto e as cópias de recuperação seguem essa regra. O diálogo do arqueiro passou pelo mesmo adaptador. Não há importação do save clássico. Testes criam sentinelas em um perfil temporário, conferem sua integridade e recarregam as configurações. Protocolo, host, porta e perfil do navegador influenciam qual progresso fica disponível. Use sempre a mesma forma de abrir.

O snapshot e o projeto novo têm repositórios locais separados, sem remotos e com push.default definido como nothing. O branch de trabalho é reforged. O original deve permanecer disponível apenas para leitura. Os scripts de comparação gravam sempre nesta cópia.

## O index.html

O `index.html` não tem mais código dentro: só a marcação das telas e as tags que carregam os estilos (`src/styles/` e os CSS de cada sistema) e os scripts (`src/**`). `Player`, `Enemy`, o estado da partida, o loop, as colisões, o input móvel e o acampamento estão em arquivos próprios. A lista de pastas e arquivos está no [mapa de módulos](../src/README.md), e a ordem de carga em [`scripts/lib/index-split.json`](../scripts/lib/index-split.json).

Os scripts continuam clássicos e compartilham globais, então a ordem das tags é a ordem de execução. `node scripts/verify-index-split.mjs` confere que nada voltou a ficar inline, que cada arquivo existe e carrega uma vez na ordem do manifesto, que a sintaxe é válida, que não há `let`/`const`/`class` repetido entre arquivos e que os caminhos de `url()` existem. Os demais verificadores leem o código pelo `readGameHtml()` de `scripts/lib/game-html.cjs`.

## Próximas extrações

As peças ainda conversam por globais compartilhadas (`state`, `player`, `enemies`, `wave`…). O próximo passo é trocar uma fronteira por vez por contratos explícitos, começando pelas colisões repetidas de chefes e pela injeção do relógio. Preservar as APIs e manter os testes de tela e os verificadores de contrato.
