import assert from "assert";
import NotificationFactory, {
    NotificationService,
    EmailNotificationService,
    SMSNotificationService,
    PushNotificationService
} from "./notification.js";

try {
    const baseService = new NotificationService("base");
    baseService.sendNotification("recipient", "subject", "content");

    assert.fail("NotificationService deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "sendNotification() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const emailService = NotificationFactory.createService("email");

assert.ok(emailService instanceof EmailNotificationService, "Não é instância de EmailNotificationService");
assert.ok(emailService instanceof NotificationService, "Não é instância de NotificationService");
assert.strictEqual(emailService.key, "email", "Key do serviço incorreta");

const smsService = NotificationFactory.createService("sms");

assert.ok(smsService instanceof SMSNotificationService, "Não é instância de SMSNotificationService");
assert.strictEqual(smsService.key, "sms", "Key do serviço incorreta");

const pushService = NotificationFactory.createService("push");

assert.ok(pushService instanceof PushNotificationService, "Não é instância de PushNotificationService");
assert.strictEqual(pushService.key, "push", "Key do serviço incorreta");

const emailService2 = NotificationFactory.createService("EMAIL");
assert.ok(emailService2 instanceof EmailNotificationService, "Falhou com tipo em maiúscula");

const smsService2 = NotificationFactory.createService("SmS");
assert.ok(smsService2 instanceof SMSNotificationService, "Falhou com tipo em maiúscula/minúscula");

try {
    NotificationFactory.createService("whatsapp");
    assert.fail("Factory deveria lançar erro para tipo inválido");
} catch (error) {

    assert.ok(error.message.includes("não suportado"), "Mensagem de erro incorreta");
}

const emailResult = emailService.sendNotification(
    "user@example.com",
    "Teste de Email",
    "Conteúdo do email de teste"
);
assert.strictEqual(emailResult.success, true, "Email não foi enviado com sucesso");
assert.strictEqual(emailResult.channel, "email", "Canal incorreto");
assert.strictEqual(emailResult.recipient, "user@example.com", "Destinatário incorreto");
assert.strictEqual(emailResult.subject, "Teste de Email", "Assunto incorreto");
assert.ok(emailResult.timestamp, "Timestamp não foi definido");

const smsResult = smsService.sendNotification(
    "+5582999999999",
    "",
    "Mensagem de SMS de teste"
);

assert.strictEqual(smsResult.success, true, "SMS não foi enviado com sucesso");
assert.strictEqual(smsResult.channel, "sms", "Canal incorreto");
assert.strictEqual(smsResult.recipient, "+5582999999999", "Destinatário incorreto");
assert.strictEqual(smsResult.message, "Mensagem de SMS de teste", "Mensagem incorreta");

const pushResult = pushService.sendNotification(
    "user123",
    "Nova Mensagem",
    "Você tem uma nova mensagem"
);

assert.strictEqual(pushResult.success, true, "Push não foi enviado com sucesso");
assert.strictEqual(pushResult.channel, "push", "Canal incorreto");
assert.strictEqual(pushResult.recipient, "user123", "Destinatário incorreto");
assert.strictEqual(pushResult.subject, "Nova Mensagem", "Título incorreto");
assert.strictEqual(pushResult.content, "Você tem uma nova mensagem", "Conteúdo incorreto");

const notifyResult = NotificationFactory.notify(
    "email",
    "test@test.com",
    "Assunto",
    "Conteúdo"
);

assert.strictEqual(notifyResult.success, true, "Notify falhou");
assert.strictEqual(notifyResult.channel, "email", "Canal incorreto no notify");

const autoEmailService = NotificationFactory.determineServiceByRecipient("user@example.com");
assert.ok(autoEmailService instanceof EmailNotificationService, "Não detectou email corretamente");

const autoSmsService1 = NotificationFactory.determineServiceByRecipient("+5582999999999");
assert.ok(autoSmsService1 instanceof SMSNotificationService, "Não detectou telefone com +");

const autoSmsService2 = NotificationFactory.determineServiceByRecipient("82999999999");
assert.ok(autoSmsService2 instanceof SMSNotificationService, "Não detectou telefone sem +");

const autoSmsService3 = NotificationFactory.determineServiceByRecipient("+55 82 99999-9999");
assert.ok(autoSmsService3 instanceof SMSNotificationService, "Não detectou telefone formatado");

const autoPushService = NotificationFactory.determineServiceByRecipient("user123");
assert.ok(autoPushService instanceof PushNotificationService, "Não usou push como fallback");

console.log("Todos os testes passaram com sucesso.");
