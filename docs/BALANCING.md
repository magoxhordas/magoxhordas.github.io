# Balanceamento

## Metas (dezembro de 2026)

O jogo é de partidas repetidas: a força vem da expedição (armas, loja, bênçãos) e o acampamento só empurra. As contas abaixo são conferidas por [verify-balanceamento.mjs](../scripts/verify-balanceamento.mjs).

| Situação | Meta | Medido |
| --- | --- | --- |
| Normal, sem melhorias | cair entre as ondas 8 e 16, quase nunca vencer | mediana na onda 14, nenhuma vitória em 40 partidas |
| Normal, metade da vila | chegar ao Vulcão ou ao Navio | mediana na onda 27, 2 vitórias em 25 |
| Normal, vila completa | vencer perto de 4 em cada 10 | 12 vitórias em 25 |
| Normal, vila completa e mesa posta | vencer perto de 7 em cada 10 | 20 vitórias em 25 |
| Difícil, vila completa e mesa posta | vencer às vezes, com boa mão | mediana na onda 29, 5 vitórias em 25 |
| Fácil, sem melhorias | conhecer a campanha quase toda | mediana na onda 28, 3 vitórias em 15 |
| Vila completa | 30 a 50 expedições para quem coleta | 39 coletando tudo, 50 coletando pela metade, 71 sem coletar nada |

Os números vêm de um robô que joga partidas inteiras no jogo real, com as cinco classes, desviando de 70% dos golpes avisados. Servem para comparar versões, não para prever uma pessoa: quem joga bem vai mais longe.

## Onde mexer

- **Dificuldades:** `DIFF` em `src/ui/menu-codex-system.js`. `enemyLateHp` e `enemyLateDmg` crescem da 6ª onda em diante. `spawnGrow` abre uma vaga a mais na tela a cada tantas ondas, até 24 inimigos.
- **Moedas:** `valorEmMoedas` em `src/world/coins.js`. O valor de cada inimigo cai por onda (`coinWave`) até um piso (`coinFloor`), e a fração é guardada em vez de arredondada para cima.
- **Chefes:** `BOSS_HP_ONDA` em `src/campaign/campaign-system.js`; mini-chefes em `MINI_HP`, em `src/campaign/campaign-objectives.js`. Chefe raro tem mais vida e paga mais (`premio`, em `src/progression/rarity.js`).
- **Vila:** `META_BONUS`, `META_DEGRAUS` e `SAQUE_BASE` em `src/progression/persistent-data.js`. Telas e textos leem da mesma tabela.
- **Mesa:** receitas em `src/camp/cooking.js` e tetos em `LIMITES_DA_MESA`, em `src/camp/meta-progression-system.js`.

## Vila em números

| Parte | Regra |
| --- | --- |
| Força permanente | até perto de +60% de dano, +70 de vida e 26% de redução (teto de 30%, com a defesa do Guerreiro por fora) |
| Preços | sobem em degraus de 1, 2,2, 4, 6,5 e 10 vezes o primeiro nível |
| Saque | 5% por inimigo, até 8% com Sorte na coleta; a loja da partida multiplica, com teto de 12% |
| Horta | trigo 3 ondas, tomate 4, erva 6, cogumelo 8, raiz 10; expansões por 300 e 800 moedas |
| Coleta | volta a cada expedição; cogumelo e raiz, a cada duas |
| Pesca | 8 iscas por expedição, mais 2 por nível da vara |
| Mesa | até +35% de dano, +25% de velocidade, 12% de regeneração por onda e 18% de redução |

## Tempo de luta e elites

- **Relógio:** recarga, efeito com duração e vida de tiro contam `MXTempo.agora()` (`src/core/game-runtime.js`) ou somam o `dt` do quadro. Nunca `performance.now()` nem `Date.now()`: esses andam com o jogo pausado, na loja e na fala do chefe.
- **Elites:** cada mapa tem o seu. Orc de escudo (castelo), ente corrompido (floresta), golem de cristal (neve), escorpião de obsidiana (deserto), cavaleiro demônio (vulcão) e caranguejo de casco (navio). A lista fica em `ELITE_ENEMY_TYPES`, em `src/camp/meta-progression-system.js`, e vale para Ecos, refeições e contratos.

Conferido em `scripts/verify-tempo-de-luta.mjs`.

## Destinos do portal

O destino vale só para a partida aberta pelo portal; pelo menu, é sempre o Castelo. O Modo Chefão não usa destino. A tabela fica em `BIOME_DEFS` (`src/camp/expedition-map.js`), e o cartão da tela lê os mesmos números.

| Destino | Vida dos inimigos | Dano | Ganho | Onde o robô caiu (Normal, metade da vila) |
| --- | --- | --- | --- | --- |
| Ruínas do Castelo | igual | igual | igual | ondas 23, 28 e 30 |
| Aldeia Sitiada | igual, com horda 20% mais rápida | +5% | +10% moedas, trigo e madeira | não medido |
| Floresta Sombria | +15% | +10% | +35% achados, sementes | não medido |
| Pântano Maldito | +20% | +15% | +30% achados, sementes raras 2,5 vezes | não medido |
| Cratera Vulcânica | +35% | +25% | +60% achados, pedra e madeira | ondas 15, 15 e 18 |
| Abismo Eterno | +60% | +45% | +35% moedas, o dobro de achados, sementes raras 2,5 vezes | ondas 5, 5 e 14 |

A missão dos pets volta depois da próxima partida, como a coleta da vila.

## Novidades do acampamento

Conferidas em `scripts/verify-novidades-acampamento.mjs`.

- **Desfazer melhoria (Merlin):** o último nível volta inteiro em materiais. A taxa é de 20 moedas da vila por nível, para trocar de ideia ter custo.
- **Maldições (Merlin):** uma por partida, só na campanha. Cada uma piora um número entre 14% e 55% e paga de 35% a 60% mais achados e de 3 a 5 moedas da vila por onda vencida. Letras Miúdas sorteia duas e paga 110% e 9 moedas.
- **Dupla de pets (Santuário):** os dois precisam do nível 3 e cada um bate com 70% da força, ou seja, 140% de um pet sozinho, mais o golpe em dupla.
- **Provas (Casa de Treino):** o nível 5 de cada habilidade pede a prova dela, vencida uma vez. Quem já tinha o nível 5 não precisa refazer. Nada do treino conta em recorde, conquista, contrato ou refeição.
- **Peixe Celestial (Píer):** o peso do lendário no sorteio começa em 1 e sobe 0,2 por lançamento sem ele, até 13. Perder a luta vale por 20 lançamentos.
- **Contrato da semana:** paga de 320 a 420 moedas, é o mesmo para todo mundo e muda na segunda-feira, à meia-noite UTC.
- **Vingança:** paga de 90 a 260 moedas pelo último chefe que derrubou o jogador, com 35% a mais por morte repetida, até a terceira.
- **Troféus (Fogueira):** só enfeitam. Aparecem para os seis grandes chefes já vencidos.

## Bônus novos do Ferreiro e do Merlin

Conferidos em `scripts/verify-bonus-da-vila.mjs`. O código fica em `src/combat/bonus-da-vila.js`, os números em `META_BONUS` e os preços em `src/camp/workshop.js` e `src/progression/persistent-data.js`. Tudo que tem duração conta o tempo de luta.

| Bônus | Regra |
| --- | --- |
| Arma de Partida | nível 1, arma comum da classe; 2, incomum; 3, escolha entre duas incomuns |
| Bigorna de Viagem | a primeira fusão da partida anda duas raridades; na dupla, vale uma vez para os dois |
| Solado de Ferro | o dash fere com 60%, 90% ou 130% do dano e empurra; chefe sente, mas não sai do lugar |
| Machado e Picareta | +1 madeira ou pedra por ponto do vale, por nível |
| Talismã de Espinhos | devolve 40%, 70% ou 100% do golpe somado ao dano do herói; no chefe, só o dano do herói, a cada 0,6 s |
| Talismã do Trovão | a cada 12, 10 ou 8 acertos, um raio de 60% do dano pula em dois inimigos; espera de 0,9 s |
| Mochila de talismãs | três por partida, entre os cinco |
| Desfazer na Oficina | devolve os materiais do último nível; taxa de 20 moedas da vila por nível |
| Crédito do Mercador | começa a partida com 10, 20 ou 30 moedas |
| Segunda Leitura | troca a divindade uma, duas ou três vezes por partida; Ascensão não se troca |
| Padroeiro | a divindade escolhida pesa 3, 5 ou 8 vezes mais no sorteio |
| Troféu Vivo | +2%, 3% ou 4% de dano por grande chefe vencido, só naquela partida |
| Ecos da Hidra | a Pérola Afogada cai na onda 30 e abre Três Bocas, Maré Cheia e Cabeça Nova |
| Quarto Eco | custa 233 materiais e uma Pérola Afogada |

Modo Chefão e Casa de Treino não usam arma, crédito, Segunda Leitura, Padroeiro nem Troféu Vivo.

As mesmas 25 partidas, com e sem os bônus novos:

| Situação | Sem | Com |
| --- | --- | --- |
| Normal, vila completa | 10 vitórias | 12 vitórias |
| Normal, vila completa e mesa posta | 17 vitórias | 20 vitórias |
| Difícil, vila completa e mesa posta | nenhuma vitória | 5 vitórias |

Com o Quarto Eco e o Três Bocas, a vila completa com mesa venceu 19 em 25, dentro da mesma faixa.

## Amostras antigas

As medições daqui para baixo são de antes do ajuste de dezembro e ficam como histórico.

### Primeira onda no médio

O teste [first-wave.cjs](../scripts/first-wave.cjs) começa com o Mago e alterna A e D ao cruzar dois pontos da Cripta. Usa Shift em intervalos regulares. Depois de entrar em combate, a rotina só envia teclas e lê o estado. Não altera vida, armas, dificuldade ou duração.

| Execução | Duração simulada | Abates | Maior grupo observado nas amostras | Estado final |
| --- | --- | --- | --- | --- |
| [Antes dos lotes condicionais](evidence/first-wave-before.json) | 32,00 s | 15 | 2 | Fim de onda |
| [Com lotes condicionais](evidence/first-wave.json) | 32,01 s | 29 | 3 | Fim de onda |

Os dois percursos terminaram sem derrota. A primeira execução tinha longos trechos com um único alvo ou nenhum. A segunda alternou grupos de dois ou três com intervalos de alívio. O registro captura aproximadamente um ponto a cada dois segundos. Os picos entre amostras podem ser maiores. A geometria tem semente fixa, mas a sequência de combate e os sorteios de recompensas ainda variam. Esses dois casos motivam testes adicionais de renda e XP.

### Catálogo de armas

O script [balance.cjs](../scripts/balance.cjs) abre o jogo, consulta 40 definições comuns e simula intervalos de ataque em 20 s. Calcula dano por segundo a partir de dano e recarga nominal e estima tempo até eliminar um alvo nas ondas 1, 4, 8, 13, 18 e 23. Também calcula contatos teóricos até cair, com base em vida inicial e dano bruto do inimigo. [Planilha de dados em JSON](evidence/balance.json).

| Classe | Quantidade | Menor DPS base | Maior DPS base |
| --- | --- | --- | --- |
| Mago | 8 | 21,3 | 27,4 |
| Guerreiro | 8 | 26,3 | 34,6 |
| Arqueiro | 8 | 22,4 | 28,8 |
| Viking | 8 | 26,9 | 37,3 |
| Necromante | 8 | 11,0 | 30,7 |

Uma amostra de 250 sorteios com reposição e semente 761 apresentou P10 de 19,5 e P90 de 34,6. O indicador omite área, disparos adicionais, acerto, raridades superiores, evolução, armadura, imunidade, sinergias e dano das invocações. O sino do Necromante merece instrumentação de dano indireto antes de qualquer ajuste. O valor de Viking com machados duplos também exige comparação em confronto real.

### 45 aberturas aceleradas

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

### Próxima rodada

Fixar também o gerador de sorteios da campanha em modo de teste. Para cada dificuldade e classe, fazer ao menos 30 partidas com trajetórias distintas. Medir tempo de exposição, dano efetivo por origem, ouro antes de cada loja, opções acessíveis, nível e tempo até o chefe. Separar solo de dupla. Comparar com a mesma política de decisão no snapshot. Ajustar uma variável por execução e registrar sua influência nas escolhas de equipamento.
