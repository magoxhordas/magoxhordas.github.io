# Direção das hordas

O módulo src/ai/director.js lê o relógio da onda, abates recentes, inimigos perto dos heróis e dano sofrido. A campanha continua a decidir o objetivo e a dificuldade. O diretor ajusta o intervalo entre entradas e parte da composição.

| Fração da onda | Multiplicador inicial do intervalo |
| --- | --- |
| 0 a 12% | 1,07 |
| 12 a 34% | 0,87 |
| 34 a 54% | 0,72 |
| 54 a 64% | 1,52 |
| 64 a 84% | 0,88 |
| 84 a 100% | 0,69 |

Intervalo maior alivia a pressão. Cada inimigo dentro de 135 unidades contribui para a densidade, junto ao total vivo. Perder vida dá 2,6 s de alívio. Eliminações em sequência aceleram a reposição em até 17 pontos percentuais no fator ajustado. O resultado fica entre 0,6 e 1,92 vezes o intervalo da campanha.

## Entradas em dupla

No médio e difícil, entre 12% e 54% ou entre 64% e 97% do tempo, uma entrada pode trazer dois inimigos juntos. São necessários menos de quatro inimigos vivos, menos de dois próximos, pressão abaixo de 0,3 e ausência de alívio por dano. Aplicam-se o limite de lote da dificuldade e o teto da missão. A onda fácil conserva a quantidade original por lote. Na troca de cenário a primeira amostra de abates vira a referência, evitando acelerar a abertura pelos abates do capítulo anterior.

## Composição e movimento

O trio local varia por bioma. Na Cripta há corredor goblin, orc de escudo e esqueleto arqueiro. A partir da segunda onda o terceiro de cada nove sorteios pode introduzir uma unidade de contenção após os primeiros 18% da onda. A partir da terceira, a próxima posição pode convocar a terceira espécie enquanto houver menos de quatro dela. Em espaço livre, o sétimo sorteio pode aproximar um perseguidor de Magos e Arqueiros. Os demais sorteios usam a composição prévia.

O gerador avalia até 36 candidatos. Prefere distância de 285 unidades, rejeita as posições comuns abaixo de 184 de qualquer participante e evita sólidos. Chefes e invocações têm parâmetros próprios. O último recurso é buscar ponto livre do outro lado do mapa. O teste de 4.200 posições cobre geração normal com um herói. Ainda há situações de câmera aberta em que o surgimento fica visível. A entrada pode ser vista pelo efeito de aparição e por setas na borda.

A separação local consulta nove células de 32 unidades e limita a cinco representantes por célula. Inimigos terrestres elegíveis desviam tangencialmente de obstáculos à frente. Voadores, escavadores e unidades de tiro preservam o comportamento específico. A técnica pode deixar sobreposições em pilhas extremas e não garante caminho ótimo em corredores fechados.

## Ajuste seguinte

Registrar tempo sem alvo, dano recebido, centro de massa e distância do jogador a cada 250 ms em sessões completas. Comparar sementes iguais, com e sem alívio, primeiro em duas classes de mobilidade distinta. Verificar se o começo do capítulo seguinte herda pressão indevida dos abates cumulativos.
