/* Anima os cinco heróis a partir do desenho parado de cada um (assets/heroes/<classe>/idle_*.png).
   Grava a folha do jogo (assets/atlases/<classe>.png + heroes.js), a dos itens da loja no corpo
   (assets/atlases/itens-<classe>.png + .js, com as peças de lib/herois-itens.cjs) e os quadros soltos do menu,
   da escolha de herói e do acampamento (walk_* e atk_*). O desenho parado nunca é alterado.
   Uso: node scripts/build-herois.cjs [classe...] */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs');
const {CX,PE,CORTES}=require('./lib/herois-boneco.cjs'),{NQ,monta,noInstante,PESCA,pescando}=require('./lib/herois-poses.cjs'),{VISTA,QUADROS,cena}=require('./lib/herois-cenas.cjs'),FINAL=require('./lib/herois-final.cjs');
const {ordem,vestindo}=require('./lib/herois-itens.cjs'),{execFile}=require('node:child_process'),os=require('node:os'),crypto=require('node:crypto');
const raiz=path.join(__dirname,'..'),nomes={down:'south',up:'north',side:'side'};
// Célula e pé dos quadros soltos: os mesmos de HERO_IMG_SETS (src/classes/hero-visuals.js).
const SOLTOS={mage:[48,44,6],warrior:[68,56,9],archer:[60,50,9],viking:[68,56,9],necromancer:[64,52,9]};
const pivo=(cls,dir)=>[CX+SOLTOS[cls][0]/2-CORTES[cls][dir].cx,PE+SOLTOS[cls][1]-CORTES[cls].base];
function folha(cls){
 const clips={},tarefas=[];
 const guarda=(f,dir,poe,nua)=>tarefas.push({f,dir,poe,nua});
 for(const dir of ['down','up','side']){
  const poe=(nome,n,f)=>{const l=clips[dir+'_'+nome]=Array(n);for(let i=0;i<n;i++)guarda(()=>f(i),dir,k=>{l[i]=k})};
  for(const e of ['idle','walk','dash','land','hurt'])poe(e,NQ[e],i=>monta(cls,dir,e,i));
  // Golpe em duas camadas: assim as pernas continuam andando enquanto o corpo ataca.
  poe('passo',NQ.walk,i=>monta(cls,dir,'walk',i,0,'pernas'));
  for(let v=0;v<3;v++)for(const e of ['prep','atk']){poe(e+v,NQ[e],i=>monta(cls,dir,e,i,v,'cima'));poe('base_'+e+v,NQ[e],i=>monta(cls,dir,e,i,v,'pernas'));
   // De lado, o golpe também sai para as diagonais: D para baixo e U para cima, sobre as mesmas pernas.
   if(dir==='side')for(const m of ['D','U'])poe(m+'_'+e+v,NQ[e],i=>monta(cls,dir,e,i,v,'cima',m))}
 }
 // Morte e volta: uma cena só por classe, de lado ou de frente.
 for(const nome in QUADROS){const l=clips[nome]=Array(QUADROS[nome]);for(let i=0;i<l.length;i++)guarda(()=>cena(cls,nome,i),VISTA[cls],k=>{l[i]=k})}
 const [vx,vy]=pivo(cls,'side'),pesca=PESCA.map((_,i)=>{const {q,mao}=pescando(cls,i),l=[-1,Math.round(mao[0]-vx),Math.round(mao[1]-vy)];guarda(()=>q,'side',k=>{l[0]=k},true);return l});
 // O golpe final na Medusa: quadro, mão que segura as cobras e mão da arma.
 const final=Array.from({length:FINAL.N},(_,i)=>{const m=FINAL.final(cls,i).maos,l=[-1,...[m.E,m.D].flatMap(p=>[Math.round(p[0]-vx),Math.round(p[1]-vy)])];guarda(()=>FINAL.final(cls,i).q,'side',k=>{l[0]=k});return l});
 // Primeiro o herói como ele é; depois, item por item, só os pixels que mudam.
 const nus=tarefas.map(t=>t.f()),ids=ordem(cls),somas=ids.map(id=>vestindo(cls,id,()=>tarefas.map((t,i)=>t.nua?null:diferenca(t.f(),nus[i]))));
 const recorta=(q,dir)=>{const m=q.limites(),[px,py]=pivo(cls,dir);if(m.r<0)return null;const t=q.recorte(m.l,m.t,m.r-m.l+1,m.b-m.t+1);return {t,ox:m.l-px,oy:m.t-py,k:[t.w,m.l-px,m.t-py,Buffer.from(t.d).toString('base64')].join()}};
 /* Quadros iguais entram uma vez só na folha. Se o corpo é igual mas alguma peça muda, vira outro quadro no mesmo lugar. */
 const pecas=[],desenhos=new Map(),quadros=[],achados=new Map(),retalhos=[],iguais=new Map(),de=ids.map(()=>[]);
 tarefas.forEach((t,i)=>{
  const c=recorta(nus[i],t.dir);if(!c){t.poe(-1);return}
  const r=somas.map(s=>s[i]&&recorta(s[i],t.dir)),k=c.k+'|'+r.map(q=>q?q.k:'').join('|');
  if(!achados.has(k)){
   achados.set(k,quadros.length);if(!desenhos.has(c.k)){desenhos.set(c.k,c);pecas.push(c)}quadros.push(desenhos.get(c.k));
   r.forEach((q,n)=>{if(q&&!iguais.has(q.k)){iguais.set(q.k,retalhos.length);retalhos.push(q)}de[n].push(q?iguais.get(q.k):-1)});
  }
  t.poe(achados.get(k));
 });
 const monta2=(l,L)=>{let x=1,y=1,alto=0;for(const p of [...l].sort((a,b)=>b.t.h-a.t.h||b.t.w-a.t.w)){if(x+p.t.w+1>L){x=1;y+=alto+1;alto=0}p.x=x;p.y=y;x+=p.t.w+1;alto=Math.max(alto,p.t.h)}const f=new Tela(L,y+alto+1);for(const p of l)f.colar(p.t,p.x,p.y);return f};
 const reta=p=>[p.x,p.y,p.t.w,p.t.h,p.ox,p.oy],resumo=(...a)=>{const h=crypto.createHash('sha256');for(const x of a)h.update(x);return h.digest('hex').slice(0,8)},grava=(f,nome,n)=>{const a=path.join(raiz,'assets/atlases',nome+'.png');f.salvar(a);console.log(nome,f.w+'×'+f.h,fs.statSync(a).size,'bytes',n,'quadros');return fs.readFileSync(a)};
 const pi=grava(monta2(retalhos,1024),'itens-'+cls,retalhos.length),ji=path.join(raiz,'assets/atlases/itens-'+cls+'.js');
 fs.writeFileSync(ji,`// Gerado por scripts/build-herois.cjs: os itens da loja no corpo. retalhos: [x, y, largura, altura, dx, dy, ponto mais claro x, y]. de: para cada quadro do herói, o retalho do item (-1 = nada).\n(window.MXItens=window.MXItens||{}).${cls}={\n"retalhos":${JSON.stringify(retalhos.map(p=>[...reta(p),...claro(p.t)]))},\n"de":{\n${ids.map((id,n)=>` "${id}":${JSON.stringify(de[n])}`).join(',\n')}\n}};\n`);
 const pb=grava(monta2(pecas,640),cls,quadros.length);
 // v e itens: a versão de cada folha, para o navegador não juntar folha velha com tabela nova.
 return {v:resumo(pb),itens:resumo(pi,fs.readFileSync(ji)),quadros:quadros.map(reta),clips,pesca,final,vista:VISTA[cls]};
}
/* Onde a peça cintila: o pixel mais claro, de preferência no meio dela. */
function claro(t){
 let m=[-1e9,0,0];for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(!t.d[i+3])continue;const n=t.d[i]*.3+t.d[i+1]*.59+t.d[i+2]*.11-Math.hypot(x-t.w/2,y-t.h/2)*3;if(n>m[0])m=[n,x,y]}return m.slice(1);
}
/* O que o item acrescenta ou muda em cima do herói. */
function diferenca(q,nu){
 const r=new Tela(q.w,q.h);for(let i=0;i<q.d.length;i+=4){if(!q.d[i+3])continue;for(let k=0;k<4;k++)if(q.d[i+k]!==nu.d[i+k]){for(let b=0;b<4;b++)r.d[i+b]=q.d[i+b];break}}return r;
}
/* O quadro solto é pequeno: de cada lado entra o golpe que menos passa da borda. */
function golpeQueCabe(cls,dir,n,corta){
 const conta=t=>{let k=0;for(let i=3;i<t.d.length;i+=4)k+=t.d[i]>0;return k};let melhor=[1e9,0];
 for(let v=0;v<3;v++){let fora=0;for(let i=0;i<n;i++){const q=noInstante(cls,dir,v,-.3+i*1.2/n,undefined,i===n-1);fora+=conta(q)-conta(corta(q))}if(fora<melhor[0])melhor=[fora,v]}
 return melhor[1];
}
function soltos(cls){
 const [lado,pe,n]=SOLTOS[cls];
 for(const dir of ['down','up','side']){
  const [px,py]=pivo(cls,dir),corta=q=>q.recorte(px-lado/2,py-pe,lado,lado),d=path.join(raiz,'assets/heroes',cls),v=golpeQueCabe(cls,dir,n,corta);
  for(let i=0;i<6;i++)corta(monta(cls,dir,'walk',i*NQ.walk/6)).salvar(path.join(d,`walk_${nomes[dir]}_${i}.png`));
  for(let i=0;i<n;i++)corta(noInstante(cls,dir,v,-.3+i*1.2/n,undefined,i===n-1)).salvar(path.join(d,`atk_${nomes[dir]}_${i}.png`));
 }
}
const js=path.join(raiz,'assets/atlases/heroes.js'),pede=process.argv.slice(2),todos=Object.keys(SOLTOS);
if(pede[0]==='--parte'){const d=folha(pede[1]);soltos(pede[1]);fs.writeFileSync(pede[2],JSON.stringify(d))}
else (async()=>{
 // Uma classe por processo, sem ocupar a máquina toda.
 const dados={},fila=pede.length?[...pede]:[...todos],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'herois-'));
 if(pede.length&&fs.existsSync(js)){const w={};new Function('window',fs.readFileSync(js,'utf8'))(w);Object.assign(dados,w.MXAtlas)}
 const um=async()=>{for(let c;c=fila.shift();){const arq=path.join(tmp,c+'.json');await new Promise((ok,nao)=>execFile(process.execPath,[__filename,'--parte',c,arq],(e,o,r)=>{process.stdout.write(o);e?nao(new Error(r||e.message)):ok()}));dados[c]=JSON.parse(fs.readFileSync(arq,'utf8'))}};
 try{await Promise.all(Array.from({length:Math.max(1,Math.min(5,os.cpus().length>>1))},um))}finally{fs.rmSync(tmp,{recursive:true,force:true})}
 fs.writeFileSync(js,'// Gerado por scripts/build-herois.cjs. quadros: [x, y, largura, altura, dx, dy] a partir do pé. pesca: [quadro, mão x, mão y]. final: [quadro, mão nas cobras x, y, mão da arma x, y].\nwindow.MXAtlas={\n'+todos.map(c=>` ${c}:${JSON.stringify(dados[c])}`).join(',\n')+'\n};\n');
 console.log('heroes.js',fs.statSync(js).size,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1});
