class CustomerService {
    getCustomer(customerId) {
        const customers = {
            '1': { id: '1', name: 'João Silva', email: 'joao@example.com', creditLimit: 5000 },
            '2': { id: '2', name: 'Maria Santos', email: 'maria@example.com', creditLimit: 3000 },
            '3': { id: '3', name: 'Pedro Costa', email: 'pedro@example.com', creditLimit: 10000 }
        };

        if (!customers[customerId]) {
            throw new Error(`Cliente ${customerId} não encontrado`);
        }

        return customers[customerId];
    }

    validateCustomer(customerId) {
        const customer = this.getCustomer(customerId);
        return true;
    }
}

class ProductService {
    getProduct(productId) {
        const products = {
            'P1': { id: 'P1', name: 'Notebook', price: 3500, stock: 10 },
            'P2': { id: 'P2', name: 'Mouse', price: 50, stock: 100 },
            'P3': { id: 'P3', name: 'Teclado', price: 150, stock: 50 },
            'P4': { id: 'P4', name: 'Monitor', price: 800, stock: 20 }
        };

        if (!products[productId]) {
            throw new Error(`Produto ${productId} não encontrado`);
        }

        return products[productId];
    }

    checkStock(productId, quantity) {
        const product = this.getProduct(productId);
        const available = product.stock >= quantity;
        return available;
    }

    reserveProducts(products) {
        return true;
    }
}

class OrderService {
    createOrder(customerId, products) {
        const orderId = `ORD-${Date.now()}`;
        const total = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);


        return {
            orderId,
            customerId,
            products,
            total,
            status: 'PENDING',
            createdAt: new Date().toISOString()
        };
    }

    confirmOrder(orderId) {
        return { orderId, status: 'CONFIRMED' };
    }
}

class PaymentService {
    processPayment(customerId, amount) {

        if (amount > 10000) {
            throw new Error('Valor excede limite de pagamento');
        }

        const transactionId = `TXN-${Date.now()}`;

        return {
            transactionId,
            amount,
            status: 'APPROVED',
            timestamp: new Date().toISOString()
        };
    }
}

class ECommerceFacade {
    constructor() {
        this.customerService = new CustomerService();
        this.productService = new ProductService();
        this.orderService = new OrderService();
        this.paymentService = new PaymentService();
    }

    placeOrder(customerId, productItems) {
        try {

            this.customerService.validateCustomer(customerId);

            const productsWithDetails = productItems.map(item => {
                const product = this.productService.getProduct(item.productId);
                if (!this.productService.checkStock(item.productId, item.quantity)) {
                    throw new Error(`Estoque insuficiente para ${product.name}`);
                }
                return {
                    ...product,
                    quantity: item.quantity,
                    subtotal: product.price * item.quantity
                };
            });

            this.productService.reserveProducts(productsWithDetails);

            const order = this.orderService.createOrder(customerId, productsWithDetails);

            const payment = this.paymentService.processPayment(customerId, order.total);

            const confirmedOrder = this.orderService.confirmOrder(order.orderId);


            return {
                success: true,
                order: {
                    ...order,
                    status: confirmedOrder.status
                },
                payment,
                customer: this.customerService.getCustomer(customerId)
            };
        } catch (error) {
            throw error;
        }
    }
}

export {
    CustomerService,
    ProductService,
    OrderService,
    PaymentService,
    ECommerceFacade
};
