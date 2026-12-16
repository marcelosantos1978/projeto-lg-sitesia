// Node 24 com SQLite. D1 simulado em memória, sem rede e sem credenciais reais.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import api from '../backup-cloudflare/leg-downloads-api-v1.8.0.mjs';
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
const env = {DB:{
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
const id = crypto.randomUUID();
async function registrar(body,headers={},cf={country:'BR',region:'Mato Grosso do Sul',city:'Campo Grande'}) {
  const req=new Request('https://worker.invalid/visitas',{method:'POST',body,headers:{
    Origin:'https://legtecnologia.com','User-Agent':'Mobile Chrome/130',...headers}});
  Object.defineProperty(req,'cf',{value:cf});
  return (await api.fetch(req,env)).status;
}
const dados = async (dias=7)=>(await get('/admin/api/visitas?dias='+dias)).json();
assert.equal((await get('/admin/acessos',false)).status,302);
assert.equal((await get('/admin/api/visitas',false)).status,401);
assert.equal((await get('/admin/api/visitas?dias=31')).status,400);
assert.equal((await dados()).visitantes,0);
assert.match(await (await get('/admin')).text(),/href="\/admin\/acessos"/);
assert.match(await (await get('/admin/acessos')).text(),/aria-current="page"/);
assert.equal(await registrar(id+'|/|0',{Origin:'https://example.invalid'}),403);
assert.equal(await registrar(id+'|/admin|0'),400);
assert.equal(await registrar(id+'|/?email=privado|0'),400);
assert.equal(await registrar('x'.repeat(250)),413);
for (const h of [{'User-Agent':'Googlebot/1.0'},{DNT:'1'},{'Sec-GPC':'1'}]) assert.equal(await registrar(id+'|/|0',h),204);
assert.equal((await dados()).vistas,0);
for (const p of ['/','/','/downloads.html']) assert.equal(await registrar(id+'|'+p+'|1'),204);
assert.equal(await registrar(crypto.randomUUID()+'|/|2',{},{}),204);
const d=await dados(1);
assert.equal(d.visitantes,2);
assert.equal(d.vistas,4);
assert.equal(d.paginas[0].vistas,3);
assert.equal(d.dispositivos[0].nome,'Celular');
assert.equal(d.navegadores[0].nome,'Chrome');
assert.equal(d.cidades.length,2);
assert.ok(!JSON.stringify(d).includes(id));
const novoDia=db.prepare("INSERT INTO site_visitas SELECT date(dia,?), visitante, pagina,pais,regiao,cidade,dispositivo,navegador,origem,vistas FROM site_visitas WHERE dia=?");
for (const dia of ['-1 day','-8 days','-30 days']) novoDia.run(dia,d.fim);
assert.equal((await dados(7)).visitantes,2);
assert.equal((await dados(7)).vistas,8);
assert.equal((await dados(30)).vistas,12);
await api.scheduled({},env);
assert.equal(db.prepare('SELECT SUM(vistas) AS n FROM site_visitas').get().n,12);
db.exec('UPDATE sessoes_admin SET revogado_em = CURRENT_TIMESTAMP');
assert.equal((await get('/admin/api/visitas')).status,401);
console.log('OK: autenticação, menu, origem, privacidade, duplicidade, agrupamentos, períodos e limpeza');
db.close();
