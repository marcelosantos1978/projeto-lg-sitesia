(() => {
  'use strict';
  if (location.protocol !== 'https:' || !['legtecnologia.com','www.legtecnologia.com'].includes(location.hostname)) return;
  const pagina = location.pathname === '/index.html' ? '/' : location.pathname;
  if (!['/', '/sites-profissionais.html', '/solicitar-atendimento.html', '/downloads.html',
        '/downloads/leg-syscheck.html'].includes(pagina)) return;
  const anterior = 'leg.estatisticas.v1';
  const recusa = 'leg.estatisticas.desativadas';
  const bloqueado = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const rodape = document.querySelector('footer');
  if (!rodape) return;
  const coletaAtiva = false; // Ativar somente em uma publicação aprovada.
  let contado = false;
  const area = document.createElement('details');
  area.className = 'leg-privacidade';
  area.innerHTML = `<summary>Privacidade e estatísticas</summary>
    <p>A L&amp;G Tecnologia pausou as estatísticas de visitas. Esta página não envia novas visualizações.
    Quando a medição está ativa, o Cloudflare conta visualizações por dia, hora, página, origem geral,
    dispositivo, navegador e localização aproximada da rede. Não solicitamos GPS.</p>
    <p>Para estimar visitantes, o servidor usa o IP, o tipo de dispositivo e a família do navegador
    para criar um código que muda diariamente. A tabela de estatísticas não guarda o IP.
    Uma rotina diária remove códigos de dias anteriores e mantém os totais por 30 dias.
    Os registros anteriores seguem até o vencimento. A contagem de downloads é separada.</p>
    <p>Você pode registrar sua recusa para uma eventual retomada da coleta. A recusa fica salva até ser alterada
    ou até a limpeza dos dados do site e vale para os próximos acessos.
    Contato para dúvidas ou exercício de direitos:
    <a href="mailto:suporte@legtecnologia.com">suporte@legtecnologia.com</a>.</p>
    <p role="status"></p><button type="button"></button>`;
  const resumo = document.createElement('p');
  resumo.className = 'leg-resumo';
  resumo.textContent = 'Usamos estatísticas automáticas de acesso. Consulte ou desative abaixo.';
  rodape.append(resumo,area);
  const estado = area.querySelector('[role=status]');
  const botao = area.querySelector('button');

  function opcao() {
    try {
      const legado = localStorage.getItem(anterior);
      if (legado !== null) {
        // Honra inclusive uma recusa antiga vencida. Descarta o UUID da versão anterior.
        if (!JSON.parse(legado)?.id) localStorage.setItem(recusa,'1');
        localStorage.removeItem(anterior);
      }
      return localStorage.getItem(recusa) === '1' ? 'recusado' : 'permitido';
    } catch { return 'indisponivel'; }
  }

  function atualizar() {
    const escolha = opcao();
    const desligado = escolha === 'recusado';
    botao.hidden = bloqueado || escolha === 'indisponivel';
    resumo.hidden = !coletaAtiva || botao.hidden || desligado;
    estado.textContent = bloqueado ? 'Estatísticas bloqueadas pela preferência do navegador.' :
      escolha === 'indisponivel' ? 'Armazenamento indisponível. Coleta desativada.' :
      desligado ? 'Estatísticas desativadas neste navegador.' : coletaAtiva ? 'Estatísticas automáticas habilitadas.' : 'Coleta de visitas pausada no site.';
    botao.textContent = desligado ? 'Remover minha recusa' : 'Recusar estatísticas';
  }
  botao.onclick = () => {
    try {
      if (opcao() === 'recusado') localStorage.removeItem(recusa);
      else localStorage.setItem(recusa,'1');
    } catch { estado.textContent='Não foi possível salvar a preferência.'; return; }
    atualizar();
    registrar();
  };
  function origem() {
    if (!document.referrer) return 0;
    const host = new URL(document.referrer).hostname;
    if (/^(www\.)?legtecnologia\.com$/.test(host)) return 4;
    if (/(^|\.)(google\.com(\.br)?|bing\.com|duckduckgo\.com|yahoo\.com)$/.test(host)) return 1;
    if (/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|whatsapp\.com|t\.co|youtube\.com)$/.test(host)) return 2;
    return 3;
  }
  function registrar() {
    if (!coletaAtiva || contado || bloqueado || document.visibilityState !== 'visible' || document.prerendering) return;
    if (opcao() !== 'permitido') return;
    contado = true;
    fetch('https://leg-downloads-api.marcelo-cgr.workers.dev/visitas', {
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
      body:['v2',pagina,origem()].join('|')
    }).catch(()=>{});
  }
  window.addEventListener('storage',atualizar);
  window.addEventListener('pageshow',atualizar);
  document.addEventListener('visibilitychange',registrar);
  document.addEventListener('prerenderingchange',registrar);
  atualizar();
  registrar();
})();
