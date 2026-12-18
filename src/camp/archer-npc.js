// ══════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════
// [ARQUEIRO] NPC da fogueira — conversa por temas.
// Mesmo desenho de caixa usado pelo NPC do Bosque na Dungeon.
// Para editar as falas, mexa so' na tabela TEMAS abaixo.
// ══════════════════════════════════════════════════════════════════
window.ArqueiroNPC = (function(){
  const COR = '#9fe08a', NOME = 'Arqueiro', PAPEL = 'Veterano da fogueira';
  const OI_PRIMEIRA = 'Mais um que resolveu atravessar aquele portal. Senta um pouco — fogo bom é fogo que a gente aproveita <i>antes</i> de precisar dele. Pergunte o que quiser.';
  const OI = '"Veio descansar ou quer saber alguma coisa?"';

  const TEMAS = [
    ['Sobre o acampamento', [
      ['O que eu deveria fazer aqui no acampamento?',
       'Use o tempo aqui. Cultive recursos, cozinhe, melhore seus equipamentos, cuide dos seus companheiros e prepare a próxima expedição. Quem trata o acampamento como decoração costuma descobrir o erro tarde demais.'],
      ['Para que serve a fazenda?',
       'Recursos não aparecem sozinhos. Plante, colha e guarde o que conseguir. Algumas coisas que parecem simples aqui podem fazer bastante diferença lá fora.'],
      ['Vale a pena cozinhar antes de sair?',
       'Sempre que puder. Uma boa refeição pode lhe dar justamente aquela vantagem que faltaria no próximo combate. E tente acertar bem o preparo... comida excelente faz mais que encher o estômago.'],
      ['E aquela oficina?',
       'Equipamento bom pode virar equipamento melhor. Passe por lá quando tiver recursos. Às vezes melhorar o que você já possui é mais inteligente do que esperar encontrar algo perfeito.'],
      ['Quem é Merlin?',
       'Você pode perguntar isso a ele. Eu prefiro não tentar explicar magos. Toda vez que acho que entendi um deles, alguma coisa começa a brilhar.'],
      ['O que tem no Santuário dos Pets?',
       'Companheiros. E não subestime nenhum deles pelo tamanho. Já vi criaturas pequenas salvarem guerreiros bem maiores.'],
      ['Vale a pena pescar?',
       'Se tiver paciência. O lago parece tranquilo, mas nem tudo que vive na água é comum. Quanto mais raro o peixe, mais difícil fazê-lo chegar até você.'],
      ['E o portal?',
       'É onde a tranquilidade termina. Quando estiver preparado, é por ali que começa sua próxima expedição.'],
    ]],
    ['Preciso de dicas', [
      ['Tem algum conselho antes de eu sair?',
       'Não tente ser forte em tudo. Descubra o que sua classe faz melhor e construa sua estratégia ao redor disso. Uma boa build vale mais que uma mochila cheia de coisas sem propósito.'],
      ['Por que escolher um Arqueiro?',
       'Porque distância também é defesa. Nós somos rápidos, atacamos de longe e sabemos aproveitar um ponto fraco quando ele aparece.'],
      ['Qual é o ponto fraco do Arqueiro?',
       'Você não foi feito para trocar pancadas cara a cara. Se deixou alguma coisa enorme chegar perto o bastante para abraçá-lo, seu arco provavelmente já falhou em alguma etapa do plano.'],
      ['O que é a Flecha de Plasma?',
       'Uma flecha que conecta inimigos. O dano passa de um alvo para outro. Ótima quando eles cometem o erro de andar juntos.'],
      ['O que eu deveria priorizar como Arqueiro?',
       'Crítico, velocidade, alcance e mobilidade combinam muito bem conosco. Mas não siga números cegamente. Sua arma deve decidir parte da build.'],
      ['Velocidade é realmente importante?',
       'Para nós? Muito. Atacar sem ser alcançado é melhor que sobreviver a um golpe.'],
      ['Crítico ou dano bruto?',
       'Depende da arma. Mas há algo especialmente satisfatório em ver uma única flecha acertar exatamente onde deveria.'],
      ['Devo guardar duas armas iguais?',
       'Talvez. Duas armas iguais da mesma raridade podem valer mais juntas do que separadas. Pense antes de vender tudo que parece repetido.'],
      ['Uma arma lendária muda muito?',
       'Muito. Algumas deixam de ser apenas versões mais fortes e passam a mudar completamente a forma como você luta.'],
      ['O que eu deveria procurar para um Arqueiro?',
       'Uma boa luva melhora sua velocidade. Um Olho de Águia ajuda nos críticos. Uma aljava melhor pode favorecer disparos extras. E uma boa mira recompensa quem sabe manter distância.'],
    ]],
    ['Quero saber sobre as regiões', [
      ['O que vou encontrar primeiro?',
       'A Cripta. Mortos, corredores escuros e criaturas que já deveriam ter parado de se mover há muito tempo. Um começo acolhedor, não acha?'],
      ['O que vem depois da Cripta?',
       'A Floresta Assombrada. Ela começa depois das primeiras cinco ondas. Lá, enxergar o perigo nem sempre significa entendê-lo.'],
      ['E depois da floresta?',
       'A Fortaleza Congelada. O frio incomoda, mas as criaturas de lá incomodam muito mais.'],
      ['Existe um deserto?',
       'Existe. Ruínas, fósseis e areia até onde os olhos alcançam. Quando chegar lá, não confunda terreno aberto com terreno seguro.'],
      ['Qual é a última região?',
       'As Profundezas Vulcânicas. Se chegar até lá, provavelmente já não precisa mais dos meus conselhos. Provavelmente.'],
    ]],
    ['Fale sobre os chefes', [
      ['Quem me espera na onda 5?',
       'O Rei Cadáver. Primeiro grande teste da jornada. Não se empolgue demais quando chegar até ele. Sobreviver às primeiras ondas não significa estar pronto para um chefe.'],
      ['E na onda 10?',
       'Aracne Ancestral. Contra ela, ficar parado é uma ótima forma de descobrir como é ser comida de aranha.'],
      ['Quem domina a região congelada?',
       'O Gigante de Gelo. Grande, resistente e difícil de ignorar. Felizmente, também é difícil perder um alvo daquele tamanho.'],
      ['O que existe no deserto?',
       'O Verme Devorador. Quando o chão começar a parecer perigoso... confie no seu instinto.'],
      ['E quem está no final?',
       'Balrog. Onda vinte e cinco. Se você chegar até ele, esqueça tudo sobre economizar recursos. Não existe próxima batalha se você morrer naquela.'],
      ['Qual chefe você acha mais perigoso?',
       'O que você ainda não aprendeu a enfrentar. Depois que entende os movimentos de uma criatura, força deixa de ser tudo.'],
    ]],
    ['Quero saber sobre armas', [
      ['Qual arco é melhor para começar?',
       'O Arco Curto é rápido e simples. Não tenta impressionar ninguém. Apenas continua disparando. Para começar, isso é uma qualidade.'],
      ['E o Arco Longo?',
       'Para quem prefere precisão. É mais lento, mas alcança muito mais longe e suas evoluções favorecem perfuração e tiros devastadores.'],
      ['O que acha da Besta Pesada?',
       'Poderosa. Lenta. Brutal. Se quer disparar uma vez e fazer aquela flecha valer por três, ela vai lhe agradar.'],
      ['Arco Venenoso é bom?',
       'Veneno recompensa paciência. Acerte, mantenha distância e deixe a toxina trabalhar. Em níveis maiores, ela pode se espalhar de uma presa para outra.'],
      ['E o Arco Explosivo?',
       'Para quem acha que uma flecha atingindo um inimigo de cada vez é pouco. Excelente contra grupos.'],
      ['Como funciona o Arco Ricochete?',
       'A flecha encontra um alvo... depois outro... e depois começa a parecer que ela tem vontade própria. É ótimo quando os inimigos vêm em grupo.'],
      ['O Arco Gélido vale a pena?',
       'Controle é sobrevivência. Ele desacelera inimigos e, quando evolui, pode congelá-los. Um inimigo congelado tem grande dificuldade em matar você.'],
      ['E o Arco Trovejante?',
       'Meu favorito quando a batalha fica cheia. A descarga pode saltar entre alvos e, quando bem evoluído, transformar seus disparos em uma pequena tempestade.'],
    ]],
    ['Quem vive além do Véu?', [
      ['Quem pode guiar meu arco?', 'Corim. Conta três acertos à distância e ele te mostra o caminho.'],
      ['E se cercarem a fogueira?', 'Pede o remo a Nival. Usa o dash e o rio leva a horda para o meio da corrente.'],
      ['O que Vélis viu?', 'Dois futuros. Três bênçãos dela e vais poder escolher um.'],
    ]],
    ['O que sabe das Dungeons?', [
      ['As Dungeons são iguais à campanha?',
       'Não. Lá você explora salas, abre caminho aos poucos e nunca sabe exatamente o que encontrará na próxima.'],
      ['Quantos tipos de Dungeon existem?',
       'Masmorra, Gelo, Pântano e Fogo. Conforme você desce, o lugar muda... e as coisas tentando matar você também.'],
      ['As Dungeons acabam?',
       'Não conte com isso. Quanto mais fundo você vai, maior fica o perigo.'],
      ['Existem chefes nas Dungeons?',
       'Muitos. Alguns bastante desagradáveis. E existe algo ainda pior escondido nos pisos mais profundos. Se encontrar uma presença marcada de forma diferente no mapa... prepare-se.'],
      ['O que são Sombras?',
       'Derrote certos chefes e talvez você consiga transformar o que antes queria matá-lo em algo disposto a lutar ao seu lado. Estranho? Sim. Útil? Muito.'],
      ['Posso melhorar minhas Sombras?',
       'Pode. Dano, vida, velocidade, ataque... e duas semelhantes podem ser fundidas para criar algo mais poderoso.'],
      ['O que são Relíquias?',
       'Vantagens que ficam com você durante a exploração. Algumas ajudam a recuperar vida, outras melhoram crítico, defesa, ouro... escolha de acordo com aquilo que sua build precisa.'],
    ]],
    ['Só queria conversar', [
      ['Quem é você?',
       'Só alguém que aprendeu que ficar vivo é mais importante que parecer corajoso. Passei tempo demais lá fora. Agora fico por aqui... observando quem decide seguir o mesmo caminho.'],
      ['Por que você fica aqui na fogueira?',
       'Porque todo mundo acaba voltando para cá. Os vitoriosos, os feridos... e os que ainda estão tentando entender onde erraram. É um bom lugar para observar.'],
      ['Você já esteve nas expedições?',
       'Mais vezes do que deveria. Foi assim que aprendi uma regra simples: entrar é fácil. O problema é voltar.'],
      ['Você nunca larga esse arco?',
       'Uma vez larguei. Foi exatamente quando apareceu um goblin. Desde então decidimos permanecer juntos.'],
      ['Você sabe usar espada?',
       'Se eu precisar usar uma espada, alguma coisa já deu muito errado.'],
      ['Mago ou Arqueiro?',
       'Quer uma resposta imparcial ou perguntou justamente para o homem segurando um arco?'],
      ['O Viking não para de gritar.',
       'Você percebeu também? Ótimo. Comecei a achar que era algum efeito colateral das minhas flechas.'],
      ['O Guerreiro diz que arco é coisa de covarde.',
       'Engraçado. Ele costuma parar de dizer isso quando precisa atravessar uma sala cheia de inimigos para atingir alguma coisa.'],
      ['Você tem medo do Balrog?',
       'Claro. É por isso que continuo vivo. Coragem não é achar que nada pode matar você.'],
      ['Qual é a regra mais importante de um Arqueiro?',
       'Se o inimigo consegue tocar em você, ainda há espaço para melhorar sua distância.'],
      ['Alguma última dica?',
       'Continue andando. Continue mirando. E quando achar que está forte o bastante... provavelmente apareceu alguma coisa pior.'],
    ]],
  ];

  let jaFalou = false;
  try{ jaFalou = SaveSystem.readText('mvh_arq_falou')==='1'; }catch(e){}

  function abrir(){
    document.getElementById('camp-arq-overlay')?.remove();
    const el=document.createElement('div'); el.id='camp-arq-overlay';
    el.style.cssText='position:fixed;left:0;right:0;bottom:0;top:0;z-index:64;font-family:Courier New,monospace;'+
      'display:flex;align-items:flex-end;justify-content:center;'+
      'background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(2,6,3,0.55) 100%);pointer-events:auto;';
    document.body.appendChild(el);
    const box=document.createElement('div'); el.appendChild(box);
    box.style.cssText='width:min(1080px,97vw);margin:0 8px 22px;background:linear-gradient(165deg,#0a1c10,#05130a 55%,#020a06);'+
      'border:2px solid '+COR+'aa;border-radius:16px;box-shadow:0 0 0 3px #021006,0 -6px 48px rgba(0,0,0,0.75),0 0 32px '+COR+'44;'+
      'padding:clamp(20px,2.6vw,34px);box-sizing:border-box;transform:translateY(120%);opacity:0;'+
      'transition:transform .30s cubic-bezier(.2,.9,.3,1),opacity .30s;';
    requestAnimationFrame(()=>{ box.style.transform='translateY(0)'; box.style.opacity='1'; });

    const fechar=()=>{
      box.style.transform='translateY(120%)'; box.style.opacity='0';
      document.removeEventListener('keydown',tecla,true);
      setTimeout(()=>el.remove(),300);
    };
    const tecla=(e)=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); fechar(); } };
    document.addEventListener('keydown',tecla,true);
    el.addEventListener('mousedown',e=>{ if(e.target===el) fechar(); });

    let tema=null;                                  // null = menu de temas
    function pintar(msg){
      const escolhas=[];
      if(tema===null){
        TEMAS.forEach((tm,i)=>escolhas.push({lbl:tm[0], on:()=>{ tema=i; pintar(OI); }}));
        escolhas.push({lbl:'Sair', on:fechar, sair:true});
      } else {
        TEMAS[tema][1].forEach(par=>escolhas.push({lbl:par[0], on:()=>pintar(par[1])}));
        escolhas.push({lbl:'← Voltar', on:()=>{ tema=null; pintar(OI); }, sair:true});
      }
      const botoes=escolhas.map((ch,i)=>{
        const bd=ch.sair?'rgba(90,200,125,0.5)':'rgba(120,220,150,0.55)';
        const cl=ch.sair?'#9fc0a8':'#dfe8dc';
        return '<button class="arq-op" data-i="'+i+'" style="display:block;width:100%;text-align:left;margin-top:9px;'+
          'background:rgba(8,24,14,0.85);border:2px solid '+bd+';border-radius:9px;padding:12px 18px;cursor:pointer;'+
          'font-family:Courier New,monospace;font-size:clamp(14px,1.5vw,17px);color:'+cl+';letter-spacing:.4px;'+
          'transition:all .12s;">▸ '+ch.lbl+'</button>';
      }).join('');
      box.innerHTML=
        '<div style="display:flex;align-items:flex-start;gap:20px;">'+
          '<div style="flex-shrink:0;width:clamp(96px,11vw,124px);height:clamp(96px,11vw,124px);border-radius:14px;'+
            'background:radial-gradient(circle at 50% 40%,'+COR+'55,rgba(0,0,0,0.7));border:2px solid '+COR+';'+
            'box-shadow:inset 0 0 18px rgba(0,0,0,0.6),0 0 20px '+COR+'44;display:flex;align-items:center;justify-content:center;overflow:hidden;">'+
            '<img src="assets/heroes/archer/idle_south.png" alt="" style="width:86%;height:86%;object-fit:contain;image-rendering:pixelated;">'+
          '</div>'+
          '<div style="flex:1;min-width:0;">'+
            '<div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:9px;">'+
              '<span style="font-size:clamp(23px,2.7vw,31px);font-weight:900;color:'+COR+';text-shadow:0 2px 0 rgba(0,0,0,0.5);">'+NOME+'</span>'+
              '<span style="font-size:12px;color:#7fae8c;letter-spacing:2px;text-transform:uppercase;">'+PAPEL+'</span>'+
            '</div>'+
            '<div style="font-size:clamp(17px,1.9vw,22px);color:#eef4ea;line-height:1.8;margin:12px 0 6px;min-height:66px;">'+msg+'</div>'+
          '</div>'+
        '</div>'+
        '<div style="margin-top:8px;max-height:46vh;overflow-y:auto;">'+botoes+'</div>'+
        '<div style="text-align:right;font-size:11px;color:#5a8a6e;margin-top:8px;letter-spacing:1px;">ESC / clique fora para sair</div>';
      box.querySelectorAll('.arq-op').forEach(b=>{
        const ch=escolhas[+b.dataset.i];
        b.onmouseenter=()=>{ b.style.transform='translateX(4px)'; b.style.filter='brightness(1.15)'; };
        b.onmouseleave=()=>{ b.style.transform='none'; b.style.filter='none'; };
        b.onclick=ch.on;
      });
    }
    const primeira=!jaFalou;
    if(primeira){ jaFalou=true; try{ SaveSystem.writeText('mvh_arq_falou','1'); }catch(e){} }
    pintar(primeira?OI_PRIMEIRA:OI);
  }
  return {abrir, TEMAS};
})();
// [/ARQUEIRO]
