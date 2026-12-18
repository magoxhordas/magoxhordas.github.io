// ═══════════════════════════════════════════════════════
// MELEE ANIMATIONS
// ═══════════════════════════════════════════════════════
class MeleeAnim {
  constructor(type, x, y, angle, size, color, life=300){
    this.type=type; this.x=x; this.y=y; this.angle=angle;
    this.size=size; this.color=color; this.life=life; this.maxLife=life;
    this.dead=false; this.born=Date.now();
  }
  update(){ this.life-=16; if(this.life<=0) this.dead=true; }
  draw(t){
    const prog=1-(this.life/this.maxLife);
    const ease=1-Math.pow(1-prog,3);            // ease-out cúbico
    const alpha=Math.max(0, 1-prog*1.25);
    ctx.save(); ctx.globalAlpha=alpha; ctx.lineCap='round';
    if(this.type==='sword'){
      // ── ESPADA: crescente com lâmina de luz + pós-imagens + fagulhas ──
      const sweep=Math.PI*1.15;
      const a0=this.angle - sweep/2 + ease*sweep*0.75;
      const arcLen=sweep*0.5*(1-ease*0.3);
      const R=this.size*0.9;
      // pós-imagens (2 crescentes atrasados)
      for(let g=2;g>=1;g--){
        ctx.globalAlpha=alpha*0.16*g;
        ctx.strokeStyle=this.color; ctx.lineWidth=(12-g*3)*(1-ease*0.5);
        ctx.beginPath(); ctx.arc(this.x,this.y,R-g*5,a0-g*0.16,a0+arcLen-g*0.16); ctx.stroke();
      }
      ctx.globalAlpha=alpha;
      // corpo do rastro
      ctx.strokeStyle=this.color+'66'; ctx.lineWidth=15*(1-ease*0.55);
      ctx.beginPath(); ctx.arc(this.x,this.y,R,a0,a0+arcLen); ctx.stroke();
      // lâmina de luz (borda de ataque branca)
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=3.4*(1-ease*0.35);
      ctx.shadowBlur=16; ctx.shadowColor=this.color;
      ctx.beginPath(); ctx.arc(this.x,this.y,R,a0+arcLen*0.45,a0+arcLen); ctx.stroke();
      ctx.shadowBlur=0;
      // fagulhas voando da ponta
      const tipA=a0+arcLen;
      for(let s=0;s<4;s++){
        const sr=R+4+s*5*ease, sa2=tipA+(s-1.5)*0.06;
        ctx.globalAlpha=alpha*(1-s*0.2);
        ctx.fillStyle=s%2?'#ffffff':this.color;
        const px2=this.x+Math.cos(sa2)*sr, py2=this.y+Math.sin(sa2)*sr;
        ctx.fillRect(px2-1.4,py2-1.4,2.8,2.8);
      }
    } else if(this.type==='axe'){
      // ── MACHADO: giro 360° com faixas de arrasto + anel de choque ──
      const spin=ease*Math.PI*2.15+this.angle;
      const R=this.size*0.82;
      // faixas de arrasto atrás do giro
      for(let g=0;g<5;g++){
        const trailA=spin-g*0.38;
        ctx.globalAlpha=alpha*(0.42-g*0.075);
        ctx.strokeStyle=g<2?'#ffffff':this.color;
        ctx.lineWidth=(9-g*1.4);
        ctx.beginPath(); ctx.arc(this.x,this.y,R,trailA-0.5,trailA); ctx.stroke();
      }
      // cabeça do machado (cometa)
      ctx.globalAlpha=alpha;
      const hx=this.x+Math.cos(spin)*R, hy=this.y+Math.sin(spin)*R;
      ctx.shadowBlur=18; ctx.shadowColor=this.color;
      ctx.fillStyle='#ffffff';
      ctx.beginPath(); ctx.arc(hx,hy,5*(1-ease*0.3),0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
      // anel de choque no fim do giro
      if(ease>0.55){
        const ringP=(ease-0.55)/0.45;
        ctx.globalAlpha=alpha*(1-ringP)*0.8;
        ctx.strokeStyle=this.color; ctx.lineWidth=3*(1-ringP);
        ctx.beginPath(); ctx.arc(this.x,this.y,R*(0.6+ringP*0.8),0,Math.PI*2); ctx.stroke();
      }
      // poeira no chão
      for(let p2=0;p2<4;p2++){
        const da=(p2/4)*Math.PI*2+ease*2;
        ctx.globalAlpha=alpha*0.3*(1-ease);
        ctx.fillStyle='#c8b088';
        ctx.fillRect(this.x+Math.cos(da)*R*0.8-1.5, this.y+Math.sin(da)*R*0.8+6-1.5, 3,3);
      }
    } else if(this.type==='arrow'){
      // ── ARCO (flash de disparo): estrela de energia + linhas radiais ──
      const R=10+ease*16;
      for(let l=0;l<5;l++){
        const la=this.angle+(l-2)*0.28;
        ctx.globalAlpha=alpha*(1-l*0.12)*0.8;
        ctx.strokeStyle=l===2?'#ffffff':this.color;
        ctx.lineWidth=l===2?2.6:1.6;
        ctx.beginPath();
        ctx.moveTo(this.x+Math.cos(la)*4, this.y+Math.sin(la)*4);
        ctx.lineTo(this.x+Math.cos(la)*R, this.y+Math.sin(la)*R);
        ctx.stroke();
      }
      ctx.globalAlpha=alpha*0.85;
      ctx.fillStyle='#ffffff';
      ctx.beginPath(); ctx.arc(this.x,this.y,3.4*(1-ease*0.6),0,Math.PI*2); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha=1;
  }
}
