/* Salvamento do jogo. Cada valor é gravado com um selo calculado a partir do conteúdo: quem muda
   o número no navegador quebra o selo, e o jogo volta para a última cópia boa. As chaves físicas
   ficam só aqui. O jogo roda inteiro no aparelho de quem joga, então isto barra a trapaça comum,
   não um programador decidido (docs/SEGURANCA.md). */
(function(global){
  'use strict';

  const MANIFEST_KEY='mago_x_hordas_save_manifest';
  const CURRENT_VERSION=2;
  const casa=global.location?.hostname||'';
  // Ferramentas de teste só abrem no computador de quem faz o jogo, nunca no site publicado.
  const local=!global.location||global.location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(casa);
  const lab=local&&!!global.location?.search&&new URLSearchParams(global.location.search).get('lab')==='1';
  const antigo='mxh_reforged_v1_';                    // texto aberto, de antes do selo
  const prefix='mxh_reforged_v2_'+(lab?'lab_':'');
  const COPIA='~bom',CASA='~casa';                     // última versão boa; marca de que a mudança já foi feita

  /* ── SHA-256, sem depender de conexão segura nem de espera ── */
  const K=[],H0=[];
  for(let n=2;K.length<64;n++){
    let primo=true;for(let i=2;i*i<=n;i++)if(n%i===0){primo=false;break}
    if(!primo)continue;
    const frac=e=>{const v=Math.pow(n,e);return ((v-Math.floor(v))*4294967296)|0};
    if(H0.length<8)H0.push(frac(1/2));
    K.push(frac(1/3));
  }
  function bytes(texto){
    const s=unescape(encodeURIComponent(texto)),b=new Uint8Array(s.length);
    for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
    return b;
  }
  const w=new Int32Array(64);
  function sha(b){
    const n=b.length,t=((n+8>>6)+1)*64,m=new Uint8Array(t),h=H0.slice();
    m.set(b);m[n]=128;
    const bits=n*8;for(let i=0;i<4;i++)m[t-1-i]=bits>>>(8*i);
    m[t-5]=Math.floor(n/536870912);
    for(let o=0;o<t;o+=64){
      for(let i=0;i<16;i++){const j=o+i*4;w[i]=m[j]<<24|m[j+1]<<16|m[j+2]<<8|m[j+3]}
      for(let i=16;i<64;i++){
        const x=w[i-15],y=w[i-2];
        w[i]=w[i-16]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+w[i-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)|0;
      }
      let [a,c,d,e,f,g,p,q]=h;
      for(let i=0;i<64;i++){
        const u=q+((f>>>6|f<<26)^(f>>>11|f<<21)^(f>>>25|f<<7))+(f&g^~f&p)+K[i]+w[i]|0;
        const v=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&c^a&d^c&d)|0;
        q=p;p=g;g=f;f=e+u|0;e=d;d=c;c=a;a=u+v|0;
      }
      [a,c,d,e,f,g,p,q].forEach((v,i)=>{h[i]=h[i]+v|0});
    }
    const r=new Uint8Array(32);
    h.forEach((v,i)=>{for(let k=0;k<4;k++)r[i*4+k]=v>>>(24-8*k)});
    return r;
  }
  const chave=sha(bytes(['castelo dos mortos',MANIFEST_KEY,'arena das gorgonas',CURRENT_VERSION].join('|')));
  // Duas voltas, com o nome da chave dentro: valor de um lugar não serve em outro.
  function assina(key,texto){
    const miolo=bytes(key+'\n'+texto),a=new Uint8Array(32+miolo.length);
    a.set(chave);a.set(miolo,32);
    const d=sha(a),b=new Uint8Array(64);b.set(chave.map(v=>v^92));b.set(d,32);
    return Array.from(sha(b).subarray(0,12),v=>v.toString(16).padStart(2,'0')).join('');
  }
  const sela=(key,texto)=>'s1.'+assina(key,texto)+'.'+texto;
  // Devolve o texto, ou null se o selo não bate.
  function abre(key,bruto){
    if(typeof bruto!=='string'||bruto.slice(0,3)!=='s1.'||bruto[27]!=='.')return null;
    const texto=bruto.slice(28);
    return assina(key,texto)===bruto.slice(3,27)?texto:null;
  }

  /* ── Mudança do salvamento antigo ── acontece uma vez; o antigo fica parado onde estava. */
  if(!lab)try{
    if(localStorage.getItem(prefix+CASA)===null){
      const nomes=[];
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(antigo)&&!k.startsWith(antigo+'lab_'))nomes.push(k)}
      for(const k of nomes){
        const key=k.slice(antigo.length);
        if(localStorage.getItem(prefix+key)===null)localStorage.setItem(prefix+key,sela(key,localStorage.getItem(k)));
      }
      localStorage.setItem(prefix+CASA,'1');
    }
  }catch(_error){}

  const avisos=[],vistos=new Map();                    // o último texto que esta página leu ou gravou
  let regra=null,trancado=false;
  const store={
    getItem(key){
      const bruto=localStorage.getItem(prefix+key),texto=abre(key,bruto);
      if(texto!==null){
        if(!vistos.has(key))try{localStorage.setItem(prefix+key+COPIA,bruto)}catch(_error){}
        vistos.set(key,texto);return texto;
      }
      const copia=localStorage.getItem(prefix+key+COPIA),bom=abre(key,copia);
      if(bruto!==null&&!avisos.includes(key)){avisos.push(key);if(typeof SaveSystem.aoMexer==='function')SaveSystem.aoMexer(key)}
      if(bom===null)return null;
      localStorage.setItem(prefix+key,copia);vistos.set(key,bom);return bom;
    },
    setItem(key,texto){localStorage.setItem(prefix+key,sela(key,texto));vistos.set(key,texto)},
    removeItem(key){localStorage.removeItem(prefix+key);localStorage.removeItem(prefix+key+COPIA);vistos.delete(key)}
  };
  let manifest={version:CURRENT_VERSION,updatedAt:0,keys:{}};
  const SaveSystem=global.SaveSystem={version:CURRENT_VERSION};

  function safeParse(raw,fallback){
    if(raw===null||typeof raw==='undefined'||raw==='') return fallback;
    try{ return JSON.parse(raw); }catch(_error){ return fallback; }
  }

  try{
    const stored=safeParse(store.getItem(MANIFEST_KEY),null);
    if(stored&&typeof stored==='object') manifest=Object.assign(manifest,stored);
  }catch(_error){}

  function record(key){
    manifest.version=CURRENT_VERSION;
    manifest.updatedAt=Date.now();
    manifest.keys=manifest.keys&&typeof manifest.keys==='object'?manifest.keys:{};
    manifest.keys[key]=manifest.updatedAt;
    try{ store.setItem(MANIFEST_KEY,JSON.stringify(manifest)); }catch(_error){}
  }

  function readText(key,fallback){
    try{
      const value=store.getItem(key);
      return value===null?fallback:value;
    }catch(_error){ return fallback; }
  }

  function writeText(key,value){
    try{
      const texto=String(value);
      if(trancado)return false;
      // A regra compara com o último valor desta página e recusa ganho impossível (guarda.js).
      if(regra&&!regra(key,texto,vistos.has(key)?vistos.get(key):store.getItem(key)))return false;
      store.setItem(key,texto); record(key); return true;
    }
    catch(_error){ return false; }
  }

  function readJSON(key,fallback,options){
    const raw=readText(key,null);
    if(raw===null) return fallback;
    try{
      let value=JSON.parse(raw);
      const opts=options||{};
      if(typeof opts.migrate==='function') value=opts.migrate(value,manifest.version||1);
      if(typeof opts.validate==='function'&&!opts.validate(value)) return fallback;
      return value;
    }catch(error){
      try{ store.setItem('mago_x_hordas_corrupt_backup',JSON.stringify({key,raw:String(raw).slice(0,50000),at:Date.now()})); }catch(_error){}
      return fallback;
    }
  }

  function writeJSON(key,value){
    try{ return writeText(key,JSON.stringify(value)); }catch(_error){ return false; }
  }

  function remove(key){
    if(trancado)return false;
    try{ store.removeItem(key); record(key); return true; }catch(_error){ return false; }
  }

  function readNumber(key,fallback){
    const raw=readText(key,null);
    if(raw===null||String(raw).trim()==='') return fallback;
    const value=Number(raw);
    return Number.isFinite(value)?value:fallback;
  }

  Object.assign(SaveSystem,{
    readText,writeText,readJSON,writeJSON,readNumber,remove,
    getManifest(){ return JSON.parse(JSON.stringify(manifest)); },
    local,lab,avisos,aoMexer:null,
    // Só o primeiro a chegar põe a regra; depois ela não sai mais.
    vigia(fn){ if(regra||typeof fn!=='function')return false; regra=fn; return true; },
    tranca(){ trancado=true; },
    trancado:()=>trancado,
  });
})(window);
