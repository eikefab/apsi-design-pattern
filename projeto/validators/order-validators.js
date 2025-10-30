class OrderHandler {
  constructor() {
    this.nextHandler = null;
  }

  setNext(handler) {
    this.nextHandler = handler;
    return handler;
  }

  handle(order) {
    throw new Error("handle() deve ser implementado pela subclasse");
  }
}

export class StockValidator extends OrderHandler {
  handle(order) {
    for (const item of order.items) {
      if (item.quantity > item.stock) {
        throw new Error(`Estoque insuficiente para o produto ${item.productId}`);
      }
    }
    order.logs.push("Validação de estoque: OK");

    if (this.nextHandler) {
      return this.nextHandler.handle(order);
    }
    return order;
  }
}

export class FraudDetector extends OrderHandler {
  handle(order) {
    const riskScore = order.customer.riskScore || 0;
    if (riskScore > 70) {
      throw new Error("Pedido bloqueado por alto risco de fraude");
    }
    order.logs.push("Detecção de fraude: OK");

    if (this.nextHandler) {
      return this.nextHandler.handle(order);
    }
    return order;
  }
}

export class PaymentValidator extends OrderHandler {
  handle(order) {
    const paymentAmount = order.payment.amount;
    const availableAmount = order.payment.available || 0;

    if (paymentAmount > availableAmount) {
      throw new Error("Saldo insuficiente para pagamento");
    }
    order.logs.push("Validação de pagamento: OK");

    if (this.nextHandler) {
      return this.nextHandler.handle(order);
    }
    return order;
  }
}

export class InventoryReserver extends OrderHandler {
  handle(order) {
    order.logs.push("Reserva de estoque: OK");

    if (this.nextHandler) {
      return this.nextHandler.handle(order);
    }
    return order;
  }
}

export class OrderConfirmer extends OrderHandler {
  handle(order) {
    order.status = "confirmed";
    order.logs.push("Pedido confirmado");
    return order;
  }
}
