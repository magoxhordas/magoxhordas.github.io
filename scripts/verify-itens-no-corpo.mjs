/* Todo item da loja precisa aparecer no corpo do herói: a arte existe para todos os quadros, a compra troca
   a folha do jogador e nada disso muda quem não comprou. */
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const raiz=new URL('../',import.meta.url),ler=f=>fs.readFileSync(new URL(f,raiz),'utf8');
let n=0;const ok=(v,m)=>{n++;if(!v)throw new Error(m)};

const loja={};loja.window=loja;vm.createContext(loja);vm.runInContext(ler('src/shop/shop-data.js'),loja);
const {CAMPAIGN_CLASS_BUFFS:porClasse,CAMPAIGN_UNIVERSAL_ITEMS:todos}=loja.MagoShopData;
const necro=[...ler('src/classes/necromancer/necromancer-data.js').matchAll(/['"](necromancer_(?:soul_reservoir|profane_army|reinforced_bones|command_dead|soul_harvest|corpse_master|blood_pact|last_breath))['"]/g)].map(m=>m[1]);
const classes=['mage','warrior','archer','viking','necromancer'],ids=id=>[...new Set(id==='necromancer'?necro:porClasse[id].map(s=>s.id)),...todos.map(s=>s.id)];

/* ── Mundo de mentira: só o que as folhas e o desenho pedem ── */
let relogio=1000,pintou=[];const pedidos=[],telas=[];
const contexto=dono=>new Proxy({dono},{get:(o,k)=>k in o?o[k]:k==='drawImage'?(...a)=>{pintou.push(a);dono.pinturas++}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
const novaTela=()=>{const t={width:0,height:0,pinturas:0,toDataURL:()=>'data:'+telas.length};t.getContext=()=>t.c||(t.c=contexto(t));telas.push(t);return t};
class Imagem{set src(v){this._s=v;this.naturalWidth=0;pedidos.push(this)}get src(){return this._s}chega(){this.naturalWidth=640;this.onload?.()}}
const g={console,Math,Object,WeakMap,Set,JSON,Image:Imagem,performance:{now:()=>relogio},setTimeout:f=>f(),
 document:{createElement:k=>k==='canvas'?novaTela():{script:true},head:{appendChild:s=>pedidos.push(s)}},
 MXWorld:{cfg:{particles:true}},currentArena:'forest',Audio:{reforged(){}},gameMode:1,player:null,player2:null,campaignSharedPlayers:()=>[g.player].filter(Boolean)};
g.window=g;g.globalThis=g;vm.createContext(g);
for(const f of ['assets/atlases/heroes.js','src/animation/poses.js','src/animation/controller.js','src/player/roupa.js'])vm.runInContext(ler(f),g,{filename:f});
const desenhos=[];g.MXActors={hero:(c,p,q,t,d,fl,k,folha,spec)=>desenhos.push({folha,spec})};
const {MXRoupa:R,MXAtlas:A}=g;

for(const id of classes){
 const spec=A[id],tabelaJs=ler(`assets/atlases/itens-${id}.js`),png=fs.readFileSync(new URL(`assets/atlases/itens-${id}.png`,raiz)),W=png.readUInt32BE(16),H=png.readUInt32BE(20);
 const base=fs.readFileSync(new URL(`assets/atlases/${id}.png`,raiz)),resumo=(...a)=>{const h=crypto.createHash('sha256');a.forEach(x=>h.update(x));return h.digest('hex').slice(0,8)};
 ok(spec.v===resumo(base),id+': a versão da folha do herói está velha');
 ok(spec.itens===resumo(png,Buffer.from(tabelaJs.replace(/\r\n/g,'\n'))),id+': a versão dos itens está velha; rode scripts/build-herois.cjs');
 const w={};w.window=w;vm.runInNewContext(tabelaJs,w);const t=w.MXItens[id];
 for(const r of t.retalhos)ok(r.length===8&&r[0]>=0&&r[1]>=0&&r[2]>0&&r[3]>0&&r[0]+r[2]<=W&&r[1]+r[3]<=H&&r[6]<r[2]&&r[7]<r[3],id+': retalho fora da folha');
 for(const i of ids(id)){
  const l=t.de[i];ok(l?.length===spec.quadros.length,`${i} não tem desenho para todos os quadros de ${id}`);
  ok(l.every(k=>k>=-1&&k<t.retalhos.length),i+': quadro aponta para um retalho que não existe');
  const visto=c=>spec.clips[c].some(q=>l[q]>=0);
  ok(visto('down_idle')&&visto('down_walk'),i+' não aparece de frente em '+id);
  ok(visto('side_walk')&&(visto('side_atk0')||visto('side_base_atk0')),i+' não aparece de lado em '+id);
  ok(visto('morte')||visto('volta'),i+' some na morte e na volta de '+id);
 }
 ok(Object.keys(t.de).length===ids(id).length,id+': sobrou item que a loja não vende');
 // A folha dos itens só é pedida quando existe um jogador da classe.
 const p={classId:id,x:100,y:100,shopEffects:{lastDamageAt:0}},c=contexto({pinturas:0});
 // Configurações > Vídeo: desligado, nem baixa a arte.
 g.GameSettings={itensNoCorpo:false};ok(!R.ligado()&&R.de(p)===null,id+': desligado nas configurações, não pode vestir');
 ok(!pedidos.some(q=>/itens-/.test(q.src)&&q.src.includes(id)),id+': baixou os itens antes de alguém jogar');
 g.GameSettings.itensNoCorpo=true;
 pedidos.filter(q=>q instanceof Imagem&&q.src.includes('/'+id+'.png')).forEach(q=>q.chega());
 ok(R.de(p)===null,id+': vestiu sem ter comprado');
 const meus=pedidos.filter(q=>q.src?.includes('itens-'+id));ok(meus.length===2&&meus.every(q=>q.src.endsWith('?v='+spec.itens)),id+': os itens precisam vir com a versão certa');
 g.MXAnimation.draw(c,p,100,{state:'idle',frame:0,age:0},0,false,'down',0);ok(desenhos.at(-1).spec===spec,id+': sem item, a folha é a de sempre');
 const [quase]=ids(id);p.shopEffects[quase+'Rarity']='rare';R.muda(p);
 ok(R.de(p)===null,id+': não pode vestir antes de a folha chegar');
 g.MXAnimation.draw(c,p,100,{state:'idle',frame:0,age:0},0,false,'down',0);ok(desenhos.at(-1).spec===spec,id+': enquanto baixa, o herói continua aparecendo');
 meus.forEach(q=>{if(q instanceof Imagem)q.chega();else{(g.MXItens||={})[id]=t;q.onload()}});
 const um=R.de(p);ok(um&&um.ids.join()===quase&&um.spec.quadros.length===spec.quadros.length,id+': a compra não apareceu');
 ok(um===R.de(p),id+': costurou de novo sem compra nova');ok(um===R.de(Object.create(p)),id+': a sombra do herói precisa usar a mesma folha');
 const antes=um.sheet.pinturas;for(const i of ids(id))p.shopEffects[i+'Rarity']='legendary';R.muda(p);const dois=R.de(p);
 ok(dois!==um&&dois.sheet!==um.sheet&&um.sheet.pinturas===antes,id+': cada compra precisa de folha nova');
 ok(dois.ids.length===16&&dois.spec.nobres.length===16&&um.spec.nobres.length===0,id+': os dezesseis itens juntos');
 for(const [x,y,l,a] of dois.spec.quadros)ok(x>=0&&y>=0&&x+l<=dois.sheet.width&&y+a<=dois.sheet.height,id+': quadro vestido fora da folha');
 // O quadro vestido nunca corta o herói.
 dois.spec.quadros.forEach((q,k)=>{const b=spec.quadros[k];ok(q[4]<=b[4]&&q[5]<=b[5]&&q[4]+q[2]>=b[4]+b[2]&&q[5]+q[3]>=b[5]+b[3],id+': o quadro vestido cortou o corpo')});
 g.MXAnimation.draw(c,p,100,{state:'idle',frame:0,age:0},0,false,'down',0);ok(desenhos.at(-1).folha===dois.sheet,id+': o jogo desenhou sem os itens');
 g.GameSettings.itensNoCorpo=false;
 ok(R.de(p)===null&&R.icone(p)===`assets/heroes/${id}/icon.png`,id+': desligar no meio da partida precisa valer na hora');
 g.MXAnimation.draw(c,p,100,{state:'idle',frame:0,age:0},0,false,'down',0);ok(desenhos.at(-1).spec===spec,id+': desligado, o herói volta ao visual original');
 g.GameSettings.itensNoCorpo=true;ok(R.de(p)===dois,id+': religar mostra tudo de novo, sem refazer a folha');
 pintou=[];ok(g.MXAnimation.cena(c,p,'morte',.2,0,0)&&pintou[0][0]===dois.sheet,id+': a morte precisa mostrar os itens');
 g.MXAnimation.camp(c,id,'down',false,0,0,false,0);ok(desenhos.at(-1).spec===spec,id+': no acampamento o herói começa sem itens');
 g.player=p;g.MXAnimation.camp(c,id,'up',false,0,0,false,0,null,0,R.viva(id));ok(desenhos.at(-1).folha===dois.sheet,id+': nas cenas da partida ele aparece vestido');
 ok(R.icone(p).startsWith('data:')&&R.icone(p)===R.icone(p),id+': o retrato precisa ser feito uma vez só');
 ok(R.icone({classId:id,shopEffects:{}})===`assets/heroes/${id}/icon.png`,id+': sem item, o retrato é o de sempre');
 pintou=[];ok(R.prova(c,id,new Set([quase]),'down_idle',0)&&pintou.length===2,id+': a prova da loja é o corpo mais a peça');g.player=null;
}
const config=ler('src/ui/settings-system.js'),pagina=ler('index.html');
ok(/itensNoCorpo:true/.test(config)&&/get itensNoCorpo\(\)/.test(config),'os itens no corpo começam ligados e podem ser lidos pelo jogo');
ok(/id="settings-itens-corpo" onclick="GameSettings\.toggleItensNoCorpo\(\)"/.test(pagina),'falta o botão nas configurações');
ok(/tela\.hidden=!MXRoupa\.ligado\(\)/.test(ler('src/shop/provador.js')),'com a opção desligada, a loja fica sem o herói');
const sistema=ler('src/shop/shop-system.js');
ok(/MXRoupa\?\.muda\(playerRef\)/.test(sistema)&&/MXProvador\?\.comprou\(item\)/.test(sistema)&&/MXProvador\?\.abre\(\)/.test(sistema),'a loja precisa avisar a roupa e o provador');
ok(/id="shop-heroi"/.test(ler('index.html')),'falta o herói no alto da loja');
console.log(`Itens no corpo: ${n} checagens, 48 itens em 5 heróis.`);
