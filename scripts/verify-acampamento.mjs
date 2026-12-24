/* O acampamento por inteiro: a colisão bate com o desenho, tudo é alcançável a pé, dá para passar
   por trás do que é alto, ninguém entra na água e os passatempos têm lugar e falas próprias. */
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
let checagens=0;
const ok=(c,m)=>{checagens++;if(!c)throw new Error('acampamento: '+m)};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const g={console,Image:class{},SaveSystem:{dados:{},readJSON(k,p){return this.dados[k]??p},writeJSON(k,v){this.dados[k]=v;return true}}};
g.window=g.globalThis=g;vm.createContext(g);
for(const f of ['collision-map','casas-atlas','objetos-atlas','valley-scene','interaction-data','residents','passatempos-falas','passatempos'])vm.runInContext(ler(`src/camp/${f}.js`),g,{filename:f});
const V=g.CampValley,R=g.CampResidents,M=g.CampCollisionMap,cena=g.CampValleyScene;

// ── Chão livre, com a mesma sola do jogo ──
const mapa=M.create((fx,fy,fw,fh)=>({fx,fy,fw,fh}),(fx,fy,frx,fry)=>({fx,fy,frx,fry}));
const bloq=M.index(mapa.BLOQUEIOS,mapa.BLOQUEIOS_CIRCULARES,mapa.PASSAGENS);
const livre=(x,y)=>x>10&&y>0&&x<V.width-10&&y+13<V.height&&M.FOOTPRINT.every(([a,b])=>!bloq(x+a,y+8+b));
const P=4,W=V.width/P,H=V.height/P,visto=new Uint8Array(W*H),fila=[[V.chegada.x/P,V.chegada.y/P]];
ok(livre(V.chegada.x,V.chegada.y),'o herói nasce dentro de alguma coisa');
visto[fila[0][1]*W+fila[0][0]]=1;
for(let h=0;h<fila.length;h++)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=fila[h][0]+i,y=fila[h][1]+j;
  if(x<0||y<0||x>=W||y>=H||visto[y*W+x]||!livre(x*P,y*P))continue;
  visto[y*W+x]=1;fila.push([x,y]);
}
const chega=(x,y,r=4)=>{for(let j=-r;j<=r;j+=2)for(let i=-r;i<=r;i+=2)if(visto[Math.round((y+j)/P)*W+Math.round((x+i)/P)])return true;return false};
let ilhas=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!visto[y*W+x]&&livre(x*P,y*P))ilhas++;
ok(ilhas<20,`há chão livre onde ninguém chega: ${ilhas} células`);
for(const [id,[x,y]] of Object.entries(R.destinations))ok(chega(x,y),'destino do mapa sem caminho: '+id);
for(const p of R.cast)for(const s of [...p.stops,p.seat])ok(chega(...s),`${p.name} não alcança ${s}`);
for(const s of R.circle)ok(chega(...s),'lugar da roda sem caminho: '+s);
for(const n of V.nodes)ok([...Array(16)].some((_,a)=>chega(n.x+34*Math.cos(a/8*Math.PI),n.y+34*Math.sin(a/8*Math.PI))),'recurso sem acesso: '+n.item+' '+n.id);

// ── Cada peça é sólida só no pé, e o pé cabe no desenho ──
const pontos=g.CampInteractionData.create(new Proxy({},{get:()=>()=>{}}));
const caixa=o=>{const b=V.BASES[o.nome],k=o.nome==='rocha'?o.v:1;ok(b,'peça sem base sólida: '+o.nome);
  return Array.isArray(b)?[o.x+b[0],o.y+b[1],o.x+b[0]+b[2],o.y+b[1]+b[3]]:[o.x-b.rx*k,o.y+b.y-b.ry*k,o.x+b.rx*k,o.y+b.y+b.ry*k]};
const solidos=V.objetos.map(o=>[o.nome+' '+o.x+','+o.y,...caixa(o),o]);
for(const [nome,l,t,r,b] of solidos)ok(bloq((l+r)/2,(t+b)/2),'dá para atravessar '+nome);
for(const [id,x,y] of V.homes){
  const [,,w,h,ax,ay]=g.CampCasas[id],[l,t,r,b]=caixa({nome:id,x,y});
  ok(l>=x-2*ax-2&&r<=x-2*ax+2*w+2,`parede invisível ao lado de ${id}`);
  ok(b<=y+2&&t>=y-100,`a base de ${id} passa da fachada`);
  let atras=0;for(let u=l+20;u<r-20;u+=8)if(chega(u,t-24))atras++;
  ok(atras>4&&t-24>y-2*ay,`ninguém passa por trás de ${id}`);
  const vao=x+(V.portas[id]||0),p=pontos.find(p=>p.id===id);
  ok(chega(vao,y+10)&&g.CampInteractionData.alcance(p,vao,y+10)<Infinity,`a porta de ${id} não abre de frente`);
  ok(Math.abs(2*(g.CampCasas['porta_'+id][2]/2-g.CampCasas['porta_'+id][4])-(V.portas[id]||0))<4,`a porta desenhada de ${id} não está no vão`);
}
// Todo bloqueio dentro do vale tem dono: peça, água, mata ou recurso com volume.
const doRio=(x,y)=>Math.abs(x-V.river(y))<=V.RIO+14||V.bridges.some(b=>Math.abs(y-b)<56&&Math.abs(x-V.river(y))<120);
const doLago=(x,y)=>((x-V.lago.x)/(V.lago.rx+2))**2+((y-V.lago.y)/(V.lago.ry+2))**2<=1;
for(let y=92;y<1440;y+=6)for(let x=66;x<2016;x+=6){
  if(!bloq(x,y)||doRio(x,y)||doLago(x,y))continue;
  const dono=solidos.some(([,l,t,r,b])=>x>=l-1&&x<=r+1&&y>=t-1&&y<=b+1)||V.nodes.some(n=>Math.abs(n.x-x)<16&&Math.abs(n.y-4-y)<10);
  ok(dono,`parede invisível em ${x},${y}`);
}
// Água só pelo tabuado: ninguém pisa no rio fora da ponte nem no lago fora do píer.
for(const [a,b] of fila){
  const x=a*P,y=b*P+8;
  if(Math.abs(x-V.river(y))<V.RIO-6)ok(V.bridges.some(k=>Math.abs(y-k)<=42),`dá para andar no rio em ${x},${y}`);
  if(((x-V.lago.x)/(V.lago.rx-8))**2+((y-V.lago.y)/(V.lago.ry-8))**2<1)ok(x>V.pier.x&&x<V.pier.x+V.pier.w,`dá para andar no lago em ${x},${y}`);
}
for(const y of V.bridges)for(let x=V.ponte(y)-110;x<=V.ponte(y)+110;x+=4)ok(chega(x,y),`ponte de ${y} bloqueada em ${x}`);

// ── Espaço: nada grudado e nada escondido atrás do que é alto ──
const tudo=[...solidos.map(([n,l,t,r,b])=>[n,l,t,r,b]),...V.nodes.map(n=>[n.item+' '+n.id,n.x-14,n.y-12,n.x+14,n.y+4])];
for(let i=0;i<tudo.length;i++)for(let j=i+1;j<tudo.length;j++){
  const [m,a,b,c,d]=tudo[i],[n,e,f,k,h]=tudo[j],v=Math.hypot(Math.max(a-k,e-c,0),Math.max(b-h,f-d,0));
  ok(v>=18,`${m} e ${n} estão grudados (${Math.round(v)})`);
}
/* A regra do vale: nenhum desenho encosta em outro. Mede a tinta de cada peça, sem a sombra, e
   compara todas: construção, lâmpada, árvore, pedra, recurso, planta, ponte e píer. */
const pega=createRequire(import.meta.url),{pecas:OBJ}=pega('./lib/vila-objetos.cjs'),{pecas:NAT}=pega('./lib/vila-natureza.cjs'),casas=pega('./lib/vila-casas.cjs'),{pecas:PREMIOS}=pega('./lib/vila-premios.cjs'),tintas={};
const tinta=nome=>tintas[nome]??=(()=>{
  const o=(OBJ[nome]||NAT[nome]||casas[nome]||PREMIOS[nome])(),b=[1e9,1e9,-1e9,-1e9];
  for(const q of o.q||[o.tela])for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)if(q.d[(y*q.w+x)*4+3]>140){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x+1);b[3]=Math.max(b[3],y+1)}
  return b.map((v,i)=>2*(v-(i%2?o.ay:o.ax)));
})();
const MONTADAS={fogueira:[['fogueira',0],['chama',-16],['fogueira_frente',0]],caldeirao:[['caldeirao',0],['panela',-40]],pedestal:[['pedestal',0],['pedraviva',-46]],boneco:[['boneco',0],['boneco_corpo',-20]]};
const OUTRO={mural:[-42,-94,44,6],bigorna:[-32,-48,44,4]};   // desenhados pelo quadro de contratos e pela forja
const desenho=(nome,x,y,base=nome)=>{
  const l=OUTRO[base]?[OUTRO[base]]:(MONTADAS[base]||[[nome,0]]).map(([n,dy])=>tinta(n).map((v,i)=>i%2?v+dy:v));
  return [Math.min(...l.map(b=>b[0]))+x,Math.min(...l.map(b=>b[1]))+y,Math.max(...l.map(b=>b[2]))+x,Math.max(...l.map(b=>b[3]))+y];
};
const desenhos=[...V.objetos.map(o=>[o.nome+' '+o.x+','+o.y,desenho(o.casa?o.nome:cena.nomeDe(o),o.x,o.y,o.nome),o]),
  ...V.nodes.map(n=>[n.item+' '+n.id,desenho('no_'+n.item,n.x,n.y),n]),...V.flora.map(f=>[f.nome+' '+f.x+','+f.y,desenho(f.nome,f.x,f.y),f]),
  ...V.trofeus.map(([id,x,y])=>['troféu '+id,desenho('trofeu_'+id,x,y),{nome:'trofeu',x,y}]),...V.bridges.map(y=>['ponte '+y,desenho('ponte',V.ponte(y),y)]),...V.bridges.map(y=>['lamparina da ponte '+y,desenho('lamparina',V.ponte(y)+92,y-84)]),['píer',desenho('pier',V.pier.x,V.pier.y)],['horta, alto',[294,140,634,212]],['horta',[380,212,634,412]]];
for(let i=0;i<desenhos.length;i++)for(let j=i+1;j<desenhos.length;j++){
  const [m,a]=desenhos[i],[n,b]=desenhos[j];
  // A Hidra fica atrás do fogo de propósito: a ponta da chama só pode lamber o pedestal.
  if(m.startsWith('fogueira')&&n.endsWith('hydra')){ok(b[3]-a[1]<=24,'a chama cobre o troféu da Hidra');continue}
  ok(a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1],`o desenho de ${m} encosta no de ${n}`);
}
// Planta e recurso ficam fora das estradas; lâmpada fica na beira, longe de quem para por perto.
const daEstrada=(x,y)=>Math.min(...V.estradas.flatMap(([r,p])=>{const l=[];for(let i=2;i<p.length;i+=2){
  const ax=2*p[i-2],ay=2*p[i-1],vx=2*p[i]-ax,vy=2*p[i+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)));l.push(Math.hypot(x-ax-vx*t,y-ay-vy*t)-2*r)}return l}));
for(const [nome,,o] of desenhos)if(o&&!o.casa&&!['portal','fogueira','bigorna','boneco','alvo'].includes(o.nome)&&!nome.endsWith('hydra'))ok(daEstrada(o.x,o.y-4)>0,nome+' está no meio da estrada');
const gente=[...R.cast.flatMap(p=>[...p.stops,p.seat].map(s=>[p.name,...s])),...R.circle.map(s=>['roda',...s])];
const tiro=[g.CampPassatempos.LINHA.x-22,640,g.CampPassatempos.LINHA.x+22,g.CampPassatempos.LINHA.y+8];
for(const [nome,b,o] of desenhos)if(o?.nome!=='alvo')ok(b[0]>=tiro[2]||b[2]<=tiro[0]||b[1]>=tiro[3]||b[3]<=tiro[1],nome+' está na frente do alvo');
for(const [nome,b,o] of desenhos)if(['poste','varal','trofeu'].includes(o?.nome))for(const [quem,x,y] of gente)ok(b[0]>=x+13||b[2]<=x-13||b[1]>=y+8||b[3]<=y-40,`${nome} fica em cima de ${quem} em ${x},${y}`);
const altos=cena.cena.filter(o=>o.alto);
for(const n of V.nodes)for(const o of altos){const [l,t,w]=o.caixa;ok(!(n.y<o.y0&&n.y-14>t+16&&n.x>l+w*.07&&n.x<l+w*.93),`${n.item} ${n.id} fica atrás de ${o.nome}`)}
for(const o of cena.cena)ok(Number.isFinite(o.y0),'peça sem linha de profundidade: '+o.nome);

// ── Passatempos: alcançáveis, sem disputa com serviço ou recurso, e com falas para todo mundo ──
const S={x:0,y:0,dir:'down'},m={time:5,soltos:[]};
g.MXAnimation={colors:{}};g.PET_DEFS={};
const jogos=g.CampPassatempos.create({S,m,people:R.cast.map(p=>({...p,x:0,y:0})),classe:()=>'mage'});
const sobra=(x,y,raio)=>{for(let j=-raio;j<=raio;j+=6)for(let i=-raio;i<=raio;i+=6){
  if(Math.hypot(i,j)>=raio||!chega(x+i,y+j,2))continue;
  if(pontos.some(p=>g.CampInteractionData.alcance(p,x+i,y+j)<Infinity)||V.nodes.some(n=>Math.hypot(n.x-x-i,n.y-y-j)<50))continue;
  return true}return false};
ok(jogos.coisas.length===8,'mudou a quantidade de passatempos: '+jogos.coisas.length);
for(const k of jogos.coisas)ok(sobra(k.x,k.y,k.raio),'passatempo sem lugar livre: '+k.o.nome);
for(const [x,y] of V.ninhos)ok(sobra(x,y,44),`pet em ${x},${y} sem lugar para o carinho`);
const {FALAS,PETS,PLACAR}=g.CampPassatemposFalas,nomes=new Set([...R.cast.map(p=>p.name),'H','Boneco','Cristal','Espantalho','Ignis','Zéfiro','Aurora','Umbra','Aegis']),linhas=new Set();
const confere=(onde,cenas)=>{ok(cenas.length>0,'sem cena: '+onde);for(const c of cenas)for(const [quem,t] of c){
  ok(nomes.has(quem),`quem é "${quem}" em ${onde}?`);ok(t.length>1&&t.length<=100,`fala fora do tamanho em ${onde}: ${t}`);
  if(t.length>16){ok(!linhas.has(t),'fala repetida: '+t);linhas.add(t)}}};
for(const [tipo,b] of Object.entries(FALAS))for(const id of ['todos','mage','warrior','archer','viking','necromancer'])confere(tipo+' '+id,b[id]||[]);
for(const id of ['ignis','zefiro','aurora','umbra','aegis'])confere('pet '+id,PETS[id]||[]);
ok(PLACAR.at(-1)[0]===0&&PLACAR.every((p,i)=>!i||p[0]<PLACAR[i-1][0]),'o placar do alvo não cobre todas as somas');
ok(jogos.pontos(0)===10&&jogos.pontos(12)===6&&jogos.pontos(40)===0,'pontuação do alvo mudou');
// Sentar prende a ação, andar levanta; a rodada do alvo tem três flechas e guarda o recorde.
const banco=jogos.coisas.find(k=>k.o.nome==='banco');S.x=banco.x;S.y=banco.y+16;
jogos.perto().alvo.abrir();ok(S.sentado&&livre(S.x,S.y)&&jogos.preso(),'não deu para sentar em lugar livre');
jogos.passo(.016,true);ok(!S.sentado&&!jogos.preso(),'andar não levantou do banco');
S.x=g.CampPassatempos.LINHA.x;S.y=g.CampPassatempos.LINHA.y;jogos.perto().alvo.abrir();
// a mira sai da borda e cruza o centro a um quarto da volta
for(let i=0;i<3;i++){for(const k of [1,1.12]){m.time+=Math.PI/2/(m.mira.vel*k);jogos.preso().abrir()}m.time+=.3;jogos.passo(.3,false)}
ok(m.flechas.length===3&&m.mira.fim&&m.mira.soma===30,`rodada do alvo errada: ${m.flechas.length} flechas, ${m.mira?.soma}`);
ok(g.SaveSystem.dados.mvh_camp_passatempos_v1.alvo===30,'o recorde do alvo não foi guardado');
m.time+=4;jogos.passo(.1,false);ok(!m.mira,'o resultado do alvo não saiu da tela');
jogos.perto().alvo.abrir();for(let i=0;i<3;i++){for(let k=0;k<2;k++)jogos.preso().abrir();m.time+=.3;jogos.passo(.3,false)}
ok(m.mira.fim&&m.mira.soma===0,'clicar sem mirar ainda pontua: '+m.mira.soma);
jogos.preso().abrir();ok(m.mira,'um clique a mais apaga a nota antes de dar para ler');
m.time+=.8;jogos.preso().abrir();ok(!m.mira,'o botão do resultado não fecha a rodada');
console.log(`OK: acampamento com ${V.objetos.length} peças, ${fila.length} células alcançáveis, passagem por trás, água fechada e 8 passatempos (${checagens} verificações).`);
