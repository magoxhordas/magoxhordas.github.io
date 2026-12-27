/* Marca cada .js e .css do index.html com a versão do conteúdo: arquivo.js?v=1a2b3c4d
 *
 * O GitHub Pages manda o navegador guardar cada arquivo por 10 minutos. Sem a marca, quem
 * abria o jogo logo depois de uma publicação misturava arquivos velhos com novos. Com ela,
 * arquivo que mudou ganha endereço novo e é baixado; o resto continua guardado.
 *
 * Rode antes de publicar:  node scripts/marcar-versao.mjs
 * scripts/verify-versao-dos-arquivos.mjs falha se alguma marca estiver velha.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const resumo=texto=>crypto.createHash('sha256').update(texto).digest('hex').slice(0,8);
export const TAG=/(<(?:script|link)\b[^>]*?\b(?:src|href)=")((?:src|assets)\/[^"?]+\.(?:js|css))(?:\?[^"]*)?(?=")/g;
const VERSAO=/(<meta name="mx-build" content=")[^"]*(?=">)/;

/* `ler` recebe o caminho do arquivo e devolve o texto. */
export function marcar(html,ler){
 // Fim de linha igual em qualquer computador, para a marca não mudar à toa.
 html=html.replace(TAG,(tudo,antes,arquivo)=>`${antes}${arquivo}?v=${resumo(ler(arquivo).replace(/\r\n/g,'\n'))}`);
 if(!VERSAO.test(html))throw new Error('index.html perdeu <meta name="mx-build">');
 // A barra da tela de abertura anda por este número: quantos scripts a página lê.
 html=html.replace(/(id="mx-abertura"[^>]*data-total=")\d*/,'$1'+(html.match(/<script\b/g)||[]).length);
 // A versão da página resume tudo, menos ela mesma.
 html=html.replace(VERSAO,'$1');
 return html.replace(VERSAO,'$1'+resumo(html));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pagina=path.join(raiz,'index.html');
 const antes=fs.readFileSync(pagina,'utf8'),depois=marcar(antes,f=>fs.readFileSync(path.join(raiz,f),'utf8'));
 if(antes!==depois)fs.writeFileSync(pagina,depois);
 console.log(antes===depois?'As marcas já estavam em dia.':`index.html marcado: versão ${VERSAO.exec(depois)[0].split('"').at(-1)}.`);
}
