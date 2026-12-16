// Execute a partir da raiz. Não publica nem sobrescreve o Worker de origem.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const ler = caminho => readFileSync(caminho,'utf8');
let worker = ler('backup-cloudflare/leg-downloads-api-v1.7.2.js');
if (createHash('sha256').update(worker).digest('hex') !== 'a756d21f10b44a77b6040cfeab44dfea875a37c5285b8b6ab0e46baac28ddd09') {
  throw Error('Base diferente da revisão testada. Compare a versão do Worker antes de integrar.');
}
function trocar(antes,depois) {
  if (worker.split(antes).length !== 2) throw Error('Ponto de integração ausente ou repetido: '+antes);
  worker=worker.replace(antes,()=>depois);
}
trocar('</nav><div class="sidebar-version">','<a href="/admin/acessos"><span class="menu-symbol">▤</span> Acessos ao site</a></nav><div class="sidebar-version">');
trocar('</style></head><body><header class="system-header">','@media(max-width:700px){.sidebar .menu{flex-wrap:wrap;gap:2px}.sidebar .menu a{padding:9px 7px;white-space:nowrap}}</style></head><body><header class="system-header">');
trocar('API v1.7.1','API v1.8.0');
// O DOM pertence ao navegador. Embale o script como texto antes de enviar ao Worker.
const cliente = JSON.stringify(ler('visitas/navegador.js').trimEnd());
trocar('export default {','const VISITAS_JS = '+cliente+';\n'+ler('visitas/api.js')+'\n'+ler('visitas/painel.js')+`
export default {
  async scheduled(event,env) { await limparVisitas(env); },`);
trocar('const caminho = url.pathname;',`const caminho = url.pathname;
    if (caminho === '/visitas') return receberVisita(request,env);`);
trocar("if (request.method === 'GET' && caminho === '/admin') {",`if (request.method === 'GET' && ['/admin/acessos','/admin/api/visitas'].includes(caminho)) {
        return await painelVisitas(request,env,url);
      }
      if (request.method === 'GET' && caminho === '/admin') {`);
worker = worker.replace(/^\/\* L&G Tecnologia .*?\*\//,'/* L&G Tecnologia - API v1.8.0 - Downloads e acessos */');
const destino = 'backup-cloudflare/leg-downloads-api-v1.8.0.mjs';
writeFileSync(destino,worker);
console.log(destino);
