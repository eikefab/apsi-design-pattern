# Atividade de Design Pattern

## Equipe

- Eike Fabrício da Silva
- João Henrique Barbosa Fernandes Alencar

## Projeto

- Node `22.21.0` (ver `.nvmrc`) (instalado utilizando `nvm`, ver `nvm install`)
- PNPM `10.19.0`

Para instalar o Node na versão correta do projeto, utilizamos o `nvm`. Necessário estar instalado - ou simplesmente baixar e instalar a versão LTS do Node atualmente.

Para instalar as bibliotecas, basta rodar `pnpm i`.

## Padrões

Para testar todos de uma só vez, basta rodar `pnpm run test`.

### Singleton

- Inicialize o servidor com `pnpm run singleton`
  - Pode acessar o endpoint de logs em `/logs` ou `/logs-2`
- Testes estão presentes em `singleton/tests.js`, para rodar-los, basta rodar `pnpm run singleton:tests`.

### Factory

- Inicialize o servidor com `pnpm run factory`
  - Endpoints disponíveis:
    - `POST /notifications/send` - Enviar com tipo especificado
    - `POST /notifications/send-auto` - Detecção automática de canal
    - `POST /notifications/email` - Enviar email
    - `POST /notifications/sms` - Enviar SMS
    - `POST /notifications/push` - Enviar push notification
    - `GET /notifications/channels` - Listar canais disponíveis
- Testes estão presentes em `factory/tests.js`, para rodar-los, basta rodar `pnpm run factory:tests`.

### Adapter

- Inicialize o servidor com `pnpm run adapter`
  - Endpoints disponíveis:
    - `POST /payment/legacy` - Processar via interface legada (usando adapter)
    - `POST /payment/new` - Processar via novo sistema (direto)
    - `POST /payment/adapter` - Processar via adapter
- Testes estão presentes em `adapter/tests.js`, para rodar-los, basta rodar `pnpm run adapter:tests`.

### Decorator

- Inicialize o servidor com `pnpm run decorator`
  - Endpoints disponíveis:
    - `POST /export` - Exportar com formato e decoradores personalizados
    - `POST /export/json` - Exportar em JSON
    - `POST /export/xml` - Exportar em XML
    - `POST /export/csv` - Exportar em CSV
    - `GET /export/formats` - Listar formatos e decoradores disponíveis
- Testes estão presentes em `decorator/tests.js`, para rodar-los, basta rodar `pnpm run decorator:tests`.

### Facade

- Inicialize o servidor com `pnpm run facade`
  - `POST /order` - Criar pedido (orquestra múltiplos serviços)
- Testes estão presentes em `facade/tests.js`, para rodar-los, basta rodar `pnpm run facade:tests`.

### Observer

- Inicialize o servidor com `pnpm run observer`
  - `POST /observer/subscribe` - Inscrever observer em ação
  - `POST /observer/unsubscribe` - Desinscrever observer
  - `POST /stock/update` - Atualizar preço de ação
  - `GET /stock/:symbol` - Consultar ação
- Testes estão presentes em `observer/tests.js`, para rodar-los, basta rodar `pnpm run observer:tests`.

### Strategy

- Inicialize o servidor com `pnpm run strategy`
  - `POST /pricing/calculate` - Calcular preço com estratégia de desconto
  - `GET /pricing/strategies` - Listar estratégias disponíveis
- Testes estão presentes em `strategy/tests.js`, para rodar-los, basta rodar `pnpm run strategy:tests`.

### Chain of Responsibility

- Inicialize o servidor com `pnpm run chain`
  - `POST /order/submit` - Submeter pedido através da cadeia
  - `GET /order/:orderId` - Consultar pedido
  - `GET /orders` - Listar todos os pedidos
- Testes estão presentes em `chain/tests.js`, para rodar-los, basta rodar `pnpm run chain:tests`.

### Template Method

- Inicialize o servidor com `pnpm run template`
  - `POST /payment/process` - Processar pagamento
  - `GET /payment/methods` - Listar métodos de pagamento
- Testes estão presentes em `template/tests.js`, para rodar-los, basta rodar `pnpm run template:tests`.

### Projeto - E-commerce com Múltiplos Padrões

- Inicialize o servidor com `pnpm run projeto`
  - `POST /products` - Criar produto (Factory/Builder)
  - `GET /products` - Listar produtos
  - `POST /stock/subscribe` - Inscrever para notificações (Observer)
  - `POST /stock/update` - Atualizar estoque
  - `POST /cart/create` - Criar carrinho
  - `POST /cart/add` - Adicionar item ao carrinho (Composite)
  - `POST /cart/bundle` - Criar bundle (Composite)
  - `GET /cart/:cartId` - Consultar carrinho
  - `POST /shipping/calculate` - Calcular frete (Strategy)
  - `POST /discount/calculate` - Calcular desconto (Strategy/Decorator)
  - `POST /checkout` - Finalizar compra (Facade)
- Testes estão presentes em `projeto/tests.js`, para rodar-los, basta rodar `pnpm run projeto:tests`.
