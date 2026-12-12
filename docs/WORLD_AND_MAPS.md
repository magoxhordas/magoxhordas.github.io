# Mundo, câmera e pontos de interesse

## Geometria

A área de referência é o retângulo de movimento definido pelas margens de cada mapa. Para um multiplicador A, cada dimensão útil recebe o fator √A e é arredondada ao pixel. Só depois voltam as margens. O tamanho lógico de tela continua em 640 × 480.

| Capítulo | Antes | Área útil 4× | Mundo com margens |
| --- | --- | --- | --- |
| Cripta | 564 × 216 | 1.128 × 432 | 1.204 × 696 |
| Floresta Assombrada | 564 × 251 | 1.128 × 502 | 1.204 × 731 |
| Castelo Congelado | 564 × 251 | 1.128 × 502 | 1.204 × 731 |
| Deserto Fóssil | 564 × 251 | 1.128 × 502 | 1.204 × 731 |
| Abismo Vulcânico | 544 × 247 | 1.088 × 494 | 1.184 × 727 |

O fator expressa a área delimitada antes de descontar a pegada dos obstáculos, o raio dos atores e os perigos. As faixas de arte sob o HUD não contam como espaço explorável. Para conferir, abra o laboratório, selecione 2×, 4×, 6× ou 9× e ative grade e colisões. Compare com zoom fixo. A área de campanha padrão é 4×.

## Geração e exploração

- O gerador em src/world/atlas.js usa semente 761 por padrão e deslocamento por bioma. Pequenas células distribuem obstáculos. Um corredor inicial, as bordas e âncoras de objetivos ficam reservados. Um novo capítulo reinicia os objetos e o tempo local.
- As posições de objetivos da versão clássica são projetadas no novo retângulo. Eventos usam pontos próximos do grupo. Saiba mais em [Direção das hordas](HORDE_DIRECTOR.md).
- Dentro de 44 unidades, o tesouro entrega 12 moedas, o santuário restaura até 18% da vida máxima de cada participante e a runa apresenta a escolha. Vida cheia preserva o santuário. A dupla compartilha o consumo. Duas esquivas distintas quebram uma ruína.
- O ciclo de uma zona dura 6,8 s. Há 1,6 s de aviso e 0,85 s de perigo. Cada participante sofre no máximo uma ativação por ciclo. A Cripta causa 6% de dano e o Abismo 9%, com piso de 4. Raízes, geada e areia aplicam a mesma lentidão de 1,25 s nesta versão. Eventos suspendem a interação e o modo Chefão remove as zonas e as descobertas.

## Câmera

A simulação mantém posições globais. O ponto em tela é a diferença entre a posição e a origem da câmera multiplicada pelo zoom. A inversa converte clique e toque após normalizar o retângulo CSS. O HUD permanece em coordenadas de tela. A faixa inferior de 56 unidades permite enquadrar o herói sem cobri-lo com o inventário.

A câmera segue o centro dos jogadores vivos, com folga de 24 × 18 unidades em cada eixo, interpolação exponencial e influência de um chefe a menos de 345 unidades. A dupla tem limites de afastamento de 650 e 438 unidades e zoom adaptativo. Reduzir movimento remove a interpolação. O acampamento conserva câmera própria.

## Verificação

O teste scripts/verify-reforged.mjs compara área, repetibilidade, alcance das descobertas por busca em grade, limites de câmera e ida e volta da projeção. O conjunto cobre dez sementes, cinco mapas e quatro escalas. A busca testa uma amostra de caminhos. A geração ainda precisa de uma verificação contínua de conectividade e de uma alternativa automática para qualquer semente futura que falhe.
