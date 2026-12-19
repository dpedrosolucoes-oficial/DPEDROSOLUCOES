# Auditoria técnica do repositório — Website D.PEDRO SOLUÇÕES

**Data da auditoria:** 19/12/2026  
**Branch desta documentação:** `docs/auditoria-tecnica-2026-12`  
**Estado:** levantamento estrutural inicial; não é certificação funcional nem auditoria de segurança completa.

## 1. Finalidade observada

Repositório do website institucional e da loja online da D.PEDRO SOLUÇÕES. A raiz contém páginas HTML independentes, estilos globais e código JavaScript organizado por funcionalidades.

## 2. Estrutura observada

- Páginas: `index.html`, `empresa.html`, `quem-somos.html`, `solucoes.html`, `catalogo.html`, `loja.html`, `loja-virtual.html`, `contactos.html`, `recrutamento.html`, `admin.html`, entre outras.
- Estilos: `style.css`, `shared.css`, `assets/css/style.css`.
- JavaScript base: `assets/js/app.js`, `router.js`, `store.js`, `api.js`, `db.js`, `cart.js`, `products.js`, `admin.js`, `erp-bridge.js`, `integrations.js`.
- Módulos de página em `assets/js/pages/`, incluindo catálogo, loja, dashboard, contactos, configurações, marketing, agenda, comunicação, integrações e ERP.
- Recursos visuais em `assets/produtos/` e outros ficheiros de imagem.

## 3. Módulos identificados no código

1. Website institucional e apresentação da empresa.
2. Catálogo e páginas de produtos/serviços.
3. Loja virtual e carrinho.
4. Contactos e pedidos de serviço.
5. Administração e páginas de gestão.
6. Assistente, comunicação, marketing e notificações.
7. Integração/ponte com ERP e camada de dados.
8. PWA, manifesto e service worker.

A existência de ficheiros ou páginas não comprova que cada módulo esteja ligado a serviços reais, protegido ou pronto para produção. Cada fluxo deve ser testado.

## 4. Integração pretendida com o ERP principal

O repositório `dpedrosolucoes-erp` é a referência técnica para o ERP principal. A integração do website deve consumir APIs autenticadas e documentadas, sem duplicar a base de dados nem expor credenciais privilegiadas no browser. O catálogo público deve apresentar apenas produtos com dados comerciais validados; itens sem preço confirmado devem permanecer sob cotação.

## 5. Verificações pendentes

- Rever todos os formulários, destinos de submissão e tratamento de erros.
- Confirmar se `db.js`, `api.js` e `erp-bridge.js` comunicam com serviços reais e usam autenticação segura.
- Rever controlo de acesso às páginas administrativas; ocultar botões não substitui autorização no servidor.
- Verificar armazenamento local, cookies, tokens e dados pessoais.
- Testar carrinho, encomenda, pedido de orçamento, contactos e experiência móvel.
- Confirmar links, rotas, imagens, acessibilidade, SEO e desempenho.
- Rever configuração de alojamento e domínio antes de anunciar endereço de produção.

## 6. Regras de manutenção

- Preservar as páginas, módulos e recursos existentes.
- Não substituir ficheiros grandes sem leitura integral, cópia/controlo de versão e testes.
- Não colocar chaves secretas, passwords ou tokens no JavaScript entregue ao navegador.
- Alterações de integração devem ser compatíveis com as APIs do ERP principal.

## 7. Critério de conclusão

Um módulo só pode ser marcado como concluído depois de demonstrar o fluxo completo, persistência esperada, autorização, tratamento de falhas e testes em ambiente apropriado.
