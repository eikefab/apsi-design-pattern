import assert from "assert";
import { CreditCardPayment, PixPayment, BoletoPayment, StripeAdapter, PagSeguroAdapter } from "../services/payment.js";

const creditCardPayment = new CreditCardPayment({
  cardNumber: "4111111111111111",
  cvv: "123",
  expiry: "12/25"
});

const pixPayment = new PixPayment({
  pixKey: "email@example.com"
});

const boletoPayment = new BoletoPayment({
  customerDocument: "12345678900"
});

const ccResult = creditCardPayment.processPayment(100);
assert.strictEqual(ccResult.status, "approved", "Pagamento cartão deveria ser aprovado");
assert.ok(ccResult.transactionId, "Deveria ter ID de transação");
assert.strictEqual(ccResult.method, "credit_card", "Método incorreto");

const pixResult = pixPayment.processPayment(200);
assert.strictEqual(pixResult.status, "pending", "Pagamento PIX deveria estar pendente");
assert.ok(pixResult.qrCode, "PIX deveria ter QR code");
assert.strictEqual(pixResult.method, "pix", "Método incorreto");

const boletoResult = boletoPayment.processPayment(300);
assert.strictEqual(boletoResult.status, "pending", "Pagamento boleto deveria estar pendente");
assert.ok(boletoResult.barcode, "Boleto deveria ter código de barras");
assert.strictEqual(boletoResult.method, "boleto", "Método incorreto");

const stripeAdapter = new StripeAdapter({ apiKey: "sk_test_123" });
const pagSeguroAdapter = new PagSeguroAdapter({ email: "seller@example.com", token: "token123" });

const payment1 = stripeAdapter.pay({
  amount: 150,
  customer: { name: "João", email: "joao@example.com" },
  card: { number: "4111111111111111", cvv: "123", expiry: "12/25" }
});
assert.strictEqual(payment1.status, "success", "Pagamento Stripe deveria ter sucesso");
assert.ok(payment1.externalId.startsWith("stripe_"), "ID externo deveria ter prefixo stripe_");

const payment2 = pagSeguroAdapter.pay({
  amount: 250,
  customer: { name: "Maria", email: "maria@example.com" },
  card: { number: "5555555555554444", cvv: "456", expiry: "06/26" }
});
assert.strictEqual(payment2.status, "success", "Pagamento PagSeguro deveria ter sucesso");
assert.ok(payment2.externalId.startsWith("pagseg_"), "ID externo deveria ter prefixo pagseg_");

console.log("Todos os testes passaram com sucesso.");
