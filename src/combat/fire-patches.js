// ── Fire Patch — fire trail effect ──
function _spawnFirePatch(x, y){
  firePatches.push({ x, y, timer:2200, r:28 });
}
/* Rastro de arma sobre rastro da mesma arma: a chama que já está ali renova o
   tempo em vez de nascer outra por cima. O dano não muda (o mesmo rastro nunca
   somou), e o chão não junta dezenas de fogos no mesmo lugar. */
function acenderChao(patch){
  if(patch.noStackKey)for(const fp of firePatches)if(fp.noStackKey===patch.noStackKey&&fp.owner===patch.owner&&fp.timer>0&&Math.hypot(fp.x-patch.x,fp.y-patch.y)<14){
    fp.timer=Math.max(fp.timer,patch.timer);fp.dmgPerSec=Math.max(fp.dmgPerSec||0,patch.dmgPerSec||0);return;
  }
  firePatches.push(patch);
}
function updateFirePatches(dt){
  let alvos=null;   // a lista só muda entre um quadro e outro
  for(let i=firePatches.length-1;i>=0;i--){
    const fp=firePatches[i];
    fp.timer-=dt*1000;
    if(fp.timer<=0){ firePatches.splice(i,1); continue; }
    fp.dmgTick=(fp.dmgTick??0)-dt*1000;
    if(fp.dmgTick>0)continue;
    fp.dmgTick=400;
    const damage=fp.dmgPerSec??8;
    for(const e of alvos??=allTargets(enemies)){
      if(!e||e.dead)continue;
      if(Math.hypot(e.x-fp.x,e.y-fp.y)<fp.r+(e.radius||0)){
        if(fp.noStackKey){
          e._fireTrailTick=e._fireTrailTick||{};const now=globalThis.MXTempo?.agora()??Date.now();if(now-(e._fireTrailTick[fp.noStackKey]??-Infinity)<360)continue;e._fireTrailTick[fp.noStackKey]=now;
        }
        const rawTickDamage=fp.noStackKey?damage*.4:damage;
        const tickDamage=typeof campaignModifyOutgoingDamage==='function'?campaignModifyOutgoingDamage(fp.owner,e,rawTickDamage):rawTickDamage;
        if(fp.owner)e._lastDamageOwner=fp.owner;
        e.takeDmg(tickDamage);markEnemyWeaponStatus(e,'fire',700);if(fp.owner&&fp.noStackKey){const w=getSlots(fp.owner.idx).find(x=>x&&x.type===fp.noStackKey);if(w)w.damageDone=(w.damageDone||0)+tickDamage;}
      }
    }
  }
}
/* Com armas de fogo no fim da campanha o chão chega a centenas de chamas. Cada quadro da chama é
   pintado uma vez por tamanho e reaproveitado; o que está fora da câmera nem é desenhado. */
const FOGO={VARIA:6,QUADROS:10,folhas:new Map()};
function folhaDoFogo(r,vida){
  const chave=r+'/'+vida;let f=FOGO.folhas.get(chave);if(f)return f;
  const meia=r+14,topo=34,L=meia*2,A=topo+16,c=document.createElement('canvas');c.width=L*FOGO.QUADROS;c.height=A*FOGO.VARIA;
  const g=c.getContext('2d'),paleta=MXGround.themes.volcano.flame,porte=.55+.45*vida/4;
  for(let v=0;v<FOGO.VARIA;v++)for(let q=0;q<FOGO.QUADROS;q++){
    const x=q*L+meia,y=v*A+topo,seed=v*1.047;
    // Chão queimado em degraus, com a borda ainda em brasa.
    g.globalAlpha=.62;
    for(const [k,cor] of [[1,'#1b0b10'],[.74,'#4a1511']]){
      g.fillStyle=cor;
      for(let j=-4;j<=4;j++){const w=Math.round(r*k*Math.sqrt(1-j*j/25)/2)*2;g.fillRect(x-w,y+Math.round(j*r*k*.1),w*2,Math.ceil(r*k*.1)+1);}
    }
    g.globalAlpha=1;
    // Três línguas de fogo com a raiz presa no chão.
    for(let i=0;i<3;i++)MXLandscape.fire(g,x+(i-1)*r*.52,y+(i===1?3:-1),q*94+i*170,seed+i*2.1,paleta,(i===1?.82:.6)*porte);
  }
  f={c,L,A,meia,topo};FOGO.folhas.set(chave,f);return f;
}
function drawFirePatches(t){
  if(!firePatches.length)return;
  const quadro=MXWorld.cfg.motion?0:Math.floor(t/94);
  ctx.save();
  for(const fp of firePatches){
    if(!MXCamera.visible(fp,fp.r+16))continue;
    const life=Math.max(0,Math.min(1,fp.timer/500)),f=folhaDoFogo(Math.round(fp.r),Math.ceil(life*4)),x=Math.round(fp.x),y=Math.round(fp.y);
    const v=Math.abs(x*3+y*5)%FOGO.VARIA,q=(quadro+v*3)%FOGO.QUADROS;
    ctx.globalAlpha=life;
    ctx.drawImage(f.c,q*f.L,v*f.A,f.L,f.A,x-f.meia,y-f.topo,f.L,f.A);
  }
  ctx.restore();
}
