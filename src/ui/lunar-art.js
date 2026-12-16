/* Matrizes de 11 colunas. Cada máscara é usada em tamanho inteiro nos selos. */
(function(global){
 'use strict';
 const masks={
 diario:'1fe 302 2fa 202 6aa 202 6fa 202 7fe 402 3fc',
 chama:'020 030 038 11c 19c 3de 7ce 7ae 736 312 184',
 cranio:'0f8 1fc 3fe 7ff 71d 71d 3de 1ac 1fc 154 154',
 tenda:'020 050 050 088 108 124 254 252 452 48a 78f',
 livro:'000 206 71f 5f1 529 525 525 421 5ed 713 020',
 engrenagem:'020 136 1fc 3de 388 78f 38e 3de 1fc 136 020',
 saida:'3f0 230 230 234 232 2ff 232 234 230 230 3f0',
 solo:'020 070 0f8 1fc 3fe 104 154 188 238 45e 7ff',
 dupla:'000 104 38e 7df 208 508 310 126 2d9 7df 000',
 broto:'000 000 007 00f 39e 1dc 0f0 020 020 070 1fc',
 espada:'003 007 00f 01e 03c 078 270 160 0c0 1a0 210',
 bow:'078 046 041 049 155 7ff 155 049 041 046 078',
 bolt:'03e 07c 078 0f0 1fe 03c 078 070 060 040 080',
 orb:'020 070 0d8 18c 376 272 11c 088 070 020 0f8',
 moon:'038 0e0 1c0 380 382 387 382 1c1 0e6 07c 000',
 time:'3fe 104 1fc 0f8 070 020 050 088 134 1fc 3fe',
 shield:'020 0f8 3fe 222 336 336 336 1b4 0d8 070 020',
 wind:'001 00f 07e 3fc 7f0 27c 0f0 138 060 040 080',
 goblet:'000 3fe 202 3fe 1fc 0f8 020 020 020 070 1fc',
 hammer:'018 03c 01e 00f 026 070 0e0 1c0 380 700 200',
 sea:'000 002 01e 03f 07a 0f0 1e0 3e4 7fb 000 36c',
 crown:'020 070 421 623 777 3fe 3de 3fe 000 1fc 000',
 eye:'020 222 088 1fc 376 673 376 1fc 088 222 020',
 tree:'020 070 0f8 174 3fe 7ff 7ff 56d 020 070 1fc',
 star:'020 020 124 070 0f8 7df 0f8 070 124 020 020',
 heart:'000 18c 3de 7ff 7ff 7ff 3fe 1fc 0f8 070 020',
 drop:'020 020 070 070 0f8 1fc 17c 2fe 2fe 1fc 070',
 pause:'000 1dc 1dc 1dc 1dc 1dc 1dc 1dc 1dc 1dc 000',
 coin:'0f8 1fc 3de 38e 316 336 346 38e 3be 1fc 0f8',
 castle:'020 070 0f8 575 777 575 3fe 3de 38e 38e 7ff',
 lock:'070 0d8 18c 18c 3fe 3fe 3de 3de 3fe 3fe 000',
 key:'0e0 1b0 110 1b0 0f0 018 00c 016 00b 004 000',
 cross:'000 202 307 18e 0dc 078 0dc 18e 307 202 000',
 pouch:'070 0d8 1fc 3fe 222 3fe 3de 202 2fa 202 3fe',
 paw:'000 088 1dc 5dd 603 673 0f8 1fc 3fe 3de 000',
 sound:'000 024 062 0e9 3e9 3ed 3e9 0e9 062 024 000',
 wave:'401 603 733 3de 1fc 0f8 070 020 000 070 020',
 potion:'0f8 050 050 050 088 104 27a 37e 3fe 1fc 000',
 target:'020 0f8 124 222 272 777 272 222 124 0f8 020',
 arrow:'000 010 018 00c 006 7ff 006 00c 018 010 000',
 bone:'000 060 1f0 3fc 3ff 27d 1fc 0f8 0f0 070 000',
 note:'000 00e 07e 042 042 042 04e 1ce 1c0 000 000'
 };
 const gods={zeus:['bolt','ffdb8b'],ares:['espada','ff9482'],hecate:['orb','c6a0ff'],selene:['moon','bfcef7'],moros:['time','93d2da'],atena:['shield','f6dcaa'],hermes:['wind','8ce9ca'],dionisio:['goblet','e5a4eb'],hefesto:['hammer','ffaf70'],artemis:['bow','b2ed98'],poseidon:['sea','72dafa'],hercules:['bone','eebe90'],sauron:['eye','fe8865'],nazgul:['cranio','93e3bb'],ents:['tree','abdb8f']};
 const aliases={book:'livro',skull:'cranio',play:'arrow',sword:'espada',backpack:'pouch',spark:'star',sprout:'broto',herb:'broto',water:'drop',shadow:'moon',chest:'pouch',training:'target',map:'livro',stew:'goblet'};
 const strokes={};
 function icon(id,size=24,extra=''){
  const key=aliases[id]||id;
  if(!masks[key])return '';
  if(!strokes[key]){
   let d='';
   masks[key].split(' ').forEach((s,y)=>{
    for(let i=0;i<11;i++)if(parseInt(s,16)&(1<<(10-i)))d+='M'+i+' '+y+'h1v1h-1z';
   });
   strokes[key]=d;
  }
  return '<svg class="l-glyph '+extra+'" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges"><path d="'+strokes[key]+'"/></svg>';
 }
 const signs={};
 function blessing(card,size){
  const god=card.deityId||card.god;
  const {DEITIES,ASCENSIONS}=global.MagoBlessingData;
  if(!signs[god]){
   const entry=DEITIES.find(x=>x.id===god);
   const found=[...(entry?.boons||[]),...(ASCENSIONS[god]||[])];
   const types={zeus:'bolt wave wind star eye',ares:'drop cranio chama espada heart',hecate:'moon orb wave star eye',selene:'moon star wind eye heart',moros:'orb star time moon crown',atena:'shield target castle espada eye',hermes:'wind arrow sea wave bow',dionisio:'goblet star potion note heart',hefesto:'hammer chama espada star shield',artemis:'target bow wind eye star',poseidon:'sea wind arrow target wave',hercules:'star bone castle cranio shield',sauron:'eye orb crown wave heart',nazgul:'wind espada cranio star arrow',ents:'tree shield broto wind heart'};
   const list=((types[god]||'star')+' crown '+(gods[god]?.[0]||'orb')).split(' ');
   signs[god]=Object.fromEntries(found.map((v,i)=>[v.id,list[i]]));
  }
  return icon(signs[god][card.id]||gods[god]?.[0]||'star',size,'l-boon');
 }
 // Parelha de arabescos em degraus, com estrela vazada.
 function trim(){
  const wing='<path d="M2 8h32v1h13v1h14v1H47v1H34v-1H20v-1H9V9H2zM28 5h10v1h7v1h6v1H40V7h-5V6h-7zM41 14h8v-1h6v1h-4v1h-5v1h-5zM16 5h2v2h-2zM52 4h3v2h-3z"/>';
  return '<svg class="l-trim" viewBox="0 0 140 20" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">'+wing+'<g transform="translate(140) scale(-1 1)">'+wing+'</g><path fill-rule="evenodd" d="M70 0l3 7 7 3-7 3-3 7-3-7-7-3 7-3zm0 5-2 4-3 1 3 1 2 4 2-4 3-1-3-1z"/></svg>';
 }
 function paint(c,id,x,y,color){
  const rows=masks[id].split(' ');
  c.fillStyle=color;
  for(let j=0;j<11;j++)for(let i=0;i<11;i++)if(parseInt(rows[j],16)&(1<<i))c.fillRect(Math.round(x)+10-i,Math.round(y)+j,1,1);
 }
 function award(item,secret=false){
  const symbol={journey:'wind',classes:'solo',combat:'espada',bosses:'cranio',build:'hammer',modes:'crown',camp:'tenda'}[item.category];
  return icon(secret?'lock':symbol||'star',24);
 }
 global.LunarArt={award,paint,icon,blessing,trim,gods};
})(globalThis);
