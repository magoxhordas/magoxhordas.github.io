// Escolhe o quadro de cada herói. A arte já vem animada em assets/atlases
// (scripts/build-herois.cjs), então aqui não se desenha nem se pinta folha alguma.
(function(g){
 'use strict';
 const {min,max,floor:F}=Math;
 // Duração em segundos dos estados curtos. Andar e golpe seguem a distância e o tempo da arma.
 const durations={dash:.14,land:.18,hurt:.2,prepare:.135};
 const e={pernas:-1,corpo:-1,sobe:0};           // reaproveitado: nada é alocado por quadro
 const em=(lista,k)=>lista[max(0,min(lista.length-1,F(k*lista.length)))];
 /* No golpe, o corpo e as pernas são camadas separadas: andando, o herói ataca sem deslizar. */
 function duas(clips,dir,q,flip,nome,k,ang){
   // De lado, o golpe segue o inimigo também nas diagonais.
   const s=dir==='side'&&Number.isFinite(ang)?Math.sin(ang):0;
   e.corpo=em(clips[dir+(s>.39?'_D_':s<-.39?'_U_':'_')+nome],k);
   if(!q.anda){e.pernas=em(clips[dir+'_base_'+nome],k);e.sobe=0;return e}
   const frente=dir==='side'?(flip?q.mx:-q.mx):dir==='up'?-q.my:q.my,n=frente<-.2?7-q.passo:q.passo;
   e.pernas=clips[dir+'_passo'][n];e.sobe=n%4?0:1;return e;
 }
 function escolhe(spec,p,q,dir,flip,progress,ms){
   const c=spec.clips;let s=q.state,age=q.age||0;
   e.pernas=-1;e.sobe=0;
   if(s==='dash'){
     const k=p._dashTimer>0?1-p._dashTimer/140:age/durations.dash;
     e.corpo=c[dir+'_dash'][k<.2?0:k>.82?3:1+F(k*12)%2];return e;
   }
   if(s!=='hurt'&&s!=='prepare'&&s!=='land'){
     if(q.land>0){s='land';age=durations.land-q.land}
     else if(p.isCasting)return duas(c,dir,q,flip,'atk'+(q.golpe||0),progress,p.lastAngle);
     else if(q.prepare>0)return duas(c,dir,q,flip,'prep'+(q.prox||0),q.prepare/durations.prepare,p._rvReady);
   }
   if(s==='prepare')return duas(c,dir,q,flip,'prep'+(q.prox||0),age/durations.prepare,p.lastAngle);
   if(durations[s]){e.corpo=em(c[dir+'_'+s],age/durations[s]);return e}
   const l=c[dir+(s==='walk'?'_walk':'_idle')];
   e.corpo=l[(s==='walk'?q.frame||0:F(ms/140))%l.length];return e;
 }
 g.MXPoses={escolhe,durations};
})(globalThis);
