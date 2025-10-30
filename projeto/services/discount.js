class DiscountStrategy {
  calculate(amount, items = [], context = {}) {
    throw new Error("calculate() deve ser implementado pela subclasse");
  }
}

export class PercentageDiscount extends DiscountStrategy {
  constructor(percentage) {
    super();
    this.percentage = percentage;
  }

  calculate(amount) {
    return amount * (this.percentage / 100);
  }
}

export class FixedDiscount extends DiscountStrategy {
  constructor(amount) {
    super();
    this.amount = amount;
  }

  calculate(totalAmount) {
    return Math.min(this.amount, totalAmount);
  }

  getDescription() {
    return `Fixo (R$${this.amount})`;
  }
}

export class ProgressiveDiscount extends DiscountStrategy {
  constructor(tiers) {
    super();
    this.tiers = tiers;
  }

  calculate(amount) {
    for (const tier of this.tiers) {
      if (amount >= tier.min && amount < tier.max) {
        return amount * (tier.discount / 100);
      }
    }
    return 0;
  }
}

export class BuyXGetYDiscount extends DiscountStrategy {
  constructor(buyQuantity, getQuantity) {
    super();
    this.buyQuantity = buyQuantity;
    this.getQuantity = getQuantity;
  }

  calculate(amount, items) {
    if (!items || items.length === 0) return 0;

    const item = items[0];
    const totalQuantity = item.quantity;
    const freeItems = Math.floor(totalQuantity / (this.buyQuantity + this.getQuantity)) * this.getQuantity;
    const unitPrice = item.price;

    return freeItems * unitPrice;
  }
}

class DiscountDecorator extends DiscountStrategy {
  constructor(discount) {
    super();
    this.wrappedDiscount = discount;
  }

  calculate(amount, items = [], context = {}) {
    return this.wrappedDiscount.calculate(amount, items, context);
  }

  getDescription() {
    return this.wrappedDiscount.getDescription ? this.wrappedDiscount.getDescription() : "Desconto";
  }
}

export class FirstPurchaseDecorator extends DiscountDecorator {
  calculate(amount, items, context) {
    const baseDiscount = super.calculate(amount, items, context);
    if (context.isFirstPurchase) {
      return baseDiscount + (amount * 0.05);
    }
    return baseDiscount;
  }

  getDescription() {
    return super.getDescription() + " + Primeira Compra (5%)";
  }
}

export class LoyaltyDecorator extends DiscountDecorator {
  constructor(discount, minPurchases) {
    super(discount);
    this.minPurchases = minPurchases;
  }

  calculate(amount, items, context) {
    const baseDiscount = super.calculate(amount, items, context);
    if (context.purchaseCount >= this.minPurchases) {
      return baseDiscount + (amount * 0.03);
    }
    return baseDiscount;
  }

  getDescription() {
    return super.getDescription() + " + Fidelidade (3%)";
  }
}

export class SeasonalDecorator extends DiscountDecorator {
  constructor(discount, isActive) {
    super(discount);
    this.isActive = isActive;
  }

  calculate(amount, items, context) {
    const baseDiscount = super.calculate(amount, items, context);
    if (context.isSeason && this.isActive) {
      return baseDiscount + (amount * 0.07);
    }
    return baseDiscount;
  }

  getDescription() {
    return super.getDescription() + " + Sazonal (7%)";
  }
}
