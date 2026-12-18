# Balanceamento e limites da amostra

## Primeira onda no médio

O teste [first-wave.cjs](../scripts/first-wave.cjs) começa com o Mago e alterna A e D ao cruzar dois pontos da Cripta. Usa Shift em intervalos regulares. Depois de entrar em combate, a rotina só envia teclas e lê o estado. Não altera vida, armas, dificuldade ou duração.

| Execução | Duração simulada | Abates | Maior grupo observado nas amostras | Estado final |
| --- | --- | --- | --- | --- |
| [Antes dos lotes condicionais](evidence/first-wave-before.json) | 32,00 s | 15 | 2 | Fim de onda |
| [Com lotes condicionais](evidence/first-wave.json) | 32,01 s | 29 | 3 | Fim de onda |

Os dois percursos terminaram sem derrota. A primeira execução tinha longos trechos com um único alvo ou nenhum. A segunda alternou grupos de dois ou três com intervalos de alívio. O registro captura aproximadamente um ponto a cada dois segundos. Os picos entre amostras podem ser maiores. A geometria tem semente fixa, mas a sequência de combate e os sorteios de recompensas ainda variam. Esses dois casos motivam testes adicionais de renda e XP.

## Catálogo de armas

O script [balance.cjs](../scripts/balance.cjs) abre o jogo, consulta 40 definições comuns e simula intervalos de ataque em 20 s. Calcula dano por segundo a partir de dano e recarga nominal e estima tempo até eliminar um alvo nas ondas 1, 4, 8, 13, 18 e 23. Também calcula contatos teóricos até cair, com base em vida inicial e dano bruto do inimigo. [Planilha de dados em JSON](evidence/balance.json).

| Classe | Quantidade | Menor DPS base | Maior DPS base |
| --- | --- | --- | --- |
| Mago | 8 | 21,3 | 27,4 |
| Guerreiro | 8 | 26,3 | 34,6 |
| Arqueiro | 8 | 22,4 | 28,8 |
| Viking | 8 | 26,9 | 37,3 |
| Necromante | 8 | 11,0 | 30,7 |

Uma amostra de 250 sorteios com reposição e semente 761 apresentou P10 de 19,5 e P90 de 34,6. O indicador omite área, disparos adicionais, acerto, raridades superiores, evolução, armadura, imunidade, sinergias e dano das invocações. O sino do Necromante merece instrumentação de dano indireto antes de qualquer ajuste. O valor de Viking com machados duplos também exige comparação em confronto real.

## 45 aberturas aceleradas

[Rotina de classes](../scripts/class-trials.cjs) · [amostras individuais e repetição de controle](evidence/class-trials.json)

O teste parte do jogo real em perfil temporário, passa a simulação a 30 passos por segundo virtual e suprime o desenho. Fixa o tempo de Date.now, a semente do mapa e o gerador Math.random durante a execução síncrona. A rotina alterna a direção e esquiva periodicamente. Não compra equipamentos nem aciona habilidades manuais. As filas de temporizadores assíncronos não avançam normalmente dentro da tarefa única. Por isso a análise é restrita à primeira onda. Os três cenários por classe e dificuldade usam as sementes 42, 761 e 1234. A repetição do Mago no médio, semente 761, coincidiu em todos os campos medidos. Entre execuções completas do roteiro houve pequena variação no DPS do Arqueiro. A repetibilidade total de todas as classes ainda não foi demonstrada.

As 45 execuções chegaram ao estado de fim de onda. Médias da dificuldade média, com 32 segundos de duração.

| Classe | Abates | DPS efetivo | Vida média do inimigo até o abate, em s | Dano recebido | Moedas creditadas |
| --- | --- | --- | --- | --- | --- |
| Mago | 26,3 | 18,9 | 1,2 | 3,2 | 28,3 |
| Guerreiro | 19,3 | 13,7 | 2,9 | 27,0 | 21,3 |
| Arqueiro | 28,7 | 19,7 | 1,1 | 0,0 | 30,7 |
| Viking | 15,7 | 11,3 | 3,0 | 36,5 | 18,0 |
| Necromante | 21,3 | 15,3 | 2,1 | 28,5 | 23,3 |

O Arqueiro atravessou as nove aberturas sem registrar dano. A rota horizontal privilegia alcance e reposicionamento. No difícil, Necromante e Viking sofreram em média 50,8 e 44,7 de dano. No fácil, Arqueiro passou em média 26,9 dos 34 segundos sem inimigos vivos. Há risco de abertura ociosa para ataques à distância e de o menor ritmo de abates reduzir as compras das classes de contato. Testar controle ativo de aproximação, reação a ameaças, habilidades e rotas de tesouro antes de mudar os atributos. A vida média contabiliza apenas inimigos vistos em pelo menos um passo e mortos durante a amostra. O crédito de moedas não mede o saldo disponível após compras.

## Próxima rodada

Fixar também o gerador de sorteios da campanha em modo de teste. Para cada dificuldade e classe, fazer ao menos 30 partidas com trajetórias distintas. Medir tempo de exposição, dano efetivo por origem, ouro antes de cada loja, opções acessíveis, nível e tempo até o chefe. Separar solo de dupla. Comparar com a mesma política de decisão no snapshot. Ajustar uma variável por execução e registrar sua influência nas escolhas de equipamento.
