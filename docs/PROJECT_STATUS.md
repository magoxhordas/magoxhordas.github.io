# Mago X Hordas — Reforged · 0.1.1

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
