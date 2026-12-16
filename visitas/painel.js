function paginaVisitas() {
  // Reaproveita o cabeçalho e a navegação do painel, sem carregar seu script de downloads.
  const topo = paginaAdmin().split('<main class="main">')[0]
    .replace(/<title>.*?<\/title>/,'<title>Acessos ao site | L&amp;G</title>')
    .replace('L&amp;G Painel de Downloads','L&amp;G Tecnologia')
    .replace('ADMINISTRAÇÃO E MONITORAMENTO DE DOWNLOADS','ADMINISTRAÇÃO DO SITE')
    .replace('<a class="active" href="#visao-geral">','<a href="/admin#visao-geral">')
    .replace('href="#estatisticas"','href="/admin#estatisticas"')
    .replace('href="#historico"','href="/admin#historico"')
    .replace('<a href="/admin/acessos">','<a class="active" aria-current="page" href="/admin/acessos">')
    .replace('</head>', '<link rel="icon" href="https://legtecnologia.com/images/logo/favicon.png"></head>')
    .replace('</style>', estilosVisitas+'</style>');
  return topo + `<main class="main" id="acessos">
    <header class="topbar"><div class="eyebrow">L&amp;G TECNOLOGIA / AUDIÊNCIA</div>
      <h1>Acessos ao site</h1><p>Visualizações e estimativas diárias de visitantes.</p></header>
    <div class="periodo"><label for="dias-visitas">Período</label>
      <select id="dias-visitas"><option value="1">Hoje</option><option value="7" selected>Últimos 7 dias</option><option value="30">Últimos 30 dias</option></select>
      <button id="atualizar-visitas">Atualizar</button></div>
    <p id="estado-visitas" role="status"></p>
    <div id="resultado-visitas" hidden>
      <div class="numeros">
        <section>Média diária de visitantes<strong id="total-pessoas"></strong></section>
        <section>Visualizações<strong id="total-vistas"></strong></section>
        <section>Vistas por visitante/dia<strong id="media-vistas"></strong></section>
        <section>Estimativa de hoje<strong id="hoje-visitas"></strong></section>
      </div>
      <section><h2>Evolução diária</h2>
        <div class="legenda"><span>Visitantes</span><span>Visualizações</span></div>
        <div id="serie-acessos" tabindex="0" aria-label="Gráfico de acessos por dia"></div>
        <details><summary>Ver números por dia</summary><div id="linhas-dias"></div></details>
      </section>
      <p>Estimativa diária por rede, dispositivo e navegador. Redes compartilhadas podem reduzir a estimativa e trocas de rede podem aumentá-la. A média inclui dias sem registros. Na data da mudança, visitas dos dois métodos podem se sobrepor. As tabelas mostram visualizações por grupo, até 10 itens, exceto horários. Localização aproximada. Países, estados e cidades só incluem dias com pelo menos ${MINIMO_LOCAL} visitantes estimados por localidade. Os totais regionais podem ser menores que o total de visualizações.</p>
      <div id="grupos-visitas"></div>
    </div>
  </main></div><script>(${VISITAS_JS})();</script></body></html>`;
}

const estilosVisitas = `
.menu a{white-space:nowrap}
#acessos{min-width:0;color:#173858}
#acessos p{line-height:1.55;margin:14px 0}
#acessos .topbar p{margin:0}
#acessos .periodo,.legenda{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#acessos select,#acessos button{padding:10px 13px;border:1px solid #cad9e7;border-radius:8px;background:white;color:#123a60;font:inherit}
#acessos button{background:#165e95;color:white;cursor:pointer}
#acessos section{background:white;padding:18px;border:1px solid #dae6ef;border-radius:12px;min-width:0}
#acessos h2{font-size:17px;margin:0 0 12px}
.numeros,#grupos-visitas{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:16px}
.numeros strong{display:block;font-size:30px;color:#134776;margin-top:6px;overflow-wrap:anywhere}
.numeros section:first-child{border-top:3px solid #00887a}
#acessos table{table-layout:fixed;min-width:0;width:100%;border-collapse:collapse}
#acessos th,#acessos td{text-align:right;white-space:normal;overflow-wrap:anywhere;padding:10px 4px;border-bottom:1px solid #e4edf4;font-size:13px}
#acessos th{color:#486784;background:#f5f9fd;text-transform:none;letter-spacing:0}
#acessos th:first-child,#acessos td:first-child{width:46%;text-align:left}
#serie-acessos{display:flex;overflow:auto;gap:6px;padding:14px 0}
#serie-acessos>div{flex:1;min-width:42px;text-align:center}
#serie-acessos>div>div{height:136px;display:flex;align-items:flex-end;justify-content:center;gap:3px;margin:5px 0;border-bottom:1px solid #dce7ef}
#serie-acessos i,.legenda span:before{display:inline-block;width:12px;border-radius:3px 3px 0 0;background:#00887a}
.legenda span:before{content:'';height:12px;margin-right:6px}
#serie-acessos i+i,.legenda span+span:before{background:#2876be}
#acessos summary{cursor:pointer;color:#145588}
@media(min-width:1150px){.numeros{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:980px){#grupos-visitas{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.sidebar .menu{flex-wrap:wrap;gap:2px}.sidebar .menu a{padding:9px 7px}#acessos section{padding:12px}.numeros{gap:8px}.numeros strong{font-size:24px}#acessos td,#acessos th{font-size:12px}}
`;
