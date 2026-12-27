/* ══════════════════════════════════════════════════════
   QUADRO DE CONTRATOS — INTERFACE

   Duas telas na mesma caixa, ancorada embaixo do acampamento (contracts.css):
     falar()  — conversa curta com o Guerreiro: retrato, nome, fala e opcoes;
     abrir()  — o quadro: uma tabua de madeira com os contratos pregados
                como avisos de papel. Aceitar leva o aviso para "Seus contratos".
   Fecha no ESC, no X ou clicando fora.
   ══════════════════════════════════════════════════════ */
(function(global){
  'use strict';

  const ID='contracts-overlay';
  const ID_FALA='warrior-talk';
  const COR='#e0b060';
  const NOME='Guerreiro';
  const PAPEL='Veterano dos contratos';
  const RETRATO='assets/heroes/warrior/idle_south.png';

  const FALAS=[
    'Disciplina vence a força bruta.',
    'Aceite um contrato. Prove seu valor.',
    'Não basta sobreviver. É preciso superar.',
    'Todo guerreiro precisa de propósito antes da batalha.',
    'Papel não sangra. Você, sim. Escolha bem.',
  ];

  /* Falas do Guerreiro quando abordado direto.
     Nao e' dialogo ramificado — a especificacao pediu o contrario, e o
     Arqueiro ja' ocupa esse papel. E' uma fala curta que OLHA O ESTADO:
     sem contrato, com contrato aceito ou com recompensa parada no quadro. */
  const CONVERSA={
    semContrato:[
      'Sem contrato, você é só mais um que atravessa o portal.',
      'Escolha um alvo antes de escolher uma arma.',
      'O quadro está ali. Ler não custa vida.',
    ],
    comContrato:[
      'Você já deu sua palavra. Agora cumpra.',
      'Firmou um contrato. Lembre-se dele quando o sangue esquentar.',
      'Palavra dada no acampamento vale lá fora também.',
    ],
    premioPronto:[
      'Cumpriu o que prometeu. Vá buscar o que é seu.',
      'Tem pagamento parado no quadro. Não é caridade, é o que você ganhou.',
      'Fez o serviço. Agora receba por ele.',
    ],
    vinganca:[
      '%c matou você na onda %o. Está contando para todo mundo.',
      'Preguei o cartaz de %c bem no meio. De nada.',
      '%c ainda ri de você. Eu ouvi daqui.',
      'Dizem que a vingança é um prato frio. Eu prefiro quente. Vá buscar %c.',
    ],
    semanaFeita:[
      'Contrato da semana cumprido. Agora descanse. Brincadeira. Ande.',
      'Fechou a semana antes do fim. O outro grupo ainda está amarrando a bota.',
    ],
    ocioso:[
      'Disciplina vence a força bruta.',
      'Não basta sobreviver. É preciso superar.',
      'Descanse. Depois trabalhe. Nessa ordem.',
    ],
  };

  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const num=v=>Number.isFinite(Number(v))?Number(v):0;
  const sis=()=>global.ContractsSystem;
  const dad=()=>global.ContractsData;
  const sorteio=lista=>lista[Math.floor(Math.random()*lista.length)];

  /* Escolhe o que ele diz a partir do estado atual do quadro. */
  function falaDoMomento(){
    const S=sis();
    try{
      if(S.concluidosDetalhados().length) return sorteio(CONVERSA.premioPronto);
      const ativos=S.ativosDetalhados(),v=S.vinganca?.();
      if(v&&Math.random()<.6) return sorteio(CONVERSA.vinganca).replace('%c',v.contrato.nome).replace('%o',v.onda||1);
      if(S.semana?.().feito&&Math.random()<.3) return sorteio(CONVERSA.semanaFeita);
      if(ativos.length) return sorteio(CONVERSA.comContrato).replace(/\.$/,`. “${ativos[0].nome}”.`);
      return sorteio(Math.random()<0.35?CONVERSA.ocioso:CONVERSA.semContrato);
    }catch(_){ return sorteio(CONVERSA.ocioso); }
  }

  /* ── Casca compartilhada: monta, anima a entrada, e liga ESC/clique fora ──
     Vai DENTRO de #camp2-palco sempre que ele existir, para o painel ficar
     contido na moldura do acampamento em vez de vazar por fora dela. */
  function abrirCasca(id,montar){
    document.getElementById(id)?.remove();
    const palco=document.getElementById('camp2-palco');
    const el=document.createElement('div');
    el.id=id; el.className='gr-fundo'+(palco?'':' solto');
    el.style.zIndex = id===ID ? '66' : '65';
    (palco||document.body).appendChild(el);
    const caixa=document.createElement('div');
    caixa.className='gr-caixa';
    caixa.setAttribute('role','dialog');
    caixa.setAttribute('aria-label',id===ID?'Quadro de Contratos':NOME);
    el.appendChild(caixa);
    /* Entrada: quadro seguinte OU 50ms, o que vier primeiro. So' o rAF (que
       e' o que a conversa do Arqueiro usa) deixa o painel preso em
       opacity:0 quando o navegador estrangula os quadros — aba em segundo
       plano, aparelho lento. Adicionar a classe duas vezes nao custa nada. */
    const entrar=()=>caixa.classList.add('dentro');
    requestAnimationFrame(entrar);
    setTimeout(entrar,50);

    const fechar=()=>{
      caixa.classList.remove('dentro');
      document.removeEventListener('keydown',tecla,true);
      setTimeout(()=>el.remove(),300);
    };
    const tecla=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); fechar(); } };
    document.addEventListener('keydown',tecla,true);
    el.addEventListener('mousedown',e=>{ if(e.target===el) fechar(); });
    montar(caixa,fechar);
    return {el,caixa,fechar};
  }

  const icone=(nome,tam=24)=>typeof gamePixelIconHtml==='function'?gamePixelIconHtml(nome,tam):'';

  // No celular a fala do quadro tem uma linha só: o nome do contrato entre aspas some (.gr-mais).
  const frase=texto=>esc(texto).replace(/ (“[^”]+”\.)$/,' <span class="gr-mais">$1</span>');
  const cabeca=(titulo,texto,sair)=>
    `<div class="gr-cabeca">
       <div class="gr-retrato"><img src="${RETRATO}" alt="" aria-hidden="true"></div>
       <div class="gr-dizeres">
         <div class="gr-quem">
           <span class="gr-nome">${esc(titulo||NOME)}</span>
           ${titulo?'':`<span class="gr-papel">${esc(PAPEL)}</span>`}
         </div>
         <p class="gr-fala">${frase(texto)}</p>
       </div>
       <button type="button" class="gr-x" aria-label="Fechar" onclick="${sair}">${icone('cross')}</button>
     </div>`;

  const opcao=(rotulo,acao)=>
    `<button type="button" class="gr-op" onclick="${acao}">▸ ${esc(rotulo)}</button>`;
  const botao=(rotulo,acao,{ouro=false,desligado=false}={})=>
    `<button type="button" class="gr-btn${ouro?' ouro':''}" ${desligado?'disabled':''} onclick="${acao}">${esc(rotulo)}</button>`;

  /* ── CONVERSA ── */
  let fecharFalaAtual=null;
  function falar(){
    if(!sis())return false;
    const {fechar}=abrirCasca(ID_FALA,(caixa)=>{
      caixa.innerHTML=cabeca(null,falaDoMomento(),'ContractsUI.fecharFala()')
        + opcao('Ver o quadro de contratos','ContractsUI.doGuerreiroParaOQuadro()')
        + opcao('Sair','ContractsUI.fecharFala()')
        + '<div class="gr-dica">ESC / clique fora para sair</div>';
    });
    fecharFalaAtual=fechar;
    som('abrir');
    return true;
  }
  function fecharFala(){ if(fecharFalaAtual){ fecharFalaAtual(); fecharFalaAtual=null; }
                         else document.getElementById(ID_FALA)?.remove(); }
  function doGuerreiroParaOQuadro(){ fecharFala(); abrir(); }

  /* ── QUADRO ── */
  let fecharQuadroAtual=null;
  /* Um icone por categoria e a raridade em quatro pedras: da' para
     comparar dois avisos sem ler o texto. */
  const ICONE_CAT={espada:'sword2',bandeira:'portal',orbe:'orb',elmo:'emblem',cranio:'cranio',lua:'moon'};
  const ORDEM_TIER=['comum','veterano','epico','lendario'];
  function premios(recompensa){
    const P=global.CampProgressionSystem||(typeof CampProgressionSystem!=='undefined'?CampProgressionSystem:null);
    const linha=(tipo,nome,texto)=>`<li title="${esc(nome)}">${icone(tipo)}<b>${esc(texto)}</b></li>`;
    const out=[];
    if(recompensa?.moedas) out.push(linha('coin','Moedas',num(recompensa.moedas)));
    for(const [item,q] of Object.entries(recompensa?.itens||{})){
      const semente=item.startsWith('semente_'), base=semente?item.slice(8):item;
      const nome=(semente?'Semente de ':'')+(P?.ingredientName?.(base)||base.replace(/_/g,' '));
      out.push(linha(P?.ingredientPixelKind?.(item)||'gem',nome,'×'+q));
    }
    return out.join('');
  }
  const prazo=w=>w.dias>1?`Muda em ${w.dias} dias`:w.dias===1?'Muda amanhã':w.horas>1?`Muda em ${w.horas} horas`:'Muda daqui a pouco';
  // Cartaz de procurado: a cara do chefe, o deboche dele e quantas vezes ele já ganhou.
  function cartaz(c,opts){
    const feito=opts.pronto,vezes=c.mortes>1?`Matou você ${c.mortes}${c.mortes>=dad().MAX_MORTES?' vezes ou mais':' vezes'}`:`Matou você${opts.onda?' na onda '+opts.onda:''}`;
    return `<article class="gr-card gr-procurado${feito?' pronto':''}">
      <div class="gr-foto"><img src="assets/${c.icone}/icon.png" alt="">${feito?'<span class="gr-selo">FEITO</span>':''}</div>
      <div class="gr-ficha">
        <span class="gr-manchete">${feito?'Vingança cumprida':'Procurado'}</span>
        <span class="gr-cnome">${esc(c.nome)}</span>
        <p class="gr-cdesc">${esc(feito?'O deboche acabou. Receba a sua parte.':vezes+'. '+c.desc)}</p>
        ${feito?'':`<p class="gr-deboche">“${esc(c.deboche)}”</p>`}
        <div class="gr-pe"><div class="gr-premio"><span>Paga</span><ul>${premios(c.recompensa)}</ul></div>${opts.botao||''}</div>
      </div>
    </article>`;
  }
  // Por que a última partida não contou. A barra sozinha não explicava.
  function motivo(c,falta){
    const e=c.exige||{};
    if(falta==='classe') return 'A última partida não valeu: precisa ser com o '+((typeof CLASS_DEFS!=='undefined'&&CLASS_DEFS[e.classe]?.name)||'herói certo')+'.';
    if(falta==='dificuldade') return 'A última partida não valeu: precisa ser no Difícil.';
    if(falta==='ameaca') return 'A última partida não valeu: precisa ser com Ameaça '+e.ameacaMin+' ou mais.';
    return falta==='vitoria'?'Faltou vencer a última partida.':'';
  }
  function cartao(c,opts){
    if(c.categoria==='vinganca') return cartaz(c,opts);
    const D=dad();
    const cat=D.CATEGORIAS[c.categoria]||{nome:c.categoria,cor:COR};
    const tier=D.TIERS[c.tier]||{nome:c.tier,cor:COR}, nivel=ORDEM_TIER.indexOf(c.tier);
    const av=opts.avaliacao;
    const barra = av ? `<div class="gr-barra"><i style="width:${Math.round(av.progresso*100)}%"></i></div>
      <span class="gr-prog">${Math.min(num(av.valor),c.alvo).toLocaleString('pt-BR')} / ${c.alvo.toLocaleString('pt-BR')}</span>`
      + (av.falta?`<p class="gr-falta">${esc(motivo(c,av.falta))}</p>`:'') : '';
    return `<article class="gr-card${opts.pronto?' pronto':''}${c.categoria==='semana'?' gr-semana':''}" style="--cc:${cat.cor};--tc:${tier.cor}">
      <div class="gr-chips">
        <span class="gr-cat">${icone(ICONE_CAT[cat.icone]||'target')}${esc(cat.nome)}</span>
        <span class="gr-tier">${opts.prazo?'':ORDEM_TIER.map((_,i)=>`<i${i<=nivel?' class="on"':''}></i>`).join('')}<em>${esc(opts.prazo||tier.nome)}</em></span>
      </div>
      ${opts.pronto||opts.feito?`<span class="gr-selo">${opts.feito?'FEITO NESTA SEMANA':'CONCLUÍDO'}</span>`:''}
      <span class="gr-cnome">${esc(c.nome)}</span>
      <p class="gr-cdesc">${esc(c.desc)}</p>
      ${barra}
      <div class="gr-pe"><div class="gr-premio"><span>Paga</span><ul>${premios(c.recompensa)}</ul></div>${opts.botao||''}</div>
    </article>`;
  }

  function render(){
    const caixa=document.querySelector('#'+ID+' .gr-caixa');
    if(!caixa)return;
    const S=sis();
    const est=S.estado();
    const disponiveis=S.ofertaDetalhada();
    const ativos=S.ativosDetalhados();
    const prontos=S.concluidosDetalhados();
    const avaliacoes=new Map(S.avaliar().map(a=>[a.id,a]));
    const cheio=ativos.length>=S.MAX_ATIVOS;
    const rolagem=caixa.querySelector('.gr-corpo')?.scrollTop||0;

    const secao=(titulo,html)=>`<section class="gr-secao"><h3>${titulo}</h3><div class="gr-lista">${html}</div></section>`;

    const secPremio=prontos.length?secao('Prontos para coletar',
      prontos.map(c=>cartao(c,{pronto:true,
        botao:botao('Coletar',`ContractsUI.coletar('${c.id}')`,{ouro:true})})).join('')):'';

    // Valem sozinhos, sem aceitar e sem ocupar vaga.
    const w=S.semana(),v=S.vinganca();
    const secFixos=secao('Sempre valendo',
      (w.feito&&prontos.some(c=>c.id===w.contrato.id)?'':cartao(w.contrato,{prazo:'Igual para todos · '+prazo(w).toLowerCase(),feito:w.feito,
        avaliacao:S.avaliarSemana(global.RunStats?.active?global.RunStats.getSnapshot():null)}))
      +(v?cartao(v.contrato,{onda:v.onda})
        :'<p class="gr-vaga">Nenhum chefe na sua lista de vingança. Morra para um e ele ganha um cartaz.</p>'));

    const secDisp=secao('No quadro', disponiveis.length
      ? disponiveis.map(c=>cartao(c,{
          botao:botao(cheio?'Sem espaço':'Aceitar',`ContractsUI.aceitar('${c.id}')`,{ouro:!cheio,desligado:cheio})})).join('')
      : '<p class="gr-vaga">O quadro está vazio por enquanto.</p>');

    // cada vaga livre aparece como a marca de um papel na madeira
    const vagas=Array.from({length:Math.max(0,S.MAX_ATIVOS-ativos.length)},(_,i)=>
      `<p class="gr-vaga">${i||ativos.length?'Espaço livre':'Aceite um contrato antes da próxima expedição.'}</p>`).join('');
    const secAtivos=secao(`Seus contratos <b>${ativos.length} de ${S.MAX_ATIVOS}</b>`,
      ativos.map(c=>cartao(c,{avaliacao:avaliacoes.get(c.id),
        botao:botao('Abandonar',`ContractsUI.abandonar('${c.id}')`)})).join('')+vagas);

    caixa.innerHTML=cabeca('Quadro de Contratos', caixa.dataset.fala||falaDoMomento(),'ContractsUI.fechar()')
      + `<div class="gr-corpo">${secPremio}${secFixos}${secDisp}${secAtivos}</div>`
      + `<div class="gr-rodape">`
      + botao(est.rerolls>0?`Trocar avisos (${est.rerolls})`:'Sem trocas nesta visita','ContractsUI.atualizar()',{desligado:est.rerolls<=0})
      + botao('Voltar','ContractsUI.fechar()')
      + '<div class="gr-dica">ESC / clique fora para sair</div></div>';
    caixa.querySelector('.gr-corpo').scrollTop=rolagem;
  }
  // Depois de aceitar ou receber, o Guerreiro comenta o que acabou de acontecer.
  function comenta(){
    const caixa=document.querySelector('#'+ID+' .gr-caixa');
    if(caixa) caixa.dataset.fala=falaDoMomento();
  }

  function abrir(){
    if(!sis()||!dad())return false;
    const {caixa,fechar}=abrirCasca(ID,(cx)=>{ cx.dataset.fala=falaDoMomento(); });
    fecharQuadroAtual=fechar;
    render();
    som('abrir');
    return !!caixa;
  }
  function fechar(){ if(fecharQuadroAtual){ fecharQuadroAtual(); fecharQuadroAtual=null; }
                     else document.getElementById(ID)?.remove(); }

  function som(tipo){
    try{
      const A=global.Audio;
      A?.reforged?.(tipo==='concluir'?'coin':'select');
    }catch(_){}
  }
  function nota(texto){ if(typeof global.showInvNotif==='function') global.showInvNotif(texto); }

  function aceitar(id){ const r=sis().aceitar(id); if(r.ok){ som('aceitar'); comenta(); } else nota(r.motivo); render(); }
  function abandonar(id){ sis().abandonar(id); render(); }
  function atualizar(){ const r=sis().atualizarOferta(); if(!r.ok)nota(r.motivo); render(); }
  function coletar(id){ const r=sis().coletar(id); if(r.ok){ som('concluir'); comenta(); } render(); }

  global.ContractsUI=Object.freeze({abrir,fechar,render,aceitar,abandonar,atualizar,coletar,
    falar,fecharFala,doGuerreiroParaOQuadro,falaDoMomento,FALAS,CONVERSA});
})(typeof window!=='undefined'?window:globalThis);
