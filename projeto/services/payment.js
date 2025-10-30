class PaymentProcessor {
  constructor(paymentData) {
    this.paymentData = paymentData;
  }

  processPayment(amount) {
    this.validatePayment(amount);
    const authResult = this.authorizePayment(amount);
    const captureResult = this.capturePayment(authResult);
    return this.finalizePayment(captureResult);
  }

  validatePayment(amount) {
    throw new Error("validatePayment() deve ser implementado pela subclasse");
  }

  authorizePayment(amount) {
    throw new Error("authorizePayment() deve ser implementado pela subclasse");
  }

  capturePayment(authResult) {
    throw new Error("capturePayment() deve ser implementado pela subclasse");
  }

  finalizePayment(captureResult) {
    throw new Error("finalizePayment() deve ser implementado pela subclasse");
  }
}

export class CreditCardPayment extends PaymentProcessor {
  validatePayment(amount) {
    const cardNumber = this.paymentData.cardNumber || this.paymentData.number;
    if (!cardNumber || !this.paymentData.cvv || !this.paymentData.expiry) {
      throw new Error("Dados do cartão incompletos");
    }
    if (amount <= 0) {
      throw new Error("Valor inválido");
    }
  }

  authorizePayment(amount) {
    return {
      authorized: true,
      authCode: `AUTH-${Date.now()}`,
      amount
    };
  }

  capturePayment(authResult) {
    return {
      captured: true,
      transactionId: `TXN-${Date.now()}`,
      amount: authResult.amount
    };
  }

  finalizePayment(captureResult) {
    return {
      status: "approved",
      method: "credit_card",
      transactionId: captureResult.transactionId,
      amount: captureResult.amount
    };
  }
}

export class PixPayment extends PaymentProcessor {
  validatePayment(amount) {
    if (!this.paymentData.pixKey) {
      throw new Error("Chave PIX não fornecida");
    }
    if (amount <= 0) {
      throw new Error("Valor inválido");
    }
  }

  authorizePayment(amount) {
    return {
      authorized: true,
      amount
    };
  }

  capturePayment(authResult) {
    return {
      qrCode: `00020126580014br.gov.bcb.pix${Date.now()}`,
      amount: authResult.amount
    };
  }

  finalizePayment(captureResult) {
    return {
      status: "pending",
      method: "pix",
      qrCode: captureResult.qrCode,
      amount: captureResult.amount,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString()
    };
  }
}

export class BoletoPayment extends PaymentProcessor {
  validatePayment(amount) {
    if (!this.paymentData.customerDocument) {
      throw new Error("Documento do cliente não fornecido");
    }
    if (amount <= 0) {
      throw new Error("Valor inválido");
    }
  }

  authorizePayment(amount) {
    return {
      authorized: true,
      amount
    };
  }

  capturePayment(authResult) {
    return {
      barcode: `34191.79001 01043.510047 91020.150008 1 ${Date.now()}`,
      amount: authResult.amount
    };
  }

  finalizePayment(captureResult) {
    return {
      status: "pending",
      method: "boleto",
      barcode: captureResult.barcode,
      amount: captureResult.amount,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    };
  }
}

class PaymentAdapter {
  pay(paymentData) {
    throw new Error("pay() deve ser implementado pela subclasse");
  }
}

export class StripeAdapter extends PaymentAdapter {
  constructor(config) {
    super();
    this.apiKey = config.apiKey;
  }

  pay(paymentData) {
    const stripePayload = {
      amount: paymentData.amount * 100,
      currency: "brl",
      source: paymentData.card.number,
      description: `Payment for ${paymentData.customer.name}`
    };

    const externalId = `stripe_${Date.now()}`;

    return {
      status: "success",
      externalId,
      amount: paymentData.amount,
      processedAt: new Date().toISOString()
    };
  }
}

export class PagSeguroAdapter extends PaymentAdapter {
  constructor(config) {
    super();
    this.email = config.email;
    this.token = config.token;
  }

  pay(paymentData) {
    const pagSeguroPayload = {
      itemAmount: paymentData.amount.toFixed(2),
      senderEmail: paymentData.customer.email,
      creditCardToken: paymentData.card.number
    };

    const externalId = `pagseg_${Date.now()}`;

    return {
      status: "success",
      externalId,
      amount: paymentData.amount,
      processedAt: new Date().toISOString()
    };
  }
}
