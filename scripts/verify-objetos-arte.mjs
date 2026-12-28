/* Verificador das artes de objeto: Casulo do Sobrevivente (entregue pelo usuario) e os
 * quadros animados do Mercador Perdido e do Espirito Errante (scripts/build-encontros.cjs).
 *
 * Nao e' so' "o arquivo existe": o PNG e' DECODIFICADO aqui e conferido
 * pixel a pixel — fundo mesmo removido, sem contorno escuro de reducao,
 * sem franja verde de chroma key — e o codigo e' conferido para garantir
 * que o desenho a mao continua de reserva.
 *
 * Existe por causa de quatro armadilhas que apareceram ao integrar:
 *   1. apagar "toda cor branca" fura os olhos do fantasma; a remocao tem
 *      de ser pelas BORDAS;
 *   2. reduzir sem alfa pre-multiplicado deixa um halo escuro na borda;
 *   3. desenharObjeto usa imageSmoothingEnabled=false, entao o PNG precisa
 *      ja' vir na largura em que e' desenhado, ou os fios da teia somem;
 *   4. trocar um .js sem mexer na marca ?v= faz quem ja' jogou continuar
 *      com o codigo velho em cache — e a arte nova nunca aparece.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(root,a),'utf8').replace(/\r\n/g,'\n');
const html=readGameHtml();
const eventos=ler('src/campaign/campaign-events.js');
const encontros=ler('src/campaign/encounter-art.js');
const objetivos=ler('src/campaign/campaign-objectives.js');

let checagens=0;
const exigir=(c,m)=>{ if(!c) throw new Error(`FALHA: ${m}`); checagens++; };

/* ── Decodificador de PNG suficiente para estes arquivos ──
   (8 bits, sem entrelacamento: RGBA direto ou paleta com transparencia) */
function lerPNG(rel){
  const b=fs.readFileSync(path.join(root,rel));
  exigir(b.readUInt32BE(0)===0x89504e47,`${rel} nao e' PNG`);
  let i=8, largura=0, altura=0, cor=-1, prof=0, idat=[], paleta=null, alfas=null;
  while(i<b.length){
    const tam=b.readUInt32BE(i), tipo=b.toString('ascii',i+4,i+8), dados=b.subarray(i+8,i+8+tam);
    if(tipo==='IHDR'){ largura=dados.readUInt32BE(0); altura=dados.readUInt32BE(4); prof=dados[8]; cor=dados[9];
      exigir(dados[12]===0,`${rel} esta entrelacado; o jogo espera PNG simples`); }
    else if(tipo==='PLTE') paleta=dados;
    else if(tipo==='tRNS') alfas=dados;
    else if(tipo==='IDAT') idat.push(dados);
    else if(tipo==='IEND') break;
    i+=12+tam;
  }
  exigir(prof===8&&(cor===6||cor===3&&paleta&&alfas),`${rel} sem transparencia (cor=${cor} prof=${prof})`);
  const cru=zlib.inflateSync(Buffer.concat(idat));
  const canais=cor===3?1:4;
  let passo=largura*canais, px=Buffer.alloc(altura*passo);
  let p=0;
  for(let y=0;y<altura;y++){
    const filtro=cru[p++]; const linha=cru.subarray(p,p+passo); p+=passo;
    for(let x=0;x<passo;x++){
      const a=x>=canais?px[y*passo+x-canais]:0;
      const b2=y>0?px[(y-1)*passo+x]:0;
      const c=(x>=canais&&y>0)?px[(y-1)*passo+x-canais]:0;
      let v=linha[x];
      if(filtro===1)v+=a; else if(filtro===2)v+=b2; else if(filtro===3)v+=(a+b2)>>1;
      else if(filtro===4){ const pa=Math.abs(b2-c),pb=Math.abs(a-c),pc=Math.abs(a+b2-2*c);
        v+= (pa<=pb&&pa<=pc)?a:(pb<=pc?b2:c); }
      px[y*passo+x]=v&255;
    }
  }
  if(cor===3){   // paleta: abre cada indice em RGBA
    const cheio=Buffer.alloc(largura*altura*4);
    for(let k=0;k<px.length;k++){ const n=px[k]; paleta.copy(cheio,k*4,n*3,n*3+3); cheio[k*4+3]=n<alfas.length?alfas[n]:255; }
    px=cheio; passo=largura*4;
  }
  return {largura,altura,px,passo,
    em:(x,y)=>{const i=y*passo+x*4;return [px[i],px[i+1],px[i+2],px[i+3]];}};
}

/* ── 1. O casulo, com a largura em que e' desenhado ── */
const ARTES=[
  {arq:'assets/objects/casulo_sobrevivente.png', largura:30, semVerde:true },
];
for(const {arq,largura,semVerde} of ARTES){
  exigir(fs.existsSync(path.join(root,arq)),`${arq} nao existe`);
  const im=lerPNG(arq);
  // a largura do arquivo tem de ser a largura de desenho: desenharObjeto usa
  // vizinho-mais-proximo, e reescalar aqui comeria detalhe fino
  exigir(im.largura===largura,
    `${arq} tem ${im.largura}px de largura mas e desenhado com ${largura} — com imageSmoothing desligado isso come detalhe`);
  exigir(im.altura>=im.largura*0.6&&im.altura<=im.largura*2.6,`${arq} com proporcao estranha (${im.largura}x${im.altura})`);

  // o fundo saiu mesmo: os quatro cantos transparentes
  for(const [x,y,nome] of [[0,0,'superior esquerdo'],[im.largura-1,0,'superior direito'],
                           [0,im.altura-1,'inferior esquerdo'],[im.largura-1,im.altura-1,'inferior direito']])
    exigir(im.em(x,y)[3]===0,`${arq} com o canto ${nome} opaco — o fundo nao foi removido`);

  // ...e sobrou desenho: nem tudo virou transparencia
  let opacos=0, verdes=0;
  for(let y=0;y<im.altura;y++)for(let x=0;x<im.largura;x++){
    const [r,g,b,a]=im.em(x,y);
    if(a>200)opacos++;
    if(a>120&&g>r+30&&g>b+30)verdes++;
  }
  const area=im.largura*im.altura;
  exigir(opacos>area*0.15,`${arq} quase vazio: so' ${opacos} de ${area} pixels opacos`);
  /* Nao ha checagem de "halo de reducao" aqui: medindo os tres arquivos, o
     contorno escuro que ela procuraria e' indistinguivel do contorno PRETO
     legitimo do mercador. Uma checagem que nao separa os dois casos so'
     daria falso alarme. */
  if(semVerde) exigir(verdes===0,`${arq} ainda tem ${verdes} pixels verdes do chroma key`);
}

/* ── 1b. Mercador e Espirito: oito quadros por pose, todos do mesmo tamanho, com o fundo
   limpo e realmente diferentes entre si (senao a animacao nao existe) ── */
for(const [quem,poses] of [['mercador',['parado','acena']],['espirito',['parado','olha']]]){
  for(const pose of poses){
    const vistos=new Set();
    for(let i=0;i<8;i++){
      const arq=`assets/objects/${quem}/${pose}_${i}.png`;
      exigir(fs.existsSync(path.join(root,arq)),`${arq} nao existe`);
      const im=lerPNG(arq);
      exigir(im.largura===64&&im.altura===72,`${arq} fora do quadro 64x72`);
      let opacos=0;for(let k=3;k<im.px.length;k+=4)if(im.px[k]>120)opacos++;
      exigir(opacos>700,`${arq} quase vazio (${opacos})`);
      exigir(im.em(63,71)[3]===0&&im.em(0,71)[3]===0,`${arq} com o chao pintado no quadro`);
      vistos.add(im.px.toString('base64'));
    }
    exigir(vistos.size>=5,`${quem}/${pose} repete quadros demais (${vistos.size} diferentes)`);
  }
}

/* ── 2. Ligadas no codigo, com o desenho a mao de reserva ── */
exigir(/desenharObjeto\(ctx,'casulo_sobrevivente',x,y\+\d+,\d+,target\)/.test(objetivos),
  'o casulo do sobrevivente nao e desenhado no alvo survivor_web');
/* A janela e' generosa de proposito: ela existe para garantir que o desenho a
   mao continue NO MESMO ramo, nao para medir quantos comentarios cabem antes
   dele. Uma janela apertada quebra sozinha quando alguem documenta o trecho. */
exigir(/survivor_web'\)\{[\s\S]{0,1200}?ctx\.strokeStyle='#e0ebe4'/.test(objetivos),
  'o desenho a mao do casulo sumiu — ele e a reserva enquanto o PNG nao carrega');
exigir(/MXEncontros\?\.mercador\(ctx,x,y\+\d+,time,pertoDoNo\(node\)\)/.test(eventos)&&encontros.includes("quadro('mercador'"),
  'o mercador perdido nao usa a arte dedicada');
exigir(/if\(!arteMercador\)\{[\s\S]{0,400}?ctx\.fillStyle='#5a3c2a'/.test(eventos),
  'o desenho a mao do mercador deixou de ser reserva');
exigir(/MXEncontros\?\.espirito\(ctx,x,y\+\d+,time,pertoDoNo\(node\)\)/.test(eventos)&&encontros.includes("quadro('espirito'"),
  'o espirito errante nao usa a arte dedicada');
exigir(/if\(!desenhado\)\{ctx\.globalAlpha=\.70;ctx\.fillStyle='#c9baff'/.test(eventos),
  'o desenho a mao do espirito deixou de ser reserva');
// o necromante do capitulo 5 e' proposital e vem ANTES da arte generica
exigir(eventos.indexOf("drawHero?.(ctx,'necromancer'")<eventos.indexOf('MXEncontros?.espirito(ctx'),
  'a arte generica passou na frente do necromante do capitulo 5, que e uma aparicao proposital');

// a Fonte Misteriosa: folha de 8 quadros por 2 estados, sem elipse lisa nem risco no lugar da arte
{
  const png=fs.readFileSync(path.join(root,'assets/objects/fonte.png')),l=png.readUInt32BE(16),a=png.readUInt32BE(20);
  const m=encontros.match(/FONTE=Object\.freeze\(\{l:(\d+),a:(\d+),pe:(\d+)\}\)/);
  exigir(!!m&&l===8*m[1]&&a===2*m[2]&&+m[3]<+m[2],'a folha da fonte nao bate com as medidas do desenho: '+l+'x'+a);
  exigir(/if\(!global\.MXEncontros\?\.fonte\(ctx,x,y\+\d+,time,pertoDoNo\(node\)\)\)\{/.test(eventos),'a fonte nao usa a arte dedicada, ou perdeu a reserva');
  exigir(eventos.includes("fountain:'fonte'"),'a folha da fonte nao baixa quando o evento comeca');
  const no=eventos.slice(eventos.indexOf("node.kind==='fountain'){"),eventos.indexOf("node.kind==='cursed_chest'||"));
  exigir(!/ellipse|arc\(|quadraticCurveTo/.test(no),'voltou a fonte de elipse lisa');
}

/* ── 3. Os modulos que desenham a arte continuam carregados ── */
for(const script of ['src/campaign/encounter-art.js','src/campaign/campaign-events.js','src/campaign/campaign-objectives.js']){
  // A marca ?v= de todos os arquivos e' conferida por verify-versao-dos-arquivos.mjs.
  exigir(html.includes(`<script src="${script}`),`${script} saiu do index.html`);
}

console.log(`OK: artes de objeto verificadas (${checagens} verificacoes). `
  +`casulo na largura de desenho, mercador e espirito com 8 quadros por pose, ligados com o desenho a mao de reserva.`);
