/* Folhas dos chefes do navio, na grade de 2 em 2 unidades do convés.
   hydra/rei.png e hydra/lateral.png: 6 colunas (quatro bocas, tonta, com dor) por 20 linhas
   (perfil para a direita e para a esquerda em seis inclinações, três quartos em três, frente e costas).
   kraken/corpo.png: 19 colunas por 4 linhas (frente, esquerda, direita, costas); os tentáculos são do jogo.
   As medidas são repetidas em src/bosses/hydra-art.js e src/bosses/kraken.js.
   Uso: node scripts/build-chefes-navio.cjs */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs');
const H=require('./lib/hidra.cjs'),K=require('./lib/kraken.cjs');
const {sin,PI}=Math,RAIZ=path.join(__dirname,'..','assets','bosses'),LUZ=[-.5,-.7,.5];

/* ═══ Hidra ═══ */
const PERFIL=[-.7,-.35,0,.35,.7,1.05],QUINA=[-.1,.35,.8];
const BOCAS=[{ab:0},{ab:.36},{ab:.7},{ab:1},{ab:.5,olho:'xis'},{ab:.75,olho:'dor'}];
const TIPOS={rei:{n:132,k:.74},lateral:{n:108,k:.6,curto:1}};
for(const [nome,{n,...o}] of Object.entries(TIPOS)){
 const linhas=[];
 for(const s of [1,-1])for(const a of PERFIL)linhas.push([H.cabecaPerfil,{s,a}]);
 for(const s of [1,-1])for(const a of QUINA)linhas.push([H.cabecaPerfil,{s,a,kx:.72}]);
 linhas.push([H.cabecaRei,{s:1}],[H.cabecaCostas,{s:1}]);
 const folha=new Tela(n*BOCAS.length,n*linhas.length);
 linhas.forEach(([fn,q],j)=>BOCAS.forEach(({ab,olho},i)=>{
  const t=new Tela(n,n);fn(t,{x:n/2,y:n/2,...o,...q,olho},H.PELES[nome],LUZ,ab);
  const m=t.limites();if(m.l<1||m.t<1||m.r>n-2||m.b>n-2)throw new Error(`${nome}: linha ${j} coluna ${i} não cabe em ${n}: ${JSON.stringify(m)}`);
  folha.colar(t,i*n,j*n);
 }));
 folha.salvar(path.join(RAIZ,'hydra',nome+'.png'));
 if(nome==='rei'){ // Retrato: a cabeça inteira, com os chifres, em tamanho menor.
  const t=new Tela(90,90);H.cabecaRei(t,{x:45,y:45,k:.42,s:1},H.PELES.rei,LUZ,.25);const m=t.limites(),w=m.r-m.l+1,h=m.b-m.t+1;
  t.recorte(m.l-((62-w)>>1),m.t-((62-h)>>1),62,62).salvar(path.join(RAIZ,'hydra','icon.png'));
 }
}

/* ═══ Kraken ═══ */
const QUADROS=[
 ...Array.from({length:6},(_,i)=>({re:sin(i/6*PI*2)})),              // 0-5 respira
 {re:.2,olho:'fechado'},                                            // 6 pisca
 {incha:.5,est:-.15,bravo:1,pende:-4},{incha:.9,est:-.3,bravo:1,pende:-7,re:.6}, // 7-8 arma
 {est:.8,incha:-.4,bravo:1,boca:.55,pende:9},{est:.3,bravo:1,boca:.3,pende:5},   // 9-10 bate
 {est:.55,bravo:1,boca:1,pende:2},{est:.4,bravo:1,boca:.85,pende:1,re:1},        // 11-12 ruge
 {incha:1.1,bravo:1,olho:'fechado',est:-.2},{incha:1.8,bravo:1,olho:'fechado',est:-.45}, // 13-14 incha
 {incha:-.7,est:.7,bravo:1,boca:.9,pende:7},{incha:-.4,est:.3,bravo:1,boca:.6,pende:4},   // 15-16 esguicha
 {incha:-.3,olho:'dor',boca:.5,pende:-6},                           // 17 dor
 {incha:-.6,olho:'xis',boca:.4,re:-1},                              // 18 fim
];
const corpo=new Tela(K.LARG*QUADROS.length,K.ALT*4);
[[0,false],[-1,false],[1,false],[0,true]].forEach(([vira,costas],j)=>QUADROS.forEach(({pende=0,...o},i)=>{
 const t=new Tela(K.LARG,K.ALT);K.corpo(t,vira,costas,{...o,inc:vira*pende});
 const m=t.limites();if(m.l<1||m.t<1||m.r>K.LARG-2)throw new Error(`kraken: linha ${j} coluna ${i} não cabe: ${JSON.stringify(m)}`);
 corpo.colar(t,i*K.LARG,j*K.ALT);
}));
corpo.salvar(path.join(RAIZ,'kraken','corpo.png'));
{const t=K.retrato(),m=t.limites(),n=Math.max(m.r-m.l,m.b-m.t)+3;t.recorte(m.l-((n-(m.r-m.l+1))>>1),m.t-((n-(m.b-m.t+1))>>1),n,n).salvar(path.join(RAIZ,'kraken','icon.png'));console.log('retrato do kraken',n)}
console.log('Folhas gravadas em assets/bosses/{hydra,kraken}');
