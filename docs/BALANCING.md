# Balanceamento

## Metas (dezembro de 2026)

O jogo é de partidas repetidas: a força vem da expedição (armas, loja, bênçãos) e o acampamento só empurra. As contas abaixo são conferidas por [verify-balanceamento.mjs](../scripts/verify-balanceamento.mjs).

| Situação | Meta | Medido |
| --- | --- | --- |
| Normal, sem melhorias | cair entre as ondas 10 e 20, quase nunca vencer | mediana entre as ondas 14 e 18 em três medições, nenhuma vitória em 75 partidas |
| Normal, metade da vila | chegar ao Vulcão ou ao Navio | mediana na onda 29, 3 vitórias em 20 |
| Normal, vila completa | vencer perto de 3 em cada 10 | mediana na onda 34, 8 vitórias em 30 |
| Normal, vila completa e mesa posta | vencer perto de 5 em cada 10 | 14 vitórias em 25 |
| Normal, com tudo (vila, mesa, sete Ecos e os três amuletos mais fortes juntos) | vencer de 7 a 8 em cada 10; daqui em diante o desafio é o Difícil | 16 vitórias em 20 |
| Difícil, vila completa e mesa posta | vencer às vezes, com boa mão | mediana na onda 31, 3 vitórias em 20 |
| Difícil, com tudo | perto de 4 em cada 10 | 6 vitórias em 15 |
| Fácil, sem melhorias | conhecer a campanha quase toda | mediana na onda 28, 1 vitória em 15 |
| Vila completa | 30 a 50 expedições para quem coleta | 40 coletando tudo, 52 coletando pela metade, 77 sem coletar nada |

Tudo foi medido de novo em 27 de dezembro, com as 35 ondas, as ults, os amuletos, os sete Ecos e as armadilhas do chão. A primeira linha pedia de 8 a 16 quando a campanha tinha 30 ondas e nenhuma ult; a meta subiu junto com o tamanho da campanha.

### A revisão de 27 de dezembro

| O que estava fora | Antes | Depois | Efeito medido |
| --- | --- | --- | --- |
| Missão ou chefe em aberto fazia a horda nascer e pagar para sempre | moeda, experiência e material sem limite | depois de 90 s (150 s em onda de chefe) quem nasce não paga nada e vem 1,5 vez mais devagar | só passa do prazo quem fica preso numa missão, como nas ondas 29 e 34 |
| Mago congelava de novo no mesmo instante do degelo | sem pausa | 2,5 s só lento antes de poder congelar outra vez | com vila, mesa ou tudo: de 83% para 53% de vitórias |
| Bala do Pistoleiro Afogado | 13 + 1,5 por onda | 10 + 1,1 por onda | era 70% do dano que Guerreiro e Viking levavam no Navio |
| Três primeiras ondas da Grécia mais fáceis que o Navio | — | hoplita, carpideira e minotauro com 20% a mais de vida e perto de 28% a mais de dano; Cria de Argos com 17% a mais de vida e 10% a menos de dano | a dificuldade volta a subir da onda 30 em diante |
| Ídolos da onda 34 | 1.900 de vida | 1.700 | compensa a horda mais forte em volta |
| Exército do Necromante contra chefe | 100% | 120% | ele levava 47 a 54 s nos chefes finais, contra 20 a 40 s dos outros |
| Cura do Grito de Guerra (Viking) | até 5% da vida por segundo | até 4% | com vila, mesa ou tudo: de 10 em 15 para 6 em 15 |
| Dente, Bolso e Bigorna | 0,6% por morte, até 1,2% por segundo; 20% do golpe; 25% a menos | 0,5% até 1%; 15%; 20% | juntos levavam a vila completa de 43% para 75% de vitórias |
| Metas dos contratos de contagem | 80 abates, 3 elites, combo 40 | 200 abates, 40 elites, combo 100 | saíam até a onda 3; os prêmios não mudaram |

**Os cinco heróis**, com vila completa, mesa ou tudo, em 15 partidas cada: Arqueiro 10 vitórias, Mago 8, Guerreiro 7, Necromante 7 e Viking 6. Sem melhoria nenhuma o Viking é o que vai mais longe (perto da onda 27, contra 10 a 20 dos outros): é o herói mais fácil para começar.

**Conferido e mantido:** preços e degraus da vila, saque, horta, coleta, mesa, loja da partida, valor das moedas, vida e duração dos chefes e mini-chefes, ults, Ecos, Runas, destinos do portal e prêmios dos contratos.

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
- **Elites:** cada mapa tem o seu. Orc de escudo (castelo), ente corrompido (floresta), golem de cristal (neve), escorpião de obsidiana (deserto), cavaleiro demônio (vulcão) caranguejo de casco (navio) e minotauro (arena). A lista fica em `ELITE_ENEMY_TYPES`, em `src/camp/meta-progression-system.js`, e vale para Ecos, refeições e contratos.

Conferido em `scripts/verify-tempo-de-luta.mjs`.

## Destinos do portal

O destino vale só para a partida aberta pelo portal; pelo menu, é sempre o Castelo. O Modo Chefão não usa destino. A tabela fica em `BIOME_DEFS` (`src/camp/expedition-map.js`), e o cartão da tela lê os mesmos números.

| Destino | Vida dos inimigos | Dano | Ganho | Onde o robô caiu (Normal, metade da vila) |
| --- | --- | --- | --- | --- |
| Ruínas do Castelo | igual | igual | igual | ondas 23, 28 e 30 |
| Aldeia Sitiada | igual, com horda 20% mais rápida | +5% | +10% moedas, trigo e madeira | mediana na 27 |
| Floresta Sombria | +15% | +10% | +35% achados, sementes | mediana na 29 |
| Pântano Maldito | +20% | +15% | +30% achados, sementes raras 2,5 vezes | mediana na 28 |
| Cratera Vulcânica | +35% | +25% | +60% achados, pedra e madeira | mediana na 26 |
| Abismo Eterno | +60% | +45% | +35% moedas, o dobro de achados, sementes raras 2,5 vezes | mediana na 20 |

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
- **Troféus (Fogueira):** só enfeitam. Aparecem para os sete grandes chefes já vencidos.

## Bônus novos do Ferreiro e do Merlin

Conferidos em `scripts/verify-bonus-da-vila.mjs`. O código fica em `src/combat/bonus-da-vila.js`, os números em `META_BONUS` e os preços em `src/camp/workshop.js` e `src/progression/persistent-data.js`. Tudo que tem duração conta o tempo de luta.

| Bônus | Regra |
| --- | --- |
| Arma de Partida | nível 1, arma comum da classe; 2, incomum; 3, escolha entre duas incomuns |
| Bigorna de Viagem | a primeira fusão da partida anda duas raridades; na dupla, vale uma vez para os dois |
| Solado de Ferro | o dash fere com 60%, 90% ou 130% do dano e empurra; chefe sente, mas não sai do lugar |
| Machado e Picareta | +1 madeira ou pedra por ponto do vale, por nível |
| Runa de Espinhos | devolve 40%, 70% ou 100% do golpe somado ao dano do herói; no chefe, só o dano do herói, a cada 0,6 s |
| Runa do Trovão | a cada 12, 10 ou 8 acertos, um raio de 60% do dano pula em dois inimigos; espera de 0,9 s |
| Mochila de runas (antigos talismãs) | três por partida, entre os cinco |
| Desfazer na Oficina | devolve os materiais do último nível; taxa de 20 moedas da vila por nível |
| Crédito do Mercador | começa a partida com 10, 20 ou 30 moedas |
| Segunda Leitura | troca a divindade uma, duas ou três vezes por partida; Ascensão não se troca |
| Padroeiro | a divindade escolhida pesa 3, 5 ou 8 vezes mais no sorteio |
| Troféu Vivo | +2%, 3% ou 4% de dano por grande chefe vencido, só naquela partida |
| Ecos da Hidra | a Pérola Afogada cai na onda 30 e abre Três Bocas, Maré Cheia e Cabeça Nova |
| Ecos da Medusa | a Escama da Górgona cai na onda 35 e abre Olhar de Pedra (1 inimigo comum vira pedra por 1,7 s a cada 9 s), Cabelo Vivo (bote de 70% do dano a cada 3 s) e Troca de Pele (abaixo de metade da vida, 1,5 s sem ser atingido, uma vez por onda) |

Modo Chefão e Casa de Treino não usam arma, crédito, Segunda Leitura, Padroeiro nem Troféu Vivo.

As mesmas 25 partidas, com e sem os bônus novos:

| Situação | Sem | Com |
| --- | --- | --- |
| Normal, vila completa | 10 vitórias | 12 vitórias |
| Normal, vila completa e mesa posta | 17 vitórias | 20 vitórias |
| Difícil, vila completa e mesa posta | nenhuma vitória | 5 vitórias |

## Um Eco por chefe

Cada um dos sete grandes chefes tem três Ecos e só um deles vale por vez, então até sete valem juntos. Antes cabiam três quaisquer, ou quatro com a melhoria Quarto Eco, que saiu; quem a tinha recebeu os materiais de volta. Para a soma não subir, cada Eco de número rende cerca de três quartos do que rendia. Os valores ficam em `FORCA_DO_ECO`, em `src/camp/meta-progression-system.js`.

As mesmas 25 partidas, normal e vila completa:

| Ecos ativos | Sem mesa | Com mesa |
| --- | --- | --- |
| três, força antiga | 11 vitórias | 16 vitórias |
| quatro, força antiga | não medido | 19 vitórias |
| seis, força nova | 13 vitórias | 17 vitórias |

## Arena das Górgonas (ondas 31 a 35)

Nas 80 partidas com a vila completa da tabela de metas, 51 passaram da Hidra, 40 chegaram à Medusa e 29 venceram. A Quimera durou de 7 a 61 s, com 20 s no meio da lista, e a Medusa, de 12 a 57 s, com 30 s no meio, contando as duas fases. Com a Medusa anterior foram 51, 42 e 34, e ela durava 28 s no meio da lista. O robô destas partidas aprendeu só o básico dos golpes novos: parar quando ela olha, correr para trás de uma pedra e sair pela fresta do anel.

A Medusa usa cada um dos cinco golpes da fase uma vez antes de repetir. O martelo só sai para quem está colado nela, e na fúria ficar perto apenas adianta o abraço.

| Ajuste | Antes | Depois | Motivo |
| --- | --- | --- | --- |
| Raio da Cria de Argos | até três toques com 72% do dano | o primeiro com 72%, os outros com 24% | sozinho, tirava de 70% a 80% da vida perdida na arena |
| Vida da Quimera | 13.500 | 24.000 | caía em 6 a 13 s |
| Vida da Medusa | 14.718 | 41.209 | caía em 12 a 21 s |
| Ídolos da onda 34 | 2.300 de vida, 16% do herói por olhar | 1.700 de vida (1.900 até a revisão), 12% por olhar, e cada um quebrado devolve 12% da vida | era a onda que mais encerrava partidas |

A Medusa se transforma na metade da vida e não pode ser morta antes disso: um golpe grande demais na primeira fase só adianta a segunda.

## As ults

Cada herói tem uma ult: **R** no teclado (Shift direito para o Jogador 2, as duas trocáveis em Configurações > Controles) e um botão ao lado do Dash no celular. Os números ficam em `CFG`, no alto de `src/combat/ult.js`.

**Como carrega.** A campanha começa com 25%. O resto vem de lutar:

| De onde vem | Quanto rende |
| --- | --- |
| Limpar uma onda inteira | perto de 34%, na onda 2 ou na 32 |
| Elite | 2,4 vezes um inimigo comum |
| Vida tirada de chefe | 55% pela barra inteira |
| Levar dano | 20% por uma barra de vida perdida |
| Esquivar no instante do golpe | 3% |

- A barra sobe no máximo 1,9% por segundo: são 53 segundos, no mínimo, entre uma ult e outra. O que passa disso espera numa fila pequena (16%).
- Inimigo morto pela própria ult não recarrega a ult.
- Se a onda acaba no meio, o que faltava volta para a barra (até 70%).
- O Modo Chefão começa com 45%, porque não tem horda. No treino da vila a barra enche sozinha em poucos segundos.

**O que cada uma faz.** A força é contada em segundos do dano do herói, com as armas que ele tem, e por isso acompanha a partida.

| Herói | Ult | Efeito | Teto por uso em chefe |
| --- | --- | --- | --- |
| Guerreiro | Maré de Espadas | três ondas de espadas em chamas, 1,6 s de dano cada, e deixa queimando | 8% da vida |
| Viking | Sangue de Gigante | 12 s maior, com +50% de vida, +22% de defesa, +25% de crítico e +50% de velocidade de ataque | não tem: ele bate com as armas |
| Mago | Inverno Inteiro | bola de gelo, 6,4 s de dano no meio; congela de 3 a 8 inimigos e atrasa os outros | 8% da vida |
| Arqueiro | Três Ventanias | três flechas que atravessam a linha toda, 2,3 s de dano cada | 9% da vida |
| Necromante | Último Derrotado | o último chefe ou mini-chefe vencido luta ao lado dele por 10 s | 10% da vida |

Contra inimigo comum, cada golpe tira pelo menos 22% da vida (11% de elite), para a ult nunca parecer fraca em herói sem arma boa. Chefe não congela. O último chefe vencido fica guardado de uma partida para a outra. O Verme Devorador e a Hidra não podem ser invocados, por causa do tamanho: quem vence um deles continua com o chefe anterior.

**Medido** com o robô de sempre, nas mesmas partidas com e sem ult:

| Situação | Sem ult | Com ult |
| --- | --- | --- |
| Vila completa | 6 vitórias em 30, mediana na onda 33 | 12 vitórias em 30, mediana na onda 34 |
| Metade da vila | 1 vitória em 12, mediana na onda 28 | 1 vitória em 12, mediana na onda 28 |

A primeira ult sai por volta da onda 4 e depois vem uma a cada duas ondas. Ela responde por 3% a 8% do dano da partida. As partidas sem ult repetem as metas do começo desta página; com ela, a vila completa vence um pouco mais. O robô usa a ult assim que junta seis inimigos perto ou um chefe, sem escolher o momento.

[verify-ult.mjs](../scripts/verify-ult.mjs) confere a carga, os cinco golpes, os tetos e as cenas.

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

## Amuletos e Ruínas do Véu

Amuletos são prêmios de puzzle, valem para qualquer classe e têm três espaços próprios, fora das Runas e dos Ecos. A coleção é permanente. Trocam-se na aba Amuletos da Mochila, no acampamento; um recém-ganho já vale na partida se houver espaço livre.

| Amuleto | Dá | Cobra |
|---|---|---|
| Passo Fantasma | O dash deixa por 2,6 s uma cópia que atrai a horda comum | Chefes ignoram |
| Último Suspiro | Com 25% de vida, inimigos e projéteis a 35% do ritmo por 3 s | Uma vez por onda |
| Moeda Faminta | +2% de dano por moeda, até +30%, por 4 s | Loja 20% mais cara |
| Casca Vazia | Bloqueia o primeiro golpe de cada onda | Dano contínuo passa |
| Pavio Curto | Quem morre explode: até 12% da vida que tinha | 4% da sua vida se estiver perto, sem matar |
| Pés de Raiz | +35% de dano parado | −12% andando |
| Coração Emprestado | Cura em dobro | −25% de vida máxima na saída |
| Sombra Atrasada | A sombra repete o caminho 1,5 s depois e causa 130% do dano | Não luta com o herói parado |
| Bota Engolida | O dash fere (120% do dano) e derruba quem estiver no caminho | Dash 25% mais demorado |
| Dente Guloso | Cada morte devolve 0,5% da vida, até 1% por segundo | Com inimigo vivo e 3 s sem matar, tira 0,8% por segundo até 20% da vida |
| Relógio Parado | A cada 18 s de luta, a horda para por 1,5 s | No resto do tempo, anda 6% mais rápido |
| Taça Cheia | +25% de dano com 90% da vida ou mais | −12% abaixo da metade |
| Corda Bamba | Até +45% de dano conforme a vida cai | Cura 30% menor |
| Olho Solitário | +28% de dano sem inimigo por perto | −6% com alguém colado |
| Abraço de Urso | +4% de dano por inimigo em volta, até +28% | Sofre 12% mais |
| Sino Rachado | A cada 10 mortes, uma badalada fere (300% do dano) e afasta | Horda 20% mais rápida por 2 s |
| Dados Viciados | Cada onda sorteia de −10% a +35% de dano | O próprio sorteio |
| Bolso Furado | Moedas pagam 15% de cada golpe | Uma moeda cobre só 2 de vida |
| Boneco de Pano | Morre no lugar do herói uma vez por partida; volta com 30% da vida | −6% de dano enquanto inteiro |
| Pote de Vaga-lumes | Três vaga-lumes picam os inimigos próximos (75% do dano) | −8% de dano |
| Bigorna no Bolso | Sofre 20% menos | Anda 14% mais devagar |
| Asa de Mariposa | Anda 18% mais rápido | Sofre 15% mais |
| Coroa de Lata | Derrubar o coroado dá +30% de dano por 9 s | O coroado tem o triplo da vida |
| Espelho de Bolso | O dash quebra projéteis em volta e cada um adianta a recarga | Dash 15% mais demorado |

A porta aparece uma vez por partida depois da onda 2, 3 ou 4, e uma segunda, rara (8% por onda), a partir da 11. Nunca aparece depois de chefe, no Modo Chefão nem no treino, e toma o lugar do evento daquele intervalo. Falhar ou recusar custa só o prêmio. Com a coleção completa, o prêmio vira 25 moedas da partida.

Medido com o robô no Normal, com as mesmas sementes para todos (60 partidas por linha na metade da vila, 40 na vila cheia). "Ondas a mais" compara com a mesma partida sem amuleto; a margem é de mais ou menos meia onda, então diferenças pequenas entre amuletos não dizem nada.

| Equipado | Vence | Ondas a mais |
|---|---|---|
| Nada (metade da vila) | 10% | — |
| Passo Fantasma | 10% | +0,7 |
| Último Suspiro | 22% | +0,6 |
| Moeda Faminta | 17% | +0,1 |
| Casca Vazia | 22% | +0,3 |
| Pavio Curto | 25% | +0,9 |
| Pés de Raiz | 12% | +0,1 |
| Coração Emprestado | 15% | +0,3 |
| Sombra Atrasada | 13% | +0,3 |
| Bota Engolida* | 7% | +0,6 |
| Dente Guloso | 12% | +1,0 |
| Relógio Parado* | 10% | +0,1 |
| Taça Cheia* | 10% | +1,2 |
| Corda Bamba | 23% | +1,1 |
| Olho Solitário | 12% | −0,3 |
| Abraço de Urso* | 17% | 0,0 |
| Sino Rachado | 10% | +0,3 |
| Dados Viciados* | 20% | +0,3 |
| Bolso Furado | 25% | +1,2 |
| Boneco de Pano* | 10% | +0,6 |
| Pote de Vaga-lumes | 18% | +0,9 |
| Bigorna no Bolso | 27% | +1,1 |
| Asa de Mariposa* | 13% | +0,5 |
| Coroa de Lata* | 13% | +1,2 |
| Espelho de Bolso* | 10% | −0,1 |
| Moeda + Pavio + Raiz | 20% | +1,0 |
| Taça + Corda + Coroa* | 20% | +0,6 |
| Sino + Vaga-lumes + Bota* | 10% | 0,0 |
| Dente + Bolso + Bigorna* | 41% | +2,3 |
| Pavio + Casca + Sombra | 28% | +1,8 |
| Nada (vila cheia) | 57% | — |
| Moeda + Pavio + Raiz (vila cheia) | 75% | +0,6 |
| Pavio + Casca + Sombra (vila cheia) | 63% | +0,1 |

Esta tabela é de antes da revisão de 27 de dezembro. Nela os 24 amuletos foram medidos de novo, um por um, na vila cheia com a ult (10 partidas cada): sozinho, nenhum mudou o resultado além da margem. Só o trio Dente, Bolso e Bigorna passava do ponto, e os três foram baixados. As linhas com * têm 30 partidas. Dente Guloso (1,2% por morte, 40% de vitórias) e Bolso Furado (40% do golpe, 37%) foram baixados; Vaga-lumes, Sino e Olho Solitário subiram. O robô não usa o dash para se defender, então Espelho e Bota devem render mais com uma pessoa.

O Pavio começou em 30% da vida e o robô passava de 10% para 28% de vitórias só com ele; por isso caiu para 12%. O robô não corre atrás de moeda nem escolhe a hora de parar, então Moeda Faminta e Pés de Raiz devem render mais com uma pessoa.

Os números ficam em `N`, em `src/ruinas/amuletos.js`; a porta, em `src/ruinas/ruinas.js`; os sorteios, em `src/ruinas/puzzles.js`. Conferência: `scripts/verify-amuletos.mjs` e `scripts/verify-ruinas.mjs`.
