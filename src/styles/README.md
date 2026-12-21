# Estilos base

Estes arquivos eram os blocos `<style>` do `index.html`. Foram separados como estavam, sem mudar regras. O número no nome é a ordem do `<link>` no `<head>`, e essa ordem define quem vence quando duas regras têm a mesma força. Vários arquivos de tema (11, 12, 14, 17) sobrescrevem de propósito regras de arquivos anteriores. **Renumerar ou trocar a ordem muda a aparência do jogo.**

| Arquivo | O que estiliza |
| --- | --- |
| `01-base.css` | Corpo da página, canvas, HUD sobre o canvas, espaços de arma e recurso do Necromante. |
| `02-screens.css` | Telas sobrepostas: menus, pausa, loja, fim de partida, templo. |
| `03-char-select.css` | Escolha de personagem. |
| `04-run-screens.css` | Cor da classe no HUD, templo e fusão de sombras. |
| `05-camp.css` | Acampamento clássico (hub), cozinha, oficina, fazendinha. |
| `06-codex.css` | Coleção / Códex. |
| `07-boss-rush.css` | Modo Chefão: título, HUD da luta e botões antigos. A tela de escolha (ficha, grade em páginas, ordem) fica em `src/ui/bossrush.css`. |
| `08-pets.css` | Pets, santuário e encontros. |
| `09-dungeon.css` | Masmorra e sombras. |
| `10-dash-bar.css` | Barra do dash. |
| `11-theme-lotr.css` | Primeira camada do tema: telas, cartas de escolha, loja e fazendinha. |
| `12-theme-middle-earth.css` | Menu inicial, segunda camada do tema. |
| `13-main-menu-scene.css` | Arte de cena e painel lateral do menu principal. |
| `14-theme-hades.css` | Terceira camada do tema: telas, botões, cartas, fazendinha e pesca. |
| `15-zoom-fix.css` | Centralização que não quebra com zoom do navegador. |
| `16-journey-v39.css` | Menus de modo e dificuldade. |
| `17-responsive.css` | Ajustes para celular na horizontal, telas pequenas e toque. |
| `18-campaign-shop.css` | Loja da campanha. |
| `19-wild-entrance.css` | Entrada das formas selvagens. |
| `20-settings.css` | Só esconde as Configurações no primeiro quadro; o visual fica em `src/ui/settings.css`. |
| `21-campaign-hud.css` | HUD da campanha. |
| `22-camp-progression.css` | Progressão do acampamento (o `<link>` mantém `id="camp-progression-style"`). |

Os CSS de cada sistema que já eram arquivos próprios continuam ao lado do JS correspondente (por exemplo `ui/post-run.css`, `camp/camp-v2.css`, `campaign/boss-talk.css`) e são carregados nos mesmos pontos de antes.

Caminhos em `url()` partem desta pasta: use `../../assets/…`.

Estilo novo: prefira o arquivo do sistema que ele afeta. Se precisar de uma camada nova que sobrescreva as anteriores, crie `23-….css`, acrescente o `<link>` depois do `22` no `index.html` e inclua o arquivo em `scripts/lib/index-split.json`.
