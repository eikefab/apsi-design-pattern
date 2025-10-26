import assert from "assert";
import { LegacyPaymentProcessor, NewPaymentSystem, PaymentAdapter } from "./payment.js";

try {
    const legacyProcessor = new LegacyPaymentProcessor();
    legacyProcessor.processPayment("ORDER-001", 100.0);
    assert.fail("LegacyPaymentProcessor deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "processPayment() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const newSystem = new NewPaymentSystem();
const paymentRequest = {
    orderId: "ORDER-001",
    amount: 150.50,
    timestamp: new Date().toISOString(),
    currency: "BRL"
};

const newSystemResult = newSystem.executePayment(paymentRequest);

assert.strictEqual(newSystemResult.success, true, "Pagamento falhou no novo sistema");
assert.strictEqual(newSystemResult.orderId, "ORDER-001", "Order ID incorreto");
assert.strictEqual(newSystemResult.amount, 150.50, "Amount incorreto");
assert.strictEqual(newSystemResult.currency, "BRL", "Currency incorreta");
assert.ok(newSystemResult.transactionId, "Transaction ID não foi gerado");
assert.strictEqual(newSystemResult.processor, "NewPaymentSystem", "Processor incorreto");

const adapter = new PaymentAdapter(newSystem);

assert.ok(adapter instanceof LegacyPaymentProcessor, "Adapter não é instância de LegacyPaymentProcessor");

const legacyResult = adapter.processPayment("ORDER-002", 200.00);

assert.strictEqual(legacyResult.success, true, "Pagamento falhou via adapter");
assert.strictEqual(legacyResult.orderId, "ORDER-002", "Order ID incorreto via adapter");
assert.strictEqual(legacyResult.amount, 200.00, "Amount incorreto via adapter");
assert.ok(legacyResult.transactionId, "Transaction ID não foi gerado via adapter");

const adapter2 = new PaymentAdapter(newSystem);
const result1 = adapter2.processPayment("ORDER-003", 100.00);
const result2 = adapter2.processPayment("ORDER-004", 100.00);

assert.notStrictEqual(result1.transactionId, result2.transactionId, "Transaction IDs não devem ser iguais");

const largeAmountResult = adapter.processPayment("ORDER-005", 9999.99);

assert.strictEqual(largeAmountResult.success, true, "Falhou com valor grande");
assert.strictEqual(largeAmountResult.amount, 9999.99, "Amount incorreto para valor grande");

const smallAmountResult = adapter.processPayment("ORDER-006", 0.01);

assert.strictEqual(smallAmountResult.success, true, "Falhou com valor pequeno");
assert.strictEqual(smallAmountResult.amount, 0.01, "Amount incorreto para valor pequeno");

console.log("Todos os testes passaram com sucesso.");
