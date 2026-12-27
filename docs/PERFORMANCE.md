# Desempenho · 11 de dezembro de 2026

**Decisão da alfa** — manter Canvas 2D. O custo adicional da versão nova cabe na janela de 16,67 ms do ensaio de desktop. PixiJS reduziu o tempo de envio em cargas altas no ensaio isolado, mas não demonstrou ganho de quadros sustentado no jogo. Migrar também exigiria validar efeitos, texto, compatibilidade e perda de contexto gráfico.

## Comparação com passo fixo

[script](../scripts/frame-cost.cjs) · [dados de 20 cenários](evidence/frame-cost.json)

Chrome 158.0.8127.108 em modo automatizado, Cripta, Mago, 1.280 × 800 no desktop. A cada quadro do navegador o teste invoca o loop completo uma vez, avança o tempo fornecido em 1/60 s e cancela o agendamento interno para impedir um passo duplo. Cada carga usa 20 aquecimentos e 100 medições. São corredores móveis originados com as mesmas posições relativas e semente 912. Ataque do jogador, dano recebido e reposição normal ficam suspensos para manter a quantidade. Luzes e efeitos padrão continuam habilitados.

Valores em cada célula seguem a ordem **original / Reforged**. A duração do loop na thread principal inclui simulação e envio do desenho. O FPS é a taxa de callbacks observada. O percentil 95 indica o tempo do loop abaixo do qual ficaram 95% dos quadros medidos.

| Inimigos | FPS | Intervalo médio em ms | Loop médio em ms | P95 do loop em ms | Heap JS em MiB |
| --- | --- | --- | --- | --- | --- |
| 50 | 59,4 / 60,0 | 16,83 / 16,67 | 1,56 / 1,92 | 2,3 / 2,4 | 3,83 / 4,27 |
| 100 | 60,0 / 60,0 | 16,68 / 16,66 | 1,86 / 2,33 | 2,4 / 3,0 | 3,99 / 4,51 |
| 250 | 60,0 / 60,0 | 16,67 / 16,67 | 2,72 / 2,95 | 3,6 / 3,5 | 4,10 / 4,62 |
| 500 | 60,0 / 61,9 | 16,66 / 16,14 | 3,55 / 4,13 | 4,2 / 5,3 | 4,28 / 4,80 |
| 1.000 | 60,0 / 60,6 | 16,67 / 16,50 | 5,85 / 6,00 | 7,3 / 7,3 | 4,52 / 5,07 |

O heap de JavaScript foi lido por Runtime.getHeapUsage após coleta de lixo, fora do trecho cronometrado. A medição exclui memória de GPU, texturas decodificadas, processos do navegador e custos assíncronos de composição. As partidas reais limitam a quantidade de inimigos de acordo com a dificuldade e o objetivo.

### Emulação móvel em paisagem

Mesmo processo de teste, tela 844 × 390 e suporte a toque emulado no computador. Estes números não medem bateria, aquecimento nem capacidade de uma GPU de telefone.

| Inimigos | FPS | Loop médio em ms | Heap JS em MiB |
| --- | --- | --- | --- |
| 50 | 61,1 / 62,5 | 1,40 / 1,90 | 3,88 / 4,30 |
| 100 | 60,0 / 61,8 | 1,63 / 2,24 | 4,05 / 4,46 |
| 250 | 60,1 / 60,0 | 2,08 / 2,62 | 4,16 / 4,58 |
| 500 | 60,9 / 60,0 | 3,79 / 3,96 | 4,34 / 4,78 |
| 1.000 | 63,1 / 62,4 | 6,05 / 6,05 | 4,58 / 5,04 |

## Loop livre

[Clássico](evidence/original.json) · [Reforged](evidence/reforged.json) · [script](../scripts/compare.cjs)

Em duas execuções independentes, foram coletados 180 intervalos por carga após 30 quadros de aquecimento. A base ficou em torno de 60 FPS enquanto a execução seguinte variou de 77,9 a 119,3 FPS. A cadência disponível para requestAnimationFrame mudou entre as sessões. Por isso a tabela de passo controlado acima é a referência para o custo de CPU. A amostra livre de 1.000 inimigos teve P95 de 17,5 ms na base e 18,6 ms na nova versão, com P99 de 18,3 e 25,1 ms. Há quadros acima do orçamento de 60 Hz. A contagem de drawImage foi de 1.002 e 1.024 por quadro. A leitura de performance.memory ficou quantizada em 9,54 MiB e foi descartada na avaliação de memória.

## PixiJS experimental

[Script isolado](../scripts/pixi-bench.cjs) · [resultados](evidence/pixi.json)

PixiJS 8.6.6 via WebGL e Canvas 2D usam uma superfície física 1.280 × 960, o mesmo sprite, deslocamento e descarte fora da tela, além de 64 partículas, 32 representações de projéteis e 12 texturas de luz móvel. O ensaio de desenho não executa IA ou colisões. Após 12 aquecimentos foram contados 52 quadros por carga.

| Sprites | Canvas / Pixi em FPS | Envio Canvas / Pixi em ms | drawImage por quadro | Chamadas de desenho WebGL |
| --- | --- | --- | --- | --- |
| 50 | 120 / 120 | 0,163 / 0,252 | 81,7 | 1 |
| 100 | 120 / 120 | 0,254 / 0,215 | 113,5 | 1 |
| 250 | 120 / 120 | 0,294 / 0,246 | 198,3 | 1 |
| 500 | 120 / 120 | 0,410 / 0,313 | 335,5 | 1 |
| 1.000 | 120 / 120 | 0,798 / 0,450 | 622,7 | 1 |

O intervalo médio foi de aproximadamente 8,33 ms. As duas colunas de chamadas medem níveis diferentes da pilha gráfica. Canvas pode agrupar internamente vários drawImage. O ensaio mostra potencial do agrupamento de Pixi com duas texturas. Para decidir uma migração, incluir as folhas reais, efeitos com diferentes modos de composição, custos de upload e medições de memória gráfica em hardware móvel.

## Execução contínua e opções

Em [125 segundos de execução](evidence/endurance.json), a simulação avançou 124,67 s e renderizou 7.482 quadros, média aproximada de 59,9 FPS de parede. Houve 306 abates e no máximo seis inimigos observados simultaneamente. O teste prolonga a onda inicial, equipa dois cajados raros e neutraliza o dano recebido. A finalidade é verificar continuidade, ataques e descarte de efeitos. Esse ensaio não substitui uma sessão longa com chefes.

Baixo, Médio, Alto e Ultra ajustam a quantidade de luzes de projéteis (0, 6, 14, 26), o volume de partículas ambientais, a sombra adicional e a resolução do cache. Limites de 30, 60, 90 e 120 FPS são tetos de apresentação. O modo Livre acompanha o navegador. Verificar consumo em perfis Baixo e Ultra no mesmo dispositivo antes de selecionar um padrão móvel definitivo.

## Alívio das últimas ondas · 22 de dezembro de 2026

Nenhum efeito saiu. O que mudou foi quantas vezes cada um é refeito:

| O que pesava | Como ficou |
| --- | --- |
| A labareda de cada corpo era remontada em todo quadro | Fica pronta numa folha e só troca de forma a cada 70 a 130 ms, no máximo três por quadro ([body-fx.js](../src/rendering/body-fx.js)) |
| Pintar numa folha já usada na tela, o que obriga o navegador a copiá-la | Cada pedido do quadro recebe uma folha limpa |
| Pescoços da Hidra e tentáculos do Kraken calculavam a cor de pontos que seriam cobertos | A cor é calculada uma vez por ponto, com o mesmo resultado ([limbs.js](../src/rendering/limbs.js)) |
| Dois degradês por moeda em todo quadro | Carimbo de uma folha com doze giros ([coins.js](../src/world/coins.js)) |
| A aba Conquistas era refeita a cada golpe, mesmo fechada | Só é refeita aberta, no máximo quatro vezes por segundo |
| Textos da HUD trocavam nós da página e `:has([style])` reavaliava a página inteira | `txtSeMudou` altera só as letras; as duas regras viraram seletores de vizinhança |

Medido no mesmo computador, Chrome sem janela, 1.920 × 1.056, versão publicada / nova. Onda 24 com 22 inimigos em chamas, 40 moedas e o exército do Necromante:

| Situação | Quadros por segundo |
| --- | --- |
| Placa de vídeo ligada | 83 / 118 |
| Sem placa de vídeo | 4 / 31 |
| Processador quatro vezes mais lento | 7 / 14 |
| Hidra, processador quatro vezes mais lento | 28 / 44 |

As três últimas linhas foram medidas com as duas versões rodando ao mesmo tempo. Quarenta segundos de luta e a passagem pelos seis primeiros mapas não acumularam memória. [verify-leveza.mjs](../scripts/verify-leveza.mjs) conta as chamadas e impede que esses custos voltem.

A Arena das Górgonas foi medida do mesmo jeito, com o processador quatro vezes mais lento, em 1.280 × 720 e com 14 inimigos na tela:

| Situação | Quadros por segundo |
| --- | --- |
| Hidra, para comparar | 45 |
| Onda 32, com a plateia | 68 |
| Medusa, primeira fase | 69 a 70, conforme o golpe |
| Medusa, segunda fase | 60 a 70, conforme o golpe |

As duas linhas da Medusa são das lutas sem inimigos comuns, repetindo um golpe por vez; a mais pesada é a obra-prima. A maior parada na troca de fase foi de 38 ms: a folha da segunda fase é aberta na memória quando a vida da Medusa cai abaixo de 75%, e não na hora de aparecer.

As quedas da horda foram medidas no navio, também com o processador quatro vezes mais lento, com 13 inimigos morrendo a cada 240 ms. Com todas as quedas na tela foram 63 quadros por segundo; sem desenhar nenhuma, 67.
