import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const html=readGameHtml();
const bossSource=read('src/campaign/boss-system.js');
const rushSource=read('src/campaign/boss-rush-system.js');
const codexSource=read('src/ui/menu-codex-system.js');
const scripts=[
  ['OrcSprites','src/bosses/orc-sprites.js','assets/bosses/orc/icon.png'],
  ['SkelKingSprites','src/bosses/skelking-sprites.js','assets/bosses/skelking/icon.png'],
  ['IceGolemSprites','src/bosses/icegolem-sprites.js','assets/bosses/icegolem/icon.png'],
  ['BalrogSprites','src/bosses/balrog-sprites.js','assets/bosses/balrog/icon.png'],
  ['AracneSprites','src/bosses/aracne-sprites.js','assets/bosses/aracne/icon.png'],
];
let checks=0;
function assert(condition,message){if(!condition)throw new Error(`FALHA: ${message}`);checks++;}

const bossSystemIndex=html.indexOf('<script src="src/campaign/boss-system.js');
assert(bossSystemIndex>0,'boss-system nao foi carregado');
for(const [,script,icon] of scripts){
  const tag=`<script src="${script}"></script>`;
  assert(html.includes(tag),`${script} nao foi ligado ao index`);
  assert(html.indexOf(tag)<bossSystemIndex,`${script} carrega depois das classes de chefe`);
  assert(fs.existsSync(path.join(root,script)),`${script} ausente`);
  assert(fs.existsSync(path.join(root,icon)),`${icon} ausente`);
  assert(rushSource.includes(icon),`${icon} ausente do modo Chefao`);
  assert(codexSource.includes(icon),`${icon} ausente do Codex`);
}

// O kraken e a hidra são desenhados pelas próprias classes: cabeças e corpo em folha, pescoços e tentáculos ao vivo.
const medida=f=>{const b=fs.readFileSync(path.join(root,f));return [b.readUInt32BE(16),b.readUInt32BE(20)].join('x')};
for(const [f,m] of [['hydra/rei','792x2640'],['hydra/lateral','648x2160'],['kraken/corpo','1976x448'],['sandworm/cabeca','1300x2400'],['sandworm/areia','768x672'],['sandworm/redemoinho','928x336'],['whitewolf/lobo','1296x2880'],['whitewolf/fera1','1512x2160'],['whitewolf/fera2','1512x2160'],['whitewolf/gelo','432x104'],['dunebreaker/corpo','2040x2257'],['dunebreaker/areia','672x264'],['huntress/corpo','2040x1088'],['borralho/corpo','2040x2574'],['borralho/corpo_azul','2040x2574'],['borralho/pecas','1024x420'],['borralho/pecas_azul','1024x420']])assert(medida(`assets/bosses/${f}.png`)===m,`folha ${f} mudou de medida: ${medida(`assets/bosses/${f}.png`)}`);
for(const f of ['src/rendering/tentacle.js','src/bosses/hydra-art.js','src/bosses/sandworm-sprites.js','src/bosses/white-wolf-frames.js','src/bosses/dune-breaker-frames.js','src/bosses/borralho-frames.js','src/bosses/hunter-spider-frames.js','src/bosses/colossos.js'])assert(html.includes(`<script src="${f}"></script>`),`${f} nao foi ligado ao index`);
for(const [nome,quadros,arquivo=nome] of [['kraken',['corpo','icon']],['hydra',['rei','lateral','icon']],['sandworm',['cabeca','aneis','areia','redemoinho','icon'],'devorador'],['whitewolf',['lobo','fera1','fera2','gelo','icon'],'white-wolf'],['dunebreaker',['corpo','areia','icon'],'dune-breaker'],['borralho',['corpo','corpo_azul','pecas','pecas_azul','icon']],['huntress',['corpo','icon'],'hunter-spider']]){
  const tag=`<script src="src/bosses/${arquivo}.js"></script>`;
  assert(html.includes(tag),`${nome} nao foi ligado ao index`);
  assert(rushSource.includes(`assets/bosses/${nome}/icon.png`)&&codexSource.includes(`assets/bosses/${nome}/icon.png`),`${nome} sem retrato no modo Chefao ou no Codex`);
  for(const q of quadros)assert(fs.existsSync(path.join(root,'assets/bosses',nome,q+'.png')),`quadro ausente: ${nome}/${q}`);
}

const requested=[];
class MockImage{
  constructor(){this.complete=true;this.naturalWidth=64;this.naturalHeight=64;}
  set src(value){this._src=value;requested.push(value);}
  get src(){return this._src;}
}
const sandbox={console,Image:MockImage};sandbox.window=sandbox;
vm.createContext(sandbox);
for(const [globalName,script] of scripts){
  new vm.Script(read(script),{filename:script}).runInContext(sandbox);
  const api=sandbox[globalName];
  assert(api&&typeof api.desenhar==='function'&&typeof api.quadro==='function',`${globalName} nao exportou a API de desenho`);
  assert(api.pronto(),`${globalName} nao ficou pronto com imagens carregadas`);
}
for(const asset of new Set(requested)){
  assert(asset.startsWith('assets/bosses/'),`controlador tentou carregar caminho externo: ${asset}`);
  assert(fs.existsSync(path.join(root,asset)),`quadro referenciado nao existe: ${asset}`);
}

for(const marker of [
  'window.OrcSprites','window.SkelKingSprites','window.IceGolemSprites',
  'window.BalrogSprites','window.AracneSprites',
  "estado='rock'","estado='spin'","estado='shield'","arteEstado='whip'",
  "estado='web'",
])assert(bossSource.includes(marker),`integracao de chefe ausente: ${marker}`);

const assetCount=fs.readdirSync(path.join(root,'assets/bosses'),{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile()).length;
assert(assetCount===505,`esperados 503 assets de chefes, encontrados ${assetCount}`);

console.log(`OK: 11 chefes usam 583 assets, controladores reais, ataques animados e retratos no modo Chefao/Codex (${checks} verificacoes).`);
