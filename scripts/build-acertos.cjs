/* Gera a animação do golpe acertando: assets/effects/acertos.png e src/rendering/acertos-atlas.js.
   A imagem tem quatro colunas iguais, uma por tom, só com a máscara; o jogo pinta cada coluna com a
   cor da arma ou do elemento (src/rendering/acertos.js). Uso: node scripts/build-acertos.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs');
const {MEIO,QUADROS,ANGULOS,ORDEM,desenha}=require('./lib/acertos.cjs');
const raiz=path.join(__dirname,'..'),L=512,dados={},faixas=[];let y=0;
for(const fam of ORDEM){
 const pecas=[],partes={corpo:[],fora:[]};
 for(const parte in partes)for(let a=0;a<ANGULOS;a++){
  const l=[];for(let i=0;i<QUADROS;i++){const t=desenha(fam,parte,a,i),m=t.limites();if(m.r<0){l.push(0);continue}
   const w=m.r-m.l+1,h=m.b-m.t+1,q=[0,0,w,h,m.l-MEIO,m.t-MEIO];l.push(q);pecas.push({q,t:t.recorte(m.l,m.t,w,h)})}
  partes[parte].push(l);
 }
 pecas.sort((a,b)=>b.q[3]-a.q[3]);let x=0,yy=0,alto=0;
 for(const {q} of pecas){if(x+q[2]+1>L){x=0;yy+=alto+1;alto=0}q[0]=x;q[1]=yy;x+=q[2]+1;alto=Math.max(alto,q[3])}
 const h=yy+alto+1;dados[fam]={y,h,...partes};faixas.push({y,pecas});y+=h;
}
const H=y,folha=new Tela(L*4,H),nivel=v=>v>220?0:v>160?1:v>90?2:3;
for(const {y,pecas} of faixas)for(const {q,t} of pecas)for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){const k=(j*t.w+i)*4;if(t.d[k+3])folha.ponto(q[0]+i+nivel(t.d[k])*L,y+q[1]+j,'#ffffff')}
fs.mkdirSync(path.join(raiz,'assets/effects'),{recursive:true});
const png=path.join(raiz,'assets/effects/acertos.png');folha.salvar(png);
fs.writeFileSync(path.join(raiz,'src/rendering/acertos-atlas.js'),`// Gerado por scripts/build-acertos.cjs. Por família: faixa na folha e, para cada ângulo, oito quadros [x, y, largura, altura, dx, dy].\nwindow.MXAcertosAtlas=${JSON.stringify({largura:L,familias:dados}).replace(/"(espada|machado|arco|lanca|besta|martelo|cajado|necro|corrente)":/g,'\n $1:')};\n`);
console.log('acertos.png',L*4+'×'+H,fs.statSync(png).size,'bytes;',fs.statSync(path.join(raiz,'src/rendering/acertos-atlas.js')).size,'bytes de atlas');
