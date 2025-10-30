import assert from "assert";
import { CartItem, Bundle } from "../models/cart.js";

const item1 = new CartItem("PROD-001", "Mouse", 50, 2);
const item2 = new CartItem("PROD-002", "Teclado", 150, 1);
const item3 = new CartItem("PROD-003", "Monitor", 800, 1);

assert.strictEqual(item1.getPrice(), 100, "Preço do item 1 incorreto");
assert.strictEqual(item2.getPrice(), 150, "Preço do item 2 incorreto");

const bundle = new Bundle("Kit Escritório");
bundle.addItem(item1);
bundle.addItem(item2);
assert.strictEqual(bundle.getPrice(), 250, "Preço do bundle incorreto");

const bundleWithDiscount = new Bundle("Kit Completo", 0.1);
bundleWithDiscount.addItem(item1);
bundleWithDiscount.addItem(item2);
bundleWithDiscount.addItem(item3);
assert.strictEqual(bundleWithDiscount.getPrice(), 945, "Preço do bundle com desconto incorreto");

const nestedBundle = new Bundle("Super Kit");
nestedBundle.addItem(bundle);
nestedBundle.addItem(item3);
assert.strictEqual(nestedBundle.getPrice(), 1050, "Preço do bundle aninhado incorreto");

console.log("Todos os testes passaram com sucesso.");
