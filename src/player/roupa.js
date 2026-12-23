/* Os itens da loja no corpo do herói. A arte vem pronta: para cada quadro da animação existe um retalho
   por item (assets/atlases/itens-<classe>.png). Quando a compra muda o que o herói veste, tudo é colado
   uma vez numa folha nova; daí em diante ele custa o mesmo que sem item nenhum. */
(function(g){
 // Configurações > Vídeo: quem desliga joga com o visual original, e a arte dos itens nem é baixada.
 const ligado=()=>typeof GameSettings==='undefined'||GameSettings.itensNoCorpo!==false;
 const COR={epic:'#f0b8ff',legendary:'#ffe27a'},prontas=new WeakMap(),pedidos={};
 /* Baixa a folha e a tabela dos itens da classe. Só devolve algo quando as duas chegaram. */
 function pede(id){
  const spec=g.MXAtlas?.[id];let f=pedidos[id];
  if(!spec?.itens||typeof document==='undefined'||typeof Image==='undefined')return null;
  if(f&&!(f.erro&&performance.now()>=f.volta))return f.chegou===2?f:null;
  const vez=f?f.vez+1:0,fim='?v='+spec.itens+(vez?'&r='+vez:''),img=new Image(),s=document.createElement('script');
  const n=pedidos[id]={img,vez,chegou:0,erro:false,volta:0},falha=()=>{n.erro=true;n.volta=performance.now()+Math.min(8000,600*2**vez)};
  img.onload=()=>n.chegou++;s.onload=()=>{n.tabela=g.MXItens?.[id];n.tabela?n.chegou++:falha()};
  img.onerror=s.onerror=falha;
  img.src='assets/atlases/itens-'+id+'.png'+fim;s.src='assets/atlases/itens-'+id+'.js'+fim;document.head.appendChild(s);
  return null;
 }
 // Na ordem em que as peças se cobrem, que é a ordem da tabela.
 const veste=(fx,tabela)=>Object.keys(tabela.de).filter(i=>fx[i+'Rarity']);
 function costura(id,spec,base,f,fx,ids){
  const listas=ids.map(i=>f.tabela.de[i]),pecas=spec.quadros.map((q,i)=>{
   const r=listas.map(l=>f.tabela.retalhos[l[i]]).filter(Boolean);let l=q[4],t=q[5],d=q[4]+q[2],b=q[5]+q[3];
   for(const o of r){l=Math.min(l,o[4]);t=Math.min(t,o[5]);d=Math.max(d,o[4]+o[2]);b=Math.max(b,o[5]+o[3])}
   return {i,q,r,l,t,w:d-l,h:b-t};
  });
  const L=1024;let x=1,y=1,alto=0;
  for(const p of [...pecas].sort((a,b)=>b.h-a.h)){if(x+p.w+1>L){x=1;y+=alto+1;alto=0}p.x=x;p.y=y;x+=p.w+1;alto=Math.max(alto,p.h)}
  // Folha sempre nova: pintar numa que a placa de vídeo já usa faz o quadro travar.
  const sheet=document.createElement('canvas');sheet.width=L;sheet.height=y+alto+1;
  const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
  for(const p of pecas){
   const X=p.x-p.l,Y=p.y-p.t,q=p.q;c.drawImage(base,q[0],q[1],q[2],q[3],X+q[4],Y+q[5],q[2],q[3]);
   for(const o of p.r)c.drawImage(f.img,o[0],o[1],o[2],o[3],X+o[4],Y+o[5],o[2],o[3]);
  }
  const nobres=ids.filter(i=>COR[fx[i+'Rarity']]).map((i,n)=>({de:f.tabela.de[i],cor:COR[fx[i+'Rarity']],atraso:n*.61,ciclo:fx[i+'Rarity']==='legendary'?1.7:2.6}));
  return {ids,sheet,spec:{...spec,quadros:pecas.map(p=>[p.x,p.y,p.w,p.h,p.l,p.t]),nobres,retalhos:f.tabela.retalhos}};
 }
 /* A folha vestida deste jogador, ou nada se ele ainda não comprou item. */
 function de(p){
  const fx=p?.shopEffects,id=p?.classId,spec=g.MXAtlas?.[id];if(!fx||!spec||!ligado())return null;
  const e=prontas.get(fx);if(e&&!e.velha)return e.sheet?e:null;
  const f=pede(id),base=g.MXAnimation?.folha?.(id);
  if(!f||!base?.naturalWidth)return e?.sheet?e:null;
  const ids=veste(fx,f.tabela),n=ids.length?costura(id,spec,base,f,fx,ids):{ids};
  prontas.set(fx,n);return n.sheet?n:null;
 }
 /* Chamado pela loja. A costura espera a tela responder ao clique e termina ainda dentro da loja. */
 function muda(p){
  const e=p?.shopEffects&&prontas.get(p.shopEffects);if(e)e.velha=true;
  if(typeof setTimeout==='function')setTimeout(()=>de(p),90);
 }
 /* Peça épica ou lendária cintila de tempos em tempos, no ponto mais claro dela. */
 function cintila(c,spec,quadro,dy,ms){
  for(const n of spec.nobres){
   const t=(ms*.001+n.atraso)%n.ciclo;if(t>.36)continue;
   const o=spec.retalhos[n.de[quadro]];if(!o)continue;
   const r=t<.09||t>.27?1:t<.15||t>.21?2:3,x=o[4]+o[6],y=o[5]+o[7]+dy;
   c.fillStyle=n.cor;c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);c.fillStyle='#ffffff';c.fillRect(x,y,1,1);
  }
 }
 // O que o herói desta classe veste na partida em curso, para as cenas que só sabem a classe.
 const viva=id=>(typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[]).find(p=>p?.classId===id)?.shopEffects||null;
 /* Um quadro parado com os itens que se quiser: a loja usa para provar antes de comprar. */
 function prova(c,id,ids,clipe,i){
  const spec=g.MXAtlas?.[id],f=pede(id),base=g.MXAnimation?.folha?.(id);if(!spec||!base?.naturalWidth)return false;
  const l=spec.clips[clipe],k=l[i%l.length],cola=(s,q)=>{if(q)c.drawImage(s,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3])};
  cola(base,spec.quadros[k]);if(f)for(const n in f.tabela.de)if(ids.has(n))cola(f.img,f.tabela.retalhos[f.tabela.de[n][k]]);
  return true;
 }
 /* Retrato de frente já vestido, para a HUD e as conversas. Sem item, é o ícone de sempre. */
 function icone(p){
  const e=de(p);if(!e)return 'assets/heroes/'+p.classId+'/icon.png';
  if(!e.icone){
   const q=e.spec.quadros[e.spec.clips.down_idle[0]],n=Math.max(q[2],q[3])+2,t=document.createElement('canvas');t.width=t.height=n;
   t.getContext('2d').drawImage(e.sheet,q[0],q[1],q[2],q[3],(n-q[2])>>1,n-1-q[3],q[2],q[3]);e.icone=t.toDataURL();
  }
  return e.icone;
 }
 // Fim de partida: quem jogou aparece com o que comprou.
 function retrato(tela,i,id){
  const p=[player,gameMode===2?player2:null][i],e=p?.classId===id?de(p):null;if(!e)return;
  const q=e.spec.quadros[e.spec.clips.down_idle[0]],c=tela.getContext('2d');c.clearRect(0,0,tela.width,tela.height);c.imageSmoothingEnabled=false;
  c.drawImage(e.sheet,q[0],q[1],q[2],q[3],(tela.width-q[2])>>1,(tela.height-q[3])>>1,q[2],q[3]);
 }
 const itens=p=>{const s=new Set();for(const k in p?.shopEffects||{})if(k.endsWith('Rarity'))s.add(k.slice(0,-6));return s};
 g.MXRoupa={ligado,de,muda,cintila,viva,prova,itens,pede,icone,retrato};
})(globalThis);
