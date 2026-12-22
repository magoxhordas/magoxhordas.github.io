(function(){
'use strict';
const $=s=>document.querySelector(s),{trim,icon}=LunarArt;
// Letras capitulares desenhadas para o título, com serifas de um pixel.
const letters={
 C:'1f2 39e 606 602 c00 c00 c00 c00 c00 c02 602 606 39c 1f0',
 T:'fff c63 861 060 060 060 060 060 060 060 060 060 060 0f0',
 E:'7fe 306 302 300 308 308 3f8 308 308 300 301 303 307 7ff',
 L:'780 300 300 300 300 300 300 300 300 300 301 303 307 7ff',
 I:'f 6 6 6 6 6 6 6 6 6 6 6 6 f',
 N:'e07 602 702 382 3c2 362 332 31a 30e 306 306 302 302 702',
 U:'f07 602 602 602 602 602 602 602 602 602 602 606 30c 1f8',
 M:'380e 180c 1c1c 1c1c 1634 1634 1364 1364 12c4 10c4 1084 1004 1004 380e',
 A:'030 030 078 078 09c 09c 10e 10e 1fe 207 207 403 403 e0f',
 G:'1f2 38e 606 c02 c00 c00 c00 c7f c0e c06 606 606 38e 1f4',
 O:'1f0 39c 606 606 c03 c03 c03 c03 c03 c03 606 606 39c 1f0',
 X:'f0e 604 308 308 190 0f0 060 060 0f0 098 10c 10c 206 70f',
 H:'f0f 606 606 606 606 606 7fe 606 606 606 606 606 606 f0f',
 R:'ff0 61c 60e 606 606 60c 638 7e0 670 638 61c 60c 606 f07',
 D:'fe0 638 60c 606 606 603 603 603 603 606 606 60c 638 fe0',
 F:'7fe 306 302 300 308 308 3f8 308 308 300 300 300 300 780',
 V:'f07 602 602 304 304 304 188 188 188 0d0 0d0 070 060 020',
 S:'1f2 30e 602 602 700 3c0 1f8 03c 00e 006 406 406 71c 4f0'
};
window.MXLunarLetters=Object.freeze(letters);
function type(){
 const title=document.createElement('canvas');
 title.width=112;title.height=40;title.className='l-title';
 title.setAttribute('role','img');title.setAttribute('aria-label','Mago X Hordas');
 const c=title.getContext('2d');
 function word(str,y,space){
  const entries=[...str].map(l=>{
   const rows=letters[l].split(' ').map(v=>parseInt(v,16));
   const width=Math.max(...rows.map(v=>v.toString(2).length));
   return {l,rows,width};
  });
  let x=Math.floor((112-entries.reduce((a,b)=>a+b.width,0)-space*(str.length-1))/2);
  for(const {l,rows,width} of entries){
   for(let shadow=1;shadow>=0;shadow--)rows.forEach((v,k)=>{
    for(let j=0;j<width;j++)if(v&(1<<j)){
     c.fillStyle=shadow?'#294869':l==='X'?'#f9c787':k<5?'#f7ffff':k<9?'#d7edfe':k<12?'#b2d9ec':'#93c4da';
     c.fillRect(x+width-j-1+shadow,y+k+shadow,1,1);
    }
   });
   x+=width+space;
  }
 }
 word('MAGO',1,5);word('XHORDAS',22,3);
 $('.rv-brand').prepend(title);
}
type();
for(const [key,id] of Object.entries({dash:'wind',menu:'pouch',context:'star',pause:'pause'})){
 const button=$('.mobile-'+key);
 if(!button)continue;
 if(button.firstChild?.nodeType===3)button.firstChild.remove();
 button.insertAdjacentHTML('afterbegin',icon(id,16));
}
const armor=$('#armor-hud');
if(armor?.firstChild?.nodeType===3){armor.firstChild.remove();armor.insertAdjacentHTML('afterbegin',icon('shield',15)+' ')}
$('.rv-brand').insertAdjacentHTML('afterbegin',trim());
for(const el of document.querySelectorAll('.mn-ornamento,.cs-ornamento'))el.innerHTML=trim();
$('.settings-rune').innerHTML=icon('engrenagem',32);
$('.deity-nameplate').insertAdjacentHTML('afterbegin','<span class="l-emblem"></span>');
$('.deity-nameplate').insertAdjacentHTML('beforeend',trim());
$('.deity-offer-header').insertAdjacentHTML('afterbegin','<span class="l-emblem"></span>');
for(const [i,tab] of [...document.querySelectorAll('.coll-tab')].entries()){
 const name=['espada','potion','bolt','cranio','solo','crown','paw','star','castle'][i];
 tab.querySelector('.coll-tab-rune')?.remove();
 tab.insertAdjacentHTML('afterbegin',icon(name,15));
}
for(const [i,tab] of [...document.querySelectorAll('.settings-tab')].entries()){
 tab.insertAdjacentHTML('afterbegin',icon(['sound','target','eye','solo','crown'][i],16));
}
// O primeiro toque pode iniciar a trilha sem sair da ilustração.
const listen=document.createElement('button');
listen.id='l-listen';listen.type='button';
$('#main-menu').append(listen);
function musicButton(){
 const playing=Audio.activeMusicTheme==='menu'&&GameSettings.musicEnabled;
 listen.innerHTML=icon(playing?'sound':'note',17)+'<span>'+(playing?'Silenciar música':'Ouvir tema')+'</span>';
 listen.setAttribute('aria-label',playing?'Silenciar música':'Ouvir tema do menu');
 listen.setAttribute('aria-pressed',String(playing));
}
listen.onclick=()=>{
 if(listen.getAttribute('aria-pressed')==='true'){
   GameSettings.toggleMusic();
 }else{
   if($('#settings-music-toggle').getAttribute('aria-pressed')==='false')GameSettings.toggleMusic();
   if(Number($('#settings-music-volume').value)===0)GameSettings.setMusicVolume(48);
   Audio.init();GameSettings.applyAudio();Audio.playMenuMusic();
 }
 musicButton();
};
new MutationObserver(musicButton).observe(document.documentElement,{attributes:true,attributeFilter:['data-music-theme']});
new MutationObserver(musicButton).observe($('#main-menu'),{attributes:true,attributeFilter:['style']});
musicButton();
const intro=$('#deity-intro-screen'),cards=$('#card-screen');
function visit(el,id){
 const patron=window.MagoBlessingData?.DEITIES.find(d=>d.id===id);
 const glyph=patron?.glyph||'star';
 el.querySelector('.l-emblem').innerHTML=icon(glyph,34);
}
new MutationObserver(()=>{
 if(intro.classList.contains('open'))visit(intro,intro.dataset.deity);
}).observe(intro,{attributes:true,attributeFilter:['data-deity']});
new MutationObserver(()=>{
 if(!cards.classList.contains('open'))return;
 visit(cards,cards.dataset.deity);
 const asc=$('#cards-row').classList.contains('ascension-offer');
 $('.deity-offer-title').textContent=asc?'Escolha sua ascensão':'Escolha uma bênção';
 $('.deity-offer-subtitle').textContent=asc?'Dois caminhos, um destino':'';
}).observe(cards,{attributes:true,attributeFilter:['class']});
// Um único ponto de entrada para cliques de mouse, toque e teclado.
for(const [i,btn] of [...document.querySelectorAll('.temple-choice-btn')].entries()){
 btn.querySelector('.tcb-icon').innerHTML=icon(['chama','star','arrow'][i],34);
 btn.setAttribute('role','button');btn.tabIndex=0;
 btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();btn.click()}});
}
const selectable='button,[role="option"],.coll-card,.br-boss-card,.shop-inv-slot,.temple-choice-btn';
function sound(e){
 const control=e.target.closest?.(selectable);
 if(!control||control.closest('#mobile-controls')||control.disabled||typeof Audio==='undefined')return;
 if(e.type==='click'){
  Audio.init();GameSettings.applyAudio();
  if(control.matches('#card-confirm-btn,.bless-card'))return;
  const back=control.matches('.card-skip-btn,.settings-close,.coll-back-btn')||/^(voltar|fechar|sair)/i.test(control.textContent.trim());
  Audio.reforged(back?'back':'select');
 }else if(!control.contains(e.relatedTarget))Audio.reforged('hover');
}
for(const name of ['pointerover','focusin','click'])document.addEventListener(name,sound,true);
})();
