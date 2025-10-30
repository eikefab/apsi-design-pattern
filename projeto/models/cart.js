class CartComponent {
  getPrice() {
    throw new Error("getPrice() deve ser implementado pela subclasse");
  }

  getItems() {
    throw new Error("getItems() deve ser implementado pela subclasse");
  }
}

export class CartItem extends CartComponent {
  constructor(productId, name, price, quantity) {
    super();
    this.productId = productId;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }

  getPrice() {
    return this.price * this.quantity;
  }

  getItems() {
    return [this];
  }
}

export class Bundle extends CartComponent {
  constructor(name, discount = 0) {
    super();
    this.name = name;
    this.discount = discount;
    this.items = [];
  }

  addItem(item) {
    this.items.push(item);
  }

  removeItem(item) {
    const index = this.items.indexOf(item);
    if (index > -1) {
      this.items.splice(index, 1);
    }
  }

  getPrice() {
    const total = this.items.reduce((sum, item) => sum + item.getPrice(), 0);
    return total * (1 - this.discount);
  }

  getItems() {
    return this.items.flatMap(item => item.getItems());
  }
}
