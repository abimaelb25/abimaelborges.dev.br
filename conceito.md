# Abimael Borges — primeira direção visual

Abra index.html no navegador. As fontes, imagens e a animação estão incluídas. Para editar a geometria, altere sculpture.js e execute npm ci e npm run build no projeto original.

## Identidade

O monograma ab. e o ponto final laranja ligam a assinatura do cabeçalho aos títulos. O fundo marfim (#F8F8F3) e o texto quase preto (#191917) deixam o laranja (#FF501D) para os pequenos destaques e a escultura. A família Manrope dá peso ao nome. As legendas monoespaçadas fazem referência ao código.

## O que veio das referências

- [Alisson Lima](https://www.alissonlimadev.com/) inspirou a identificação técnica em fonte monoespaçada.
- [José Guilherme](https://jgbpedro.github.io/) inspirou o destaque do nome e a passagem direta para os trabalhos.
- [Thainan Prado](https://thainanprado.com.br/) orientou a apresentação de serviços com acesso ao orçamento.
- [Rhuan Bello](https://www.rhuanbello.com/) inspirou a introdução curta em duas colunas.
- [Van Holtz](https://vanholtz.co/) inspirou a escala da tipografia e o uso de uma cor dominante.
- [Ian Dunkerley](https://ian.dunkerley.dev/) inspirou a presença de um objeto tridimensional junto ao texto.
- [Keita Yamada](https://p5aholic.me/) inspirou o espaço livre ao redor da arte generativa.
- [Sharlee](https://itssharl.ee/) inspirou as formas orgânicas e a navegação curta.

## Antes de publicar

1. Validar o título profissional, a descrição dos serviços e o canal de contato. Hoje os pedidos seguem para o LinkedIn.
2. Confirmar os produtos e substituir os exemplos de plugin e skill. As demais entradas levam às páginas públicas.
3. Definir preços, licenças, pagamento e entrega conforme o tipo de produto. Esta demonstração não processa pedidos.
4. Publicar o conteúdo da pasta dist na raiz do domínio abimaelborges.dev.br. A hospedagem deve servir index.html em cada diretório.

## Segundo plano

A onda de pontos, o brilho pêssego e as pequenas cruzes acompanham a navegação. As formas alternam automaticamente a cada cinco segundos, sem controles visíveis. A preferência de movimento reduzido é respeitada. A lógica está em backdrop.js e é incluída em assets/sculpture.js pelo comando npm run build.


## Páginas e manutenção

- A versão local usa links explícitos para index.html. A pasta dist usa URLs de diretório para publicação. A pasta de código e os testes ficam fora do pacote público.
- Edite src/home.html para a abertura, src/content.cjs para projetos, preços e serviços e src/build.cjs para textos das páginas internas, HTML compartilhado e JSON-LD. Execute npm run build. O gerador sobrescreve os arquivos HTML de saída.
- Execute npm test com Chrome instalado para testar sem JavaScript, conferir links e metadados, exercitar o menu e os filtros e regenerar a imagem de compartilhamento.
- Antes de publicar, confira os preços nos links oficiais e remova ofertas desatualizadas. Os valores mensais são estáticos. Os exemplos de plugins e skills não geram ofertas.
- Depois da publicação, verifique HTTPS, respostas HTTP, redirecionamentos para a URL canônica e acesso dos rastreadores no servidor. Valide páginas representativas no Rich Results Test e no Schema Markup Validator. Envie https://abimaelborges.dev.br/sitemap.xml pelo Google Search Console e Bing Webmaster Tools e acompanhe indexação e Core Web Vitals. O arquivo robots.txt não restringe nenhum rastreador.
