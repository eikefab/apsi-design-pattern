import assert from "assert";
import { ProductFactory, ProductBuilder } from "../services/product-service.js";

const physicalProduct = ProductFactory.createProduct("physical", {
  name: "Notebook",
  price: 3000,
  stock: 10
});
assert.strictEqual(physicalProduct.type, "physical", "Tipo incorreto para produto físico");
assert.strictEqual(physicalProduct.name, "Notebook", "Nome incorreto");
assert.strictEqual(physicalProduct.price, 3000, "Preço incorreto");

const digitalProduct = ProductFactory.createProduct("digital", {
  name: "E-book",
  price: 50,
  downloadLink: "https://example.com/ebook.pdf"
});
assert.strictEqual(digitalProduct.type, "digital", "Tipo incorreto para produto digital");
assert.ok(digitalProduct.downloadLink, "Link de download não definido");

const subscriptionProduct = ProductFactory.createProduct("subscription", {
  name: "Netflix Premium",
  price: 55,
  period: "monthly"
});
assert.strictEqual(subscriptionProduct.type, "subscription", "Tipo incorreto para assinatura");
assert.strictEqual(subscriptionProduct.period, "monthly", "Período incorreto");

const complexProduct = new ProductBuilder()
  .setName("Smartphone Pro")
  .setPrice(5000)
  .setStock(20)
  .setCategory("electronics")
  .setWeight(0.2)
  .setDimensions({ width: 7, height: 15, depth: 1 })
  .setAttributes({ color: "black", storage: "256GB" })
  .build();
assert.strictEqual(complexProduct.name, "Smartphone Pro", "Builder: nome incorreto");
assert.strictEqual(complexProduct.attributes.storage, "256GB", "Builder: atributos incorretos");
assert.deepEqual(complexProduct.dimensions, { width: 7, height: 15, depth: 1 }, "Builder: dimensões incorretas");

console.log("Todos os testes passaram com sucesso.");
