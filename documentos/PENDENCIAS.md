# Pendências

Registro de 16/12/2026. A prioridade orienta a sequência de revisão. A execução depende de aprovação por etapa.

| ID | Prioridade | Atividade | Situação e dependência | Critério de conclusão |
| --- | --- | --- | --- | --- |
| P01 | Alta | Confirmar a raiz da sessão | Aberta. A sessão atual usa a pasta auxiliar | Diretório da sessão e raiz Git apontam para o repositório oficial |
| P02 | Alta | Revisar os seis documentos | Aguarda revisão do responsável | Conteúdo aprovado e decisão sobre versionamento registrada |
| P03 | Alta | Validar as cinco páginas | Aguarda autorização da Etapa 4 | [Roteiro local](DOCUMENTACAO-TECNICA.md) executado com resultados por página e largura |
| P04 | Média | Decidir a indexação de atendimento | Aguarda decisão editorial | Decisão registrada e coerência entre canonical, sitemap e política de indexação conferida |
| P05 | Alta | Conferir o Worker e o guia de operação | Depende de acesso autorizado ao Cloudflare | Versão ativa confirmada e diferenças em relação ao guia v1.4 e backup v1.7.2 documentadas sem segredos |
| P06 | Média | Conferir publicação e downloads | Depende de validação externa autorizada | Origem do Pages, HTTPS, domínio com e sem www, rotas EXE e ZIP e limites da contagem registrados |
| P07 | Média | Validar formulário e CEP | Depende de autorização para testes externos | Resultados de consulta, envio e falha registrados com dados fictícios |
| P08 | Baixa | Revisar CSS vazio e imagens alternativas | Após P03 | Referências mapeadas e decisão de manutenção registrada antes de qualquer exclusão |
| P09 | Média | Decidir envio ao GitHub | Aguarda aprovação específica | Commits pendentes revisados e decisão registrada antes de qualquer push |

## Itens já resolvidos

O commit `003bb04` registra as regras do `.gitignore`. A verificação local confirmou dez arquivos de backup e um protótipo ignorados.
