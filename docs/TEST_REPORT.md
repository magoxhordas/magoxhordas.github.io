# Verificação da alfa local

## 0.1.1 · Mapas em pixel art · 12 de dezembro de 2026

Os cinco biomas e o acampamento foram redesenhados na escala dos objetos. A campanha mantém a área ampliada, as colisões e os objetivos. A opção Acampamento clássico fica em Configurações → Vídeo.

[Galeria local](http://127.0.0.1:8753/?mapas=1) · [Antes e depois](mapas.html) · [Evidências](evidence/maps.json)

A galeria abre cada cenário no laboratório com progresso separado e invulnerabilidade nas arenas. A nova composição substitui as faixas espelhadas da versão anterior. Os relatórios de desempenho da 0.1 são históricos.

## Registro da versão 0.1


Rodada de 11 de dezembro de 2026 em Windows, com Node.js 24.16.0 e Playwright 1.62.1. As sessões de navegador usam perfis temporários e bloqueiam HTTPS externo. Os roteiros cobrem cenários automatizados e capturas do jogo real. Um teste que inicia uma onda diretamente valida a entrada e o estado observado nessa onda. A progressão completa das 25 ondas ainda exige uma sessão contínua.

| Teste | Resultado | Evidência |
| --- | --- | --- |
| Base clássica antes da integração | 46 verificadores concluídos | [Auditoria](AUDIT.md) |
| Conjunto final em Node | 47 verificadores passaram | [Saída completa](evidence/verification.txt) |
| Mundo | 200 combinações de mapa e 4.200 posições comuns | [Critérios e sementes](../scripts/verify-reforged.mjs) |
| Chrome 158.0.8127.108 | 60 verificações, sem exceções registradas | [Relatório](evidence/playtestchrome.json) |
| Edge 159.0.4402.55 | 60 verificações, sem exceções registradas | [Relatório](evidence/playtestmsedge.json) |
| Transições, escolhas e chefes no Chrome | 18 verificações | [Relatório](evidence/encounters.json) |
| Movimento e esquiva por teclado na Cripta | Fim natural da primeira onda, 29 abates | [Amostras](evidence/first-wave.json) |
| Aberturas aceleradas | Cinco classes, três dificuldades, três sementes e uma repetição de controle | [Dados](evidence/class-trials.json) |
| Estabilidade em combate | 125 s, 7.482 quadros, 306 abates, sem erro registrado | [Registro](evidence/endurance.json) |
| Desenho e simulação | Cinco cargas, incluindo 1.000 inimigos, em desktop e tela móvel emulada | [Análise](PERFORMANCE.md) |
| Catálogo de armas | 40 entradas, seis referências de vida e dano por entrada | [Análise](BALANCING.md) |
| Comparação e laboratório | Menu, divisória, 17 imagens decodificadas, largura móvel de 390 px | [Verificação](evidence/review.json) |

## O que os roteiros fazem

**playtest.cjs** abre configurações, muda perfil de vídeo e zoom, recarrega, visita acampamento e Códex, confirma todas as seleções e inicia um capítulo pela interface. Usando teclado, verifica movimento, esquiva, pausa e retomada. Redimensiona a janela. Executa as cinco classes em combate controlado com um inimigo resistente e uma arma equipada. Verifica a câmera em dupla, um pet, uma bênção, colisão, os seis pares elementais e a escolha de Brasas.

O mesmo roteiro inicializa as 25 ondas diretamente, observa objetivos e chefes nas ondas múltiplas de cinco, cria seis eventos e mede as posições. Escreve sentinelas no armazenamento do perfil de teste e confere isolamento. Força uma derrota para verificar o resumo e emula arrasto em tela móvel de 844 × 390. Os testes em Chrome e Edge repetem o mesmo conjunto. Ambos usam tecnologia Chromium.

**encounters.cjs** acelera o fim da onda, testa a saída da loja, bloqueio pelos altares, esquiva perfeita, ativação única de Maré de vidro, destruição cooperativa, Rei Cadáver, postura, lacaios, ressurreição e fila de chefes. Aplica dano controlado para encerrar o confronto final na onda 25 e verifica o resultado salvo. Abre o laboratório, seleciona 9×, equipa arma, inspeciona animação e confere isolamento do progresso. Esse roteiro não corresponde a uma vitória orgânica.

**first-wave.cjs** usa o personagem inicial. Depois do início controlado, envia apenas A, D e Shift. **endurance.cjs** prolonga a onda, aumenta a frequência de surgimento, equipa dois cajados raros e suprime dano ao jogador para observar continuidade. **class-trials.cjs** acelera o relógio com renderização desligada. Cada abordagem responde a uma pergunta diferente.

## Falhas encontradas e corrigidas

- Na semente 1234 do mapa congelado em 2×, a busca de posição podia deixar uma entrada ruim perto da borda. A margem das peças foi ampliada. A matriz de geração passou após a revisão.
- O adaptador sonoro de endWave consumia o retorno e podia tocar vitória antes da liberação do objetivo. Passou a devolver o resultado e condicionar a fanfarra.
- O cronômetro exibia um valor artificial no modo Chefão. O HUD agora identifica a fila e a fase. A loja mantinha pouco contraste nos cartões inacessíveis. As descrições e os preços continuam visíveis.
- Maré de vidro podia repetir dano a cada atualização. A ativação é identificada por esquiva. Ruínas distinguem as duas pessoas mesmo quando o contador de movimento coincide.
- A tentativa inicial de exportação e medição por arquivo local encontrou as restrições de leitura do canvas. Os scripts que leem pixels usam um servidor temporário de mesma origem.
- Verificadores herdados que procuravam trechos literais de interface, áudio, colisão e salvamento precisaram acompanhar as novas APIs. As novas verificações de navegador cobrem os contratos alterados.

## Limites

Faltam campanha contínua até a vitória, todas as decisões de eventos, negociação completa de cada loja, economia tardia, evolução de todos os pets, conclusão das atividades do acampamento, controle físico, Firefox, Safari e celular real. O teste de áudio cobre lógica e integração. A qualidade da mixagem ainda precisa de avaliação auditiva. Medições de heap não cobrem GPU ou memória total. O relatório de navegador registra exceções e mensagens de erro selecionadas, sem enumerar todas as requisições de recursos.

As [instruções para repetir](../README.md) detalham os comandos. Há capturas reais no [comparativo](comparativo.html).
