import assert from "assert";
import {
    CustomerService,
    ProductService,
    OrderService,
    PaymentService,
    ECommerceFacade
} from "./services.js";

const customerService = new CustomerService();
const customer = customerService.getCustomer('1');

assert.strictEqual(customer.id, '1', "ID do cliente incorreto");
assert.strictEqual(customer.name, 'João Silva', "Nome do cliente incorreto");

try {
    customerService.getCustomer('999');
    assert.fail("Deveria lançar erro para cliente inexistente");
} catch (error) {
    assert.ok(error.message.includes('não encontrado'), "Mensagem de erro incorreta");
}

const productService = new ProductService();
const product = productService.getProduct('P1');

assert.strictEqual(product.id, 'P1', "ID do produto incorreto");
assert.strictEqual(product.name, 'Notebook', "Nome do produto incorreto");
assert.strictEqual(product.price, 3500, "Preço do produto incorreto");

const stockAvailable = productService.checkStock('P1', 5);
assert.strictEqual(stockAvailable, true, "Estoque deveria estar disponível");

const stockUnavailable = productService.checkStock('P1', 100);
assert.strictEqual(stockUnavailable, false, "Estoque deveria estar indisponível");

const orderService = new OrderService();
const order = orderService.createOrder('1', [
    { productId: 'P1', price: 3500, quantity: 1 }
]);

assert.ok(order.orderId.startsWith('ORD-'), "ID do pedido inválido");
assert.strictEqual(order.customerId, '1', "ID do cliente incorreto no pedido");
assert.strictEqual(order.total, 3500, "Total do pedido incorreto");
assert.strictEqual(order.status, 'PENDING', "Status inicial incorreto");

const paymentService = new PaymentService();
const payment = paymentService.processPayment('1', 1000);

assert.ok(payment.transactionId.startsWith('TXN-'), "ID da transação inválido");
assert.strictEqual(payment.amount, 1000, "Valor do pagamento incorreto");
assert.strictEqual(payment.status, 'APPROVED', "Status do pagamento incorreto");

try {
    paymentService.processPayment('1', 15000);
    assert.fail("Deveria lançar erro para valor alto");
} catch (error) {
    assert.ok(error.message.includes('excede limite'), "Mensagem de erro incorreta");
}

const facade = new ECommerceFacade();
const result = facade.placeOrder('1', [
    { productId: 'P2', quantity: 2 },
    { productId: 'P3', quantity: 1 }
]);

assert.strictEqual(result.success, true, "Pedido deveria ter sucesso");
assert.ok(result.order, "Pedido não foi criado");
assert.ok(result.payment, "Pagamento não foi processado");
assert.ok(result.customer, "Cliente não foi retornado");
assert.strictEqual(result.order.status, 'CONFIRMED', "Status do pedido incorreto");
assert.strictEqual(result.payment.status, 'APPROVED', "Status do pagamento incorreto");

const expectedTotal = (50 * 2) + (150 * 1);
assert.strictEqual(result.order.total, expectedTotal, "Total do pedido incorreto");

try {
    facade.placeOrder('1', [{ productId: 'P1', quantity: 1000 }]);
    assert.fail("Deveria falhar por estoque insuficiente");
} catch (error) {
    assert.ok(error.message.includes('Estoque insuficiente'), "Erro de estoque esperado");
}

try {
    facade.placeOrder('999', [{ productId: 'P1', quantity: 1 }]);
    assert.fail("Deveria falhar para cliente inexistente");
} catch (error) {
    assert.ok(error.message.includes('não encontrado'), "Erro de cliente esperado");
}

console.log("Todos os testes passaram com sucesso.");
