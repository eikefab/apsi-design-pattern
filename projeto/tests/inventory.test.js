import assert from "assert";
import { ProductStock, EmailNotifier, SMSNotifier } from "../services/inventory.js";

const stock = new ProductStock();
const emailNotifier = new EmailNotifier("cliente@example.com");
const smsNotifier = new SMSNotifier("+5511999999999");

stock.subscribe("PROD-001", emailNotifier);
stock.subscribe("PROD-001", smsNotifier);

stock.updateStock("PROD-001", 0);
stock.updateStock("PROD-001", 5);

assert.strictEqual(emailNotifier.notifications.length, 1, "Email notifier deveria ter recebido 1 notificação");
assert.strictEqual(smsNotifier.notifications.length, 1, "SMS notifier deveria ter recebido 1 notificação");
assert.ok(emailNotifier.notifications[0].includes("PROD-001"), "Notificação deveria conter ID do produto");

stock.unsubscribe("PROD-001", emailNotifier);
stock.updateStock("PROD-001", 0);
stock.updateStock("PROD-001", 10);
assert.strictEqual(emailNotifier.notifications.length, 1, "Email notifier não deveria receber mais notificações");
assert.strictEqual(smsNotifier.notifications.length, 2, "SMS notifier deveria ter recebido 2 notificações");

console.log("Todos os testes passaram com sucesso.");
