import assert from "assert";
import {
    OrderHandler,
    InventoryValidator,
    FraudDetector,
    PricingCalculator,
    DiscountApplier,
    OrderPersister
} from "./handlers.js";

try {
    const baseHandler = new OrderHandler();
    baseHandler.handle({});
    assert.fail("OrderHandler deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "handle() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const inventory = new InventoryValidator({ 'P1': 10, 'P2': 5 });
const orderWithStock = { items: [{ productId: 'P1', quantity: 5 }], logs: [] };
const resultStock = inventory.handle(orderWithStock);

assert.notStrictEqual(resultStock.status, 'REJECTED', "Pedido com estoque deveria passar");
assert.ok(resultStock.logs.includes('Estoque validado'), "Log de estoque não encontrado");

const orderNoStock = { items: [{ productId: 'P1', quantity: 20 }], logs: [] };
const resultNoStock = inventory.handle(orderNoStock);

assert.strictEqual(resultNoStock.status, 'REJECTED', "Pedido sem estoque deveria ser rejeitado");
assert.ok(resultNoStock.reason.includes('insuficiente'), "Razão de rejeição incorreta");

const fraud = new FraudDetector();
const orderNormal = { items: [{ productId: 'P1', quantity: 1 }], total: 100, logs: [] };
const resultNormal = fraud.handle(orderNormal);

assert.notStrictEqual(resultNormal.status, 'REJECTED', "Pedido normal deveria passar");
assert.ok(resultNormal.logs.includes('Fraude verificada'), "Log de fraude não encontrado");

const orderHighValue = { items: [{ productId: 'P1', quantity: 1 }], total: 60000, logs: [] };
const resultHighValue = fraud.handle(orderHighValue);

assert.strictEqual(resultHighValue.status, 'REJECTED', "Pedido de alto valor deveria ser rejeitado");
assert.ok(resultHighValue.reason.includes('fraude'), "Razão deve mencionar fraude");

const orderManyItems = { items: Array(60).fill({ productId: 'P1', quantity: 1 }), total: 100, logs: [] };
const resultManyItems = fraud.handle(orderManyItems);

assert.strictEqual(resultManyItems.status, 'REJECTED', "Pedido com muitos itens deveria ser rejeitado");

const pricing = new PricingCalculator();
const orderForPricing = {
    items: [
        { productId: 'P1', price: 100, quantity: 2 },
        { productId: 'P2', price: 50, quantity: 3 }
    ],
    logs: []
};
const resultPricing = pricing.handle(orderForPricing);

assert.strictEqual(resultPricing.subtotal, 350, "Subtotal incorreto");
assert.strictEqual(resultPricing.tax, 35, "Taxa incorreta (10%)");
assert.strictEqual(resultPricing.total, 385, "Total incorreto");
assert.ok(resultPricing.logs.includes('Preços calculados'), "Log de preços não encontrado");

const discount = new DiscountApplier();
const orderForDiscount = { total: 1500, logs: [] };
const resultDiscount = discount.handle(orderForDiscount);

assert.strictEqual(resultDiscount.discount, 75, "Desconto de 5% incorreto");
assert.strictEqual(resultDiscount.total, 1425, "Total após desconto incorreto");
assert.ok(resultDiscount.discountReason, "Razão do desconto não definida");

const orderNoDiscount = { total: 400, logs: [] };
const resultNoDiscount = discount.handle(orderNoDiscount);

assert.strictEqual(resultNoDiscount.discount, 0, "Não deveria ter desconto");
assert.strictEqual(resultNoDiscount.total, 400, "Total não deveria mudar");

const persister = new OrderPersister();
const orderToPersist = { customerId: '1', items: [], total: 100, status: 'PENDING', logs: [] };
const resultPersist = persister.handle(orderToPersist);

assert.ok(resultPersist.orderId, "Order ID não foi gerado");
assert.ok(resultPersist.orderId.startsWith('ORD-'), "Order ID com formato incorreto");
assert.strictEqual(resultPersist.status, 'CONFIRMED', "Status deveria ser CONFIRMED");
assert.ok(resultPersist.createdAt, "Timestamp não foi definido");

const retrieved = persister.getOrder(resultPersist.orderId);
assert.deepStrictEqual(retrieved, resultPersist, "Pedido recuperado é diferente");

const inventoryHandler = new InventoryValidator();
const fraudHandler = new FraudDetector();
const pricingHandler = new PricingCalculator();
const discountHandler = new DiscountApplier();
const persisterHandler = new OrderPersister();

inventoryHandler
    .setNext(fraudHandler)
    .setNext(pricingHandler)
    .setNext(discountHandler)
    .setNext(persisterHandler);

const completeOrder = {
    customerId: '1',
    items: [
        { productId: 'P1', price: 500, quantity: 3 }
    ],
    logs: []
};

const finalResult = inventoryHandler.handle(completeOrder);

assert.strictEqual(finalResult.status, 'CONFIRMED', "Pedido deveria ser confirmado");
assert.ok(finalResult.orderId, "Order ID não foi gerado");
assert.ok(finalResult.subtotal, "Subtotal não foi calculado");
assert.ok(finalResult.tax, "Taxa não foi calculada");
assert.ok(finalResult.total, "Total não foi calculado");
assert.ok(finalResult.discount !== undefined, "Desconto não foi aplicado");
assert.strictEqual(finalResult.logs.length, 5, "Deveria ter 5 logs (um de cada handler)");

console.log("Todos os testes passaram com sucesso.");
