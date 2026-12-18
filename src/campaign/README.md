# Campanha, ondas e chefes

Esta pasta contém a extração incremental da progressão da campanha e do Modo Chefão. A ordem dos cinco biomas, as ondas, as classes únicas dos chefes, o balanceamento progressivo, a conclusão da onda 25 e os contratos globais foram preservados.

## Módulos

- `chapter-data.js`: duração, imagens, partículas e arena dos capítulos nas ondas 1, 6, 11, 16 e 21.
- `campaign-system.js`: avanço e encerramento de ondas, troca de bioma, abertura dos capítulos, limpeza de objetos, bônus e criação escalonada dos chefes.
- `boss-voices.js`: elenco dos chefes, falas de base e o sorteio das conversas (ver *Falas dos chefes*).
- `voices/<herói>.js`: o que cada chefe diz àquele herói e as respostas dele. `voices/bosses.js`: as demais falas dos chefes.
- `boss-talk.js`: cena da conversa, galeria de encontros e provocações durante a luta.
- `boss-data.js`: registros declarativos dos chefes e criaturas disponíveis no Modo Chefão.
- `boss-modifier-data.js`: catálogo, compatibilidade e balanceamento do Nível de Ameaça.
- `boss-modifiers.js`: sorteio, combate, efeitos, limpeza e recompensas do Nível de Ameaça. Ver `docs/nivel-de-ameaca.md`.
- `boss-rush-system.js`: seleção, fila, troca de arena, vitória, derrota e conclusão da campanha.
- `boss-system.js`: sprites, renderers e comportamento individual de Rei Cadáver, Aracne, Gigante de Gelo, Verme Devorador, Balrog e Brutamontes.

## Falas dos chefes

Cada herói tem mais de 200 falas próprias, com personalidade própria. Em `voices/<herói>.js`, uma fala por linha:

- `heard`: aberturas que cada chefe diz só àquele herói.
- `says`: respostas por chefe. Uma linha no formato `deixa » fala` só entra quando a abertura contém a deixa.
- `any`, `won`, `lost`, `duo`, `pet`: servem para qualquer chefe, conforme o último encontro, a dupla e o pet. Como há chefes femininos, evite adjetivos com gênero nelas.

Marcadores: `{nome}` (herói, só nas falas dos chefes), `{outro}` (parceiro) e `{pet}`.

O sorteio funciona como um baralho: nenhuma fala volta antes de as outras do grupo saírem, nem de uma partida para outra. As já ditas ficam no save `boss-lines-v1`; o histórico dos encontros continua em `boss-encounters-v1`.

Para acrescentar falas, basta escrever mais linhas. `scripts/verify-falas-chefes.mjs` confere repetição, tamanho, marcadores, deixas e o sorteio.

## Limites intencionais

O loop principal, o renderer geral da arena, as classes de jogador/inimigo e a HUD continuam no `index.html`. O loop apenas delega a transição de bioma e a criação escalonada de chefes para `campaign-system.js`; sua ordem de atualização não mudou.

O Modo Chefão compartilha as classes reais dos chefes, mas mantém fila e estado próprios. A preparação de cada luta limpa objetos residuais e seleciona a arena declarada no catálogo.

## Verificação

`scripts/verify-campaign-system.mjs` compila os cinco módulos e protege a ordem dos scripts, capítulos, biomas, arenas, chefes, progressão, conclusão e persistência. Os verificadores de capítulos, áudio, save, combate e smoke também consomem os novos módulos.
