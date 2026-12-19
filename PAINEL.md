# Painel de conteúdo

## Neste computador

Abra **Abrir painel.cmd** na pasta do projeto. O navegador abre uma sessão local por meio de um endereço de uso único. Deixe a janela do servidor aberta. Para sair, clique em Sair e feche a janela. Para entrar novamente, abra o atalho outra vez.

Em **Nova publicação**, informe título, área, problema, solução e tecnologia. Escolha onde exibir o item. Uma publicação pode aparecer na loja e na galeria ao mesmo tempo. Selecione uma capa JPEG ou PNG de até 2 MB. Para entregar um produto, compacte os arquivos em ZIP de até 20 MB. Só envie conteúdo confiável. A verificação de formato não faz varredura antivírus.

- **Link externo** abre uma página HTTPS. Para apresentar uma assinatura externa, preencha plano e preço mensal.
- **Download gratuito** disponibiliza o ZIP publicamente. Quem tiver acesso ao arquivo pode redistribuí-lo.
- **Pagamento único** exige um valor em reais. Sem configuração comercial o checkout fica desativado.
- **Rascunho** retira do ar inclusive um item já publicado. Excluir move para a lixeira. Restaurar abre o formulário para republicar. A lixeira não apaga os arquivos físicos.

Use Ver site no painel para conferir as alterações. O arquivo index.html aberto diretamente e os pacotes estáticos não consultam o banco. O computador usa a pasta .local, independente do ambiente online. Preserve essa pasta inteira para cópia de segurança. Exportar catálogo gera apenas JSON, sem anexos ou mensagens. Não há sincronização automática com produção. Uma pessoa com acesso à conta Windows e aos arquivos pode abrir o painel local.

## Produção

O site está publicado em https://abimaelborges.dev.br/ no Worker abimael-portfolio. Para editar o site público, entre em https://abimaelborges.dev.br/admin/ com contato@abimaelborges.adv.br e o código recebido por e-mail. Editar conteúdo no painel online não exige Codex, compilação ou implantação. O serviço pode gerar custos de infraestrutura e de processamento de pagamentos.

Configuração de referência para manutenção e recuperação. D1, R2, Access e Turnstile já foram provisionados. Antes de uma nova implantação, preserve as variáveis e os segredos existentes no Worker. O checkout do Mercado Pago permanece desativado.

1. Preparar D1 abimael-cms com schema.sql e R2 abimael-downloads privado. Conferir os bindings DB, FILES e ASSETS de cloudflare.config.ts. Nunca exponha o bucket publicamente.
2. Proteger /admin e todas as subrotas com Cloudflare Access, permitindo somente contato@abimaelborges.adv.br. Configurar ACCESS_ISSUER com a origem HTTPS da equipe sem barra final e ACCESS_AUD com a audiência da aplicação. O Worker verifica o JWT e recusa o acesso por padrão.
3. Criar Turnstile para o domínio. Configurar TURNSTILE_SITE e TURNSTILE_SECRET. Testar o envio em /contato/ e a leitura em Mensagens. Os pedidos ficam no D1 e não geram e-mail. Definir retenção e aviso de privacidade antes de coletar dados reais.
4. Configurar MP_MODE como test, MP_SELLER com o identificador do vendedor e MP_TOKEN de teste. Usar segredos do Worker para as credenciais. Testar Pix e cartão conforme disponibilidade na conta. O redirecionamento usa Checkout Pro. A liberação consulta os pagamentos no servidor pelo identificador do pedido, valida vendedor, ambiente, status, moeda, reembolso e valor. Não há webhook nem envio automático por e-mail. O comprador deve retornar ao site no mesmo navegador com cookies e verificar o pedido em até sete dias da criação. Guardar a URL de retorno. Há nova conferência no download. Definir suporte para perda do cookie antes de aceitar vendas reais. Somente depois de validar o fluxo, configurar credenciais de produção e MP_MODE live.
5. Com Node e npm, instalar com npm ci. Executar npm run build, npm run test:cms, npm test e npm run cloud. O CLI local do projeto gera o pacote da Cloudflare. Publicar o Worker com as configurações de ambiente, em vez de enviar dist isoladamente. Verificar /admin/ sem sessão, acesso autorizado, formulário, sitemap, mídia e compras de teste. Não incluir .local, segredos, bancos ou testes na hospedagem pública.

As credenciais de produção não são distribuídas com o projeto. A versão local não envia dados ao Mercado Pago.

