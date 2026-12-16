// Medição opcional. Não envia formulários, URLs completas ou dados antes da aceitação.
(() => {
  'use strict';
  if (location.protocol !== 'https:' || !['legtecnologia.com','www.legtecnologia.com'].includes(location.hostname)) return;
  const pagina = location.pathname === '/index.html' ? '/' : location.pathname;
  if (!['/', '/sites-profissionais.html', '/solicitar-atendimento.html', '/downloads.html',
        '/downloads/leg-syscheck.html'].includes(pagina)) return;
  const chave = 'leg.estatisticas.v1';
  const bloqueado = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const rodape = document.querySelector('footer');
  if (!rodape || !window.crypto?.randomUUID) return;
  const preferencias = document.createElement('button');
  preferencias.type = 'button';
  preferencias.className = 'leg-preferencias';
  preferencias.textContent = 'Privacidade e estatísticas';
  rodape.append(preferencias);
  const aviso = document.createElement('section');
  aviso.hidden = true;
  aviso.className = 'leg-aviso';
  aviso.setAttribute('aria-labelledby','leg-aviso-titulo');
  aviso.innerHTML = `<strong id="leg-aviso-titulo">Estatísticas de acesso</strong>
    <p>Podemos contar suas visitas por 30 dias? Usamos um identificador aleatório neste navegador e registramos página, dia, origem geral, dispositivo, navegador e localização aproximada pela rede via Cloudflare. Não pedimos GPS. A escolha pode ser alterada no rodapé.</p>
    <div><button type="button">Recusar</button><button type="button">Aceitar</button></div>`;
  document.body.append(aviso);
  const [recusar,aceitar] = aviso.querySelectorAll('button');
  let contado = false;
  function ler() {
    try {
      const v = JSON.parse(localStorage.getItem(chave));
      return v && v.ate > Date.now() && typeof v.id === 'string' ? v : null;
    } catch { return null; }
  }
  function origem() {
    if (!document.referrer) return 0;
    const host = new URL(document.referrer).hostname;
    if (/^(www\.)?legtecnologia\.com$/.test(host)) return 4;
    if (/(^|\.)(google\.com(\.br)?|bing\.com|duckduckgo\.com|yahoo\.com)$/.test(host)) return 1;
    if (/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|whatsapp\.com|t\.co|youtube\.com)$/.test(host)) return 2;
    return 3;
  }
  function registrar() {
    if (contado || bloqueado || document.visibilityState !== 'visible' || document.prerendering) return;
    const opcao = ler();
    if (!opcao?.id) return;
    contado = true;
    fetch('https://leg-downloads-api.marcelo-cgr.workers.dev/visitas', {
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
      body:[opcao.id,pagina,origem()].join('|')
    }).catch(()=>{}); // Falhas da medição não interferem na página.
  }
  function escolher(sim) {
    const id = sim ? ler()?.id || crypto.randomUUID() : '';
    try {
      localStorage.setItem(chave, JSON.stringify({id,ate:Date.now()+30*86400000}));
    } catch { aviso.hidden=true; return; }
    aviso.hidden=true;
    if (preferencias.getBoundingClientRect().top < innerHeight) preferencias.focus({preventScroll:true});
    if (sim) registrar();
  }
  recusar.onclick=()=>escolher(false);
  aceitar.onclick=()=>escolher(true);
  preferencias.onclick=()=>{
    aviso.hidden=false;
    if (bloqueado) {
      aviso.querySelector('p').textContent='Seu navegador pediu para não participar das estatísticas. Nenhum acesso é enviado.';
      aceitar.hidden=true;
      recusar.textContent='Fechar';
    } else {
      recusar.textContent=ler()?.id ? 'Desativar' : 'Recusar';
      aceitar.textContent=ler()?.id ? 'Manter ativadas' : 'Aceitar';
    }
    recusar.focus();
  };
  aviso.addEventListener('keydown',e=>{
    if (e.key==='Escape') { aviso.hidden=true; preferencias.focus(); }
  });
  document.addEventListener('visibilitychange',registrar);
  window.addEventListener('storage',e=>{if(e.key===chave && ler()) aviso.hidden=true;});
  if (!bloqueado && !ler()) aviso.hidden=false;
  registrar();
})();
