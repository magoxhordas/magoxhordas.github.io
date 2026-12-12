# Mago X Hordas — Reforged · 0.1.3

## 0.1.3 · Gestos de combate e acampamento · 12 de dezembro de 2026

[Cinco classes](evidence/0.1.3/classes.gif) · [Seis chefes](evidence/0.1.3/chefes.gif) · [Combate na Cripta](evidence/0.1.3/combate.gif) · [Mochila](evidence/0.1.3/mochila.jpg) · [Oficina](evidence/0.1.3/oficina.jpg) · [Merlin](evidence/0.1.3/merlin.jpg)

Entre no **Acampamento** pelo menu. Os atalhos no canto inferior direito abrem a mochila, a oficina e Merlin. Também é possível andar até a construção e usar **E**. A tecla **I** abre a mochila e pausa uma expedição em andamento. Use **Esc** para voltar.

A mochila mostra 33 tipos de recursos e permite buscar por nome, filtrar o estoque e escolher uma semente. A oficina e Merlin mostram os materiais disponíveis, os custos e os efeitos de cada nível. Os estandartes das duas tendas se iluminam conforme as compras.

### O que mudou no acampamento

- A mochila reúne cinco colheitas, cinco sementes, madeira, pedra, seis materiais de missões, dez peixes e cinco artefatos. A lista de usos considera o estoque compartilhado, a próxima melhoria e os descontos da cozinha.
- A oficina salva imediatamente. A reabertura volta a Ferramentas. O Talismã de Gelo agora tem 20% de chance nos acertos que aplicam o efeito de classe a inimigos comuns. Os três níveis congelam por 0,50 s, 0,75 s e 1 s, preservando imunidades. Os outros talismãs descrevem o dano e a redução já aplicados na expedição.
- Merlin mostra o avanço da árvore e o limite de três Ecos ativos. Ao encontrar um artefato novo, a próxima conversa abre a aba Ecos. A seleção e o desbloqueio usam os registros existentes.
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
