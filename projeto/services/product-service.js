import { PhysicalProduct, DigitalProduct, SubscriptionProduct } from "../models/product.js";

export class ProductFactory {
  static createProduct(type, data) {
    switch (type) {
      case "physical":
        return new PhysicalProduct(data);
      case "digital":
        return new DigitalProduct(data);
      case "subscription":
        return new SubscriptionProduct(data);
      default:
        throw new Error(`Tipo de produto desconhecido: ${type}`);
    }
  }
}

export class ProductBuilder {
  constructor() {
    this.product = {
      id: `PROD-${Date.now()}`,
      type: "physical",
      name: "",
      price: 0,
      stock: 0,
      category: "general",
      weight: 0,
      dimensions: {},
      attributes: {}
    };
  }

  setName(name) {
    this.product.name = name;
    return this;
  }

  setPrice(price) {
    this.product.price = price;
    return this;
  }

  setStock(stock) {
    this.product.stock = stock;
    return this;
  }

  setCategory(category) {
    this.product.category = category;
    return this;
  }

  setWeight(weight) {
    this.product.weight = weight;
    return this;
  }

  setDimensions(dimensions) {
    this.product.dimensions = dimensions;
    return this;
  }

  setAttributes(attributes) {
    this.product.attributes = attributes;
    return this;
  }

  build() {
    return this.product;
  }
}
