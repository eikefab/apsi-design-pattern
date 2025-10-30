class Observer {
  update(productId, quantity) {
    throw new Error("update() deve ser implementado pela subclasse");
  }
}

export class EmailNotifier extends Observer {
  constructor(email) {
    super();
    this.email = email;
    this.notifications = [];
  }

  update(productId, quantity) {
    const message = `Produto ${productId} voltou ao estoque! Quantidade disponível: ${quantity}`;
    this.notifications.push(message);
  }
}

export class SMSNotifier extends Observer {
  constructor(phone) {
    super();
    this.phone = phone;
    this.notifications = [];
  }

  update(productId, quantity) {
    const message = `Produto ${productId} disponível! Qty: ${quantity}`;
    this.notifications.push(message);
  }
}

export class ProductStock {
  constructor() {
    this.observers = {};
    this.stock = {};
  }

  subscribe(productId, observer) {
    if (!this.observers[productId]) {
      this.observers[productId] = [];
    }
    this.observers[productId].push(observer);
  }

  unsubscribe(productId, observer) {
    if (!this.observers[productId]) return;
    this.observers[productId] = this.observers[productId].filter(obs => obs !== observer);
  }

  updateStock(productId, quantity) {
    const previousQuantity = this.stock[productId] || 0;
    this.stock[productId] = quantity;

    if (previousQuantity === 0 && quantity > 0) {
      this.notifyObservers(productId, quantity);
    }
  }

  notifyObservers(productId, quantity) {
    if (!this.observers[productId]) return;
    this.observers[productId].forEach(observer => observer.update(productId, quantity));
  }
}
