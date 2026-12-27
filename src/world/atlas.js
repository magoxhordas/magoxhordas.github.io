// Immutable reference bounds are margins around the walkable rectangle.
// The camera sees a 640 × 480 logical viewport at zoom 1.
(function(g){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function random(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
  const names={crypt:'Castelo dos Mortos',forest:'Teia Ancestral',snow:'Reino Congelado',desert:'Cemitério dos Dragões',volcano:'Coração da Montanha',ship:'Navio dos Afogados',greece:'Arena das Górgonas'};
  const profiles={
    Baixo:[0,0,.25,0,1],Médio:[6,1,.55,0,1],Alto:[14,2,.8,1,1.5],Ultra:[26,2,1,1,2]
  };
  // No celular a arena começa um pouco mais perto: herói e horda ficam maiores na tela pequena.
  // Quem escolher outro zoom nas Configurações fica com o seu.
  const toque=typeof g.matchMedia==='function'&&g.matchMedia('(pointer:coarse)').matches;
  const defaults={profile:'Alto',classicCamp:false,lights:true,shadows:true,bloom:true,particles:true,flash:true,shake:true,motion:false,pixel:true,fps:0,zoom:toque?1.15:1,area:4,seed:761};
  const cfg={...defaults,...g.SaveSystem?.readJSON('video',{}, {validate:x=>!!profiles[x?.profile]})};
  if(![2,4,6,9].includes(cfg.area))cfg.area=4;
  const world={w:640,h:480,cfg,profiles,names,random,dist,clamp,props:[],zones:[],generation:0,arena:null,
    get quality(){return profiles[cfg.profile]},
    configure(arena,b,area=cfg.area,seed=cfg.seed){
      const scale=Math.sqrt(area), width=Math.round((640-b.left-b.right)*scale),height=Math.round((480-b.top-b.bottom)*scale);
      this.arena=arena;this.area=area;this.generation++;this.seed=seed;
      this.w=width+b.left+b.right;this.h=height+b.top+b.bottom;
      this.bounds={l:b.left,t:b.top,r:b.left+width,b:b.top+height};
      this.rng=random(seed+Object.keys(names).indexOf(arena)*711);
      this.origin={x:this.w/2,y:b.top+Math.min(116,height*.36)};
      this.props=[];this.zones=[];this.elapsed=0;
      this.generate();
    },
    project(x,y){
      const {l,r,t,b}=this.bounds;
      return {x:l+(r-l)*clamp((x-38)/564,.09,.91),y:t+(b-t)*clamp((y-205)/251,.1,.9)};
    },
    confine(p,m=0){
      const {l,r,t,b}=this.bounds;
      return {x:clamp(p.x,l+m,r-m),y:clamp(p.y,t+m,b-m)};
    },
    /* Quem é alto esconde o que está logo atrás: missão, evento e chefe não nascem ali. */
    tapado(p,bodies,m=0){return bodies.some(o=>o.alto&&!o.dead&&p.y<o.y&&o.y-p.y<o.alto&&Math.abs(o.x-p.x)<o.meia+m)},
    /* Perto o bastante para usar o baú, o templo ou a pedra: no que é largo, vale a frente inteira. */
    alcanca(o,p){return o.meia?Math.abs(o.x-p.x)<o.meia+26&&Math.abs(o.y-12-p.y)<52:dist(o,p)<44},
    free(p,bodies=[],m=36){
      for(let i=0;i<96;i++){
        const angle=i*2.399963,range=15*Math.sqrt(i);
        const q=this.confine({x:p.x+Math.sin(angle)*range,y:p.y+Math.cos(angle)*range},Math.max(16,m*.55));
        if(!bodies.some(o=>!o.dead&&dist(o,q)<(o.meia||o.radius||16)+m)&&!this.tapado(q,bodies,Math.min(m,34)))return q;
      }
      return this.confine(p,m);
    },
    generate(){
      const {l,r,t,b}=this.bounds, rand=this.rng;
      const reserve=[[132,274],[320,226],[508,274],[116,270],[242,388],[398,388],[524,270],[145,286],[320,390],[495,286],[320,270],[320,330],[320,238],[138,300],[502,300]].map(a=>this.project(...a));
      const scatter=(u,v)=>({x:Math.round(l+(r-l)*u),y:Math.round(t+(b-t)*v)});
      const add=(type,p,radius,meia,alto)=>this.props.push({...p,type,radius,phase:rand()*6.28,hp:2,...(meia&&{meia,alto})});
      // O templo e a pedra em pé das cinco primeiras regiões são bem mais largos que fundos (santuarios.js).
      const templo=['crypt','forest','snow','desert','volcano'].includes(this.arena);
      add('vault',scatter(.12,.76),17);add('shrine',scatter(.88,.76),templo?28:18,templo?60:0,124);
      add('rune',this.confine(scatter(.5,.89),48),templo?19:16,templo?27:0,92);
      // No navio, nada nasce em cima das escotilhas nem dos canhões.
      const nave=this.arena==='ship'&&g.MXShipGround?[...g.MXShipGround.escotilhas(this).map(o=>({...o,m:104})),...g.MXShipGround.postos(this).map(o=>({...o,m:82}))]:
        // Na arena grega ficam livres os lugares das estátuas de abrigo, já desviadas da runa, e dos ídolos.
        this.arena==='greece'&&g.MXGreciaChao?[...g.MXGreciaChao.abrigos(this).map(o=>({...o,m:96})),...g.MXGreciaChao.idolos(this).map(o=>({...o,m:88}))]:[];
      // O círculo do centro da arena grega fica inteiro à vista, menos na arena pequena, onde não sobraria chão.
      const circulo=p=>this.arena!=='greece'||this.area<4||Math.hypot(p.x-this.origin.x,(p.y-this.origin.y-12)/.6)>252;
      // Em volta do que é largo sobra passagem para o herói dos dois lados.
      const folga=o=>o.meia?o.meia*.6-6:0;
      const ok=(p,sep)=>Math.min(p.x-l,r-p.x,p.y-t,b-p.y)>=48&&dist(p,this.origin)>134&&!this.tapado(p,this.props,24)&&this.props.every(o=>dist(o,p)>sep+folga(o))&&reserve.every(o=>dist(o,p)>62)&&nave.every(o=>dist(o,p)>o.m)&&circulo(p);
      const columns=Math.ceil((r-l)/198),rows=Math.ceil((b-t)/174);
      for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
        for(let n=0;n<18;n++){
          let p=scatter((i+.21+rand()*.58)/columns,(j+.22+rand()*.56)/rows);
          // O fogo da arena grega fica nos muros: ali o lugar da tocha permanece livre.
          if(ok(p,106)){if((i+j)%3)add('ruin',p,15);else if(this.arena!=='greece')add('torch',p,15);break}
        }
      }
      for(let i=0;i<Math.ceil(this.area*1.45);i++){
        for(let k=0;k<65;k++){
          const p=scatter(.08+rand()*.84,.17+rand()*.72);
          if(ok(p,this.arena==='greece'&&this.area>3?104:69)&&this.zones.every(o=>dist(o,p)>138)){
            this.zones.push({...p,radius:39,phase:rand()*5,hot:false});break;
          }
        }
      }
    }
  };
  g.MXWorld=world;
})(globalThis);
