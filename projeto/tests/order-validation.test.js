import assert from "assert";
import { StockValidator, FraudDetector, PaymentValidator, InventoryReserver, OrderConfirmer } from "../validators/order-validators.js";

const stockValidator = new StockValidator();
const fraudDetector = new FraudDetector();
const paymentValidator = new PaymentValidator();
const inventoryReserver = new InventoryReserver();
const orderConfirmer = new OrderConfirmer();

stockValidator
  .setNext(fraudDetector)
  .setNext(paymentValidator)
  .setNext(inventoryReserver)
  .setNext(orderConfirmer);

const validOrder = {
  items: [{ productId: "PROD-001", quantity: 2, stock: 10 }],
  customer: { id: "CUST-001", riskScore: 30 },
  payment: { method: "credit_card", amount: 200, available: 300 },
  logs: []
};

const result1 = stockValidator.handle(validOrder);
assert.strictEqual(result1.status, "confirmed", "Pedido válido deveria ser confirmado");
assert.strictEqual(result1.logs.length, 5, "Deveria ter 5 logs (um por handler)");

const invalidStockOrder = {
  items: [{ productId: "PROD-002", quantity: 20, stock: 5 }],
  customer: { id: "CUST-002", riskScore: 20 },
  payment: { method: "pix", amount: 100, available: 100 },
  logs: []
};

try {
  stockValidator.handle(invalidStockOrder);
  assert.fail("Deveria lançar erro de estoque insuficiente");
} catch (error) {
  assert.ok(error.message.includes("Estoque insuficiente"), "Erro deveria mencionar estoque");
}

const fraudOrder = {
  items: [{ productId: "PROD-003", quantity: 1, stock: 10 }],
  customer: { id: "CUST-003", riskScore: 85 },
  payment: { method: "credit_card", amount: 5000, available: 5000 },
  logs: []
};

try {
  stockValidator.handle(fraudOrder);
  assert.fail("Deveria lançar erro de fraude detectada");
} catch (error) {
  assert.ok(error.message.includes("risco de fraude"), "Erro deveria mencionar fraude");
}

console.log("Todos os testes passaram com sucesso.");
