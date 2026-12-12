# Combate e leitura dos impactos

## Identidade das classes

O novo módulo src/combat/resonance.js complementa o ataque, a habilidade e as armas de cada classe.

| Classe | Regra adicional |
| --- | --- |
| Mago | A quinta conjuração básica em alvo real cria Sobrecarga em raio 79. |
| Guerreiro | Resposta soma 23% durante a reação de 160 ms ao dano. |
| Arqueiro | Precisão soma 10% a mais de 225 unidades. |
| Viking | Fúria soma 12% quando o diretor conta ao menos quatro inimigos próximos. |
| Necromante | Pacto soma 10% por três segundos após invocar. |

## Reações

Uma marca dura 2,3 s. A próxima marca compatível, em qualquer ordem, consome o par e aplica espera local de 1,25 s. Outra marca incompatível substitui a anterior. O multiplicador incide sobre o dano que dispara a reação, com teto de 1,65 vezes o dano básico. O dano secundário não emite um novo evento de arma. Objetivos ficam fora desse caminho. As explosões alcançam no máximo quatro alvos contando o principal.

| Par | Resultado | Raio | Fator |
| --- | --- | --- | --- |
| Fogo e vento | Ciclone de fogo | 62 | 0,49 |
| Gelo e físico | Estilhaço | Alvo único | 0,92 |
| Fogo e veneno | Combustão tóxica | 66 | 0,52 |
| Arcano e sombra | Colapso | 60 | 0,58 |
| Eletricidade e gelo | Ruptura | 54 | 0,68 |
| Fogo e gelo | Choque térmico | 48 | 0,72 |

## Compromissos de uma partida

- **Maré de vidro** dispara uma vez por esquiva ao encontrar um inimigo a menos de 84 unidades. Causa uma explosão e deixa uma marca de gelo. A runa também pode oferecer 18 moedas.
- **Eco** causa uma explosão adicional de 32% em até três alvos. **Brasas** cria uma área de fogo por 2,4 s com pulsos de 15%. Ambos são escolhas do Mago associadas à aquisição ou posse do Cajado de Fogo. O gatilho atual considera golpes de arma de fogo, com cadência compartilhada de 1,1 s. A escolha pertence à partida, inclusive em dupla. A expansão para outras armas ainda requer comparação de dano.
- **Esquiva perfeita** reembolsa 23% da recarga no primeiro impacto evitado nos 92 ms iniciais da esquiva de 140 ms. O teste usa impactos consecutivos para evitar pagamento duplo.
- **Postura** acumula nos alvos de elite e no chefe principal. Receber dano relativo à vida máxima e golpes de classes corpo a corpo acelera a quebra. O alvo fica vulnerável por 1,55 s, com 22% de dano adicional e intervalo de 7 s antes de acumular novamente. O chefe conserva a lógica individual de fases.

## Sensação de impacto

Entrada gradual, reação curta ao acerto, queda ou dissolução e anéis de efeito se combinam com a ênfase de câmera e os efeitos de som. O jogo ainda usa relógios mistos. Um congelamento real de simulação exigirá unificar timers de invocação, dano e habilidades. O painel pós-partida registra esquivas perfeitas, reações, quebras e descobertas. O valor de dano usado no laboratório é uma amostra dos eventos de impacto e pode diferir das estatísticas finais de dano efetivo.
