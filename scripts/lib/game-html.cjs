// Leitura do index.html para os verificadores.
//
// O CSS e o JavaScript que moravam dentro do index.html foram separados em
// arquivos (lista em index-split.json, na ordem de carregamento). Muitos
// verificadores conferem trechos de código procurando texto no documento.
// readGameHtml() devolve o index.html com esses arquivos de volta no lugar
// das tags que os carregam, como <style>/<script> inline. Assim as checagens
// continuam valendo para o código, esteja ele onde estiver.
//
// Para conferir as próprias tags (o que o navegador carrega), use
// readIndexHtml(), que devolve o arquivo do disco sem as marcas ?v= de versão.
// Quem confere as marcas é verify-versao-dos-arquivos.mjs.
'use strict';
const fs=require('node:fs'),path=require('node:path');

const ROOT=path.resolve(__dirname,'..','..');
const MANIFEST=path.join(__dirname,'index-split.json');

function readIndexHtml(root=ROOT){
 return fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace(/\r\n/g,'\n').replace(/(\b(?:src|href)="(?:src|assets)\/[^"?]+\.(?:js|css))\?v=[^"]*/g,'$1');
}

function splitManifest(){
 return JSON.parse(fs.readFileSync(MANIFEST,'utf8'));
}

// Mesmas tags que a divisão escreveu no index.html.
function tagFor(group,file){
 const extra=group.attrs?' '+group.attrs:'';
 return group.tag==='style'?`<link rel="stylesheet" href="${file}"${extra}>`:`<script src="${file}"${extra}></script>`;
}

// As url() relativas foram ajustadas para a pasta de cada .css; ao voltar para o documento, voltam a partir da raiz.
function cssToDocument(file,text){
 const dir=path.posix.dirname(file);
 return text.replace(/url\(\s*(['"]?)(?!data:|https?:|\/|#)([^'")]+)\1\s*\)/g,(all,q,u)=>`url(${q}${path.posix.normalize(path.posix.join(dir,u))}${q})`);
}

function readGameHtml(root=ROOT){
 let html=readIndexHtml(root);
 for(const group of splitManifest()){
  const tags=group.files.map(f=>tagFor(group,f));
  // as tags de um grupo ficam em linhas seguidas, com o recuo da primeira
  const first=html.indexOf(tags[0]);
  if(first<0)throw new Error(`index.html não carrega ${group.files[0]} (scripts/lib/index-split.json)`);
  let end=first+tags[0].length;
  for(const t of tags.slice(1)){
   const next=html.indexOf(t,end);
   if(next<0||html.slice(end,next).trim())throw new Error(`index.html: ${t} fora do grupo de ${group.files[0]}`);
   end=next+t.length;
  }
  const body=group.files.map(f=>{
   const text=fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
   return group.tag==='style'?cssToDocument(f,text):text;
  }).join('\n');
  const open=group.attrs?`<${group.tag} ${group.attrs}>`:`<${group.tag}>`;
  html=html.slice(0,first)+`${open}\n${body}</${group.tag}>`+html.slice(end);
 }
 return html;
}

// Todos os arquivos separados, na ordem do manifesto.
function splitFiles(){
 return splitManifest().flatMap(g=>g.files);
}

exports.ROOT=ROOT;
exports.readIndexHtml=readIndexHtml;
exports.readGameHtml=readGameHtml;
exports.splitManifest=splitManifest;
exports.splitFiles=splitFiles;
