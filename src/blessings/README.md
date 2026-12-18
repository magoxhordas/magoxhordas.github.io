# A Corte do Véu

## Como jogar

Na campanha, as ondas pares podem abrir uma audiência antes da loja. O acampamento, os encontros com companheiros e os templos mantêm seus próprios fluxos. O Altar do Véu também permite receber uma das duas ofertas durante a expedição.

Cada patrono oferece três bênçãos distintas de um repertório de cinco. Selecione com toque, mouse, 1–3 ou setas. Confirme para aceitar. Se preferir continuar sem a oferta, use **Recusar**. Após três bênçãos do mesmo patrono, a próxima escolha é uma das duas Ascensões dele. O patrono sai do sorteio da partida.

No treino, abra **Treinar-Veu.html** ou use `?lab=1&veu=1`. As setas ao lado de **Treino** trocam o patrono antes da primeira escolha. São três ofertas em sequência, com raridades definidas para demonstração. Depois da Ascensão, o mago entra na cripta. Para entrar antes, clique em **Lutar agora**. Recarregar reinicia a demonstração.

## Dados e combate

- `blessing-data.js` reúne os gatilhos, efeitos, valores e quatro falas por personagem. As cinco raridades, em ordem, são comum, incomum, rara, épica e lendária. O sorteio inicial usa pesos de 48, 25, 18, 7 e 2. As ondas avançadas aumentam os pesos superiores.
- `blessing-system.js` controla afinidade, seleção, recargas, marcas e efeitos. Cada bênção ofensiva usa como referência o dano do personagem. Os pulsos de um poço e os dois ecos são independentes. Um golpe secundário não gera uma sequência recursiva de bênçãos. Chefes recebem dano sem ser atraídos nem presos.
- A escolha é compartilhada no cooperativo. Cada jogador tem seus próprios contadores e recargas. Invocações herdam os bônus de dano e usam o coeficiente da classe para acionar efeitos de acerto.
- `veil-stage.js` desenha poses e runas na audiência e selos, impactos e duração dos bônus na arena. `veil.css` controla a interface. As frases instrumentais e sinais de ativação passam pelos canais de áudio do jogo.
- `node scripts/build-veil.cjs` gera os retratos e folhas de 12 poses a partir das formas em pixel art. Requer Sharp. O jogo já inclui os PNGs.
- `node scripts/verify-deity-blessings.mjs` testa o catálogo e o comportamento em simulação. `node scripts/check-veil.cjs` usa Chrome, Playwright e Sharp para percorrer o treino, reproduzir o combate e renderizar o áudio offline.
