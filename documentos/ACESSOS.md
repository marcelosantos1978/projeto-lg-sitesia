# Acessos ao site

## Situação em 16/12/2026

O Worker v1.8.0 foi implantado e a tabela site_visitas foi conferida no D1. O agendamento foi salvo para 04h15 UTC. A primeira limpeza ainda precisa ser verificada nos registros do Worker. A coleta depende da publicação das cinco páginas e da escolha de cada visitante. A captura privada em `backup-cloudflare/previa-acessos.png` usa dados fictícios. As duas rotas de leitura exigem a sessão administrativa do painel de downloads. A seção fica em `Menu administrativo → Acessos ao site`.

## Como interpretar os números

- Hoje, últimos 7 ou 30 dias incluem o dia atual no horário de Campo Grande. Cada carregamento de uma página visível com autorização gera uma visualização. Voltar pelo cache de navegação pode não gerar um novo carregamento.
- Um visitante é um navegador com identificador aleatório distinto no período. O mesmo navegador pode aparecer em várias páginas ou dias. Não some os visitantes dos grupos. Limpar dados, trocar de navegador ou usar outro dispositivo pode resultar em mais de um visitante por pessoa.
- A medição começa após ativação e aceitação. Sem retroatividade. Recusas, bloqueadores, falhas de rede, robôs e identificadores forjados afetam a precisão. Use para acompanhar tendências, não para auditoria ou cobrança.
- A origem é uma categoria do referenciador de cada página. Interno indica navegação no próprio site. A falta de referência aparece como direto ou desconhecido. País, região e cidade vêm de `request.cf` e podem refletir um provedor ou VPN. A categoria de navegador e dispositivo é estimada.
- Para a mesma combinação de dia, navegador, página e origem, o banco conserva os atributos da primeira visualização e incrementa o contador. As tabelas mostram os dez primeiros grupos por visitantes.

## Privacidade

O script funciona apenas em HTTPS nos domínios oficiais. A escolha fica por até 30 dias no armazenamento local. Recusar grava uma preferência sem identificador. Para mudar a decisão, use **Privacidade e estatísticas** no rodapé. A desativação impede novos envios, sem excluir contagens anteriores. GPC ou DNT ativos impedem a medição. O script não pede GPS e não inclui parâmetros de URL, conteúdo de formulários, cookies ou endereço de referência no envio.

A tabela registra o hash do identificador, dia, página, categorias, localização aproximada e contador. Não grava IP, agente de usuário completo, nome, telefone ou e-mail. Isso não abrange registros de rede do provedor nem a funcionalidade independente de downloads. A limpeza depende do agendamento descrito abaixo. Revise os avisos de privacidade e o acesso administrativo antes de ativar.

## Arquivos e validação local

- `docs/js/visitas.js` e `docs/css/footer.css` controlam o aviso e a preferência nas cinco páginas.
- `visitas/schema.sql` cria a tabela isolada no D1. `visitas/api.js` e `visitas/painel.js` estendem o Worker. O gerador incorpora `visitas/navegador.js` como texto para executar apenas no navegador.
- Na raiz, `node visitas/gerar.mjs` gera `backup-cloudflare/leg-downloads-api-v1.8.0.mjs` a partir da cópia local v1.7.2 e confere a assinatura SHA-256 da base. Só o resultado gerado é regravado ao repetir o comando.
- `node visitas/testar.mjs` requer Node 24 com SQLite. Usa dados fictícios em memória. O Node 18 do sistema não possui esse módulo. Nesta máquina a validação usou o runtime Node 24 já instalado com o editor.
- Os testes locais cobriram autenticação e sessão revogada, origem, descarte de parâmetros, filtros, duplicidade, períodos, limpeza e apresentação no Chrome. Não substituem o teste do D1 hospedado.

## Ordem de ativação após aprovação

1. No painel Cloudflare, confira o código e a versão publicada de `leg-downloads-api`, os vínculos de banco e os gatilhos em uso. Preserve a versão ativa para reversão. Se ela divergir da base local, integre as mudanças antes de implantar. Não substitua a base ativa às cegas.
2. Valide o pacote em ambiente de testes com D1 separado e dados fictícios. Aplique `visitas/schema.sql` ao banco vinculado como `DB` e mantenha os vínculos existentes. O coletor público aceita somente POST text/plain nas origens previstas. A validação de origem não impede requisições forjadas. Defina um limite de requisições para `/visitas` conforme tráfego e capacidade do plano.
3. Publique o Worker revisado antes do site. Configure um gatilho Cron diário `15 4 * * *` (UTC) para o manipulador `scheduled` apagar dias anteriores à janela de 30 dias. Verifique as execuções e monitore falhas. A janela de consulta sozinha não apaga registros.
4. Confirme que `/admin/acessos` exige login, que `/admin/api/visitas?dias=7` responde 401 sem sessão e que os downloads e o logout continuam operacionais. Entre no painel com a conta habitual e valide o estado vazio.
5. Após validar o backend, publique o site. Em janela de teste, confirme zero envios antes da escolha e após recusa. Depois aceite, abra duas páginas e confira um visitante e duas vistas no ambiente de teste. Desative no rodapé e confira a interrupção dos envios. Não use dados de clientes.
6. Para reverter, retire a chamada de `visitas.js` do site primeiro, depois restaure a versão anterior do Worker. Preserve a política de limpeza durante a reversão e não remova tabelas de downloads.

## Referências

[Metadados do Cloudflare Worker](https://developers.cloudflare.com/workers/runtime-apis/request/) · [D1 e consultas em lote](https://developers.cloudflare.com/d1/worker-api/d1-database/) · [Agendamento Cron](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
