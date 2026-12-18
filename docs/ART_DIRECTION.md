# Direção de arte

## 0.1.1 · Mapas em pixel art · 12 de dezembro de 2026

Os cinco biomas e o acampamento foram redesenhados na escala dos objetos. A campanha mantém a área ampliada, as colisões e os objetivos. A opção Acampamento clássico fica em Configurações → Vídeo.

[Galeria local](http://127.0.0.1:8753/?mapas=1) · [Antes e depois](mapas.html) · [Evidências](evidence/maps.json)

A galeria abre cada cenário no laboratório com progresso separado e invulnerabilidade nas arenas. A nova composição substitui as faixas espelhadas da versão anterior. Os relatórios de desempenho da 0.1 são históricos.

## Registro da versão 0.1


## A Cripta como referência

A paleta do ambiente parte de pedra violeta e azul-petróleo. Tochas e metal usam âmbar. O verde fica concentrado nas passagens, cura e efeitos mágicos específicos. O Mago tem contorno escuro, manto violeta e fecho dourado. A cor clara da interface se concentra nas letras e nos dados acionáveis. A arte principal de abertura e a assinatura do jogo vieram da base. O subtítulo, o tratamento da luz, a navegação e a tipografia foram ajustados para a edição local.

Uma ruína lança uma sombra curta junto ao solo. A primeira colisão com esquiva abre uma rachadura. A segunda desmonta a peça e libera moedas. O braseiro combina blocos de pedra, partículas quentes e curvas de chama. O selo delimita o risco antes da ativação. O círculo do jogador e o contraste do manto ajudam a localizar o personagem entre adversários.

[Comparação com as capturas originais](comparativo.html) · [Cripta](evidence/reforged-crypt.jpg) · [Rei Cadáver](evidence/king.jpg) · [Loja](evidence/shop.jpg)

## Camadas

O cenário de fundo conserva o portal e as faixas arquitetônicas da base, montados em uma textura por cenário. Reflexão das laterais e do piso, matiz por bioma, detalhes e glifos ampliam o terreno. Essa solução permite observar repetição nas bordas e nos trechos longos. Os objetos e atores usam ordenação por profundidade. As luzes são gradientes aditivos reaproveitados. A sombra de contato suplementar de inimigos é suprimida em densidade alta. A interface só entra depois da transformação da câmera.

O efeito de brilho das magias tem orçamento e chave próprios. Sombras suplementares e movimento reduzido devem ser avaliados no perfil Baixo e com a dupla em extremos opostos. O tratamento não inclui oclusão de luz por ray casting, sombras projetadas para todos os objetos ou um mapa de normais por pixel.

## Critérios para a próxima revisão

- Fazer a leitura na escala real de combate, com pelo menos uma classe corpo a corpo, dois inimigos sobrepostos e um aviso no chão.
- Revisar a linha dos pés em câmera imóvel e com rolagem. Um quadro novo deve preservar a âncora do golpe e a direção do olhar.
- Criar módulos de borda específicos por bioma e grupos de vegetação, cristais, ossadas e basalto. As primeiras alterações fora da Cripta são de composição, matiz, colisões, ambiente e câmera.
- Completar o tratamento dos inimigos, chefes, companheiros, quadros de reação e ícones próprios antes de considerar a produção artística encerrada.
