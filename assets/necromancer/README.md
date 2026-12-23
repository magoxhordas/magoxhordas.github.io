# Exército do Necromante

`exercito/` guarda uma folha por aliado: `guerreiro`, `reanimado`, `espirito`,
`arqueiro`, `abominacao` e `cavaleiro`. Cada quadro tem 96×96 e o pé fica na linha 76.

As linhas seguem `idle`, `walk`, `hit`, `surge` e `morte`, cada uma em três vistas
(`south`, `north`, `side`; o perfil olha para a esquerda). No golpe, os quadros 0 a 4
armam, 5 e 6 acertam junto com o dano e 7 a 11 voltam.

O desenho está em `scripts/lib/exercito.cjs`. Para refazer: `node scripts/build-exercito.cjs`.
Quem escolhe o quadro é `src/classes/necromancer/necromancer-army.js`; vida, dano e ritmo
continuam em `necromancer-system.js`.

Hoje as armas invocam o Guerreiro, o Reanimado e o Espírito. Arqueiro, Abominação e
Cavaleiro da Morte têm arte e comportamento prontos, mas nenhuma arma os chama.
