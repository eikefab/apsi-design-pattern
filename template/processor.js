class PaymentProcessor {
    processPayment(paymentInfo) {

        try {
            this.validate(paymentInfo);

            const result = this.process(paymentInfo);

            this.notify(paymentInfo, result);


            return {
                success: true,
                transactionId: result.transactionId,
                amount: paymentInfo.amount,
                method: this.getPaymentMethod(),
                timestamp: new Date().toISOString(),
                details: result
            };
        } catch (error) {
            throw error;
        }
    }

    validate(paymentInfo) {
        throw new Error("validate() must be implemented by subclass");
    }

    process(paymentInfo) {
        throw new Error("process() must be implemented by subclass");
    }

    notify(paymentInfo, result) {
        throw new Error("notify() must be implemented by subclass");
    }

    getPaymentMethod() {
        throw new Error("getPaymentMethod() must be implemented by subclass");
    }
}

class CreditCardProcessor extends PaymentProcessor {
    validate(paymentInfo) {

        if (!paymentInfo.cardNumber || paymentInfo.cardNumber.length !== 16) {
            throw new Error('Número do cartão inválido');
        }

        if (!paymentInfo.cvv || paymentInfo.cvv.length !== 3) {
            throw new Error('CVV inválido');
        }

        if (!paymentInfo.expiryDate) {
            throw new Error('Data de expiração obrigatória');
        }

        if (paymentInfo.amount <= 0) {
            throw new Error('Valor inválido');
        }
    }

    process(paymentInfo) {

        const fee = paymentInfo.amount * 0.03;

        return {
            transactionId: `CC-${Date.now()}`,
            cardLast4: paymentInfo.cardNumber.slice(-4),
            fee: fee,
            netAmount: paymentInfo.amount - fee
        };
    }

    notify(paymentInfo, result) {
    }

    getPaymentMethod() {
        return 'CREDIT_CARD';
    }
}

class PayPalProcessor extends PaymentProcessor {
    validate(paymentInfo) {

        if (!paymentInfo.email) {
            throw new Error('Email do PayPal obrigatório');
        }

        if (!paymentInfo.email.includes('@')) {
            throw new Error('Email inválido');
        }

        if (paymentInfo.amount <= 0) {
            throw new Error('Valor inválido');
        }

        if (paymentInfo.amount > 10000) {
            throw new Error('Valor excede limite do PayPal');
        }
    }

    process(paymentInfo) {

        const fee = paymentInfo.amount * 0.045;

        return {
            transactionId: `PP-${Date.now()}`,
            paypalEmail: paymentInfo.email,
            fee: fee,
            netAmount: paymentInfo.amount - fee,
            paypalTransactionId: `PAYPAL-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
        };
    }

    notify(paymentInfo, result) {
    }

    getPaymentMethod() {
        return 'PAYPAL';
    }
}

class BankTransferProcessor extends PaymentProcessor {
    validate(paymentInfo) {

        if (!paymentInfo.bankCode) {
            throw new Error('Código do banco obrigatório');
        }

        if (!paymentInfo.accountNumber) {
            throw new Error('Número da conta obrigatório');
        }

        if (!paymentInfo.agency) {
            throw new Error('Agência obrigatória');
        }

        if (paymentInfo.amount <= 0) {
            throw new Error('Valor inválido');
        }
    }

    process(paymentInfo) {

        return {
            transactionId: `BT-${Date.now()}`,
            bankCode: paymentInfo.bankCode,
            agency: paymentInfo.agency,
            accountNumber: paymentInfo.accountNumber,
            fee: 0,
            netAmount: paymentInfo.amount,
            estimatedTime: '1-2 dias úteis'
        };
    }

    notify(paymentInfo, result) {
    }

    getPaymentMethod() {
        return 'BANK_TRANSFER';
    }
}

export {
    PaymentProcessor,
    CreditCardProcessor,
    PayPalProcessor,
    BankTransferProcessor
};
