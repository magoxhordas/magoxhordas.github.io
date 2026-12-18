/* ══════════════════════════════════════════════════════
   RECURSOS LIGADOS E DESLIGADOS

   A Dungeon esta' DESLIGADA a pedido do jogador. Nada foi apagado: o
   modulo src/dungeon/, a arte, os dados, o Codex dela e as conquistas
   continuam exatamente onde estavam. So' os CAMINHOS DE ENTRADA estao
   fechados — o item do menu some, startDungeonMode() volta na porta, a
   aba do Codex nao aparece e as teclas so' dela saem das Configuracoes.

   O mesmo vale para `skins`: a aba Skins sai das Configuracoes, mas
   HERO_SKINS, o desbloqueio e a skin ja' equipada continuam intactos.

   Para religar: troque o `false` por `true` aqui. E' o unico lugar.

   Fica em window (e nao num `const` no topo de um script) porque os
   modulos em src/ sao scripts classicos carregados depois: um `const`
   de topo cria vinculo lexical, nao propriedade de window, e la' dentro
   ele nao seria visto de forma confiavel.
   ══════════════════════════════════════════════════════ */
window.RECURSOS = { dungeon:false, skins:false };
window.recursoLigado = function(nome){
  return !window.RECURSOS || window.RECURSOS[nome] !== false;
};
