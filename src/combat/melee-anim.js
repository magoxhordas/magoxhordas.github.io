// ═══════════════════════════════════════════════════════
// MELEE ANIMATIONS
// ═══════════════════════════════════════════════════════
// Rastros de golpe em blocos, no mesmo grão dos bonecos (src/rendering/pixel-fx.js).
class MeleeAnim {
  constructor(type, x, y, angle, size, color, life=300){
    this.type=type; this.x=x; this.y=y; this.angle=angle;
    this.size=size; this.color=color; this.life=life; this.maxLife=life;
    this.dead=false; this.born=Date.now();
  }
  update(){ this.life-=16; if(this.life<=0) this.dead=true; }
  /* Lua de corte: cheia no fio, fina na cauda. `frente` e `cauda` são ângulos. */
  _rastro(r,cauda,frente,grossura){
    const passo=1.6/r,total=frente-cauda;
    if(total<=0)return;
    for(let a=cauda;a<frente;a+=passo){
      const u=(a-cauda)/total,h=Math.max(1,Math.round(grossura*Math.pow(u,1.4)*Math.min(1,(1-u)*9+.35)));
      const ca=Math.cos(a),sa=Math.sin(a);
      for(let j=0;j<h;j+=2){
        // Três tons por faixa: fio branco, corpo na cor da arma e sombra por dentro.
        ctx.fillStyle=j<2?'#fffdf0':j<h*.62?this.color:'#2a1638';
        ctx.globalAlpha=j<h*.62?1:.45;
        ctx.fillRect(Math.round(this.x+ca*(r-j))-1,Math.round(this.y+sa*(r-j)*.86)-1,2,2);
      }
    }
    ctx.globalAlpha=1;
  }
  draw(){
    const P=globalThis.MXPixelFx;
    if(!P)return;
    const prog=1-(this.life/this.maxLife);
    const ease=1-Math.pow(1-prog,3);            // ease-out cúbico
    const r=Math.max(12,this.size*.88);
    ctx.save();
    if(this.type==='sword'){
      // ── ESPADA: meia-lua que abre depressa e se desfaz pela cauda ──
      const arco=Math.PI*.95,a0=this.angle-arco/2;
      const frente=a0+arco*Math.min(1,ease*1.35),cauda=a0+arco*Math.max(0,prog-.3)/.7;
      this._rastro(r,cauda,frente,Math.max(3,r*.2));
      if(prog<.6){
        const px=this.x+Math.cos(frente)*r,py=this.y+Math.sin(frente)*r*.86;
        P.glint(ctx,Math.round(px),Math.round(py),prog<.3?4:2,'#fffdf0');
      }
      for(let i=0;i<5;i++){
        const a=a0+arco*(.25+i*.17),d=r+4+ease*(9+i*2);
        if(ease>.25+i*.1&&prog<.9)P.box(ctx,this.x+Math.cos(a)*d,this.y+Math.sin(a)*d*.86,prog<.6?3:2,prog<.6?3:2,i%2?this.color:'#fffdf0');
      }
    } else if(this.type==='axe'){
      // ── MACHADO: volta inteira, mais grossa, com terra levantada no fim ──
      const giro=this.angle-Math.PI+ease*Math.PI*2.05;
      this._rastro(r*.96,giro-Math.PI*(1.15-prog*.7),giro,Math.max(5,r*.3));
      if(prog<.75){
        const px=this.x+Math.cos(giro)*r*.96,py=this.y+Math.sin(giro)*r*.82;
        P.star(ctx,px,py,7,.34,this.color);
      }
      if(ease>.5){
        const k=(ease-.5)/.5;
        P.ring(ctx,this.x,this.y+10,r*(.7+k*.5),r*(.7+k*.5)*.42,k<.55?this.color:'#8f7b68',k<.5?3:2,.3+.45*k,k);
        for(let i=0;i<8;i++){
          const a=i*.785+.3,d=r*(.75+k*.45);
          P.box(ctx,this.x+Math.cos(a)*d,this.y+10+Math.sin(a)*d*.42-Math.sin(Math.PI*k)*12,k<.6?3:2,k<.6?3:2,i%2?'#cdb89a':'#8f7b68');
        }
      }
    } else if(this.type==='arrow'){
      // ── ARCO: estalo curto na saída da flecha, com três riscos para a frente ──
      const px=this.x+Math.cos(this.angle)*13,py=this.y-5+Math.sin(this.angle)*13;
      if(prog<.75)P.star(ctx,px,py,9,prog/.75,this.color);
      if(prog<.5)for(let i=-1;i<=1;i++){
        const a=this.angle+i*.34,d=8+ease*18,fim=d+(i?6:11)*(1-prog);
        P.line(ctx,px+Math.cos(a)*d,py+Math.sin(a)*d,px+Math.cos(a)*fim,py+Math.sin(a)*fim,i?2:3,i?this.color:'#fffdf0');
      }
    }
    ctx.restore();
  }
}
