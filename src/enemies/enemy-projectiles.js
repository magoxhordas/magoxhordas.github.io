// ═══════════════════════════════════════════════════════
// ENEMY PROJECTILES (new types)
// ═══════════════════════════════════════════════════════
class EnemyProj {
  constructor(x,y,angle,dmg,color,tipo){ this.x=x; this.y=y; this.dmg=dmg; this.color=color||'#ff8800'; this.tipo=tipo||'bola'; this.dead=false; this.born=Date.now(); this.idade=0; this.life=1800; this.radius=this.tipo==='vento'?11:6; const spd=this.tipo==='flecha'?420:this.tipo==='bala'?470:this.tipo==='vento'?300:280; this.vx=Math.cos(angle)*spd; this.vy=Math.sin(angle)*spd; this.trail=[]; }
  update(dt){ this.trail.push({x:this.x,y:this.y}); if(this.trail.length>8) this.trail.shift(); this.x+=this.vx*dt; this.y+=this.vy*dt; if((this.idade+=dt*1000)>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true; }
  draw(){
    if(this.tipo==='flecha'){ this._desenharFlecha(); return; }
    if(this.tipo==='lava'){ this._desenharLava(); return; }
    if(this.tipo==='bala'){ this._desenharBala(); return; }
    if(this.tipo==='vento'){ this._desenharVento(); return; }
    for(let i=0;i<this.trail.length;i++){ const a=i/this.trail.length; ctx.globalAlpha=a*0.4; ctx.fillStyle=this.color; ctx.fillRect(this.trail[i].x-2,this.trail[i].y-2,4,4); }
    ctx.globalAlpha=1; const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,10); g.addColorStop(0,this.color+'cc'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(this.x-10,this.y-10,20,20);
  }
  // Chumbo do Pistoleiro Afogado: bolinha de ferro com fiapos de fumaça verde.
  _desenharBala(){
    const q=(x,y,s,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);};
    this.trail.forEach((p,i)=>{ctx.globalAlpha=(i+1)/this.trail.length*.6;q(p.x,p.y-(this.trail.length-i)*.7,i>4?4:2,i>5?'#d9fff1':'#5fb8a6');});
    ctx.globalAlpha=1;q(this.x,this.y,10,'#0b1220');q(this.x,this.y,8,'#46546b');q(this.x-1,this.y-1,4,'#a9bccb');q(this.x-2,this.y-2,2,'#f2fffb');
  }
  // Lâmina do Espectro: uma lua fina que corta de lado e deixa fiapos de vento.
  _desenharVento(){
    const a=Math.atan2(this.vy,this.vx),q=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x-w/2),Math.round(y-h/2),w,h);};
    this.trail.forEach((p,i)=>{ctx.globalAlpha=(i+1)/this.trail.length*.5;const s=(i%2?1:-1)*(3+i);q(p.x-Math.sin(a)*s,p.y+Math.cos(a)*s,5,2,'#9fc4f0');});
    ctx.globalAlpha=1;
    for(const [cor,de,ate,rec] of [['#0f1c3f',-9,9,-1.6],['#5f86cf',-8,8,-.8],['#b9d8f8',-7,7,.4],['#ffffff',-4,4,1.4]])for(let k=de;k<=ate;k++){
      const f=7-k*k*.13+rec,x=this.x+Math.cos(a)*f-Math.sin(a)*k*1.35,y=this.y+Math.sin(a)*f+Math.cos(a)*k*1.35;q(x,y,cor==='#0f1c3f'?5:3,cor==='#0f1c3f'?5:3,cor);
    }
  }
  // Cuspe do Morcego de Lava: uma gota de rocha derretida, com crosta
  // escura por fora e a racha incandescente dentro. Antes era o mesmo
  // borrao laranja de todo projetil, e nada dizia que era lava.
  _desenharLava(){
    const t=Date.now();
    // rastro de brasas esfriando: amarelo perto, vermelho escuro atras
    for(let i=0;i<this.trail.length;i++){
      const f=i/this.trail.length, p=this.trail[i];
      ctx.globalAlpha=f*0.7;
      ctx.fillStyle=f>0.66?'#ffcf5a':(f>0.33?'#ff6a10':'#7d1c02');
      const sz=Math.max(1,Math.round(1+f*3));
      ctx.fillRect(Math.round(p.x-sz/2),Math.round(p.y-sz/2),sz,sz);
    }
    ctx.globalAlpha=1;
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,12);
    g.addColorStop(0,'rgba(255,150,40,0.55)');
    g.addColorStop(1,'rgba(90,20,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-12,this.y-12,24,24);
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(Math.atan2(this.vy,this.vx));
    ctx.fillStyle='#3a1405'; ctx.fillRect(-5,-4,11,8);   // crosta ja' fria
    ctx.fillStyle='#c2380a'; ctx.fillRect(-4,-3,9,6);
    ctx.fillStyle='#ff7a14'; ctx.fillRect(-3,-2,7,4);
    ctx.globalAlpha=0.6+0.4*Math.sin(t*0.03+this.born);
    ctx.fillStyle='#ffd76a'; ctx.fillRect(-1,-1,4,2);    // a racha que brilha
    ctx.globalAlpha=1;
    ctx.fillStyle='#e0530c';
    ctx.fillRect(-7,-1+Math.round(Math.sin(t*0.02)*1),3,2);   // pingo escorrendo
    ctx.restore();
  }

  // Flecha de verdade: haste, ponta e penas, virada na direcao do voo.
  // Antes ela era o mesmo borrao luminoso dos outros projeteis.
  _desenharFlecha(){
    const a=Math.atan2(this.vy,this.vx);
    // esteira: risquinhos ao longo do rastro, sumindo para tras
    ctx.save(); ctx.lineCap='butt';
    for(let i=0;i<this.trail.length;i++){
      const f=i/this.trail.length;
      ctx.globalAlpha=f*0.30;
      ctx.strokeStyle='#efe8c4'; ctx.lineWidth=1+f;
      const p=this.trail[i];
      ctx.beginPath();
      ctx.moveTo(p.x-Math.cos(a)*4,p.y-Math.sin(a)*4);
      ctx.lineTo(p.x+Math.cos(a)*4,p.y+Math.sin(a)*4);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.translate(Math.round(this.x),Math.round(this.y)); ctx.rotate(a);
    // contorno escuro, para ela nao sumir em fundo claro
    ctx.fillStyle='#241d10'; ctx.fillRect(-11,-2,22,4);
    ctx.fillStyle='#8a6a38'; ctx.fillRect(-10,-1,17,2);
    ctx.fillStyle='#241d10';
    ctx.beginPath(); ctx.moveTo(12,0); ctx.lineTo(6,-4); ctx.lineTo(6,4); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#d9d4bb';
    ctx.beginPath(); ctx.moveTo(11,0); ctx.lineTo(6.5,-2.6); ctx.lineTo(6.5,2.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#241d10'; ctx.fillRect(-11,-4,5,8);
    ctx.fillStyle='#c9c3a6'; ctx.fillRect(-10,-3,3,3); ctx.fillRect(-10,1,3,3);
    ctx.restore();
  }
  hitPlayer(pl){ const d=Math.hypot(pl.x-this.x,pl.y-this.y); if(d<pl.radius+this.radius){ pl.takeDmg(this.dmg); if(this.tipo==='vento')globalThis.MXBestiario?.sopra(pl,Math.atan2(this.vy,this.vx)); marcarElemento(pl,this.tipo==='lava'?'fire':this.tipo==='vento'?'wind':'physical',this.tipo==='lava'?900:400); this.dead=true; return true; } return false; }
}

class WebShotProj {
  constructor(x,y,angle){
    this.x=x; this.y=y; this.dead=false; this.idade=0; this.life=2200; this.radius=8;
    const spd=160; this.vx=Math.cos(angle)*spd; this.vy=Math.sin(angle)*spd;
    // Giro e pontas sorteados por tiro, para dois bolos de seda nunca saírem iguais.
    this.giro=Math.random()*Math.PI*2; this.semente=Math.random()*50;
    this.giroVel=(Math.random()<.5?-1:1)*(2.2+Math.random()*1.9);
  }
  update(dt){
    this.giro+=this.giroVel*dt;
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if((this.idade+=dt*1000)>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){ MXPixelFx.silk(ctx,this.x,this.y,this.radius+1,this.giro,this.vx,this.vy,this.semente); }
  hitPlayer(pl){ const d=Math.hypot(pl.x-this.x,pl.y-this.y); if(d<pl.radius+this.radius){ pl.webbed=true; pl.webbedTimer=Math.max(pl.webbedTimer||0,3200); pl.slowed=true; pl.slowTimer=Math.max(pl.slowTimer||0,3200); this.dead=true; spawnParts(this.x,this.y,'#dceee6',9,32); return true; } return false; }
}

class AcidShotProj {
  constructor(x,y,angle,dmg){
    this.x=x; this.y=y; this.dmg=dmg; this.dead=false; this.idade=0; this.life=2200; this.radius=7;
    const spd=195; this.vx=Math.cos(angle)*spd; this.vy=Math.sin(angle)*spd; this.trail=[];
    this.onda=Math.random()*Math.PI*2;   // deforma a gota, para nao ser um circulo parado
    this.pingos=[]; this.pingoT=70;      // gotas que se soltam pelo caminho
  }
  update(dt){
    this.trail.push({x:this.x,y:this.y}); if(this.trail.length>9) this.trail.shift();
    this.onda+=dt*8.5;
    this.pingoT-=dt*1000;
    if(this.pingoT<=0){
      this.pingoT=95+Math.random()*80;
      this.pingos.push({x:this.x,y:this.y,vx:(Math.random()-.5)*26,vy:14+Math.random()*22,t:360,t0:360});
    }
    for(const g of this.pingos){ g.t-=dt*1000; g.x+=g.vx*dt; g.y+=g.vy*dt; g.vy+=110*dt; }
    if(this.pingos.length) this.pingos=this.pingos.filter(g=>g.t>0);
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if((this.idade+=dt*1000)>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){
    ctx.save();
    // pingos que se soltaram e estao caindo
    for(const g of this.pingos){
      const k=Math.max(0,g.t/g.t0);
      ctx.globalAlpha=k*0.85; ctx.fillStyle='#54d637';
      ctx.beginPath(); ctx.ellipse(g.x,g.y,0.8+1.5*k,1.1+2.2*k,0,0,Math.PI*2); ctx.fill();
    }
    // Rastro: um borrao AFILADO, e nao uma fila de bolinhas iguais — com
    // circulos separados o projetil parecia uma lagarta.
    if(this.trail.length>2){
      const nx=-this.vy, ny=this.vx, m=Math.hypot(nx,ny)||1;
      ctx.globalAlpha=0.42; ctx.fillStyle='#2aa832';
      ctx.beginPath();
      for(let i=0;i<this.trail.length;i++){
        const p=this.trail[i], k=(i+1)/this.trail.length, e=2.6*k*k;
        if(i) ctx.lineTo(p.x+nx/m*e,p.y+ny/m*e); else ctx.moveTo(p.x+nx/m*e,p.y+ny/m*e);
      }
      for(let i=this.trail.length-1;i>=0;i--){
        const p=this.trail[i], k=(i+1)/this.trail.length, e=2.6*k*k;
        ctx.lineTo(p.x-nx/m*e,p.y-ny/m*e);
      }
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha=1;
    }
    // brilho de fundo, discreto: e' contorno, nao clarao
    const halo=ctx.createRadialGradient(this.x,this.y,1,this.x,this.y,10);
    halo.addColorStop(0,'rgba(120,255,70,0.26)'); halo.addColorStop(1,'rgba(0,60,10,0)');
    ctx.fillStyle=halo; ctx.fillRect(this.x-10,this.y-10,20,20);
    // corpo: gota alongada na direcao do voo, com a cauda atras
    ctx.translate(this.x,this.y); ctx.rotate(Math.atan2(this.vy,this.vx));
    const w=1+Math.sin(this.onda)*0.10, h=1-Math.sin(this.onda)*0.10;
    ctx.fillStyle='#2f9c2a';
    ctx.beginPath();
    ctx.moveTo(6.6*w,0);
    ctx.quadraticCurveTo(2.2*w,5.0*h,-7.4*w,1.5*h);
    ctx.quadraticCurveTo(-4.0*w,0,-7.4*w,-1.5*h);
    ctx.quadraticCurveTo(2.2*w,-5.0*h,6.6*w,0);
    ctx.fill();
    // nucleo mais claro, deixando a casca escura aparecer como contorno
    ctx.fillStyle='#57cf34';
    ctx.beginPath(); ctx.ellipse(0.6,0,3.7*w,2.9*h,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#7bf24d';
    ctx.beginPath(); ctx.ellipse(1.1,-0.3,2.5*w,1.9*h,0,0,Math.PI*2); ctx.fill();
    // bolhas por dentro, girando devagar
    ctx.fillStyle='rgba(24,110,28,0.75)';
    for(let i=0;i<3;i++){
      const a=this.onda*0.55+i*2.1;
      ctx.beginPath(); ctx.arc(Math.cos(a)*2.2,Math.sin(a)*1.5,0.9+0.4*Math.sin(a*1.7),0,Math.PI*2); ctx.fill();
    }
    // brilho que corre na superficie
    ctx.fillStyle='rgba(226,255,140,0.95)';
    ctx.beginPath(); ctx.ellipse(2.4+Math.sin(this.onda)*0.7,-1.5,1.5,1.0,-0.5,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  hitPlayer(pl){ const d=Math.hypot(pl.x-this.x,pl.y-this.y); if(d<pl.radius+this.radius){ pl.takeDmg(this.dmg); marcarElemento(pl,'poison',1400); this.dead=true; spawnParts(this.x,this.y,'#42f044',9,38); return true; } return false; }
}

/* A bola do Cultista persegue só no começo do voo e vira devagar: quem anda de lado
   escapa. A curva é por segundo. Antes era por quadro, e num monitor de 120 Hz a bola
   perseguia com o dobro da força. */
const BOLA_CULTISTA=Object.freeze({velocidade:158,curva:2.3,persegue:1100,vida:2600});
class HomingFireball {
  constructor(x,y,target,dmg){ this.x=x; this.y=y; this.target=target; this.dmg=dmg; this.dead=false; this.born=Date.now(); this.idade=0; this.life=BOLA_CULTISTA.vida; this.voo=0; this.radius=8; this.speed=BOLA_CULTISTA.velocidade; const ang=Math.atan2(target.y-y,target.x-x); this.vx=Math.cos(ang)*this.speed; this.vy=Math.sin(ang)*this.speed; this.angle=ang; this.trail=[]; }
  update(dt){ this.trail.push({x:this.x,y:this.y}); if(this.trail.length>12) this.trail.shift(); this.voo+=dt*1000; if(this.target&&!this.target.dead&&this.voo<BOLA_CULTISTA.persegue){ const des=Math.atan2(this.target.y-this.y,this.target.x-this.x); let diff=des-this.angle; while(diff>Math.PI)diff-=Math.PI*2; while(diff<-Math.PI)diff+=Math.PI*2; this.angle+=diff*(1-Math.exp(-BOLA_CULTISTA.curva*dt)); this.vx=Math.cos(this.angle)*this.speed; this.vy=Math.sin(this.angle)*this.speed; } this.x+=this.vx*dt; this.y+=this.vy*dt; if((this.idade+=dt*1000)>this.life||this.x<-20||this.x>MXWorld.w+20||this.y<-20||this.y>MXWorld.h+20) this.dead=true; }
  // A bola do Cultista era um borrao radial laranja com um rastro de
  // quadradinhos — o mesmo desenho de qualquer outro projetil do jogo.
  // Agora tem fumaca soprando para tras, brasas no rastro, linguas de fogo
  // inclinadas contra o voo e um nucleo com casca, miolo e ponto branco.
  draw(){
    const t=Date.now();
    const ang=Math.atan2(this.vy,this.vx);
    // fumaca: a mais velha e' maior e mais apagada
    for(let i=0;i<this.trail.length;i++){
      const f=i/this.trail.length, p=this.trail[i];
      ctx.globalAlpha=f*0.24;
      ctx.fillStyle='#2a2118';
      const sz=Math.round(3+(1-f)*4);
      ctx.fillRect(Math.round(p.x-sz/2),Math.round(p.y-sz/2),sz,sz);
    }
    // brasas: acesas perto da bola, apagando para tras
    for(let i=0;i<this.trail.length;i+=2){
      const f=i/this.trail.length, p=this.trail[i];
      ctx.globalAlpha=f*0.85;
      ctx.fillStyle=f>0.62?'#ffd36a':(f>0.32?'#ff8a1e':'#c23a06');
      const sz=Math.max(1,Math.round(f*3));
      ctx.fillRect(Math.round(p.x+Math.sin(t*0.02+i)*2-sz/2),Math.round(p.y-sz/2),sz,sz);
    }
    ctx.globalAlpha=1;
    const pulso=0.85+0.15*Math.sin(t*0.018);
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,17*pulso);
    g.addColorStop(0,'rgba(255,190,60,0.55)');
    g.addColorStop(0.45,'rgba(255,90,10,0.30)');
    g.addColorStop(1,'rgba(120,20,0,0)');
    ctx.fillStyle=g; ctx.fillRect(this.x-18,this.y-18,36,36);
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(ang);
    // linguas de fogo, deitadas para tras pelo proprio voo
    for(let i=0;i<3;i++){
      const fase=t*0.016+i*2.1, comp=6+Math.sin(fase)*3;
      ctx.globalAlpha=0.55+0.25*Math.sin(fase*1.3);
      ctx.fillStyle=i===1?'#ff9a20':'#e8560c';
      ctx.fillRect(-4-comp,Math.round((i-1)*3.2)-1,comp,2);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#e0510a'; ctx.fillRect(-6,-5,12,10);
    ctx.fillStyle='#ff8c18'; ctx.fillRect(-5,-4,10,8);
    ctx.fillStyle='#ffc84a'; ctx.fillRect(-3,-3,6,6);
    ctx.fillStyle='#fff3c0'; ctx.fillRect(-2,-2,3,3);
    ctx.restore();
  }
  hitPlayer(pl){ const d=Math.hypot(pl.x-this.x,pl.y-this.y); if(d<pl.radius+this.radius){ pl.takeDmg(this.dmg); marcarElemento(pl,'fire',900); this.dead=true; spawnParts(this.x,this.y,'#ff6600',8,50); return true; } return false; }
}

// ═══════════════════════════════════════════════════════
