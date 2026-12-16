# Ponto de retomada em 16/12/2026

**Etapa 3 em revisão.** Foram preparados seis documentos, incluindo este arquivo. O próximo passo é revisar o conteúdo com o responsável. A Etapa 4 ainda depende de aprovação.

## Onde trabalhar

A raiz oficial termina em `Projetos/Projeto-LG-SitesIA` na unidade D. A pasta auxiliar `Projeto L&G Sites IA` contém materiais da empresa. A sessão usada nesta revisão iniciou na pasta auxiliar e direcionou as operações explicitamente ao repositório. Confira a raiz novamente ao retomar.

## Estado observado

- Branch `main`. Último commit local antes da documentação, `003bb04`, alterou apenas o `.gitignore`.
- A referência local `origin/main` apontava para `92218a2`, um commit atrás. O servidor não foi consultado nesta etapa.
- A documentação foi preparada sem commit ou publicação. Verifique o estado atual antes de considerar qualquer envio.
- O último trabalho no site tratou de SEO. A página de atendimento tem canonical e permanece fora do sitemap. Não houve decisão sobre sua inclusão.
- Os backups e o protótipo administrativo permanecem locais. A versão do Worker em produção continua sem confirmação.

## Como retomar

1. Leia [AGENTS.md](../AGENTS.md). Compare `Get-Location` e `git rev-parse --show-toplevel`.
2. Consulte `git --no-optional-locks status -sb` e `git log -2 --oneline`. Se o estado mudou, reconcilie as diferenças com o responsável.
3. Revise o [README](../README.md), o [histórico](HISTORICO-DESENVOLVIMENTO.md) e as [pendências](PENDENCIAS.md).
4. Após aprovação da Etapa 4, siga o [roteiro técnico](DOCUMENTACAO-TECNICA.md). Reserve mudanças no site para a Etapa 5, conforme prioridades aprovadas.

A autorização da Etapa 3 abrange apenas documentação. Commit, push, publicação, instalação e alterações no Cloudflare exigem autorização própria.
