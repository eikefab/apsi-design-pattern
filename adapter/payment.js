class LegacyPaymentProcessor {
    processPayment(orderId, amount) {
        throw new Error("processPayment() must be implemented by subclass");
    }
}

class NewPaymentSystem {
    executePayment(paymentRequest) {
        const { orderId, amount, timestamp, currency } = paymentRequest;


        return {
            success: true,
            transactionId: `TXN-${Date.now()}-${orderId}`,
            orderId,
            amount,
            currency,
            timestamp,
            processor: "NewPaymentSystem"
        };
    }
}

class PaymentAdapter extends LegacyPaymentProcessor {
    constructor(newPaymentSystem) {
        super();
        this.newPaymentSystem = newPaymentSystem;
    }

    processPayment(orderId, amount) {
        const paymentRequest = {
            orderId,
            amount,
            timestamp: new Date().toISOString(),
            currency: "BRL"
        };

        const result = this.newPaymentSystem.executePayment(paymentRequest);

        return {
            success: result.success,
            transactionId: result.transactionId,
            orderId: result.orderId,
            amount: result.amount
        };
    }
}

export { LegacyPaymentProcessor, NewPaymentSystem, PaymentAdapter };
