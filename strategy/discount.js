class DiscountStrategy {
    applyDiscount(amount) {
        throw new Error("applyDiscount() must be implemented by subclass");
    }

    getDescription() {
        throw new Error("getDescription() must be implemented by subclass");
    }
}

class NoDiscount extends DiscountStrategy {
    applyDiscount(amount) {
        return {
            originalAmount: amount,
            discount: 0,
            finalAmount: amount
        };
    }

    getDescription() {
        return "Sem desconto";
    }
}

class PercentageDiscount extends DiscountStrategy {
    constructor(percentage) {
        super();
        this.percentage = percentage;
    }

    applyDiscount(amount) {
        const discount = amount * (this.percentage / 100);
        return {
            originalAmount: amount,
            discount,
            finalAmount: amount - discount,
            details: `${this.percentage}% de desconto`
        };
    }

    getDescription() {
        return `Desconto de ${this.percentage}%`;
    }
}

class FixedDiscount extends DiscountStrategy {
    constructor(fixedAmount) {
        super();
        this.fixedAmount = fixedAmount;
    }

    applyDiscount(amount) {
        const discount = Math.min(this.fixedAmount, amount);
        return {
            originalAmount: amount,
            discount,
            finalAmount: amount - discount,
            details: `R$ ${this.fixedAmount.toFixed(2)} de desconto`
        };
    }

    getDescription() {
        return `Desconto fixo de R$ ${this.fixedAmount.toFixed(2)}`;
    }
}

class BuyXGetYDiscount extends DiscountStrategy {
    constructor(buyQuantity, getQuantity, itemPrice) {
        super();
        this.buyQuantity = buyQuantity;
        this.getQuantity = getQuantity;
        this.itemPrice = itemPrice;
    }

    applyDiscount(amount) {
        const totalItems = Math.floor(amount / this.itemPrice);
        const promotionSets = Math.floor(totalItems / (this.buyQuantity + this.getQuantity));
        const discount = promotionSets * this.getQuantity * this.itemPrice;

        return {
            originalAmount: amount,
            discount,
            finalAmount: amount - discount,
            details: `Compre ${this.buyQuantity} leve ${this.getQuantity} (${promotionSets} promoções aplicadas)`
        };
    }

    getDescription() {
        return `Compre ${this.buyQuantity} leve ${this.getQuantity}`;
    }
}

class ProgressiveDiscount extends DiscountStrategy {
    constructor(thresholds) {
        super();
        this.thresholds = thresholds.sort((a, b) => b.minAmount - a.minAmount);
    }

    applyDiscount(amount) {
        for (const threshold of this.thresholds) {
            if (amount >= threshold.minAmount) {
                const discount = amount * (threshold.percentage / 100);
                return {
                    originalAmount: amount,
                    discount,
                    finalAmount: amount - discount,
                    details: `${threshold.percentage}% para compras acima de R$ ${threshold.minAmount}`
                };
            }
        }

        return {
            originalAmount: amount,
            discount: 0,
            finalAmount: amount,
            details: 'Valor mínimo não atingido'
        };
    }

    getDescription() {
        const ranges = this.thresholds.map(t => `${t.percentage}% (>R$ ${t.minAmount})`).join(', ');
        return `Desconto progressivo: ${ranges}`;
    }
}

class PricingService {
    constructor(strategy = new NoDiscount()) {
        this.strategy = strategy;
    }

    setStrategy(strategy) {
        this.strategy = strategy;
    }

    calculatePrice(amount) {

        const result = this.strategy.applyDiscount(amount);


        return result;
    }
}

export {
    DiscountStrategy,
    NoDiscount,
    PercentageDiscount,
    FixedDiscount,
    BuyXGetYDiscount,
    ProgressiveDiscount,
    PricingService
};
