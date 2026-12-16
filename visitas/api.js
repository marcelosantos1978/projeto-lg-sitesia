// Extensão do Worker L&G. As funções de autenticação e resposta vêm do painel.
const MINIMO_LOCAL = 5;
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
  // Limita inclusive corpos sem Content-Length. O cliente envia só versão, caminho e categoria.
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
  const [versao,pagina,fonte,...extra] = corpo.split('|');
  const legado = env.VISITAS_AUTOMATICAS === '0' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(versao);
  if (extra.length || (!legado && versao !== 'v2')
      || !Object.hasOwn(paginasSite,pagina) || !/^[0-4]$/.test(fonte)) return fim(400);
  const cf = request.cf || {};
  const local = v => typeof v === 'string' && v.trim() ? v.trim().slice(0,80) : 'Não informado';
  const dispositivo = /ipad|tablet|android(?!.*mobile)/i.test(ua) ? 'Tablet' :
    /mobile|iphone|ipod/i.test(ua) ? 'Celular' : 'Computador / outro';
  const navegador = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' :
    /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' :
    /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Outro';
  // Modo 0: conserva apenas o envio com aceite do cliente anterior.
  if (legado) {
    try {
      await env.DB.prepare(`INSERT INTO site_visitas
        (dia, visitante, pagina, pais, regiao, cidade, dispositivo, navegador, origem)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(dia, visitante, pagina, origem) DO UPDATE SET vistas = vistas + 1`)
        .bind(fusoSite.format(new Date()),await hashSHA256('site:' + versao),pagina,
          local(cf.country),local(cf.region),local(cf.city),dispositivo,navegador,origensSite[fonte]).run();
      return fim(204);
    } catch { return fim(503); }
  }
  if (env.VISITAS_AUTOMATICAS !== '1') return fim(204);
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !env.VISITAS_SECRET || env.VISITAS_SECRET.length < 32) return fim(503);
  try {
    const agora = new Date();
    const dia = fusoSite.format(agora);
    const hora = horaSite.format(agora) + 'h';
    const token = await chaveDiaria(env.VISITAS_SECRET,dia,ip,dispositivo,navegador);
    const db = env.DB;
    // batch é transacional. A contagem consulta a chave antes de inseri-la.
    // Nunca persista a chave junto de página, horário ou local.
    const incrementar = ' ON CONFLICT(dia,grupo,nome) DO UPDATE SET total=total+1';
    const unico = db.prepare(`INSERT INTO site_metricas (dia,grupo,nome,total)
      SELECT ?, 'diario', 'visitantes', 1
      WHERE NOT EXISTS (SELECT 1 FROM site_chaves_diarias WHERE dia=? AND chave=?)` + incrementar)
      .bind(dia,dia,token);
    const lembrar = db.prepare('INSERT OR IGNORE INTO site_chaves_diarias(dia,chave) VALUES (?,?)')
      .bind(dia,token);
    const pais=local(cf.country), estado=local(cf.region)+' · '+pais;
    const campos = {
      diario:'vistas', paginas:pagina, paises:pais, estados:estado,
      cidades:local(cf.city)+' · '+estado, dispositivos:dispositivo,
      navegadores:navegador, origens:origensSite[fonte], horas:hora
    };
    // Atribui cada chave diária somente ao primeiro local. A chave nunca acompanha o local.
    const locais = ['paises','estados','cidades'];
    const amostras = db.prepare(`INSERT INTO site_metricas (dia,grupo,nome,total)
      SELECT ?,column1,column2,1 FROM (VALUES (?,?),(?,?),(?,?))
      WHERE NOT EXISTS (SELECT 1 FROM site_chaves_diarias WHERE dia=? AND chave=?)` + incrementar)
      .bind(dia,...locais.flatMap(g=>['amostra_'+g,campos[g]]),dia,token);
    const valores=Object.entries(campos);
    const adicionar = db.prepare('INSERT INTO site_metricas (dia,grupo,nome,total) VALUES '+
      valores.map(()=>'(?,?,?,1)').join(',')+incrementar)
      .bind(...valores.flatMap(([grupo,nome])=>[dia,grupo,nome]));
    await db.batch([unico,amostras,lembrar,adicionar]);
    return fim(204);
  } catch { return fim(503); }
}

const horaSite = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Campo_Grande',hour:'2-digit',hourCycle:'h23'});
async function chaveDiaria(segredo,dia,ip,dispositivo,navegador) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(segredo),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const entrada = JSON.stringify([dia,ip,dispositivo,navegador]);
  return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(entrada)));
}

async function limparVisitas(env) {
  const hoje=fusoSite.format(new Date()), limite=diaAnterior(hoje,29);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM site_chaves_diarias WHERE dia < ?').bind(hoje),
    env.DB.prepare('DELETE FROM site_metricas WHERE dia < ?').bind(limite),
    env.DB.prepare('DELETE FROM site_visitas WHERE dia < ?').bind(limite)
  ]);
}

async function resumoVisitas(env,dias) {
  const fim = fusoSite.format(new Date()), inicio = diaAnterior(fim,dias-1);
  const preparar = sql => env.DB.prepare(sql).bind(inicio,fim,inicio,fim);
  // A tabela da v1.8 continua legível até expirar. Só nomes fixos entram em SQL.
  const grupos = {
    paginas:'pagina', paises:'pais', estados:"regiao || ' · ' || pais",
    cidades:"cidade || ' · ' || regiao || ' · ' || pais",
    dispositivos:'dispositivo', navegadores:'navegador', origens:'origem'
  };
  const consultas = Object.entries(grupos).map(([grupo,coluna]) => {
    // Aplica o piso por dia em cada fonte antes de juntar e ordenar.
    // Contagens antigas sem amostra verificável ficam de fora.
    const localidade = ['paises','estados','cidades'].includes(grupo);
    const filtro = localidade ? ` AND EXISTS (
      SELECT 1 FROM site_metricas a WHERE a.dia=m.dia AND a.grupo='amostra_${grupo}'
      AND a.nome=m.nome AND a.total >= ${MINIMO_LOCAL})` : '';
    const legado = localidade ? ' GROUP BY dia,1 HAVING COUNT(DISTINCT visitante) >= '+MINIMO_LOCAL : '';
    return preparar(`SELECT nome,SUM(n) AS vistas FROM (
      SELECT m.nome,m.total AS n FROM site_metricas m
      WHERE m.grupo='${grupo}' AND m.dia BETWEEN ? AND ?${filtro}
      UNION ALL SELECT ${coluna},${localidade ? 'SUM(vistas)' : 'vistas'}
      FROM site_visitas WHERE dia BETWEEN ? AND ?${legado}
    ) GROUP BY nome ORDER BY vistas DESC,nome LIMIT 10`);
  });
  const diario = preparar(`SELECT dia AS nome,SUM(v) AS visitantes,SUM(n) AS vistas FROM (
    SELECT dia, CASE WHEN nome='visitantes' THEN total ELSE 0 END AS v,
      CASE WHEN nome='vistas' THEN total ELSE 0 END AS n
      FROM site_metricas WHERE grupo='diario' AND dia BETWEEN ? AND ?
    UNION ALL SELECT dia,COUNT(DISTINCT visitante),SUM(vistas)
      FROM site_visitas WHERE dia BETWEEN ? AND ? GROUP BY dia
  ) GROUP BY dia`);
  const horas = env.DB.prepare(`SELECT nome,SUM(total) AS vistas FROM site_metricas
    WHERE grupo='horas' AND dia BETWEEN ? AND ? GROUP BY nome ORDER BY nome`).bind(inicio,fim);
  const [serie,horarios,...partes]=await env.DB.batch([diario,horas,...consultas]);
  const dados={inicio,fim,horas:horarios.results};
  Object.keys(grupos).forEach((nome,i)=>{dados[nome]=partes[i].results;});
  dados.paginas.forEach(l=>{l.nome=paginasSite[l.nome] || 'Outra';});
  const porDia=new Map(serie.results.map(l=>[l.nome,l]));
  dados.diario=Array.from({length:dias},(_,i)=>{
    const nome=diaAnterior(fim,dias-i-1);
    return porDia.get(nome) || {nome,visitantes:0,vistas:0};
  });
  dados.vistas=dados.diario.reduce((n,l)=>n+l.vistas,0);
  dados.somaDiaria=dados.diario.reduce((n,l)=>n+l.visitantes,0);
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
