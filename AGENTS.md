# Instruções para trabalhar no site da L&G Tecnologia

Responda em português brasileiro. Antes de editar, compare o diretório da sessão com a saída de `git rev-parse --show-toplevel` e confira o endereço de `origin` no [README](README.md). A pasta de materiais da empresa é separada do repositório. Se a sessão estiver em outra pasta, informe a diferença e confirme o destino de cada operação.

## Início de sessão

1. Leia [Continuidade](documentos/CONTINUIDADE.md) e [Pendências](documentos/PENDENCIAS.md).
2. Consulte `git --no-optional-locks status -sb` e `git log -1 --oneline`. Preserve alterações existentes. A referência local `origin/main` pode estar desatualizada.
3. Confirme o escopo autorizado. Apresente os resultados e aguarde aprovação entre etapas.

## Alterações e validação

- Preserve a identidade visual, as funções existentes e a organização dos arquivos. Consulte o [mapa técnico](documentos/DOCUMENTACAO-TECNICA.md) antes de alterar estilos compartilhados.
- Trate `docs/` como conteúdo público. Mantenha a documentação de projeto na raiz e em `documentos/`. Não registre segredos, credenciais ou dados de clientes.
- Mantenha `backup-cloudflare/` e `docs/admin-downloads/` fora do versionamento. Não force sua inclusão. O segundo diretório pode ser servido localmente mesmo sendo ignorado pelo Git.
- Peça autorização antes de excluir arquivos, instalar dependências, alterar o Cloudflare, criar commits, enviar ao remoto ou publicar. A aprovação para uma operação não implica aprovação para as demais.
- Use dados fictícios em testes. Combine previamente envios reais de formulários ou solicitações que gerem registros externos.
- Revise o estado do Git e os arquivos novos. Informe o que mudou, o que foi validado e o que falta. Quando autorizado, atualize a continuidade e as pendências sem presumir o hash de um commit futuro.
