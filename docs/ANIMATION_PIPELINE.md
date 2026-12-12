# Pipeline de animação

## Ações e transições da 0.1.3

O arquivo `src/animation/poses.js` define seis sequências em coordenadas dos pés. Elas controlam o movimento do tronco, a flexão dos joelhos, a elevação do calcanhar, o alcance do braço, a capa e a cabeça. O jogo combina essas partes com recortes dos atlas da classe. Cada quadro é desenhado em uma superfície de 96 × 80 na primeira utilização e fica em cache. A lateral direita espelha a esquerda.

| Ação | Duração | Condição |
| --- | --- | --- |
| Preparação | Até 135 ms | Alvo próximo no fim da recarga automática |
| Recuperação | 115 ms | Após o ataque, se o próximo gesto não começou |
| Esquiva | 140 ms | Direção do deslocamento |
| Aterrissagem | 180 ms | Mantém a orientação da esquiva |
| Impacto | 160 ms | Dano efetivo |
| Queda | 380 ms | Cooperativo, seguida pelo fim da dissipação em 560 ms |

A aquisição do alvo de preparação é visual. A simulação mantém a seleção do alvo e a emissão do ataque no instante original. O controlador conserva a direção de uma esquiva até o fim da aterrissagem. O laboratório oferece as seis sequências em três vistas e avanço manual por amostra.

O esqueleto, a aranha, o espectro e o escorpião estendem as mãos, as patas ou as pinças na direção do contato. O Rei Cadáver recompõe o corpo e recupera a coroa. A Aracne orienta as patas pela teia, o gigante ergue os punhos, o verme abre as mandíbulas antes do ácido, o Balrog chama lava e o Brutamontes ergue a pedra. Quando um gesto usa braços articulados, o desenho do tronco é recortado para não duplicar os membros. As indicações de área ficam nas coordenadas do mundo.

[Classes em câmera lenta](evidence/0.1.3/classes.gif) · [Gestos dos chefes em ciclos de comparação](evidence/0.1.3/chefes.gif) · [Trecho do combate na onda 5](evidence/0.1.3/combate.gif)

O script `scripts/check-motion.cjs` compara quadros das 120 combinações de classe, direção e ação, além dos mapas, inimigos, chefes e criaturas selvagens. `scripts/check-choreography.cjs` força a segunda fase do Rei Cadáver e uma esquiva durante uma luta no Chrome. O GIF de combate registra o canvas da partida. A prévia dos chefes percorre os relógios dos ataques com a duração normalizada. `scripts/motion-reel.cjs` monta o comparativo das classes. Os testes usam Playwright e as gravações usam Sharp. Para manter as evidências nessa pasta, use `MXH_EVIDENCE=0.1.3`.

## Animação em tempo real na 0.1.2

[Prévia das classes](evidence/0.1.2/classes.gif) · [Amostras de movimento](evidence/0.1.2/motion.json) · [Combate](evidence/0.1.2/duelo.jpg)

O módulo `src/animation/actors.js` acrescenta movimentos aos atlas. As pernas permanecem no chão durante a respiração. A esquiva usa o vetor da ação, com uma sequência de passadas, inclinação e 180 ms de recuperação. O ângulo do golpe orienta a arte durante a conjuração. Os acessórios se movem no espaço local dos pés. A queda de herói aparece no cooperativo quando o parceiro continua na arena.

Os inimigos usam o relógio de cada ataque e a posição do contato para os gestos de picada e investida. Garras, caudas, asas e pingentes têm pontos de articulação próprios. Nos chefes, o corpo reage a preparação, impacto e quebra de postura. A transformação do corpo termina antes do desenho dos avisos de área e dos projéteis. Os controles de movimento, partículas e clarões modulam as camadas novas. Reduzir movimento mantém os sinais necessários ao combate e os quadros básicos de ação.

O módulo `src/animation/life.js` compartilha a grade do terreno. As âncoras de estandartes, fendas, olhos e rios de lava são registradas na geração de cada região. O relógio de apresentação movimenta os detalhes sem sortear novos valores na sequência da partida. O acampamento clássico preserva o fundo alternativo.

### Reprodução das verificações

Com o ambiente descrito no README, defina `$env:MXH_EVIDENCE='0.1.2'` no PowerShell. Os dois comandos abaixo usam servidor temporário em loopback e perfis de navegador isolados.

- `node scripts/check-motion.cjs` compara oito instantes por ação e entidade, verifica posição e vida dos inimigos e chefes, testa as seis vistas animadas e confere os painéis móveis. Cada valor em motion.json conta imagens distintas nas amostras. O valor 1 em reduced indica que a nova camada de cenário ficou imóvel.
- `node scripts/motion-reel.cjs` usa também Sharp 0.35.5 para gravar a demonstração das cinco classes. São 78 quadros de 70 ms, com poses sincronizadas para comparação. A montagem usa o renderizador do jogo e tempos de demonstração.

## Fontes e saídas

Cada classe parte dos PNGs em assets/heroes e dos nomes e âncoras em HERO_IMG_SETS. O controlador em src/animation/controller.js desenha novas camadas de tecido, acabamento e adorno do Mago. O exportador compõe essas camadas antes e depois do quadro original. As miniaturas de cenário usam a fonte desenhada em código em assets/source/props.js.

| Atlas em assets/atlases | Célula | Âncora local |
| --- | --- | --- |
| mage.png | 64 × 64 | 32, 55 |
| warrior.png, archer.png, necromancer.png, viking.png | 80 × 80 | 40, 71 |
| ruins.png | 32 × 32 | 16, 30 |

O manifesto heroes.js mapeia classe, linha, quantidade válida e pé. O lado oposto é refletido. Há nove linhas por classe, correspondentes a sul, norte e lateral em repouso, caminhada e ataque. Espaço vazio ao fim de uma linha é previsto. Cada folha mantém os quadros de arte existentes com uma camada nova. A composição de cenário é criada diretamente em memória e também exportada para inspeção.

## Procedimento reproduzível

1. Em uma cópia de trabalho, abra o laboratório com a opção de URL `?lab=1`. Selecione classe e direção. Pause a prévia e avance um quadro por vez. A cruz verde marca a referência dos pés. A prévia de colisão de heróis é uma guia, enquanto a sobreposição na arena usa os raios das entidades.
2. Ajuste as camadas ou as imagens-fonte. Mantenha alpha, recorte e âncora. O quadro de conjuração original deve permanecer reconhecível. Teste proporções de células antes de ampliar uma sequência além das nove colunas atuais.
3. Com Node, Chrome e Playwright instalados conforme [instruções](../README.md), execute `node scripts/export-atlas.cjs`. O script usa servidor temporário em loopback, decodifica os PNGs locais, exporta as cinco folhas, os objetos e o manifesto e encerra o servidor.
4. Para alterações de nomes ou séries de imagens execute `node scripts/catalog.cjs`. O catálogo inicial do laboratório indexa 1.754 PNGs em 33 grupos de entidades. As folhas geradas são lidas à parte.
5. Recarregue a página e teste seleção, movimento, mudança de direção, ataque e dano. Execute `node scripts/verify-all.mjs`, `node scripts/playtest.cjs` e compare as capturas.

## Tempo e transições

A prioridade do controlador é morte, esquiva, reação ao dano, ataque ou invocação, movimento e repouso. O passo progride a cada 13 unidades percorridas, com ciclo de 78 e som a cada três quadros. Repouso usa intervalos de 165 ms. A ação usa o progresso do golpe. Ataques ainda dependem da lógica original para acionar dano. A fonte antiga permanece disponível enquanto uma folha carrega.

A entrada de inimigos visíveis usa até 430 ms. A queda ou dissolução tem duração de 340 ms e limite de 22 rastros na tela. Nem toda mudança lógica de estado possui desenho independente. A primeira entrega não inclui esqueletos 3D, rig, arquivos Blender ou uma coleção redesenhada de chefes e pets.
