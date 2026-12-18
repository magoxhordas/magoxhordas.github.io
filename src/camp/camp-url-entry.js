// Entrada direta na vila com o mesmo salvamento do menu principal.
if(new URLSearchParams(location.search).get('acampamento')==='1'&&!new URLSearchParams(location.search).has('lab')){
  window.addEventListener('load',()=>CampV2.abrir(),{once:true});
}
