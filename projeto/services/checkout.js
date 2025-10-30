import { ShippingStrategyPAC, ShippingStrategySEDEX, ShippingStrategyExpress } from "./shipping.js";
import { PercentageDiscount, FixedDiscount } from "./discount.js";
import { CreditCardPayment, PixPayment, BoletoPayment } from "./payment.js";
import { StockValidator, FraudDetector, PaymentValidator, InventoryReserver, OrderConfirmer } from "../validators/order-validators.js";

export class CheckoutService {
  constructor() {
    this.shippingStrategies = {
      PAC: new ShippingStrategyPAC(),
      SEDEX: new ShippingStrategySEDEX(),
      Express: new ShippingStrategyExpress()
    };
  }

  checkout(data) {
    const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const shippingStrategy = this.shippingStrategies[data.shipping.strategy];
    if (!shippingStrategy) {
      throw new Error("Estratégia de frete inválida");
    }

    const shippingCost = shippingStrategy.calculate({
      weight: data.shipping.weight,
      distance: data.shipping.distance,
      totalValue: subtotal
    });

    let discount = 0;
    if (data.discount) {
      let discountStrategy;
      switch (data.discount.type) {
        case "percentage":
          discountStrategy = new PercentageDiscount(data.discount.value);
          break;
        case "fixed":
          discountStrategy = new FixedDiscount(data.discount.value);
          break;
        default:
          discountStrategy = new PercentageDiscount(0);
      }
      discount = discountStrategy.calculate(subtotal);
    }

    const total = subtotal + shippingCost - discount;

    const orderData = {
      items: data.items,
      customer: { ...data.customer, riskScore: 20 },
      payment: {
        method: data.payment.method,
        amount: total,
        available: total + 1000
      },
      logs: []
    };

    const stockValidator = new StockValidator();
    const fraudDetector = new FraudDetector();
    const paymentValidator = new PaymentValidator();
    const inventoryReserver = new InventoryReserver();
    const orderConfirmer = new OrderConfirmer();

    stockValidator
      .setNext(fraudDetector)
      .setNext(paymentValidator)
      .setNext(inventoryReserver)
      .setNext(orderConfirmer);

    const validatedOrder = stockValidator.handle(orderData);

    let paymentProcessor;
    if (data.payment.method === "credit_card") {
      paymentProcessor = new CreditCardPayment(data.payment.card);
    } else if (data.payment.method === "pix") {
      paymentProcessor = new PixPayment({ pixKey: data.payment.pixKey || data.customer.email });
    } else if (data.payment.method === "boleto") {
      paymentProcessor = new BoletoPayment({ customerDocument: data.customer.document || "00000000000" });
    } else {
      throw new Error("Método de pagamento inválido");
    }

    const paymentResult = paymentProcessor.processPayment(total);

    return {
      success: true,
      order: {
        orderId: `ORD-${Date.now()}`,
        status: validatedOrder.status,
        subtotal,
        shippingCost,
        discount,
        total,
        items: data.items,
        shipping: data.shipping,
        logs: validatedOrder.logs
      },
      payment: paymentResult,
      customer: data.customer
    };
  }
}
