# Campanha, ondas e chefes

Esta pasta contém a extração incremental da progressão da campanha e do Modo Chefão. A ordem dos cinco biomas, as ondas, as classes únicas dos chefes, o balanceamento progressivo, a conclusão da onda 25 e os contratos globais foram preservados.

## Módulos

- `chapter-data.js`: duração, imagens, partículas e arena dos capítulos nas ondas 1, 6, 11, 16, 21, 26 e 31, e `CAMPAIGN_LAST_WAVE`, a última onda da campanha.
- `campaign-system.js`: avanço e encerramento de ondas, troca de bioma, abertura dos capítulos, limpeza de objetos, bônus e criação escalonada dos chefes.
- `boss-voices.js`: elenco dos chefes, falas de base e o sorteio das conversas (ver *Falas dos chefes*).
- `voices/<herói>.js`: o que cada chefe diz àquele herói e as respostas dele. `voices/bosses.js`: as demais falas dos chefes.
- `boss-talk.js`: cena da conversa, galeria de encontros e provocações durante a luta.
- `greece-campaign.js`: Arena das Górgonas. Vontade do público (onda 32), Olhos da Górgona (34), estátuas de abrigo e o olhar que petrifica. Quimera e Medusa ficam em `src/bosses/`.
- `boss-data.js`: registros declarativos dos chefes e criaturas disponíveis no Modo Chefão.
- `boss-modifier-data.js`: catálogo, compatibilidade e balanceamento do Nível de Ameaça.
- `boss-modifiers.js`: sorteio, combate, efeitos, limpeza e recompensas do Nível de Ameaça. Ver `docs/nivel-de-ameaca.md`.
- `boss-rush-system.js`: seleção, fila, troca de arena, vitória, derrota e conclusão da campanha.
- `boss-system.js`: sprites, renderers e comportamento individual de Rei Cadáver, Aracne, Gigante de Gelo, Verme Devorador, Balrog e Brutamontes.

## Falas dos chefes

Cada conversa é uma **cena escrita inteira**: o chefe provoca, o herói devolve, e os dois se respondem até o desfecho. O jogo sorteia a cena, nunca frases soltas, então uma fala sempre responde à anterior.

Em `voices/<herói>.js`, uma cena por bloco, separada por linha em branco. `C:` é o chefe e `H:` é o herói:

```
C: Esta coroa vale mais que a sua vida!
H: Quanto?
C: Como assim, quanto?
H: Estou juntando para um cavalo.
```

- `any`: serve para qualquer encontro. Não fale de lutas anteriores aqui.
- `won` e `lost`: só entram quando aquele herói venceu ou perdeu a última luta contra o chefe. Saem antes das outras.
- `fight`: o que o herói responde às provocações no meio da luta.
- `duo`: o que ele solta sobre o parceiro quando a conversa acaba.

O jeito de cada chefe está escrito em `boss-voices.js`, na linha `voice(...)`. O de cada herói, no topo do arquivo dele. A graça vem de manter o jeito.

O sorteio funciona como um baralho: nenhuma cena volta antes de as outras saírem, nem de uma partida para outra. As já vistas ficam no save `boss-scenes-v1`; o histórico dos encontros continua em `boss-encounters-v1`.

Para acrescentar, basta escrever mais um bloco. `scripts/verify-falas-chefes.mjs` confere alternância, tamanho, repetição e o sorteio.

## Limites intencionais

O loop principal, o renderer geral da arena, as classes de jogador/inimigo e a HUD continuam no `index.html`. O loop apenas delega a transição de bioma e a criação escalonada de chefes para `campaign-system.js`; sua ordem de atualização não mudou.

O Modo Chefão compartilha as classes reais dos chefes, mas mantém fila e estado próprios. A preparação de cada luta limpa objetos residuais e seleciona a arena declarada no catálogo.

## Verificação

`scripts/verify-campaign-system.mjs` compila os cinco módulos e protege a ordem dos scripts, capítulos, biomas, arenas, chefes, progressão, conclusão e persistência. Os verificadores de capítulos, áudio, save, combate e smoke também consomem os novos módulos.
