import assert from "assert";
import {
    DiscountStrategy,
    NoDiscount,
    PercentageDiscount,
    FixedDiscount,
    BuyXGetYDiscount,
    ProgressiveDiscount,
    PricingService
} from "./discount.js";

try {
    const baseStrategy = new DiscountStrategy();
    baseStrategy.applyDiscount(100);
    assert.fail("DiscountStrategy deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "applyDiscount() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const noDiscount = new NoDiscount();
const noDiscResult = noDiscount.applyDiscount(100);

assert.strictEqual(noDiscResult.originalAmount, 100, "Valor original incorreto");
assert.strictEqual(noDiscResult.discount, 0, "Desconto deveria ser zero");
assert.strictEqual(noDiscResult.finalAmount, 100, "Valor final incorreto");

const percentDiscount = new PercentageDiscount(10);
const percentResult = percentDiscount.applyDiscount(100);

assert.strictEqual(percentResult.originalAmount, 100, "Valor original incorreto");
assert.strictEqual(percentResult.discount, 10, "Desconto de 10% incorreto");
assert.strictEqual(percentResult.finalAmount, 90, "Valor final incorreto");

const fixedDiscount = new FixedDiscount(50);
const fixedResult = fixedDiscount.applyDiscount(200);

assert.strictEqual(fixedResult.originalAmount, 200, "Valor original incorreto");
assert.strictEqual(fixedResult.discount, 50, "Desconto fixo incorreto");
assert.strictEqual(fixedResult.finalAmount, 150, "Valor final incorreto");

const fixedResult2 = fixedDiscount.applyDiscount(30);
assert.strictEqual(fixedResult2.discount, 30, "Desconto não deveria exceder valor");
assert.strictEqual(fixedResult2.finalAmount, 0, "Valor final deveria ser zero");

const buyXGetY = new BuyXGetYDiscount(2, 1, 10);
const buyResult = buyXGetY.applyDiscount(100);

assert.strictEqual(buyResult.originalAmount, 100, "Valor original incorreto");
assert.strictEqual(buyResult.discount, 30, "Desconto buy2get1 incorreto");
assert.strictEqual(buyResult.finalAmount, 70, "Valor final incorreto");

const progressive = new ProgressiveDiscount([
    { minAmount: 100, percentage: 5 },
    { minAmount: 500, percentage: 10 },
    { minAmount: 1000, percentage: 15 }
]);

const progResult1 = progressive.applyDiscount(50);
assert.strictEqual(progResult1.discount, 0, "Não deveria ter desconto abaixo do mínimo");
assert.strictEqual(progResult1.finalAmount, 50, "Valor final incorreto");

const progResult2 = progressive.applyDiscount(150);
assert.strictEqual(progResult2.discount, 7.5, "Desconto de 5% incorreto");
assert.strictEqual(progResult2.finalAmount, 142.5, "Valor final incorreto");

const progResult3 = progressive.applyDiscount(600);
assert.strictEqual(progResult3.discount, 60, "Desconto de 10% incorreto");
assert.strictEqual(progResult3.finalAmount, 540, "Valor final incorreto");

const progResult4 = progressive.applyDiscount(1200);
assert.strictEqual(progResult4.discount, 180, "Desconto de 15% incorreto");
assert.strictEqual(progResult4.finalAmount, 1020, "Valor final incorreto");

const service = new PricingService();
const serviceResult1 = service.calculatePrice(100);

assert.strictEqual(serviceResult1.discount, 0, "Estratégia padrão deveria ser sem desconto");

service.setStrategy(new PercentageDiscount(20));
const serviceResult2 = service.calculatePrice(100);

assert.strictEqual(serviceResult2.discount, 20, "Desconto após trocar estratégia incorreto");
assert.strictEqual(serviceResult2.finalAmount, 80, "Valor final incorreto");

service.setStrategy(new FixedDiscount(15));
const serviceResult3 = service.calculatePrice(100);

assert.strictEqual(serviceResult3.discount, 15, "Desconto da nova estratégia incorreto");
assert.strictEqual(serviceResult3.finalAmount, 85, "Valor final incorreto");

assert.ok(noDiscount instanceof DiscountStrategy, "NoDiscount deve ser DiscountStrategy");
assert.ok(percentDiscount instanceof DiscountStrategy, "PercentageDiscount deve ser DiscountStrategy");
assert.ok(fixedDiscount instanceof DiscountStrategy, "FixedDiscount deve ser DiscountStrategy");

console.log("Todos os testes passaram com sucesso.");
