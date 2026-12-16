// Node 24 com SQLite. D1 simulado em memória, sem rede e sem credenciais reais.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import api from '../backup-cloudflare/leg-downloads-api-v1.9.1.mjs';
const db = new DatabaseSync(':memory:');
const sql = readFileSync('visitas/schema.sql','utf8');
db.exec(sql);
db.exec(sql);
db.exec(`CREATE TABLE sessoes_admin(token_hash TEXT, administrador_id INT, revogado_em TEXT, expira_em TEXT);
CREATE TABLE administradores(id INT, email TEXT, ativo INT);
INSERT INTO administradores VALUES(1,'teste@example.invalid',1);`);
const token='a'.repeat(64);
const digest = Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
db.prepare("INSERT INTO sessoes_admin VALUES (?,1,NULL,'2099')").run(digest);
const env = {VISITAS_SECRET:crypto.randomUUID(),VISITAS_AUTOMATICAS:'1',DB:{
  prepare(s) {
    const stmt = db.prepare(s);
    let a=[];
    return {bind(...params){a=params;return this},first:()=>stmt.get(...a),run:()=>stmt.run(...a),all:()=>({results:stmt.all(...a)})};
  },
  batch:list=>list.map(stmt=>stmt.all())
}};
const get = (p,auth=true)=>api.fetch(new Request('https://worker.invalid'+p,{
  headers:auth?{Cookie:'leg_admin_session='+token}:{}
}),env);
const id = 'v2';
async function registrar(body,headers={},cf={country:'BR',region:'Mato Grosso do Sul',city:'Campo Grande'}) {
  const req=new Request('https://worker.invalid/visitas',{method:'POST',body,headers:{
    'CF-Connecting-IP':'192.0.2.1', Origin:'https://legtecnologia.com','User-Agent':'Mobile Chrome/130',...headers}});
  Object.defineProperty(req,'cf',{value:cf});
  return (await api.fetch(req,env)).status;
}
const dados = async (dias=7)=>(await get('/admin/api/visitas?dias='+dias)).json();
assert.equal((await get('/admin/acessos',false)).status,302);
assert.equal((await get('/admin/api/visitas',false)).status,401);
assert.equal((await get('/admin/api/visitas?dias=31')).status,400);
env.VISITAS_AUTOMATICAS='0';
const anterior=crypto.randomUUID()+'|/|1';
assert.equal(await registrar('v2|/|0'),204);
assert.equal(await registrar(anterior,{DNT:'1'}),204);
assert.equal((await dados(1)).vistas,0);
assert.equal(await registrar(anterior),204);
assert.equal(await registrar(anterior),204);
const transicao=await dados(1);
assert.equal(transicao.somaDiaria,1);
assert.equal(transicao.vistas,2);
assert.equal(transicao.horas.length,0);
assert.equal(db.prepare('SELECT COUNT(*) n FROM site_chaves_diarias').get().n,0);
db.exec('DELETE FROM site_visitas'); // somente banco de teste em memória
delete env.VISITAS_AUTOMATICAS;
assert.equal(await registrar(anterior),400);
assert.equal(await registrar('v2|/|0'),204);
env.VISITAS_AUTOMATICAS='1';
const secret=env.VISITAS_SECRET;
delete env.VISITAS_SECRET;
assert.equal(await registrar('v2|/|0'),503);
env.VISITAS_SECRET=secret;
assert.equal((await dados()).vistas,0);
assert.match(await (await get('/admin')).text(),/href="\/admin\/acessos"/);
assert.match(await (await get('/admin/acessos')).text(),/aria-current="page"/);
assert.equal(await registrar(id+'|/|0',{Origin:'https://example.invalid'}),403);
assert.equal(await registrar(id+'|/admin|0'),400);
assert.equal(await registrar(id+'|/?email=privado|0'),400);
assert.equal(await registrar('x'.repeat(250)),413);
for (const h of [{'User-Agent':'Googlebot/1.0'},{DNT:'1'},{'Sec-GPC':'1'}]) assert.equal(await registrar(id+'|/|0',h),204);
assert.equal((await dados()).vistas,0);
for (const p of ['/','/','/downloads.html']) assert.equal(await registrar(id+'|'+p+'|1'),204);
assert.equal(await registrar(crypto.randomUUID()+'|/|2'),400);
assert.equal(await registrar('v2|/|2',{'CF-Connecting-IP':'192.0.2.2'},{}),204);
const d=await dados(1);
assert.equal(d.somaDiaria,2);
assert.equal(d.vistas,4);
assert.equal(d.paginas[0].vistas,3);
assert.equal(d.dispositivos[0].nome,'Celular');
assert.equal(d.navegadores[0].nome,'Chrome');
assert.deepEqual(d.cidades,[]);
assert.equal(d.horas[0].vistas,4);
assert.equal(db.prepare("SELECT COUNT(*) n FROM site_chaves_diarias").get().n,2);
assert.ok(!JSON.stringify(d).includes('192.0.2.'));
const legado=db.prepare("INSERT INTO site_visitas VALUES(date(?,?), 'antigo','/','BR','MS','Campo Grande','Celular','Chrome','Pesquisa',4)");
for (const dia of ['-1 day','-8 days','-30 days']) legado.run(d.fim,dia);
assert.equal((await dados(7)).somaDiaria,3);
assert.equal((await dados(7)).vistas,8);
assert.equal((await dados(30)).vistas,12);
db.prepare("INSERT INTO site_chaves_diarias VALUES(date(?,'-1 day'),'teste')").run(d.fim);
db.prepare("INSERT INTO site_metricas VALUES(date(?,'-30 days'),'diario','vistas',9)").run(d.fim);
await api.scheduled({},env);
assert.equal(db.prepare('SELECT SUM(vistas) AS n FROM site_visitas').get().n,8);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM site_chaves_diarias').get().n,2);
assert.equal(db.prepare("SELECT SUM(total) AS n FROM site_metricas WHERE nome='vistas'").get().n,4);
// Repetições, cidades raras e dias diferentes não podem elevar o grupo até o limite.
for (let i=0;i<6;i++) await registrar('v2|/|0');
for (let i=3;i<=5;i++) await registrar('v2|/|0',{'CF-Connecting-IP':'192.0.2.'+i});
for (const dias of [1,7,30]) {
  const r=await dados(dias);
  for(const grupo of ['cidades','estados','paises']) assert.deepEqual(r[grupo],[]);
  assert.ok(!JSON.stringify(r).includes('Campo Grande'));
}
await registrar('v2|/|0',{'CF-Connecting-IP':'192.0.2.6'});
const elegivel=await dados(1);
assert.equal(elegivel.cidades.length,1);
assert.equal(elegivel.cidades[0].vistas,13);
assert.equal((await dados(30)).cidades[0].vistas,13);
await registrar('v2|/|0',{'CF-Connecting-IP':'192.0.2.7'},{country:'BR',region:'Mato Grosso do Sul',city:'Cidade pequena'});
const recorte=await dados(7);
assert.equal(recorte.paises[0].vistas,14);
assert.equal(recorte.estados[0].vistas,14);
assert.ok(!JSON.stringify(recorte).includes('Cidade pequena'));
const antigo=db.prepare("INSERT INTO site_visitas VALUES(date(?,'-2 days'),?,'/','PT','Regiao','Vila','Celular','Chrome','Pesquisa',9)");
for(let i=1;i<=4;i++) antigo.run(d.fim,String(i));
assert.ok(!JSON.stringify(await dados(7)).includes('Vila'));
antigo.run(d.fim,'5');
assert.equal((await dados(7)).cidades.find(c=>c.nome.startsWith('Vila')).vistas,45);
db.exec('UPDATE sessoes_admin SET revogado_em = CURRENT_TIMESTAMP');
assert.equal((await get('/admin/api/visitas')).status,401);
console.log('OK: autenticação, menu, origem, privacidade, duplicidade, agrupamentos, períodos e limpeza');
db.close();
