import assert from "assert";
import {
  PercentageDiscount,
  FixedDiscount,
  ProgressiveDiscount,
  BuyXGetYDiscount,
  FirstPurchaseDecorator,
  LoyaltyDecorator,
  SeasonalDecorator
} from "../services/discount.js";

const percentDiscount = new PercentageDiscount(10);
const fixedDiscount = new FixedDiscount(50);
const progressiveDiscount = new ProgressiveDiscount([
  { min: 0, max: 100, discount: 0 },
  { min: 100, max: 500, discount: 5 },
  { min: 500, max: Infinity, discount: 10 }
]);
const buyXGetY = new BuyXGetYDiscount(2, 1);

assert.strictEqual(percentDiscount.calculate(100), 10, "Desconto percentual incorreto");
assert.strictEqual(fixedDiscount.calculate(200), 50, "Desconto fixo incorreto");
assert.strictEqual(progressiveDiscount.calculate(600), 60, "Desconto progressivo incorreto");

const cartItems = [
  { price: 100, quantity: 3 }
];
assert.strictEqual(buyXGetY.calculate(300, cartItems), 100, "Desconto BuyXGetY incorreto");

let discount = new FixedDiscount(20);
discount = new FirstPurchaseDecorator(discount);
discount = new LoyaltyDecorator(discount, 3);
discount = new SeasonalDecorator(discount, true);

const totalDiscount = discount.calculate(1000, [], { isFirstPurchase: true, purchaseCount: 3, isSeason: true });
assert.ok(totalDiscount > 20, "Desconto decorado deveria ser maior que o base");
assert.ok(totalDiscount < 1000, "Desconto não deveria exceder o valor total");

const discountDetails = discount.getDescription();
assert.ok(discountDetails.includes("Fixo"), "Descrição deveria incluir desconto fixo");
assert.ok(discountDetails.includes("Primeira Compra"), "Descrição deveria incluir primeira compra");
assert.ok(discountDetails.includes("Fidelidade"), "Descrição deveria incluir fidelidade");

console.log("Todos os testes passaram com sucesso.");
