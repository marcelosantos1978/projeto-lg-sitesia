# Arquitetura e validação do site

## Mapa de páginas

Os caminhos abaixo são relativos a `docs/`, raiz prevista da publicação.

| Página | Função | O que conferir após mudanças |
| --- | --- | --- |
| `index.html` | Apresentação, serviços e planos de TI | Menu móvel, imagem principal, links de serviço e rodapé |
| `sites-profissionais.html` | Modelos de sites e oferta comercial | Imagens, chamadas de atendimento e rodapé móvel |
| `solicitar-atendimento.html` | Solicitação de atendimento | Serviço, plano, filtros, CEP e mensagens de validação |
| `downloads.html` | Catálogo de ferramentas | Acesso à página do SysCheck |
| `downloads/leg-syscheck.html` | Galeria e opções EXE e ZIP | Caminhos relativos, teclado e destinos dos links |

## Estilos e imagens

A página inicial carrega `css/variables.css` e `css/style.css` antes dos estilos de seção. Verifique a ordem dos links no HTML e as regras aplicadas no navegador antes de mudar um seletor. `css/responsive.css` reúne ajustes responsivos. A página de sites também possui `sites-profissionais.css` e `sites-refinamento.css` em `css/`.

Na revisão de 16/12/2026, `about.css`, `advantages.css` e `animations.css` estavam vazios e vinculados à página inicial. Localize os estilos efetivos antes de decidir sobre esses arquivos. As imagens ficam em `images/`. Confira a capitalização e os caminhos a partir de páginas em subpastas.

## Fluxos de interação

1. **Atendimento.** `js/script.js` lê os parâmetros `servico` e `plano` da URL. Compare o valor enviado pelo link de origem com a seleção exibida. O script consulta o ViaCEP para preencher o endereço e envia `FormData` por `fetch` ao destino Formspree definido no formulário. A consulta de CEP e o envio dependem da rede.
2. **Galeria.** `js/syscheck-gallery.js` abre a imagem selecionada, permite avançar e voltar com as setas e fecha com Esc. Teste também os botões visíveis.
3. **Downloads.** Os botões apontam para as rotas `/download/syscheck-exe` e `/download/syscheck-zip` do Cloudflare Worker. Os arquivos ficam em `downloads-arquivos/syscheck/`. Uma solicitação registrada pelo Worker não comprova a conclusão da transferência. Acesso direto ao arquivo pode contornar a contagem.
4. **Administração.** O rodapé da página inicial aponta para `/admin` no Worker. O protótipo local ignorado pelo Git é separado desse fluxo. O backup mais recente encontrado é v1.7.2 e o guia local é v1.4. Confirme a versão implantada antes de usar instruções de operação.
5. **Recursos externos.** Google Fonts fornece fontes e o CDNJS distribui Font Awesome. Em caso de falha visual, confira as requisições desses recursos no navegador.

## Publicação e SEO

Consulte o [README](../README.md) para a prévia e a origem prevista no Pages. `CNAME` indica `legtecnologia.com`. `robots.txt` aponta para `sitemap.xml`. Em 16/12/2026 o sitemap publicado tinha quatro entradas. A revisão local inclui as cinco URLs canônicas. Acompanhe a publicação em [P04](PENDENCIAS.md).

## Roteiro de validação local

- Abra as cinco páginas por HTTP. Confira links internos, recursos ausentes e erros no console.
- Compare larguras de 375 e 1440 pixels. Observe rolagem horizontal, menus, imagens e rodapé.
- Acesse atendimento a partir de um serviço e de um plano. Verifique a seleção inicial e os campos obrigatórios sem enviar dados.
- Navegue pela galeria com teclado e mouse. Inspecione os destinos EXE e ZIP antes de acionar qualquer solicitação externa.
- Registre navegador, largura, página, resultado esperado e observado. Separe testes locais de verificações em produção.

## Validação de 16/12/2026

- Chrome 159 em servidor local. As cinco páginas foram medidas em 320, 375, 414, 768, 820, 1024, 1200, 1201, 1280 e 1440 px. Sem transbordamento horizontal ou colisão entre controles do cabeçalho. As capturas da primeira tela em 375 e 1440 px mostraram Poppins e Font Awesome carregados.
- Até 1200 px, o WhatsApp fica junto ao menu para deixar os botões do conteúdo livres. Acima disso, continua flutuante. Confira esse limite em responsive.css e script.js ao ajustar o cabeçalho.
- Foram verificados 24 destinos internos, nove combinações de serviços e planos, filtros de equipamentos, validação de e-mail e navegação na galeria por teclado e botões. Sem erros de JavaScript ou recursos locais ausentes nos testes.
- HTTP e o domínio com www terminaram em https://legtecnologia.com/ com resposta 200. As transferências de arquivos, o painel do Worker, o envio ao Formspree e a consulta real de CEP ficaram fora do teste.
