/* Nenhum herói passa da moldura: o retrato da HUD (src/ui/vigil-hud.js) roda aqui com os ícones de verdade,
   e a carta da escolha de herói corta o que a arma levar para fora dela. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8').replace(/\r\n/g,'\n');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)};
const CLASSES=['warrior','viking','archer','mage','necromancer'];

/* PNG de 8 bits, com ou sem paleta, até RGBA. */
function png(arquivo){
 const b=fs.readFileSync(raiz+arquivo),w=b.readUInt32BE(16),h=b.readUInt32BE(20),tipo=b[25];assert.equal(b[24],8,arquivo+': 8 bits');
 let p=8,plte,trns;const idat=[];while(p<b.length){const t=b.readUInt32BE(p),nome=b.toString('latin1',p+4,p+8),d=b.subarray(p+8,p+8+t);if(nome==='PLTE')plte=d;if(nome==='tRNS')trns=d;if(nome==='IDAT')idat.push(d);p+=t+12}
 const c={0:1,2:3,3:1,4:2,6:4}[tipo],s=zlib.inflateSync(Buffer.concat(idat)),l=w*c,o=Buffer.alloc(l*h),a=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++){const f=s[y*(l+1)];for(let x=0;x<l;x++){const e=x>=c?o[y*l+x-c]:0,u=y?o[(y-1)*l+x]:0,q=x>=c&&y?o[(y-1)*l+x-c]:0,z=e+u-q,A=Math.abs(z-e),B=Math.abs(z-u),C=Math.abs(z-q);o[y*l+x]=s[y*(l+1)+1+x]+[0,e,u,(e+u)>>1,A<=B&&A<=C?e:B<=C?u:q][f]}}
 for(let i=0;i<w*h;i++){const v=o[i*c];a[i*4+3]=tipo===3?trns&&v<trns.length?trns[v]:plte?255:0:tipo===6?o[i*c+3]:tipo===4?o[i*c+1]:255}
 return {w,h,a};
}
const hud=ler('src/ui/vigil-hud.js'),corpo=hud.slice(hud.indexOf('const VAO='),hud.indexOf('/* Os amuletos valem'));ok(corpo.includes('function retrato'),'achou o recorte do retrato');
/* Roda o recorte com uma figura e devolve onde ela caiu no quadro. */
function recorta(fig){
 let pos=null;const tela=()=>({width:0,height:0,getContext(){const t=this;return {drawImage:(_,x,y)=>{if(x||y||t.width!==fig.w)pos={x,y,lado:t.width}},getImageData:()=>({data:fig.a})}},toDataURL:()=>'data:recorte'});
 const g={Map,Math,d:{createElement:tela},Image:class{constructor(){this.naturalWidth=fig.w;this.naturalHeight=fig.h}set src(v){this.onload()}}};
 vm.createContext(g);vm.runInContext(corpo+';globalThis.retrato=retrato;globalThis.VAO=VAO',g);const img={};g.retrato(img,'x.png');assert.equal(img.src,'data:recorte','recortou');
 let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let i=0;i<fig.w*fig.h;i++)if(fig.a[i*4+3]>20){const x=i%fig.w,y=i/fig.w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 return {vao:g.VAO,esq:x0+pos.x,dir:x1+pos.x,topo:y0+pos.y,pe:y1+pos.y};
}
for(const c of CLASSES){
 const q=recorta(png('assets/heroes/'+c+'/icon.png'));
 ok(q.esq>=0&&q.dir<q.vao,c+' cabe de lado: '+q.esq+' a '+q.dir);ok(q.pe===q.vao-2,c+' pisa dentro da moldura: '+q.pe);ok(q.topo>=-1,c+' tem a cabeca inteira: '+q.topo);
}
// Com a loja inteira no corpo, o contorno cresce para qualquer lado.
for(const [x,y,w,h] of [[22,2,47,60],[60,30,34,50],[0,10,20,46],[30,40,47,56]]){const fig={w:96,h:96,a:new Uint8ClampedArray(96*96*4)};for(let j=y;j<Math.min(96,y+h);j++)for(let i=x;i<Math.min(96,x+w);i++)fig.a[(j*96+i)*4+3]=255;const q=recorta(fig);ok(q.esq>=0&&q.dir<q.vao&&q.pe===q.vao-2,'vestido, cabe: '+JSON.stringify(q))}

const css=ler('src/ui/vigil.css'),cartas=ler('src/ui/char-select.js');
const caixa=+css.match(/#vg-hud \.vh-portrait\{width:calc\(var\(--u\) \* (\d+)\)/)[1],foto=css.match(/#vg-hud \.vh-portrait img\{[^}]*width:calc\(var\(--u\) \* (\d+)\);height:calc\(var\(--u\) \* (\d+)\)/);
ok(+foto[1]===+foto[2]&&+foto[1]===+corpo.match(/VAO=(\d+)/)[1],'um pixel do heroi e uma unidade da HUD');ok(caixa>=+foto[1]+4,'e a moldura sobra dos dois lados: '+caixa+' para '+foto[1]);
ok(/#char-select \.cs-heroi\{overflow:hidden;overflow:clip\}/.test(css),'a carta corta a arma na borda');
ok(/translateY\(3%\) scale\(/.test(cartas),'e deixa espaco para o que ele ergue');
const cel=ler('src/ui/celular.css');ok(/#post-run-screen \.pr-portrait\{width:calc\(var\(--um\) \* 28\)!important;height:calc\(var\(--um\) \* 28\)!important[^}]*overflow:hidden/.test(cel)&&/\.pr-result-mark\{left:auto!important;top:auto!important/.test(cel),'no fim da partida, no celular, o heroi cabe e a caveira nao tapa o rosto');
console.log('Retratos OK: '+n+' checagens (cinco herois na HUD, com e sem itens, e as cartas).');
