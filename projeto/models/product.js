export class Product {
  constructor(type, data) {
    this.id = data.id || `PROD-${Date.now()}`;
    this.type = type;
    this.name = data.name;
    this.price = data.price;
    this.stock = data.stock || 0;
    this.category = data.category || "general";
    this.weight = data.weight || 0;
    this.dimensions = data.dimensions || {};
    this.attributes = data.attributes || {};
  }
}

export class PhysicalProduct extends Product {
  constructor(data) {
    super("physical", data);
    this.requiresShipping = true;
  }
}

export class DigitalProduct extends Product {
  constructor(data) {
    super("digital", data);
    this.downloadLink = data.downloadLink;
    this.requiresShipping = false;
  }
}

export class SubscriptionProduct extends Product {
  constructor(data) {
    super("subscription", data);
    this.period = data.period;
    this.requiresShipping = false;
  }
}
