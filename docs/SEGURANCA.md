# Segurança do progresso

O jogo roda inteiro no navegador de quem joga e não tem servidor. Por isso nenhuma proteção aqui é total: alguém que saiba programar e tenha paciência consegue ler o código e contorná-la. O objetivo é barrar a trapaça comum. Se um dia houver ranking, prêmio ou partida entre pessoas, o resultado precisa ser conferido num servidor.

## O que protege

- **Selo do salvamento** (`src/core/save-system.js`): cada valor é gravado com um selo calculado do conteúdo e do nome da chave. Valor editado, texto aberto ou selo copiado de outra chave é recusado, e volta a última cópia boa, guardada na última vez em que o jogo foi aberto.
- **Guarda** (`src/core/guarda.js`): antes de gravar, compara com o valor anterior. Melhoria sem material, onda que ninguém jogou e estoque que cresce rápido demais são recusados. Durante a partida confere vida, dano, passo, moedas, ondas, tabelas de regras e funções de dano.
- **Ferramentas de teste** (`?lab=1` e `?debugPostRun`): só abrem em arquivo local, `localhost` ou `127.0.0.1`.

Ao pegar uma mudança, o jogo avisa e para de salvar até a página recarregar. Nada do que já estava salvo é apagado.

## Salvamento antigo

As chaves `mxh_reforged_v1_*` são copiadas uma vez para `mxh_reforged_v2_*`, com selo. As antigas ficam paradas, para o caso de ser preciso voltar uma versão.

## Ao mexer no jogo

- Prêmio novo muito grande de uma vez (mais de 400 materiais ou 1.500 moedas da vila) precisa de teto maior em `guarda.js`.
- Melhoria nova em `META_UPGRADE_DEFS` ou `WORKSHOP_DEFS` já é conferida pelo próprio custo.
- As tabelas listadas em `TABELAS` não podem mudar depois de carregar.
- `scripts/verify-seguranca.mjs` testa o jogo limpo e as trapaças.
