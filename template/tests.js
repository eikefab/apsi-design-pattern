import assert from "assert";
import {
    PaymentProcessor,
    CreditCardProcessor,
    PayPalProcessor,
    BankTransferProcessor
} from "./processor.js";

try {
    const baseProcessor = new PaymentProcessor();
    baseProcessor.processPayment({});
    assert.fail("PaymentProcessor deveria lançar erro");
} catch (error) {
    assert.ok(error.message.includes("must be implemented"), "Mensagem de erro incorreta");
}

const ccProcessor = new CreditCardProcessor();

try {
    ccProcessor.processPayment({ cardNumber: '123', cvv: '12', expiryDate: '12/25', amount: 100 });
    assert.fail("Deveria falhar com cartão inválido");
} catch (error) {
    assert.ok(error.message.includes('inválido'), "Erro de validação esperado");
}

const validCC = {
    cardNumber: '1234567890123456',
    cvv: '123',
    expiryDate: '12/25',
    amount: 100,
    email: 'test@example.com'
};

const ccResult = ccProcessor.processPayment(validCC);

assert.strictEqual(ccResult.success, true, "Pagamento deveria ter sucesso");
assert.ok(ccResult.transactionId.startsWith('CC-'), "Transaction ID incorreto");
assert.strictEqual(ccResult.method, 'CREDIT_CARD', "Método incorreto");
assert.strictEqual(ccResult.amount, 100, "Valor incorreto");
assert.ok(ccResult.details.cardLast4, "Últimos 4 dígitos não retornados");
assert.strictEqual(ccResult.details.cardLast4, '3456', "Últimos 4 dígitos incorretos");
assert.strictEqual(ccResult.details.fee, 3, "Taxa de 3% incorreta");

const paypalProcessor = new PayPalProcessor();

try {
    paypalProcessor.processPayment({ email: 'invalidemail', amount: 100 });
    assert.fail("Deveria falhar com email inválido");
} catch (error) {
    assert.ok(error.message.includes('Email'), "Erro de email esperado");
}

try {
    paypalProcessor.processPayment({ email: 'test@example.com', amount: 15000 });
    assert.fail("Deveria falhar com valor alto");
} catch (error) {
    assert.ok(error.message.includes('excede limite'), "Erro de limite esperado");
}

const validPayPal = {
    email: 'user@example.com',
    amount: 500
};

const ppResult = paypalProcessor.processPayment(validPayPal);

assert.strictEqual(ppResult.success, true, "Pagamento deveria ter sucesso");
assert.ok(ppResult.transactionId.startsWith('PP-'), "Transaction ID incorreto");
assert.strictEqual(ppResult.method, 'PAYPAL', "Método incorreto");
assert.strictEqual(ppResult.details.paypalEmail, 'user@example.com', "Email incorreto");
assert.strictEqual(ppResult.details.fee, 22.5, "Taxa de 4.5% incorreta");
assert.ok(ppResult.details.paypalTransactionId, "PayPal transaction ID não gerado");

const bankProcessor = new BankTransferProcessor();

try {
    bankProcessor.processPayment({ bankCode: '001', accountNumber: '12345', amount: 100 });
    assert.fail("Deveria falhar sem agência");
} catch (error) {
    assert.ok(error.message.includes('Agência'), "Erro de agência esperado");
}

const validBank = {
    bankCode: '001',
    agency: '1234',
    accountNumber: '567890',
    amount: 1000
};

const btResult = bankProcessor.processPayment(validBank);

assert.strictEqual(btResult.success, true, "Pagamento deveria ter sucesso");
assert.ok(btResult.transactionId.startsWith('BT-'), "Transaction ID incorreto");
assert.strictEqual(btResult.method, 'BANK_TRANSFER', "Método incorreto");
assert.strictEqual(btResult.details.bankCode, '001', "Código do banco incorreto");
assert.strictEqual(btResult.details.fee, 0, "Taxa deveria ser zero");
assert.strictEqual(btResult.details.netAmount, 1000, "Valor líquido incorreto");
assert.ok(btResult.details.estimatedTime, "Prazo não informado");

assert.ok(ccProcessor instanceof PaymentProcessor, "CreditCardProcessor deve ser PaymentProcessor");
assert.ok(paypalProcessor instanceof PaymentProcessor, "PayPalProcessor deve ser PaymentProcessor");
assert.ok(bankProcessor instanceof PaymentProcessor, "BankTransferProcessor deve ser PaymentProcessor");

const processors = [
    new CreditCardProcessor(),
    new PayPalProcessor(),
    new BankTransferProcessor()
];

processors.forEach(processor => {
    assert.ok(typeof processor.processPayment === 'function', "processPayment deve ser função");
    assert.ok(typeof processor.validate === 'function', "validate deve ser função");
    assert.ok(typeof processor.process === 'function', "process deve ser função");
    assert.ok(typeof processor.notify === 'function', "notify deve ser função");
    assert.ok(typeof processor.getPaymentMethod === 'function', "getPaymentMethod deve ser função");
});

console.log("Todos os testes passaram com sucesso.");
