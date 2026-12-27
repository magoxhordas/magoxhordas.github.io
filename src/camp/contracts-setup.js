  /* As moedas e o inventário usam `let` no script principal e, portanto,
     não ficam disponíveis como propriedades de window. O sistema recebe
     funções explícitas para creditar e salvar as recompensas. */
  ContractsSystem.configurar({
    adicionarMoedas:(v)=>{
      const earned=Math.max(0,Math.floor(Number(v)||0));
      campCoins+=earned;
      if(state==='hub')totalCoins+=earned;
      const cd=document.getElementById('coin-display');
      if(cd) cd.innerHTML=`<span class="pixel-inline">${gamePixelIconHtml('coin',18)} ${totalCoins}</span>`;
    },
    adicionarItem:(item,qtd)=>{ globalInventory[item]=(globalInventory[item]||0)+Math.max(0,Number(qtd)||0); },
    notificar:(texto)=>{ if(typeof showInvNotif==='function') showInvNotif(texto); },
    // No meio da luta o contrato cumprido sai na placa das conquistas, na mesma fila; vingança espera a cena da queda.
    placa:(contrato,vinganca)=>AchievementSystem.avisa({name:contrato.nome,category:vinganca?'bosses':'contrato',titulo:vinganca?'VINGANÇA CUMPRIDA':'CONTRATO CUMPRIDO'}),
    salvar:()=>{ if(typeof savePersistentData==='function') savePersistentData(true); },
  });
