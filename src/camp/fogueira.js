/* A fogueira do vale: os heróis que ficaram em casa sentam nos bancos e comentam a última
   partida, e os chefes já vencidos viram troféu em volta da praça.
   O personagem de quem joga nunca aparece sentado aqui: ele é quem está de pé. */
(function(g){
 'use strict';
 const {round:R,floor:F,sin,hypot,random}=Math;
 const FOGO={x:764,y:560},NOMES={mage:'Mago',warrior:'Guerreiro',archer:'Arqueiro',viking:'Viking',necromancer:'Necromante'};
 // Quem senta, na ordem em que os lugares são ocupados. O Arqueiro já mora ao lado do fogo.
 const DA_CASA=['viking','necromancer','mage'],BANCOS=[660,868];
 const LUGARES=[{x:642,y:500,banco:0,lado:-18},{x:891,y:500,banco:1,lado:18},{x:845,y:500,banco:1,lado:-18}];
 const ARQUEIRO={x:654,y:609},CHAO=-12;            // os pés ficam logo à frente do tronco
 const CHEFES={skeleton_king:['Rei Cadáver','o Rei Cadáver',5],aracne:['Aracne','a Aracne',10],ice_giant:['Gigante de Gelo','o Gigante de Gelo',15],
   worm:['Verme Devorador','o Verme Devorador',20],balrog:['Balrog','o Balrog',25],hydra:['Hidra dos Afogados','a Hidra',30],medusa:['Medusa','a Medusa',35]};
 const FERAS={ignis:'o Ignis',zefiro:'o Zéfiro',aurora:'a Aurora',umbra:'a Umbra',aegis:'o Aegis'};
 const MESMO={frost:'ice_giant',sandworm:'worm'},num=v=>Number(v)||0;
 const lerTudo=(k,p)=>g.SaveSystem?.readJSON?.(k,p)??p;
 // Vencidos: pelo tempo guardado de cada luta ou, em jogo salvo antigo, pela onda mais alta.
 function vencidos(){
   const t=lerTudo(g.RunStats?.RECORDS_KEY||'mago_x_hordas_run_records_v1',{})?.bossTimes||{},onda=num(g.SaveSystem?.readNumber?.('mvh_max_wave',0)),v={};
   for(const [id,ms] of Object.entries(t)){const k=MESMO[id]||id;if(CHEFES[k]&&num(ms)>0)v[k]=Math.min(v[k]||Infinity,num(ms))}
   for(const id in CHEFES)if(!v[id]&&onda>CHEFES[id][2])v[id]=0;
   return v;
 }
 const relogio=ms=>{const s=Math.max(1,R(ms/1000));return s<60?s+' s':F(s/60)+' min'+(s%60?' '+s%60+' s':'')};
 let ganhos=null,visiveis=[];
 function atualiza(){
   const v=vencidos(),chave=Object.keys(v).sort().join();
   const mudou=chave!==ganhos;ganhos=chave;
   visiveis=CampValley.trofeus.filter(([id])=>id in v).map(([id,x,y])=>({id,x,y,ms:v[id]}));
   return mudou;
 }
 /* Um herói sentado no banco: (x,y) é o lugar do banco e os pés pousam CHAO pixels acima dele.
    Falando, a mão conta a história; ouvindo, cada um tem a sua mania. */
 const folha=typeof Image==='undefined'?null:new Image();if(folha)folha.src='assets/camp/sentados.png';
 function senta(c,id,x,y,ms,falando,quieto){
   const h=g.CampSentados?.herois[id];if(!h||!folha?.naturalWidth)return false;
   const l=falando?h.fala:h.parado,q=g.CampSentados.quadros[l[quieto?0:F(ms/(falando?120:135))%l.length]];
   x=R(x);y=R(y)+CHAO;
   c.fillStyle='rgba(7,11,26,.4)';c.fillRect(x-15,y-3,30,4);c.fillRect(x-12,y+1,24,1);c.fillRect(x+9,y-19,8,8);
   c.drawImage(folha,q[0],q[1],q[2],q[3],x+q[4],y+q[5],q[2],q[3]);return true;
 }
 // Só o pedestal é sólido, e só de quem já foi vencido.
 const solido=(x,y)=>visiveis.some(t=>x>t.x-30&&x<t.x+30&&y>t.y-14&&y<t.y+4);

 // ── Qual assunto combina com a partida ──
 function assuntos(r,seguidas,classe){
   const {CENAS,CLASSE,ALGOZ}=g.MXFogueiraFalas;
   if(!r)return [[...CENAS.primeira],[...CENAS.prosa]];
   const onda=num(r.wave),perdeu=r.result==='defeat',principal=[],extra=[];
   const chefe=perdeu?g.ContractsData?.chefeId?.(r.killer):null;
   if(chefe)principal.push(...(ALGOZ[chefe]||ALGOZ.fera));
   else if(r.mode==='bossrush')principal.push(...(perdeu?CENAS.chefao_derrota:CENAS.chefao_vitoria));
   else if(!perdeu)principal.push(...CENAS.vitoria);
   else principal.push(...(onda<5?CENAS.cedo:onda<15?CENAS.meio:CENAS.longe));
   if(num(r.maxCombo)>=60)extra.push(...CENAS.combo);
   else if(onda>4&&num(r.maxCombo)>1&&num(r.maxCombo)<12)extra.push(...CENAS.fraco);
   if(perdeu&&num(r.coinsLeft)>=120)extra.push(...CENAS.rico);
   if(num(r.kills)>=250)extra.push(...CENAS.faxina);
   if(num(r.flawless)>=4)extra.push(...CENAS.limpo);
   if(seguidas>=3)extra.push(...CENAS.seguidas);
   if(perdeu&&r.classIds?.[0]===classe)extra.push(...(CLASSE[classe]||[]));
   return [principal,extra,[...CENAS.prosa]];
 }
 const embaralha=l=>l.map(v=>[random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);

 function create({S,m,classe}){
   let ultima=null,seguidas=0,comentou=null,fila=[],chave='';
   const novos=new Set();
   const presentes=()=>{const c=classe();return DA_CASA.filter(id=>id!==c).map((id,i)=>({id,nome:NOMES[id],...LUGARES[i]}))};
   // Quem fala na cena: os sentados, o Arqueiro da fogueira e, na frente do troféu, a placa.
   function quem(nome){
     if(nome==='Arqueiro'&&classe()!=='archer')return {...ARQUEIRO,cor:g.MXAnimation?.colors?.archer};
     const h=presentes().find(h=>h.nome===nome);
     return h?{x:h.x,y:h.y,cor:g.MXAnimation?.colors?.[h.id]}:null;
   }
   const cabe=c=>c.every(([n])=>n==='H'||quem(n));
   const chefeDe=r=>{const k=g.ContractsData?.chefeId?.(r?.killer);return CHEFES[k]?.[1]||FERAS[k]||g.ContractsData?.CHEFES?.[k]?.nome||'aquilo'};
   const troca=c=>c.map(([n,t])=>[n,t.replace(/\{(\w+)\}/g,(_,k)=>({onda:num(ultima?.wave)||1,abates:num(ultima?.kills),combo:num(ultima?.maxCombo),
     moedas:R(num(ultima?.coinsLeft)),limpas:num(ultima?.flawless),oChefe:chefeDe(ultima)})[k]??'')]);
   function proximaCena(){
     const k=classe()+'|'+(ultima?.id||ultima?.date||'');
     if(k!==chave||!fila.length){
       // O assunto do dia abre; o resto vem embaralhado, sem repetir até acabar.
       const [a,...b]=assuntos(ultima,seguidas,classe()).map(l=>l.filter(cabe));
       fila=[...embaralha(a),...b.flatMap(embaralha)];chave=k;
     }
     const c=fila.shift();
     return c&&troca(c);
   }
   function enter(){
     const h=lerTudo(g.RunStats?.HISTORY_KEY,[]),l=Array.isArray(h)?h.filter(r=>['campaign','bossrush'].includes(r?.mode)&&['victory','defeat'].includes(r.result)):[];
     ultima=l[0]||null;seguidas=0;for(const r of l){if(r.result!=='defeat')break;seguidas++}
     const antes=new Set(visiveis.map(t=>t.id)),primeira=ganhos===null,mudou=atualiza();
     if(!primeira)for(const t of visiveis)if(!antes.has(t.id))novos.add(t.id);
     return mudou;
   }
   // Perto do fogo pela primeira vez depois de uma partida, eles puxam o assunto sozinhos.
   function estreia(){
     const id=ultima?.id||ultima?.date||'nada';
     if(comentou===id||hypot(S.x-FOGO.x,S.y-FOGO.y)>150)return null;
     comentou=id;return proximaCena();
   }
   // Lugar que sobra no banco, ou null se os dois estão tomados.
   function lugar(o){
     const i=BANCOS.indexOf(o.x),donos=presentes().filter(h=>h.banco===i);
     if(donos.length>1)return null;
     return donos.length?-donos[0].lado:S.x<o.x?-13:13;
   }
   const ouvir=()=>{const c=proximaCena();if(c)m.jogos.falar(c,{x:FOGO.x,y:FOGO.y},260);return !!c};
   function lerPlaca(t){
     novos.delete(t.id);
     m.jogos.dizer('trofeu'+t.id,g.MXFogueiraFalas.TROFEUS[t.id].map(c=>c.map(([n,l])=>[n,l.replace('{tempo}',t.ms?'Caiu em '+relogio(t.ms)+'.':'Caiu e ficou.')])),{x:t.x,y:t.y,alto:98,cor:'#ffc862'});
   }
   const coisas=()=>visiveis.map(t=>({o:{nome:'trofeu',x:t.x,y:t.y},x:t.x,y:t.y+6,raio:50,rotulo:CHEFES[t.id][0],cor:'#ffc862',abrir:()=>lerPlaca(t)}));
   function desenhar(add,{c,t,peca,sombra,brilho,quieto}){
     for(const o of visiveis)add(o.y,()=>{
       sombra(o.x,o.y+2,34,7);peca('trofeu_'+o.id,o.x,o.y);
       if(quieto)return;
       // Um reflexo passa pela plaquinha; troféu novo brilha até alguém ler.
       if(novos.has(o.id))brilho(o.x,o.y-46,58,'#ffd97a',.3+.12*sin(t*3));
       const u=(t*.4+o.x*.01)%4;if(u<.5){c.fillStyle='#fff4bb';c.fillRect(R(o.x-10+u*36),o.y-14,2,4)}
     });
     const fala=m.fala?.linhas[m.fala.i]?.[0];
     presentes().forEach((h,i)=>add(h.y,()=>{
       // Cada um começa a sua mania em outra hora.
       senta(c,h.id,h.x,h.y,t*1000+i*1540,fala===h.nome,quieto);
     }));
   }
   return {enter,estreia,quem,lugar,ouvir,coisas,desenhar,presentes,proximaCena,get ultima(){return ultima}};
 }
 g.MXFogueira={create,senta,solido,atualiza,assuntos,vencidos,relogio,CHEFES,NOMES,DA_CASA,FOGO,get visiveis(){return visiveis}};
})(globalThis);
