// Todo chefe, mini chefe e criatura do Modo Chefão tem uma morte só dele. A cena segura o mundo, acaba
// sozinha e só então a onda, o prêmio seguinte ou o próximo duelo acontecem, uma vez só.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8').replace(/\r\n/g,'\n');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.equal(JSON.stringify(a),JSON.stringify(b),m)};
const nada=()=>{},DT=1/60;

/* Uma tela que conta o que foi desenhado e recusa medida quebrada. */
function novaTela(){
 const o={desenhos:0,imagens:0,ruins:[],globalAlpha:1};
 const conta=nome=>(...a)=>{o.desenhos++;const nums=nome==='drawImage'?a.slice(1):a;if(nome==='drawImage')o.imagens++;if(nums.some(v=>!Number.isFinite(v)))o.ruins.push(nome+' '+nums)};
 return new Proxy(o,{get:(t,k)=>k in t?t[k]:k==='fillRect'||k==='drawImage'?conta(k):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:nada}):k==='getImageData'||k==='createImageData'?(...a)=>({data:new Uint8ClampedArray((a.length>2?a[2]*a[3]:a[0]*a[1])*4)}):nada,set:(t,k,v)=>(t[k]=v,true)});
}
const ARQUIVOS=['src/rendering/limbs.js','src/rendering/tentacle.js','src/bosses/sandworm-sprites.js','src/bosses/kraken.js','src/bosses/devorador.js','src/bosses/white-wolf-frames.js','src/bosses/white-wolf.js','src/bosses/dune-breaker-frames.js','src/bosses/dune-breaker.js',
 'src/bosses/hunter-spider-frames.js','src/bosses/quedas-folhas.js','src/bosses/queda-dos-chefes.js','src/bosses/quedas-cenas.js','src/bosses/hunter-spider.js','src/bosses/borralho-frames.js','src/bosses/borralho.js','src/bosses/hydra-art.js','src/bosses/hydra.js',
 'src/rendering/serpents.js','src/bosses/greek-tools.js','src/bosses/chimera.js','src/bosses/medusa-frames.js','src/bosses/medusa.js','src/bosses/golpe-final.js'];
function mundo({menosMovimento=false,semImagem=false}={}){
 const sons=[],baixadas=[],tela=novaTela();
 const g={console,Math,Date,Map,Set,WeakMap,WeakSet,performance:{now:()=>1000},parts:[],enemies:[],W:1168,H:711,gameMode:1,wave:20,difficulty:'medium',state:'playing',bossMajor:null,bossRushMode:false,ctx:tela,
  player:{idx:0,x:600,y:430,radius:16,hp:100,maxHp:100,dead:false,takeDmg:nada},player2:null,tremores:0,
  Image:class{set src(v){this._s=v;baixadas.push(v)}get src(){return this._s}get complete(){return !semImagem}get naturalWidth(){return semImagem?0:2048}get naturalHeight(){return 2048}get width(){return 2048}get height(){return 2048}addEventListener(){}decode(){return Promise.resolve()}},
  document:{createElement:()=>({getContext:()=>novaTela(),width:0,height:0})},
  Audio:{reforged:(...a)=>sons.push(a)},MXCamera:{x:200,y:260,z:1.1,s:1},MXView:{w:960,h:480,s:2},
  MXWorld:{arena:'ship',w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{motion:menosMovimento},free:p=>p},
  releaseDeadParts:nada,updateScreenShake:nada,updateUI:nada,triggerScreenShake:()=>g.tremores++,spawnParts:nada,spawnLevelUpNotice:nada,drawHPBar:nada,pagarAmeacaDoChefe:nada,danoChefe:nada,
  clampCampaignEntity:p=>p,campaignSharedPlayers:()=>[g.player]};
 g.window=g.globalThis=g;vm.createContext(g);for(const f of ARQUIVOS)vm.runInContext(ler(f),g,{filename:f});
 return {g,sons,baixadas,tela,D:g.MXDerrota,faz:c=>vm.runInContext(c,g)};
}
/* Cada chefe como ele está no fim da luta. Os de desenho pronto só precisam do lugar e do tamanho. */
const simples=(type,mais={})=>m=>({type,x:600,y:420,radius:44,skingEscala:2,aracneEscala:2,golemEscala:2,balrogEscala:2,bruteEscala:2,...mais});
const vivo=(classe,onda)=>m=>{const b=m.faz(`new ${classe}(${onda})`);b.x=600;b.y=420;for(let i=0;i<30;i++)b.update(DT,500,430);return b};
// As três cabeças da Quimera caem uma a uma, e a Medusa tem o golpe final de quem venceu: cenas mais longas.
const LONGAS={boss_chimera:5,boss_medusa:7.5};
const CHEFES={
 boss_skel_king:simples('boss_skel_king'),boss_aracne:simples('boss_aracne'),boss_frost:simples('boss_frost'),boss_balrog:simples('boss_balrog'),boss_brute:simples('boss_brute'),
 boss_white_wolf:simples('boss_white_wolf'),hunter_spider:m=>({kind:'hunter_spider',type:'campaign_objective',x:600,y:420,radius:40}),
 boss_sandworm:vivo('BossSandworm',20),boss_kraken:vivo('BossKraken',28),boss_dune_breaker:vivo('BossDuneBreaker',18),boss_borralho:vivo('BossBorralho',23),
 boss_chimera:vivo('BossChimera',33),boss_medusa:vivo('BossMedusa',35),
 boss_hydra:m=>{const b=m.faz('new BossHydra(30)');for(let i=0;i<150;i++)b.update(DT,500,430);return b},
 ...Object.fromEntries(['ignis','zefiro','aurora','umbra','aegis'].map(id=>['fera_'+id,simples('boss_pet',{petId:id,facingLeft:id==='ignis'})])),
};

// ── Ninguém ficou de fora: cada tipo que existe no código tem a própria cena ──
{
 const m=mundo(),arquivos=fs.readdirSync(raiz+'src',{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>'src/'+String(f).replaceAll(path.sep,'/'));
 // O orc e o esqueleto da primeira versão não aparecem em nenhuma onda; a criatura usa a cena do próprio nome.
 const fora=new Set(['boss_orc','boss_skel','boss_pet','boss_modifier_object']);
 const tipos=new Set(arquivos.flatMap(f=>[...ler(f).matchAll(/type ?[=:] ?'(boss_[a-z_]+)'/g)].map(v=>v[1])).filter(t=>!fora.has(t)));
 igual([...tipos].sort(),Object.keys(CHEFES).filter(t=>t.startsWith('boss_')).sort(),'algum chefe do código está sem morte');
 for(const t of Object.keys(CHEFES))ok(m.D.cenas[t],'sem cena: '+t);igual(Object.keys(m.D.cenas).length,Object.keys(CHEFES).length,'cena sem dono');
 const lista=ler('src/campaign/boss-data.js');for(const id of ['ignis','zefiro','aurora','umbra','aegis'])ok(lista.includes(id)||ler('src/campaign/boss-rush-system.js').includes(id),'criatura fora do Modo Chefão: '+id);
 // Nenhuma repete a outra: folha própria ou desenho próprio.
 const jeito=Object.entries(m.D.cenas).map(([t,d])=>(d.enfeite||!d.folhas?String(d.passo)+d.pinta:d.folhas.join()));igual(new Set(jeito).size,jeito.length,'dois chefes com a mesma morte');
}

// ── A cena de cada um: começa, anda, desenha e termina uma vez só ──
for(const [tipo,cria] of Object.entries(CHEFES))for(const passo of [DT,.05]){
 const m=mundo(),{g,D,tela,sons}=m,b=cria(m),nome=tipo+(passo>.03?' em aparelho lento':'');b.dead=true;g.bossMajor=b;g.parts=[];sons.length=0;g.tremores=0;
 igual(D.tipo(b),tipo,nome+': tipo');let fins=0;D.prepara(b);ok(D.toca(b,()=>fins++),nome+': não começou');ok(D.ativa()&&!D.toca(b,()=>fins++),nome+': duas cenas ao mesmo tempo');
 const d=D.cenas[tipo],antes=[g.MXCamera.x,g.MXCamera.y,g.MXCamera.z];ok(d.dura>=2.4&&d.dura<=(LONGAS[tipo]||3.9),nome+': '+d.dura+' s');
 ok(d.marcos.every((x,i)=>x[0]<d.dura&&(!i||x[0]>=d.marcos[i-1][0])),nome+': sons fora de ordem');
 let t=0,vazios=0,quadros=0,perto=0;while(D.ativa()&&t<9){
  const antesDe=tela.desenhos;D.sobre(tela);if(t<d.dura-.1){quadros++;if(tela.desenhos-antesDe<2)vazios++}
  igual(fins,0,nome+': fim antes da hora');D.passo(passo);t+=passo;perto=Math.max(perto,g.MXCamera.z);
 }
 igual(fins,1,nome+': o fim precisa vir uma vez');ok(Math.abs(t-d.dura-D.SAI)<.12,nome+': durou '+t.toFixed(2));igual(tela.ruins.slice(0,3),[],nome+': medida quebrada');
 ok(vazios<quadros*.02,nome+': '+vazios+' de '+quadros+' quadros sem nada');ok(sons.filter(s=>s[0]!=='hover').length>=3&&g.tremores>=1,nome+': queda muda');
 ok(perto>1.15,nome+': a câmera não chegou perto');ok(Math.abs(g.MXCamera.z-antes[2])<.03&&Math.abs(g.MXCamera.x-antes[0])<4&&Math.abs(g.MXCamera.y-antes[1])<4,nome+': a câmera não voltou '+[g.MXCamera.x,g.MXCamera.y,g.MXCamera.z]);
 ok(!D.cena,nome+': cena presa');
}

// ── Os sons pedidos existem ──
{
 const audio=ler('src/core/audio-system.js'),usados=new Set(Object.values(mundo().D.cenas).flatMap(d=>d.marcos.filter(x=>x[1]==='queda').map(x=>x[2])).concat([...ler('src/bosses/quedas-cenas.js').matchAll(/som\('queda','([a-z]+)'/g)].map(v=>v[1])));
 const bloco=audio.slice(audio.indexOf("kind==='queda'"));for(const s of usados)ok(new RegExp('\\b'+s+'\\b').test(bloco.slice(0,4000)),'timbre que não existe: '+s);
}

// ── Sair, trocar de chefe, menos movimento e desenho que não chegou ──
{
 const m=mundo(),{g,D}=m,b=CHEFES.boss_skel_king(m);let fins=0;g.bossMajor=b;D.toca(b,()=>fins++);for(let i=0;i<40;i++)D.passo(DT);D.limpa();ok(!D.ativa(),'sair precisa encerrar a cena');for(let i=0;i<400;i++)D.passo(DT);igual(fins,0,'quem saiu da partida não termina a onda');
 D.toca(b,()=>fins++);g.bossMajor=null;ok(!D.ativa(),'trocar de chefe solta o mundo');D.limpa();
 let valendo=true;ok(D.toca(b,()=>fins++,()=>valendo),'quem chama pode dizer até quando vale');ok(D.ativa(),'vale');valendo=false;ok(!D.ativa(),'deixou de valer');
}
{
 const m=mundo({menosMovimento:true}),{g,D}=m,b=CHEFES.boss_balrog(m);g.bossMajor=b;D.toca(b,nada);for(let i=0;i<90;i++){D.passo(DT);igual([g.MXCamera.x,g.MXCamera.y,g.MXCamera.z],[200,260,1.1],'menos movimento: câmera parada')}
}
for(const tipo of Object.keys(CHEFES)){
 const m=mundo({semImagem:true}),{g,D,tela}=m;const b=CHEFES[tipo](m),d=D.cenas[tipo];g.bossMajor=b;let fins=0;const foi=D.toca(b,()=>fins++);
 igual(foi,!d.folhas||Boolean(d.enfeite),tipo+': sem a folha, quem chamou segue direto');igual(fins,0,tipo+': o fim é de quem chamou');if(foi)for(let i=0;i<600&&D.ativa();i++){D.sobre(tela);D.passo(DT)}igual(fins,+foi,tipo+': sem a folha, a cena ainda termina');
}
{ // Hidra e Kraken que caem antes de aparecer não têm corpo para a cena.
 const m=mundo(),{g,D}=m;for(const c of ['new BossHydra(30)','new BossKraken(28)']){const b=m.faz(c);g.bossMajor=b;ok(!D.toca(b,nada),c+': sem corpo, sem cena')}
}

// ── As folhas: medidas iguais às do arquivo, leves e com o último quadro no fim da cena ──
{
 const {g,D}=mundo(),F=g.MXQuedasFolhas,pasta=raiz+'assets/bosses/quedas/';let peso=0;
 igual(fs.readdirSync(pasta).sort(),Object.keys(F).map(k=>k+'.png').sort(),'folha sobrando ou faltando');
 for(const [id,[w,h,cx,chao,q,cols,ms]] of Object.entries(F)){
  const p=fs.readFileSync(pasta+id+'.png');peso+=p.length;igual([p.readUInt32BE(16),p.readUInt32BE(20)],[w*cols,h*Math.ceil(q/cols)],id+': tamanho da folha');ok(w*cols<=2048&&h*Math.ceil(q/cols)<=2048,id+': grande demais para celular');ok(cx>0&&cx<w&&chao>0&&chao<=h,id+': pé fora do quadro');
  const dona=Object.values(D.cenas).find(d=>d.folhas?.[0]===id&&!d.enfeite);if(dona)ok(Math.abs((q-1)*ms/1000-dona.dura)<=ms/1000+.001,id+': a cena acaba em outro quadro');
 }
 ok(peso<700*1024,'as folhas pesam '+Math.round(peso/1024)+' KB');
}

// ── A partida só segue depois da cena ──
{
 const laco=ler('src/core/game-loop.js'),i=laco.indexOf('function chefeCaiu()'),corpo=laco.slice(i,laco.indexOf('\n}\n',i)+2);ok(i>0,'chefeCaiu');
 const caso=(onda,rush)=>{const feitos=[],c={CAMPAIGN_LAST_WAVE:35,wave:onda,bossRushMode:rush,bossMajor:{},W:1,H:1,state:'playing',currentArena:'castle',setTimeout:nada,MXEncounters:{tick:nada},MXBonus:{trofeu:o=>feitos.push('trofeu '+o)},Audio:{playBossDefeat:()=>feitos.push('fanfarra'),playCombatMusic:nada},spawnParts:nada,spawnLevelUpNotice:nada,bossRushAgendarProximo:()=>feitos.push('proximo'),completeCampaign:()=>feitos.push('vitoria'),endWave:()=>{feitos.push('onda');return true}};c.globalThis=c;vm.createContext(c);const volta=vm.runInContext(corpo+';chefeCaiu()',c);return [feitos,volta,c.bossMajor]};
 igual(caso(5,false),[['trofeu 5','fanfarra','onda'],true,null],'fim de capítulo');igual(caso(14,false),[['trofeu 14','fanfarra'],false,null],'mini chefe não encerra a onda');igual(caso(30,false),[['trofeu 30','fanfarra','onda'],true,null],'Hidra: segue para a arena');igual(caso(35,false),[['fanfarra','vitoria'],true,null],'Medusa: vitória');igual(caso(8,true),[['fanfarra','proximo'],false,null],'Modo Chefão: próximo da fila');
 ok(/if\(!bossMajor\._caiu\)\{\s*bossMajor\._caiu=true;\s*MXUlt\.caiu\(bossMajor\.type\);\s*if\(MXDerrota\.toca\(bossMajor,chefeCaiu\)\)/.test(laco),'o laço toca a cena antes do fim');ok(laco.indexOf('MXDerrota.toca(bossMajor')<laco.indexOf('if(chefeCaiu())return;'),'sem cena, segue direto');
 ok(/MXQueda\.ativa\(\)\|\|MXDerrota\.ativa\(\)/.test(laco)&&/MXDerrota\.sobre\(ctx\)/.test(laco)&&/MXDerrota\.prepara\(bossMajor\)/.test(laco),'mundo parado e cena desenhada');
 ok(/toca\(target,fim,\(\)=>true\)\)fim\(\)/.test(ler('src/campaign/campaign-objectives.js')),'Caçadora: a missão termina depois da cena');
 ok(/MXDerrota\.toca\(this,fim,\(\)=>petBoss===this\)\)fim\(\)/.test(ler('src/pets/companions.js')),'criaturas: o próximo duelo vem depois da cena');
 igual(ler('src/world/expedition.js').split('MXDerrota?.limpa()').length,3,'trocar de mapa encerra a cena');ok(ler('src/core/game-session.js').includes('MXDerrota?.limpa()')&&ler('src/campaign/campaign-runtime.js').includes('MXDerrota?.limpa()'),'sair e recomeçar encerram a cena');
 const html=ler('index.html'),pos=f=>html.indexOf(f);ok(pos('src/bosses/quedas-folhas.js')>0&&pos('src/bosses/quedas-folhas.js')<pos('src/bosses/queda-dos-chefes.js')&&pos('src/bosses/queda-dos-chefes.js')<pos('src/bosses/quedas-cenas.js'),'ordem dos arquivos');
}
console.log(`Morte dos chefes: ${Object.keys(CHEFES).length} cenas próprias, ${n} checagens.`);
