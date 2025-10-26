import assert from "assert";
import {
    Observer,
    SMSObserver,
    EmailObserver,
    DashboardObserver,
    StockMarket
} from "./stock.js";

try {
    const baseObserver = new Observer();
    baseObserver.update('AAPL', 150, 145);
    assert.fail("Observer deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "update() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const smsObserver = new SMSObserver('João', '+5511999999999');
const notification = smsObserver.update('AAPL', 150, 145);

assert.strictEqual(notification.type, 'SMS', "Tipo de notificação incorreto");
assert.strictEqual(notification.recipient, '+5511999999999', "Destinatário incorreto");
assert.ok(notification.message.includes('AAPL'), "Mensagem deve conter símbolo");

const emailObserver = new EmailObserver('Maria', 'maria@example.com');
const emailNotif = emailObserver.update('GOOGL', 2800, 2750);

assert.strictEqual(emailNotif.type, 'EMAIL', "Tipo de notificação incorreto");
assert.strictEqual(emailNotif.recipient, 'maria@example.com', "Destinatário incorreto");
assert.ok(emailNotif.subject.includes('GOOGL'), "Assunto deve conter símbolo");

const dashObserver = new DashboardObserver('dash-1');
const dashNotif = dashObserver.update('MSFT', 300, 295);

assert.strictEqual(dashNotif.type, 'DASHBOARD', "Tipo de notificação incorreto");
assert.strictEqual(dashNotif.dashboardId, 'dash-1', "Dashboard ID incorreto");
assert.strictEqual(dashNotif.data.symbol, 'MSFT', "Símbolo incorreto");
assert.strictEqual(dashNotif.data.price, 300, "Preço incorreto");

const market = new StockMarket();

market.subscribe('AAPL', smsObserver);
assert.strictEqual(market.getObserverCount('AAPL'), 1, "Contagem de observers incorreta");

market.subscribe('AAPL', emailObserver);
assert.strictEqual(market.getObserverCount('AAPL'), 2, "Contagem de observers incorreta");

const duplicateSubscribe = market.subscribe('AAPL', smsObserver);
assert.strictEqual(duplicateSubscribe, false, "Não deveria permitir duplicatas");
assert.strictEqual(market.getObserverCount('AAPL'), 2, "Contagem não deveria mudar");

const result = market.updatePrice('AAPL', 150);

assert.strictEqual(result.symbol, 'AAPL', "Símbolo incorreto");
assert.strictEqual(result.newPrice, 150, "Novo preço incorreto");
assert.strictEqual(result.notificationsSent, 2, "Deveria notificar 2 observers");
assert.strictEqual(result.notifications.length, 2, "Deveria ter 2 notificações");

const price = market.getPrice('AAPL');
assert.strictEqual(price, 150, "Preço armazenado incorreto");

market.unsubscribe('AAPL', smsObserver);
assert.strictEqual(market.getObserverCount('AAPL'), 1, "Contagem após remoção incorreta");

const result2 = market.updatePrice('AAPL', 155);
assert.strictEqual(result2.notificationsSent, 1, "Deveria notificar apenas 1 observer");

const newDashObserver = new DashboardObserver('dash-test');
market.subscribe('GOOGL', newDashObserver);
market.updatePrice('GOOGL', 2800);

const history = newDashObserver.getHistory();
assert.strictEqual(history.length, 1, "Histórico deveria ter 1 entrada");
assert.strictEqual(history[0].symbol, 'GOOGL', "Símbolo no histórico incorreto");

const obs1 = new SMSObserver('User1', '111');
const obs2 = new EmailObserver('User2', 'user2@test.com');
const obs3 = new DashboardObserver('dash-2');

market.subscribe('MSFT', obs1);
market.subscribe('MSFT', obs2);
market.subscribe('MSFT', obs3);

assert.strictEqual(market.getObserverCount('MSFT'), 3, "Deveria ter 3 observers");

const multiResult = market.updatePrice('MSFT', 305);
assert.strictEqual(multiResult.notificationsSent, 3, "Deveria notificar 3 observers");

console.log("Todos os testes passaram com sucesso.");
