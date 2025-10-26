class OrderHandler {
    constructor() {
        this.nextHandler = null;
    }

    setNext(handler) {
        this.nextHandler = handler;
        return handler;
    }

    handle(order) {
        throw new Error("handle() must be implemented by subclass");
    }
}

class InventoryValidator extends OrderHandler {
    constructor(inventory) {
        super();
        this.inventory = inventory || {
            'P1': 10,
            'P2': 100,
            'P3': 50,
            'P4': 20
        };
    }

    handle(order) {

        for (const item of order.items) {
            const available = this.inventory[item.productId] || 0;
            if (available < item.quantity) {
                order.status = 'REJECTED';
                order.reason = `Estoque insuficiente para produto ${item.productId}`;
                return order;
            }
        }

        order.logs = order.logs || [];
        order.logs.push('Estoque validado');

        if (this.nextHandler) {
            return this.nextHandler.handle(order);
        }

        return order;
    }
}

class FraudDetector extends OrderHandler {
    handle(order) {

        if (order.total > 50000) {
            order.status = 'REJECTED';
            order.reason = 'Valor suspeito - possível fraude';
            return order;
        }

        if (order.items.length > 50) {
            order.status = 'REJECTED';
            order.reason = 'Quantidade de itens suspeita';
            return order;
        }

        order.logs = order.logs || [];
        order.logs.push('Fraude verificada');

        if (this.nextHandler) {
            return this.nextHandler.handle(order);
        }

        return order;
    }
}

class PricingCalculator extends OrderHandler {
    handle(order) {

        let total = 0;
        order.items.forEach(item => {
            item.subtotal = item.price * item.quantity;
            total += item.subtotal;
        });

        order.subtotal = total;
        order.tax = total * 0.1;
        order.total = total + order.tax;

        order.logs = order.logs || [];
        order.logs.push('Preços calculados');

        if (this.nextHandler) {
            return this.nextHandler.handle(order);
        }

        return order;
    }
}

class DiscountApplier extends OrderHandler {
    handle(order) {

        let discount = 0;

        if (order.total > 1000) {
            discount = order.total * 0.05;
            order.discountReason = 'Desconto de 5% para compras acima de R$ 1000';
        } else if (order.total > 500) {
            discount = order.total * 0.03;
            order.discountReason = 'Desconto de 3% para compras acima de R$ 500';
        }

        order.discount = discount;
        order.total = order.total - discount;

        order.logs = order.logs || [];
        order.logs.push(`Desconto aplicado: R$ ${discount.toFixed(2)}`);

        if (this.nextHandler) {
            return this.nextHandler.handle(order);
        }

        return order;
    }
}

class OrderPersister extends OrderHandler {
    constructor() {
        super();
        this.orders = new Map();
    }

    handle(order) {

        order.orderId = `ORD-${Date.now()}`;
        order.status = 'CONFIRMED';
        order.createdAt = new Date().toISOString();

        this.orders.set(order.orderId, order);

        order.logs = order.logs || [];
        order.logs.push('Pedido persistido');

        if (this.nextHandler) {
            return this.nextHandler.handle(order);
        }

        return order;
    }

    getOrder(orderId) {
        return this.orders.get(orderId);
    }

    getAllOrders() {
        return Array.from(this.orders.values());
    }
}

export {
    OrderHandler,
    InventoryValidator,
    FraudDetector,
    PricingCalculator,
    DiscountApplier,
    OrderPersister
};
