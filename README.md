# Abimael Borges · Portfólio e loja

[Site público](https://abimaelborges.dev.br/) desenvolvido em JavaScript, com páginas renderizadas no servidor, animações em Three.js e painel para gerenciar projetos, produtos e mensagens.

## Executar localmente

Use Node.js 24 e npm na raiz do projeto.

```sh
npm ci
npm run build
npm start
```

Acesse http://127.0.0.1:8789/ para visualizar o site. No Windows, o servidor abre o painel no navegador com um link de uso único. Após a primeira compilação, também é possível usar o atalho **Abrir painel.cmd**.

O catálogo inicial está em `src/content.cjs`. O ambiente local usa SQLite e arquivos em `.local/`. O conteúdo cadastrado online permanece no D1 e no R2 da Cloudflare.

## Verificações

Com o Google Chrome instalado, execute `npm test` para conferir o HTML e os metadados, `npm run test:cms` para testar o painel e a entrega simulada de compras e `node review/motion.cjs` para verificar a animação.

## Hospedagem

Execute `npm run cloud` depois de `npm run build` para compilar o Worker. A pasta `dist/` contém apenas a versão estática. A aplicação completa depende dos recursos e variáveis descritos no [manual do painel](PAINEL.md). Mantenha as credenciais no ambiente de execução e fora do repositório.
