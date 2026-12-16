# Estatísticas de acesso da L&G Tecnologia

## Estado da implantação

Em 16/12/2026, a L&G confirmou a avaliação da base legal e autorizou a publicação da medição automática. O painel em produção exibe a API v1.9.1. O site foi publicado pelo commit 2b815b7. A captura do Cloudflare confirma VISITAS_AUTOMATICAS = 1 em produção.

As cinco páginas comerciais enviam uma solicitação por carregamento visível permitido. A página de privacidade permite desativar ou reativar a medição e não registra visitas. O bloqueio no Worker impede o registro, mas o cliente precisa ser pausado para interromper a transmissão. Manter os backups privados fora do Git.

## Teste em produção de 16/12/2026

As capturas do painel mostram que o total do dia passou de 1 para 5 visualizações e de 1 para 2 visitantes estimados. A tabela de horários, disponível desde a atualização, registrou 4 visualizações às 14h de Campo Grande. O aumento confirma o funcionamento da coleta automática. Os dois métodos podem contar a mesma pessoa no dia da transição.

Com o filtro Hoje, o painel exibiu 2,5 visualizações por visitante estimado. Das 5 visualizações, 4 foram na página inicial e 1 em Downloads. O painel classificou 4 como diretas ou desconhecidas e 1 como interna. Todas apareceram em Chrome e Computador / outro.

### Verificações pendentes

- Conferir a exibição de país, estado e cidade quando cada grupo atingir 5 visitantes estimados no mesmo dia e na mesma fonte. As tabelas vazias são compatíveis com a amostra atual e não confirmam o registro geográfico.
- Verificar nos logs do Worker a execução do gatilho das 04h15 UTC (00h15 em Campo Grande). Conferir no D1, apenas por contagens agregadas, se após a limpeza restam chaves de dias anteriores ou métricas e visitas legadas fora da janela de 30 dias.

## Proteção de localidades

O filtro é aplicado no SQL do relatório de visitas antes da soma dos dias. Para cada país, estado ou cidade, o mínimo técnico é de cinco visitantes estimados no mesmo dia por fonte. Cada chave diária contribui somente na primeira localização observada. A tabela site_metricas armazena os novos contadores amostra_paises, amostra_estados e amostra_cidades separadamente. Não há associação desses contadores à chave individual. Dados automáticos antigos sem amostra verificável ficam fora da exibição geográfica. O legado usa a contagem de identificadores distintos por dia.

O filtro limita os dados visíveis no painel e na resposta administrativa. Não elimina as contagens menores do D1. Não se aplica ao histórico separado de downloads. O valor cinco é uma escolha técnica e não garante anonimato. Regiões com baixa audiência podem permanecer ocultas mesmo no filtro mensal.

## Interpretação do painel

- Cada carregamento visível de uma das cinco páginas públicas pode contar uma visualização. Somente a categoria de origem e o caminho permitido são enviados no corpo, com o marcador de protocolo v2. A requisição exclui credenciais e referenciador e não inclui parâmetros, fragmentos ou dados de formulários.
- Para estimar visitantes no mesmo dia, o Worker calcula HMAC-SHA-256 sobre dia local, endereço de rede, categoria do dispositivo e família de navegador. A chave secreta é exclusiva da medição. A estimativa pode agrupar pessoas na mesma rede ou contar uma pessoa várias vezes se mudar a conexão. VPN, bloqueadores e robôs também afetam o resultado.
- O painel usa o horário de Campo Grande. Para 7 e 30 dias, a média é a soma das estimativas diárias dividida pelos dias do filtro, incluindo dias sem dados. Vistas por visitante/dia divide a soma de vistas pela soma dos visitantes diários. A mesma pessoa pode voltar em dias diferentes. Não há identificação de visitantes únicos entre datas.
- As tabelas exibem visualizações, não identidades. O grupo de horários começa na v1.9. As linhas v1.8 continuam disponíveis por até 30 dias com a limpeza ativa. No dia da mudança, os dois métodos podem contar o mesmo visitante em separado.

## Privacidade e critérios de decisão

### Decisões confirmadas pela L&G em 16/12/2026

- Usar as estatísticas exclusivamente para acompanhar a audiência e melhorar os serviços da L&G Tecnologia.
- Restringir a consulta aos administradores da empresa. Não comercializar dados nem compartilhá-los para publicidade. O processamento técnico pelo Cloudflare permanece sujeito à revisão das condições do provedor.
- Manter uma janela de 30 dias para os totais e a opção de desativação no rodapé. As chaves de deduplicação têm prazo menor, até a limpeza diária seguinte. Conferir a execução do agendamento.

### Avaliação técnica preliminar

As visualizações por página permitem avaliar a demanda por conteúdo. Para estimar alcance diário é preciso distinguir repetições. A chave diária reduz a vinculação entre dias, mas envolve processamento de IP. Se bastarem visualizações, dispensar a chave. Não cruzar as métricas com o histórico de downloads.

A distribuição regional atende à análise geográfica geral. Cidade e horário podem expor padrões em grupos pequenos. Recomenda-se iniciar por estado, avaliar se cidade e hora são necessárias e suprimir grupos pequenos antes de exibi-los. A supressão por grupo diário foi implementada para a nova versão.

Quem já viu uma solicitação de aceite pode esperar que a medição continue opcional antes do primeiro envio. O rodapé permite oposição futura, mas pode ser visto depois da primeira requisição. Reavaliar periodicamente transparência, necessidade e base legal.

A preferência do rodapé não exige um identificador. A versão nova remove o UUID anterior da origem atual, mantém recusas anteriores ainda armazenadas e permite desativar envios futuros no navegador. Limpar os dados do site remove a opção. GPC, DNT e falha na leitura do armazenamento interrompem o envio. A escolha é local a cada navegador e origem. Uma recusa posterior não desfaz contagens agregadas.

A nova tabela de chaves contém somente dia e pseudônimo. A tabela de contadores mantém dimensões separadas por dia, sem chave individual. A transação do D1 soma um visitante antes de inserir a chave caso ela ainda não exista. O endereço IP e o agente de usuário completo não são gravados nas novas tabelas. O processamento de IP ainda existe e não equivale a anonimização. A plataforma pode manter logs operacionais próprios. O gatilho diário às 04h15 UTC apaga chaves de datas anteriores e conserva os totais e dados legados dentro de 30 datas locais. Falhas de execução podem estender esse prazo.

### Antes de habilitar

A L&G precisa documentar a base legal e a decisão do responsável. Se considerar legítimo interesse, concluir o teste de balanceamento. Este documento é uma minuta técnica.

1. Definir a decisão comercial que requer cada dimensão, em especial cidade, horário e visitantes por rede. Comparar com apenas visualizações por página ou região. Eliminar as dimensões dispensáveis.
2. Avaliar expectativas de visitantes, impacto da mudança de aceite para medição automática, riscos de grupos pequenos e eventual presença de públicos vulneráveis. Considerar ocultar grupos pequenos ou manter o aceite quando apropriado.
3. Validar identificação do controlador, contato de direitos, transparência antes da primeira coleta, retenção, registros operacionais, contrato e tratamento ou transferência de dados pelo Cloudflare. O rodapé usa o e-mail de suporte já público. Confirmar o canal responsável.
4. Registrar responsável, data, salvaguardas, prazo de revisão e decisão. Se a avaliação não justificar o tratamento sem consentimento, manter o fluxo v1.8.

[LGPD, arts. 6º a 10](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · [Guia da ANPD sobre legítimo interesse](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/copy_of_guia_legitimo_interesse.pdf)

## Procedimento após aprovação

1. Preservar o Worker ativo, seu vínculo DB, configurações e o gatilho. A base privada v1.7.2 continua necessária ao gerador. Comparar qualquer mudança remota posterior à v1.8 antes de substituir o pacote.
2. Rodar `node visitas/gerar.mjs` e `node visitas/testar.mjs` com Node 24 e SQLite em memória. Testar em ambiente separado. Aplicar `visitas/schema.sql` no D1 de teste. O SQL é aditivo, mantém `site_visitas` e cria `site_metricas` e `site_chaves_diarias`. Confirmar o custo de gravações e configurar proteção contra excesso de requisições. Origem não comprova tráfego humano.
3. Conferir a limpeza no teste, os filtros, o login e a permanência dos downloads. Criar o segredo `VISITAS_SECRET` no Worker com 32 bytes aleatórios codificados em hexadecimal. Não reutilizar o segredo dos downloads nem inserir valores no repositório ou no chat. Definir `VISITAS_AUTOMATICAS` como `0`.
4. Após autorização de produção, aplicar o esquema antes de publicar o Worker `backup-cloudflare/leg-downloads-api-v1.9.1.mjs`. Confirmar a execução de `scheduled` no agendamento existente e acesso administrativo. Após aprovação, habilitar a variável em 1 e publicar o cliente na mesma janela de manutenção, conferindo o domínio. Versões antigas em cache podem ter acessos descartados.
5. Validar um acesso controlado, recusa, desativação e painel. Em caso de incidente, retornar a variável para `0`. Isso interrompe gravações automáticas. Desabilite também o envio no navegador se estiver ligado. Para restaurar o aceite, reverter juntos o site e o Worker para a versão anterior e conservar a rotina de expurgo também para as tabelas novas.

## Testes locais realizados

SQLite em memória com simulação da interface D1, sem dados reais. Chrome com requisições interceptadas e dados de exemplo. As cinco páginas foram verificadas em 375 e 1440 px. Nenhuma dessas verificações demonstra uma implantação remota.
