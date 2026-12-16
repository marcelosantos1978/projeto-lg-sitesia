function iniciarVisitas() {
  const el = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('pt-BR');
  const data = iso => iso.split('-').reverse().join('/');
  const texto = (tag,valor) => {
    const no = document.createElement(tag);
    no.textContent = valor;
    return no;
  };
  const grupos = {paginas:'Páginas',origens:'Origem das visualizações',cidades:'Cidades',estados:'Estados e regiões',
    paises:'Países',dispositivos:'Dispositivos',navegadores:'Navegadores',horas:'Hora do dia (desde a atualização)'};
  function ranking(titulo,linhas) {
    const painel = document.createElement('section');
    painel.append(texto('h2',titulo));
    if (!linhas.length) { painel.append(texto('p','Sem registros no período.')); return painel; }
    const tabela = document.createElement('table');
    const cab = tabela.createTHead().insertRow();
    const diaria = linhas[0].visitantes !== undefined;
    for (const nome of (diaria ? ['Dia','Estimativa','Vistas'] : ['Grupo','Vistas'])) cab.append(texto('th',nome));
    const corpo = tabela.createTBody();
    for (const l of linhas) {
      const tr = corpo.insertRow();
      tr.insertCell().textContent = l.nome;
      if (diaria) tr.insertCell().textContent = fmt(l.visitantes);
      tr.insertCell().textContent = fmt(l.vistas);
    }
    painel.append(tabela);
    return painel;
  }
  function exibir(d) {
    el('total-pessoas').textContent = (d.somaDiaria/d.diario.length).toLocaleString('pt-BR',{maximumFractionDigits:1});
    el('total-vistas').textContent = fmt(d.vistas);
    el('media-vistas').textContent = d.somaDiaria ? (d.vistas/d.somaDiaria).toLocaleString('pt-BR',{maximumFractionDigits:1}) : '—';
    el('hoje-visitas').textContent = fmt(d.diario.at(-1).visitantes);
    const barras = el('serie-acessos');
    barras.replaceChildren();
    const max = Math.max(1,...d.diario.map(l=>l.vistas));
    for (const l of d.diario) {
      const coluna = document.createElement('div');
      const rotulo = data(l.nome)+' • '+fmt(l.visitantes)+' visitantes, '+fmt(l.vistas)+' visualizações';
      coluna.title = rotulo;
      coluna.setAttribute('role','img');
      coluna.setAttribute('aria-label',rotulo);
      const dupla = document.createElement('div');
      for (const n of [l.visitantes,l.vistas]) {
        const barra = document.createElement('i');
        barra.style.height = (n ? Math.max(2,100*n/max) : 0)+'%';
        dupla.append(barra);
      }
      coluna.append(texto('small',fmt(l.visitantes)),dupla,texto('small',data(l.nome).slice(0,5)));
      barras.append(coluna);
    }
    requestAnimationFrame(()=>{ barras.scrollLeft = barras.scrollWidth; });
    el('linhas-dias').replaceChildren(ranking('Por data',d.diario.map(l=>({...l,nome:data(l.nome)})).reverse()));
    el('grupos-visitas').replaceChildren(...Object.entries(grupos).map(([k,t])=>ranking(t,d[k])));
    el('estado-visitas').textContent = data(d.inicio)+' a '+data(d.fim)+' · Horário de Campo Grande'+
      (d.vistas ? '' : ' · Ainda não há acessos registrados neste período.');
    el('resultado-visitas').hidden = false;
  }
  async function atualizar() {
    const filtro = el('dias-visitas'), botao = el('atualizar-visitas');
    filtro.disabled = botao.disabled = true;
    el('estado-visitas').textContent = 'Consultando acessos…';
    el('resultado-visitas').hidden = true;
    try {
      const r = await fetch('/admin/api/visitas?dias='+filtro.value,{cache:'no-store'});
      if (r.status === 401) return location.replace('/admin/login');
      if (!r.ok) throw Error();
      exibir(await r.json());
    } catch {
      el('estado-visitas').textContent = 'Não foi possível consultar os acessos. Verifique a configuração do banco e tente novamente.';
    } finally { filtro.disabled = botao.disabled = false; }
  }
  el('dias-visitas').onchange = atualizar;
  el('atualizar-visitas').onclick = atualizar;
  el('sair').onclick = async () => {
    try {
      const r = await fetch('/admin/api/logout',{method:'POST'});
      if (!r.ok) throw Error();
      location.replace('/admin/login');
    } catch { el('estado-visitas').textContent='Falha ao encerrar a sessão. Tente novamente.'; }
  };
  atualizar();
}
