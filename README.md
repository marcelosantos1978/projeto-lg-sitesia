# L&G Tecnologia

Site institucional da L&G Tecnologia. Apresenta serviços de TI e criação de sites, recebe pedidos de atendimento e oferece a central de downloads do L&G SysCheck.

[Site institucional](https://legtecnologia.com) · [Repositório](https://github.com/marcelosantos1978/projeto-lg-sitesia)

## Prévia local no VS Code

1. Abra a raiz do repositório e localize `docs/index.html`.
2. Com a extensão Live Server disponível, clique com o botão direito no arquivo e escolha **Open with Live Server**.
3. Confira a URL aberta pelo editor. Se o servidor usar a raiz do repositório, a página terá o caminho `/docs/index.html`. Para reproduzir os caminhos da publicação, abra apenas `docs/` em outra janela e sirva `index.html` nessa janela.
4. Verifique a navegação e o layout. Os serviços externos podem receber requisições reais mesmo na prévia. Evite enviar formulários ou acionar downloads durante uma inspeção visual.

O site usa HTML, CSS e JavaScript nativo. A estrutura atual dispensa instalação de pacotes npm e compilação.

## Organização e publicação

A pasta `docs/` contém as páginas, folhas de estilo, scripts, imagens e arquivos distribuídos. A configuração prevista para o GitHub Pages é a branch `main` com origem em `/docs`. O domínio está em `docs/CNAME`. Confirme a origem no painel do Pages antes de qualquer publicação. Um envio à branch de publicação pode atualizar o site.

## Guia do projeto

- [Instruções para o Codex](AGENTS.md)
- [Arquitetura, integrações e validação](documentos/DOCUMENTACAO-TECNICA.md)
- [Histórico de desenvolvimento](documentos/HISTORICO-DESENVOLVIMENTO.md)
- [Pendências e critérios de conclusão](documentos/PENDENCIAS.md)
- [Ponto de retomada](documentos/CONTINUIDADE.md)
