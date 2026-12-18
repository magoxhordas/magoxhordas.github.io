// O index.html só monta a página: estilos e scripts moram em arquivos próprios.
// Este verificador confere a lista de scripts/lib/index-split.json contra o index.html.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, readIndexHtml, splitManifest } from './lib/game-html.cjs';

let checks=0;
const ok=(cond,msg)=>{checks++;if(!cond)throw new Error(msg)};
const html=readIndexHtml();
const manifest=splitManifest();

// 1. Nenhum <style> ou <script> com código dentro do documento.
for(const m of html.matchAll(/<(style|script)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi)){
 const body=m[3].trim();
 if(/type="application\/(ld\+)?json"/.test(m[2]||''))continue;
 ok(!body,`index.html voltou a ter <${m[1]}> com código (${body.slice(0,60).replace(/\s+/g,' ')}…). Coloque-o num arquivo em src/ e carregue com <${m[1]==='style'?'link rel="stylesheet"':'script src'}>.`);
}

// 2. Cada arquivo da lista existe, é carregado uma única vez e na ordem da lista.
const tagOf=(g,f)=>g.tag==='style'?`<link rel="stylesheet" href="${f}"`:`<script src="${f}"`;
let last=-1;
for(const group of manifest){
 for(const file of group.files){
  ok(fs.existsSync(path.join(ROOT,file)),`${file} não existe`);
  const tag=tagOf(group,file);
  const at=html.indexOf(tag);
  ok(at>=0,`index.html não carrega ${file}`);
  ok(html.indexOf(tag,at+1)<0,`index.html carrega ${file} duas vezes`);
  ok(at>last,`${file} está fora da ordem de scripts/lib/index-split.json`);
  last=at;
 }
}

// 3. Scripts sem erro de sintaxe; nenhum com o mesmo nome de topo declarado duas vezes com let/const/class.
const lexical=new Map();
for(const group of manifest.filter(g=>g.tag==='script')){
 for(const file of group.files){
  const code=fs.readFileSync(path.join(ROOT,file),'utf8');
  try{new vm.Script(code,{filename:file})}catch(e){ok(false,`${file}: ${e.message}`)}
  for(const m of code.matchAll(/^(?:let|const|class)\s+([A-Za-z_$][\w$]*)/gm)){
   ok(!lexical.has(m[1]),`${m[1]} declarado em ${lexical.get(m[1])} e em ${file}: dois scripts clássicos não podem repetir let/const/class`);
   lexical.set(m[1],file);
  }
 }
}

// 4. Imagens e fontes citadas no CSS separado existem (os caminhos são relativos ao próprio .css).
for(const group of manifest.filter(g=>g.tag==='style')){
 for(const file of group.files){
  const css=fs.readFileSync(path.join(ROOT,file),'utf8');
  for(const m of css.matchAll(/url\(\s*(['"]?)(?!data:|https?:|#)([^'")]+)\1\s*\)/g)){
   const target=path.join(ROOT,path.dirname(file),m[2]);
   ok(fs.existsSync(target),`${file}: ${m[2]} não existe`);
  }
 }
}

const files=manifest.reduce((n,g)=>n+g.files.length,0);
console.log(`OK: index.html sem código embutido; ${files} arquivos de estilo e script carregados na ordem certa (${checks} verificações).`);
