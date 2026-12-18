// Elemental damage feedback shared by normal enemies and every campaign boss.
function marcarElemento(alvo,elemento,dur=700){
  if(!alvo||alvo.dead)return;
  alvo.elementFx=alvo.elementFx||{};
  const agora=typeof performance!=='undefined'?performance.now():Date.now();
  alvo.elementFx[elemento]=Math.max(alvo.elementFx[elemento]||0,agora+dur);
}

let _auxHeroi=null,_auxHeroiCtx=null;
function tingirHeroi(ctx2,q,cor,forca){
  if(!q||!q.img||typeof document==='undefined')return false;
  const w=q.w,h=q.h;
  if(!(w>0&&h>0))return false;
  if(!_auxHeroi){_auxHeroi=document.createElement('canvas');_auxHeroiCtx=_auxHeroi.getContext('2d');}
  if(_auxHeroi.width!==w||_auxHeroi.height!==h){_auxHeroi.width=w;_auxHeroi.height=h;}
  _auxHeroiCtx.clearRect(0,0,w,h);
  _auxHeroiCtx.imageSmoothingEnabled=false;
  _auxHeroiCtx.globalCompositeOperation='source-over';
  _auxHeroiCtx.drawImage(q.img,0,0,w,h);
  _auxHeroiCtx.globalCompositeOperation='source-atop';
  _auxHeroiCtx.fillStyle=cor;_auxHeroiCtx.fillRect(0,0,w,h);
  _auxHeroiCtx.globalCompositeOperation='source-over';
  ctx2.save();ctx2.globalAlpha=forca;ctx2.imageSmoothingEnabled=false;
  if(Number.isFinite(q.cx)&&Number.isFinite(q.feetY)){
    ctx2.translate(q.cx,q.feetY);ctx2.scale(q.sclX||1,q.sclY||1);ctx2.translate(-q.cx,-q.feetY);
  }
  if(q.flip){ctx2.translate(q.dx+w,q.dy);ctx2.scale(-1,1);ctx2.drawImage(_auxHeroi,0,0);}
  else ctx2.drawImage(_auxHeroi,q.dx,q.dy);
  ctx2.restore();
  return true;
}

function drawLegacyEnemyStatusFx(e,t){
  if(!e||e.dead)return;
  const now=typeof performance!=='undefined'?performance.now():Date.now();
  const fx=e.elementFx||{};
  for(const key of Object.keys(fx))if(fx[key]<=now)delete fx[key];
  const active=key=>(fx[key]||0)>now;
  const fire=active('fire')||e.weaponBurn?.timer>0;
  const ice=active('ice')||e.frozen||e.slowed;
  const poison=active('poison')||Boolean(e.weaponPoisons?.length)||e.venenoT>0;
  if(!fire&&!ice&&!poison&&!active('electric')&&!active('shadow')&&!active('arcane')
     &&!active('solar')&&!active('wind')&&!active('blood')&&!active('physical'))return;

  const r=Math.max(10,Math.min(58,e.radius||16));
  const pulse=.5+.5*Math.sin(t*.014+e.x*.03);
  const seed=(e.x*0.7+e.y*1.3)%6.283;   // fase propria por inimigo
  const cx=e.x, cy=e.y;
  const hex=v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0');
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';

  // Banha o CORPO com a cor do elemento (nao um anel em volta)
  const banhar=(cor,forca)=>{
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.15);
    g.addColorStop(0,cor+hex(forca));
    g.addColorStop(.62,cor+hex(forca*.55));
    g.addColorStop(1,cor+'00');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r*1.15,0,Math.PI*2); ctx.fill();
  };

  // FOGO: labaredas subindo do corpo + brasas
  if(fire){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=1; banhar('#ff5a10',.30+.12*pulse);
    for(let i=0;i<5;i++){
      const f=seed+i*1.7+t*.009;
      const bx=cx+Math.sin(f*1.3+i)*r*.62;
      const alt=r*(.75+.45*((Math.sin(f)+1)/2));
      const by=cy-r*.35;
      ctx.globalAlpha=.55+.3*((Math.sin(f*1.7)+1)/2);
      ctx.fillStyle='#ff8a1e';
      ctx.beginPath(); ctx.moveTo(bx-r*.19,by);
      ctx.quadraticCurveTo(bx-r*.24,by-alt*.55,bx,by-alt);
      ctx.quadraticCurveTo(bx+r*.24,by-alt*.55,bx+r*.19,by);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha=.75; ctx.fillStyle='#ffd94a';
      ctx.beginPath(); ctx.moveTo(bx-r*.08,by);
      ctx.quadraticCurveTo(bx-r*.10,by-alt*.42,bx,by-alt*.68);
      ctx.quadraticCurveTo(bx+r*.10,by-alt*.42,bx+r*.08,by);
      ctx.closePath(); ctx.fill();
    }
    for(let i=0;i<4;i++){
      const p=((t*.0006+i*.27+seed)%1);
      ctx.globalAlpha=(1-p)*.85; ctx.fillStyle=i%2?'#ffb43a':'#ff6a18';
      ctx.fillRect(cx+Math.sin(seed+i*2.4+p*4)*r*.8, cy-r*.3-p*r*2.1, 2,2);
    }
    ctx.globalCompositeOperation='source-over';
  }

  // GELO: crosta cobrindo o corpo + cristais
  if(ice){
    const cong=!!e.frozen;
    ctx.globalAlpha=cong?.62:.34;
    ctx.fillStyle=cong?'#bdf0ff':'#7cc4ee';
    ctx.beginPath(); ctx.arc(cx,cy,r*1.02,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=cong?.5:.3; banhar('#9fe4ff',.5);
    ctx.globalAlpha=cong?.95:.7; ctx.fillStyle='#e8fbff'; ctx.strokeStyle='#9fdcf5'; ctx.lineWidth=1;
    for(let i=0;i<5;i++){
      const a=seed+i*(Math.PI*2/5), br=r*.85;
      const px=cx+Math.cos(a)*br, py=cy+Math.sin(a)*br*.85;
      const cmp=r*(.22+.12*((i*7%5)/5));
      ctx.beginPath();
      ctx.moveTo(px+Math.cos(a)*cmp,py+Math.sin(a)*cmp);
      ctx.lineTo(px+Math.cos(a+2.4)*cmp*.45,py+Math.sin(a+2.4)*cmp*.45);
      ctx.lineTo(px+Math.cos(a-2.4)*cmp*.45,py+Math.sin(a-2.4)*cmp*.45);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if(cong){
      ctx.globalAlpha=.5; ctx.strokeStyle='#ffffff'; ctx.lineWidth=1;
      for(let i=0;i<3;i++){ const a=seed*2+i*2.1;
        ctx.beginPath(); ctx.moveTo(cx,cy);
        ctx.lineTo(cx+Math.cos(a)*r*.7,cy+Math.sin(a)*r*.7); ctx.stroke(); }
    }
    ctx.globalAlpha=.85; ctx.fillStyle='#ffffff';
    for(let i=0;i<3;i++){ const f=t*.004+seed+i*2.2;
      ctx.fillRect(cx+Math.cos(f)*r*.75, cy+Math.sin(f*1.3)*r*.7, 2,2); }
  }

  // RAIO: arcos ATRAVESSANDO o corpo + estalo branco
  if(active('electric')){
    ctx.globalCompositeOperation='lighter';
    /* CORPO GRANDE PEDE OUTRO DESENHO.
       O raio original ia de uma ponta do corpo a' OPOSTA (r*.95 ate' r*.95 do
       outro lado), com zigue-zague de r*.26. Num inimigo de raio 16 isso e'
       uma faisca; num chefe de raio 58 viram tres riscos de 110px cruzando a
       silhueta — um X gigante que, somado a' lavagem branca, escondia o chefe
       inteiro. Era o que estava estranho.
       A correcao nao e' so' encolher: num corpo grande a eletricidade tem de
       RASTEJAR pela silhueta. Entao o comprimento da faisca para de acompanhar
       o corpo e o que cresce e' a QUANTIDADE — mais faiscas curtas, ancoradas
       em pontos diferentes, em vez de menos faiscas maiores. */
    const grande=r>=30;
    const lavagem=grande?.35:1;            // chefe apanha muito: nao pode estourar de branco
    if((Math.floor(t/110)+Math.floor(seed*10))%4===0){ ctx.globalAlpha=.5*lavagem; banhar('#fdfbc8',.6*lavagem); }
    ctx.globalAlpha=grande?.8:.95; ctx.strokeStyle='#fff9a8'; ctx.shadowColor='#ffe94d';
    ctx.shadowBlur=grande?5:8; ctx.lineWidth=1.6;
    if(grande){
      const alcance=Math.min(r*.42,24);                 // a faisca nao cresce com o corpo
      const quantas=Math.min(7,3+Math.round(r/18));     // o corpo maior ganha MAIS faiscas
      for(let i=0;i<quantas;i++){
        const a=seed+i*2.09+Math.floor(t/90)*1.1;
        const ox=cx+Math.cos(a)*r*.62, oy=cy+Math.sin(a)*r*.58;   // ancorada na silhueta
        const dir=a+1.9+Math.sin(seed+i)*0.6;
        ctx.beginPath(); ctx.moveTo(ox,oy);
        for(let j=0;j<4;j++){
          const tt=(j+1)/4;
          ctx.lineTo(ox+Math.cos(dir)*alcance*tt + Math.cos(dir+1.57)*((j%2?1:-1)*alcance*.30),
                     oy+Math.sin(dir)*alcance*tt + Math.sin(dir+1.57)*((j%2?1:-1)*alcance*.30));
        }
        ctx.stroke();
      }
    }else{
      for(let i=0;i<3;i++){
        const a=seed+i*2.09+Math.floor(t/90)*1.1;
        ctx.beginPath();
        ctx.moveTo(cx+Math.cos(a)*r*.95, cy+Math.sin(a)*r*.95);
        for(let j=0;j<4;j++){
          const tt=(j+1)/4;
          ctx.lineTo(cx+Math.cos(a+Math.PI)*r*.95*tt + Math.cos(a+1.57)*((j%2?1:-1)*r*.26),
                     cy+Math.sin(a+Math.PI)*r*.95*tt + Math.sin(a+1.57)*((j%2?1:-1)*r*.26));
        }
        ctx.stroke();
      }
    }
    ctx.shadowBlur=0;
    ctx.globalAlpha=grande?.7:.9; ctx.fillStyle='#ffffff';
    for(let i=0;i<3;i++){ const f=t*.012+seed+i*2.4;
      ctx.fillRect(cx+Math.cos(f)*r*1.05, cy+Math.sin(f)*r*.95, 2,2); }
    ctx.globalCompositeOperation='source-over';
  }

  // VENENO: corpo esverdeado + bolhas subindo
  if(poison){
    ctx.globalAlpha=.30+.10*pulse; banhar('#3fbf46',.55);
    ctx.strokeStyle='#b6ff86'; ctx.fillStyle='rgba(140,240,110,.45)'; ctx.lineWidth=1.2;
    for(let i=0;i<4;i++){
      const p=((t*.0005+i*.29+seed)%1);
      ctx.globalAlpha=(1-p)*.9;
      ctx.beginPath();
      ctx.arc(cx+Math.sin(seed+i*1.9)*r*.6, cy+r*.2-p*r*1.9, 1.5+i*.6, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }
  }

  // SOMBRA: fumaca escura saindo do corpo
  if(active('shadow')){
    ctx.globalAlpha=.34+.12*pulse; banhar('#6a1fb8',.6);
    ctx.fillStyle='#2a0d4a';
    for(let i=0;i<4;i++){
      const p=((t*.0004+i*.31+seed)%1);
      ctx.globalAlpha=(1-p)*.55;
      ctx.beginPath();
      ctx.arc(cx+Math.sin(seed*2+i*1.6+p*3)*r*.7, cy-p*r*1.7, r*.20*(1+p), 0, Math.PI*2);
      ctx.fill();
    }
  }

  // ARCANO: runas orbitando
  if(active('arcane')){
    ctx.globalAlpha=.26; banhar('#a34cff',.6);
    ctx.globalAlpha=.9; ctx.fillStyle='#e8b6ff'; ctx.strokeStyle='#c77bff'; ctx.lineWidth=1;
    for(let i=0;i<4;i++){
      const a=t*.0022+i*Math.PI/2+seed, rr=r*1.1;
      ctx.save();
      ctx.translate(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr*.72); ctx.rotate(a);
      ctx.fillRect(-2.5,-2.5,5,5); ctx.strokeRect(-4,-4,8,8);
      ctx.restore();
    }
  }

  // SOLAR: corpo incandescente + raios curtos
  if(active('solar')){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=1; banhar('#ffd447',.34+.12*pulse);
    ctx.globalAlpha=.8; ctx.strokeStyle='#fff0a8'; ctx.lineWidth=1.6;
    for(let i=0;i<8;i++){ const a=i*Math.PI/4+t*.0012;
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*r*1.02, cy+Math.sin(a)*r*1.02);
      ctx.lineTo(cx+Math.cos(a)*(r*1.02+4+pulse*4), cy+Math.sin(a)*(r*1.02+4+pulse*4));
      ctx.stroke(); }
    ctx.globalCompositeOperation='source-over';
  }

  // VENTO: rajadas cortando o corpo
  if(active('wind')){
    ctx.globalAlpha=.22+.10*pulse; banhar('#7fe6ff',.5);
    ctx.strokeStyle='#d6faff'; ctx.lineCap='round';
    for(let i=0;i<6;i++){
      const p=((t*.0016+i*.17+seed)%1), yy=cy-r*.85+p*r*1.7;
      const w=r*(.45+.6*Math.sin(p*Math.PI));
      ctx.globalAlpha=Math.max(.25,Math.sin(p*Math.PI))*.9;
      ctx.lineWidth=1.2+Math.sin(p*Math.PI)*1.4;
      ctx.beginPath(); ctx.moveTo(cx-w,yy);
      ctx.quadraticCurveTo(cx,yy-r*.14,cx+w,yy); ctx.stroke();
    }
    // folhas/poeira girando em volta
    ctx.fillStyle='#eafdff';
    for(let i=0;i<4;i++){ const a=t*.005+seed+i*1.57;
      ctx.globalAlpha=.65;
      ctx.fillRect(cx+Math.cos(a)*r*1.1, cy+Math.sin(a)*r*.8, 2,2); }
  }

  // SANGRAMENTO: gotas escorrendo
  if(active('blood')){
    ctx.globalAlpha=.26; banhar('#c2202a',.6);
    ctx.fillStyle='#ff3b46';
    for(let i=0;i<3;i++){
      const p=((t*.0007+i*.36+seed)%1);
      ctx.globalAlpha=(1-p)*.95;
      ctx.beginPath(); ctx.arc(cx-r*.5+i*r*.5, cy+r*.15+p*r*1.1, 1.8+(1-p), 0, Math.PI*2); ctx.fill();
    }
  }

  // FISICO: clarao curto de impacto
  if(active('physical')){
    ctx.globalAlpha=.55; ctx.strokeStyle='#fff6e2'; ctx.shadowColor='#ffffff'; ctx.shadowBlur=6; ctx.lineWidth=2.5;
    ctx.beginPath();
    ctx.moveTo(cx-r*.75,cy-r*.6); ctx.lineTo(cx+r*.65,cy+r*.5);
    ctx.stroke(); ctx.shadowBlur=0;
  }

  ctx.globalAlpha=1;
  ctx.restore();
}

/* Usa a propria silhueta quando o quadro exato esta disponivel. Chefes e
   desenhos procedurais continuam no efeito anterior como reserva. */
if(typeof CombatJuiceSystem!=='undefined'){
  CombatJuiceSystem.configurar({
    getPreferencias:()=>(typeof GameSettings!=='undefined'&&GameSettings.getCombatFx)
      ?GameSettings.getCombatFx()
      :{intensidade:'normal',shake:0.8,reduzirMovimento:false,reduzirFlashes:false},
    spawnParts:(x,y,cor,n,vel)=>{
      if(typeof parts==='undefined'||!Array.isArray(parts))return;
      spawnParts(x,y,cor,n,vel);
    },
    aplicarShake:(forca,dur)=>triggerScreenShake(forca,dur),
    getW:()=>W,
    getH:()=>H,
    visivel:(x,y)=>MXCamera.visible({x,y}),
    ehChefe:alvo=>Boolean(alvo)&&Boolean(alvo.isBoss||alvo.type?.startsWith?.('boss')||
      alvo===bossOrc||alvo===bossSkel||alvo===bossSpider||alvo===bossMajor||alvo===petBoss),
    tingirAlvo:(ctx2,alvo,cor,forca)=>{
      const sprites=window.InimigosNormais;
      if(alvo._ultimoQuadroHeroi&&typeof tingirHeroi==='function')return tingirHeroi(ctx2,alvo._ultimoQuadroHeroi,cor,forca);
      if(sprites?.tingir&&alvo._ultimoQuadro)return sprites.tingir(ctx2,alvo._ultimoQuadro,cor,forca);
      return false;
    },
    desenharQuadro:(ctx2,quadro)=>{
      const sprites=window.InimigosNormais;
      if(!sprites?.desenhar||!quadro)return false;
      return sprites.desenhar(ctx2,quadro.tipo,quadro.x,quadro.pesY,quadro.dir,quadro.estado,quadro.idx,quadro.flip,quadro.escala);
    },
    tingirQuadro:(ctx2,quadro,cor,forca)=>{
      const sprites=window.InimigosNormais;
      return sprites?.tingir&&quadro?sprites.tingir(ctx2,quadro,cor,forca):false;
    },
    tocarImpacto:({perfil,critico})=>{
      if(typeof Audio==='undefined')return;
      try{
        if(perfil==='massive'&&Audio.sfxEnemyDeath)Audio.sfxEnemyDeath();
        else if(perfil==='heavy'&&Audio.sfxAxe)Audio.sfxAxe();
        else if(Audio.sfxHit)Audio.sfxHit();
        if(critico&&Audio.reforged)Audio.reforged('critical');
      }catch(_){ }
    },
  });
}

function drawEnemyStatusFx(e,t){
  if(!e||e.dead)return;
  const now=typeof performance!=='undefined'?performance.now():Date.now();
  const fx=e.elementFx||{};
  for(const key of Object.keys(fx))if(fx[key]<=now)delete fx[key];
  const active=key=>(fx[key]||0)>now;
  const fire=active('fire')||e.weaponBurn?.timer>0;
  const ice=active('ice')||e.frozen||e.slowed;
  const poison=active('poison')||Boolean(e.weaponPoisons?.length)||e.venenoT>0;
  const electric=active('electric'),shadow=active('shadow'),arcane=active('arcane');
  const solar=active('solar'),wind=active('wind'),blood=active('blood'),physical=active('physical');
  if(!fire&&!ice&&!poison&&!electric&&!shadow&&!arcane&&!solar&&!wind&&!blood&&!physical)return;

  const I=window.InimigosNormais;
  const temObjeto=e._ultimoObjeto&&typeof CampaignObjectives!=='undefined'&&CampaignObjectives.tingirObjeto;
  const temQuadro=e._ultimoQuadro&&I?.tingir;
  const temHeroi=e._ultimoQuadroHeroi;
  if(e.type==='boss_pet'){
    if(!e.tamed)MXFamiliars.status(ctx,e,[ice&&'#84ecff',fire&&'#ff7837',poison&&'#98ff57',
      electric&&'#faff8c',shadow&&'#c48aff',arcane&&'#eb88ff',solar&&'#ffd67a',wind&&'#acffe8',blood&&'#ff5069'].filter(Boolean));
    return;
  }
  if(!temObjeto&&!temQuadro&&!temHeroi&&!e.frozen){
    drawLegacyEnemyStatusFx(e,t);
    return;
  }

  const r=Math.max(10,Math.min(58,e.radius||16));
  const seed=(e.x*.7+e.y*1.3)%6.283,cx=e.x,cy=e.y;
  const pulso=.5+.5*Math.sin(t*.006+seed);
  const tingir=(cor,forca)=>{
    if(temHeroi)return tingirHeroi(ctx,e._ultimoQuadroHeroi,cor,forca);
    if(temQuadro)return I.tingir(ctx,e._ultimoQuadro,cor,forca);
    if(temObjeto)return CampaignObjectives.tingirObjeto(ctx,e._ultimoObjeto,cor,forca);
    return false;
  };
  const faiscas=(cor,qtd,vel,subida,espalha,tam=2)=>{
    ctx.fillStyle=cor;
    for(let i=0;i<qtd;i++){
      const p=((t*vel+i/qtd+seed)%1);
      ctx.globalAlpha=(1-p)*.8;
      ctx.fillRect(Math.round(cx+Math.sin(seed+i*2.6+p*3.1)*r*espalha),Math.round(cy+r*.25-p*r*subida),tam,tam);
    }
    ctx.globalAlpha=1;
  };

  ctx.save();
  if(ice){
    const jaTemCubo=e.freezeFx==='iceCube';
    if(e.frozen&&!jaTemCubo)drawFrozenPlayerCube(e,t,e.planoNoChao
      ?{meia:r*1.05,alto:r*.34,baixo:r*.30}
      :{meia:r*1.12,alto:r*1.7,baixo:r*.62});
    else if(!e.frozen){tingir('#7fd4ff',.30+.10*pulso);faiscas('#dff4ff',2,.0004,-.5,.5);}
  }
  if(fire){tingir('#ff3a10',.34+.12*pulso);faiscas('#ffb040',3,.0009,1.5,.42);}
  if(poison){tingir('#3ac24d',.34+.10*pulso);faiscas('#a8f07e',2,.0005,1.3,.38);}
  if(electric){
    tingir('#ffe66a',.30+.16*(Math.floor(t/70)%2));
    ctx.strokeStyle='#fff59a';ctx.lineWidth=1.3;ctx.lineCap='round';
    for(let i=0;i<3;i++){
      const a=seed+i*2.09+Math.floor(t/80)*.9,rr=r*1.02;
      ctx.globalAlpha=.55+.35*((i+Math.floor(t/80))%2);
      const x0=cx+Math.cos(a)*rr,y0=cy+Math.sin(a)*rr*.85;
      const x1=cx+Math.cos(a+.5)*rr*1.28,y1=cy+Math.sin(a+.5)*rr*1.05;
      ctx.beginPath();ctx.moveTo(x0,y0);
      ctx.lineTo((x0+x1)/2+Math.cos(a+1.57)*r*.16,(y0+y1)/2+Math.sin(a+1.57)*r*.16);
      ctx.lineTo(x1,y1);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  if(shadow){tingir('#5a12a8',.36+.10*pulso);faiscas('#a06be0',2,.0004,1.1,.34);}
  if(arcane){
    tingir('#a34cff',.30+.10*pulso);ctx.fillStyle='#e0b0ff';
    for(let i=0;i<2;i++){const a=t*.0022+i*Math.PI+seed;ctx.globalAlpha=.8;ctx.fillRect(Math.round(cx+Math.cos(a)*r*.95),Math.round(cy+Math.sin(a)*r*.6),2,2);}
    ctx.globalAlpha=1;
  }
  if(solar){tingir('#ffc21e',.34+.12*pulso);faiscas('#fff0a8',3,.0012,1.6,.34);}
  if(wind){
    tingir('#8fe8ff',.24+.08*pulso);
    const p=((t*.0016+seed)%1),yy=cy-r*.5+p*r*1.1,w=r*(.3+.5*Math.sin(p*Math.PI));
    ctx.globalAlpha=Math.sin(p*Math.PI)*.7;ctx.strokeStyle='#d6faff';ctx.lineWidth=1.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-w,yy);ctx.lineTo(cx+w,yy);ctx.stroke();ctx.globalAlpha=1;
  }
  if(blood){tingir('#a81622',.32+.08*pulso);faiscas('#ff4450',2,.0006,-.9,.3);}
  if(physical&&!tingir('#ffffff',.35)){
    ctx.globalAlpha=.4;ctx.strokeStyle='#fff6e2';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(cx-r*.5,cy-r*.42);ctx.lineTo(cx+r*.45,cy+r*.35);ctx.stroke();
  }
  ctx.restore();
}
