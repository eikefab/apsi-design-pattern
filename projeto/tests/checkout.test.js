import assert from "assert";
import { CheckoutService } from "../services/checkout.js";

const checkoutService = new CheckoutService();

const checkoutData = {
  customer: { id: "CUST-001", name: "Pedro", email: "pedro@example.com" },
  items: [
    { productId: "PROD-001", name: "Mouse", price: 50, quantity: 2, stock: 10 },
    { productId: "PROD-002", name: "Teclado", price: 150, quantity: 1, stock: 5 }
  ],
  shipping: {
    address: "Rua A, 123",
    distance: 50,
    weight: 1.5,
    strategy: "SEDEX"
  },
  payment: {
    method: "credit_card",
    card: { number: "4111111111111111", cvv: "123", expiry: "12/25" }
  },
  discount: {
    type: "percentage",
    value: 10
  }
};

const checkoutResult = checkoutService.checkout(checkoutData);
assert.strictEqual(checkoutResult.success, true, "Checkout deveria ter sucesso");
assert.ok(checkoutResult.order, "Deveria retornar dados do pedido");
assert.ok(checkoutResult.order.orderId, "Pedido deveria ter ID");
assert.strictEqual(checkoutResult.order.status, "confirmed", "Status deveria ser confirmado");
assert.ok(checkoutResult.order.subtotal > 0, "Subtotal deveria ser maior que zero");
assert.ok(checkoutResult.order.shippingCost > 0, "Custo de frete deveria ser maior que zero");
assert.ok(checkoutResult.order.discount >= 0, "Desconto deveria ser maior ou igual a zero");
assert.ok(checkoutResult.order.total > 0, "Total deveria ser maior que zero");
assert.ok(checkoutResult.payment, "Deveria retornar dados do pagamento");
assert.strictEqual(checkoutResult.payment.status, "approved", "Pagamento deveria ser aprovado");

const invalidCheckout = {
  customer: { id: "CUST-002", name: "Ana", email: "ana@example.com" },
  items: [
    { productId: "PROD-003", name: "Monitor", price: 800, quantity: 10, stock: 2 }
  ],
  shipping: {
    address: "Rua B, 456",
    distance: 100,
    weight: 15,
    strategy: "PAC"
  },
  payment: {
    method: "pix",
    pixKey: "ana@example.com"
  }
};

try {
  checkoutService.checkout(invalidCheckout);
  assert.fail("Checkout com estoque insuficiente deveria falhar");
} catch (error) {
  assert.ok(error.message.includes("Estoque insuficiente"), "Erro deveria mencionar estoque");
}

console.log("Todos os testes passaram com sucesso.");
