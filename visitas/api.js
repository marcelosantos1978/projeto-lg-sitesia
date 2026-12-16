// Extensão do Worker L&G. As funções de autenticação e resposta vêm do painel.
const paginasSite = {
  '/': 'Início',
  '/sites-profissionais.html': 'Sites profissionais',
  '/solicitar-atendimento.html': 'Atendimento',
  '/downloads.html': 'Downloads',
  '/downloads/leg-syscheck.html': 'L&G SysCheck'
};
const origensSite = ['Direto / desconhecido','Pesquisa','Social','Outro site','Interno'];
const fusoSite = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Campo_Grande', year:'numeric', month:'2-digit', day:'2-digit'
});
function diaAnterior(dia, quantos) {
  const d = new Date(dia + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - quantos);
  return d.toISOString().slice(0,10);
}

async function receberVisita(request, env) {
  const origem = request.headers.get('Origin');
  if (!['https://legtecnologia.com','https://www.legtecnologia.com'].includes(origem)) {
    return respostaErro('Origem não permitida',403);
  }
  const headers = { 'Access-Control-Allow-Origin': origem, 'Vary':'Origin', 'Cache-Control':'no-store' };
  const fim = status => new Response(null,{status,headers});
  if (request.method !== 'POST') return fim(405);
  const ua = request.headers.get('User-Agent') || '';
  if (!ua || /bot\b|crawler|spider|preview|headless|slurp/i.test(ua) ||
      request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return fim(204);
  if (!/^text\/plain(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return fim(415);
  if (!request.body) return fim(400);
  // Limita inclusive corpos sem Content-Length. O cliente envia só UUID, caminho e categoria.
  const leitor = request.body.getReader();
  let corpo = '';
  const decoder = new TextDecoder();
  for (;;) {
    const {done,value} = await leitor.read();
    if (done) break;
    if (value.length > 128 || (corpo += decoder.decode(value)).length > 128) {
      await leitor.cancel();
      return fim(413);
    }
  }
  const [id,pagina,fonte,...extra] = corpo.split('|');
  if (extra.length || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
      || !Object.hasOwn(paginasSite,pagina) || !/^[0-4]$/.test(fonte)) return fim(400);
  const cf = request.cf || {};
  const local = v => typeof v === 'string' && v.trim() ? v.trim().slice(0,80) : 'Não informado';
  const dispositivo = /ipad|tablet|android(?!.*mobile)/i.test(ua) ? 'Tablet' :
    /mobile|iphone|ipod/i.test(ua) ? 'Celular' : 'Computador / outro';
  const navegador = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' :
    /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' :
    /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Outro';
  try {
    await env.DB.prepare(`INSERT INTO site_visitas
      (dia, visitante, pagina, pais, regiao, cidade, dispositivo, navegador, origem)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(dia, visitante, pagina, origem) DO UPDATE SET vistas = vistas + 1`)
      .bind(fusoSite.format(new Date()),await hashSHA256('site:' + id),pagina,
        local(cf.country),local(cf.region),local(cf.city),dispositivo,navegador,origensSite[fonte]).run();
    return fim(204);
  } catch { return fim(503); }
}

async function limparVisitas(env) {
  const limite = diaAnterior(fusoSite.format(new Date()),29);
  await env.DB.prepare('DELETE FROM site_visitas WHERE dia < ?').bind(limite).run();
}

async function resumoVisitas(env,dias) {
  const fim = fusoSite.format(new Date()), inicio = diaAnterior(fim,dias-1);
  // Apenas nomes e expressões fixos. Nunca interpolar parâmetros da URL em SQL.
  const grupos = {
    diario:'dia', paginas:'pagina', paises:'pais',
    estados:"regiao || ' · ' || pais", cidades:"cidade || ' · ' || regiao || ' · ' || pais",
    dispositivos:'dispositivo', navegadores:'navegador', origens:'origem'
  };
  const totais = 'COUNT(DISTINCT visitante) AS visitantes, COALESCE(SUM(vistas),0) AS vistas';
  const de = ' FROM site_visitas WHERE dia BETWEEN ? AND ?';
  const preparar = sql => env.DB.prepare(sql).bind(inicio,fim);
  const consultas = Object.entries(grupos).map(([nome,coluna]) => preparar(
    'SELECT '+coluna+' AS nome, '+totais+de+' GROUP BY 1 ORDER BY '+
    (nome==='diario' ? 'nome' : 'visitantes DESC, vistas DESC, nome LIMIT 10')));
  const [total,...partes] = await env.DB.batch([preparar('SELECT '+totais+de),...consultas]);
  const dados = {inicio,fim,...total.results[0]};
  Object.keys(grupos).forEach((nome,i) => { dados[nome] = partes[i].results; });
  dados.paginas.forEach(l => {l.nome = paginasSite[l.nome] || 'Outra';});
  const porDia = new Map(dados.diario.map(l=>[l.nome,l]));
  dados.diario = Array.from({length:dias},(_,i)=>{
    const nome=diaAnterior(fim,dias-i-1);
    return porDia.get(nome) || {nome,visitantes:0,vistas:0};
  });
  return dados;
}

async function painelVisitas(request,env,url) {
  const tela = url.pathname === '/admin/acessos';
  if (!(await autenticar(request,env))) {
    return tela ? Response.redirect(url.origin+'/admin/login',302) : respostaErro('Não autorizado',401);
  }
  if (tela) return html(paginaVisitas());
  const dias = Number(url.searchParams.get('dias') || 7);
  if (![1,7,30].includes(dias)) return respostaErro('Período inválido',400);
  return respostaJSON(await resumoVisitas(env,dias));
}
