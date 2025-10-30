import express from "express";
import { ProductFactory, ProductBuilder } from "./services/product-service.js";
import { ProductStock, EmailNotifier, SMSNotifier } from "./services/inventory.js";
import { CartItem, Bundle } from "./models/cart.js";
import { ShippingStrategyPAC, ShippingStrategySEDEX, ShippingStrategyExpress } from "./services/shipping.js";
import {
  PercentageDiscount,
  FixedDiscount,
  ProgressiveDiscount,
  BuyXGetYDiscount,
  FirstPurchaseDecorator,
  LoyaltyDecorator,
  SeasonalDecorator
} from "./services/discount.js";
import { CheckoutService } from "./services/checkout.js";

const app = express();
app.use(express.json());

const productStock = new ProductStock();
const products = [];
const carts = {};
const subscribers = {};
const checkoutService = new CheckoutService();

app.post("/products", (req, res) => {
  try {
    const { type, data, useBuilder } = req.body;

    if (!type && !useBuilder) {
      return res.status(400).json({
        error: "Campos obrigatórios: type ou useBuilder"
      });
    }

    let product;

    if (useBuilder) {
      const builder = new ProductBuilder();
      if (data.name) builder.setName(data.name);
      if (data.price) builder.setPrice(data.price);
      if (data.stock) builder.setStock(data.stock);
      if (data.category) builder.setCategory(data.category);
      if (data.weight) builder.setWeight(data.weight);
      if (data.dimensions) builder.setDimensions(data.dimensions);
      if (data.attributes) builder.setAttributes(data.attributes);
      product = builder.build();
    } else {
      product = ProductFactory.createProduct(type, data);
    }

    products.push(product);

    if (product.stock > 0) {
      productStock.updateStock(product.id, product.stock);
    }

    res.status(201).json({
      message: "Produto criado com sucesso",
      product
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.get("/products", (req, res) => {
  try {
    res.status(200).json({
      message: "Produtos listados com sucesso",
      products
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/stock/subscribe", (req, res) => {
  try {
    const { productId, type, contact } = req.body;

    if (!productId || !type || !contact) {
      return res.status(400).json({
        error: "Campos obrigatórios: productId, type, contact"
      });
    }

    let observer;
    if (type === "email") {
      observer = new EmailNotifier(contact);
    } else if (type === "sms") {
      observer = new SMSNotifier(contact);
    } else {
      return res.status(400).json({
        error: "Tipo de notificação inválido. Use 'email' ou 'sms'"
      });
    }

    productStock.subscribe(productId, observer);

    if (!subscribers[productId]) {
      subscribers[productId] = [];
    }
    subscribers[productId].push({ type, contact, observer });

    res.status(200).json({
      message: "Inscrição realizada com sucesso",
      productId,
      type,
      contact
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/stock/update", (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({
        error: "Campos obrigatórios: productId, quantity"
      });
    }

    productStock.updateStock(productId, quantity);

    const product = products.find(p => p.id === productId);
    if (product) {
      product.stock = quantity;
    }

    res.status(200).json({
      message: "Estoque atualizado com sucesso",
      productId,
      quantity
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/cart/create", (req, res) => {
  try {
    const { customerId } = req.body;

    if (!customerId) {
      return res.status(400).json({
        error: "Campo obrigatório: customerId"
      });
    }

    const cartId = `CART-${Date.now()}`;
    carts[cartId] = {
      customerId,
      items: []
    };

    res.status(201).json({
      message: "Carrinho criado com sucesso",
      cartId,
      customerId
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/cart/add", (req, res) => {
  try {
    const { cartId, productId, name, price, quantity } = req.body;

    if (!cartId || !productId || !name || !price || !quantity) {
      return res.status(400).json({
        error: "Campos obrigatórios: cartId, productId, name, price, quantity"
      });
    }

    if (!carts[cartId]) {
      return res.status(404).json({
        error: "Carrinho não encontrado"
      });
    }

    const item = new CartItem(productId, name, price, quantity);
    carts[cartId].items.push(item);

    const total = carts[cartId].items.reduce((sum, item) => sum + item.getPrice(), 0);

    res.status(200).json({
      message: "Item adicionado ao carrinho",
      cartId,
      item: {
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: item.getPrice()
      },
      cartTotal: total
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/cart/bundle", (req, res) => {
  try {
    const { cartId, bundleName, items, discount } = req.body;

    if (!cartId || !bundleName || !items || !Array.isArray(items)) {
      return res.status(400).json({
        error: "Campos obrigatórios: cartId, bundleName, items (array)"
      });
    }

    if (!carts[cartId]) {
      return res.status(404).json({
        error: "Carrinho não encontrado"
      });
    }

    const bundle = new Bundle(bundleName, discount || 0);

    items.forEach(itemData => {
      const cartItem = new CartItem(
        itemData.productId,
        itemData.name,
        itemData.price,
        itemData.quantity
      );
      bundle.addItem(cartItem);
    });

    carts[cartId].items.push(bundle);

    const total = carts[cartId].items.reduce((sum, item) => sum + item.getPrice(), 0);

    res.status(200).json({
      message: "Bundle adicionado ao carrinho",
      cartId,
      bundle: {
        name: bundleName,
        discount: discount || 0,
        price: bundle.getPrice()
      },
      cartTotal: total
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.get("/cart/:cartId", (req, res) => {
  try {
    const { cartId } = req.params;

    if (!carts[cartId]) {
      return res.status(404).json({
        error: "Carrinho não encontrado"
      });
    }

    const cart = carts[cartId];
    const total = cart.items.reduce((sum, item) => sum + item.getPrice(), 0);

    res.status(200).json({
      message: "Carrinho recuperado com sucesso",
      cartId,
      customerId: cart.customerId,
      items: cart.items.map(item => {
        if (item instanceof Bundle) {
          return {
            type: "bundle",
            name: item.name,
            discount: item.discount,
            price: item.getPrice(),
            items: item.getItems().map(i => ({
              productId: i.productId,
              name: i.name,
              price: i.price,
              quantity: i.quantity
            }))
          };
        } else {
          return {
            type: "item",
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            total: item.getPrice()
          };
        }
      }),
      total
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/shipping/calculate", (req, res) => {
  try {
    const { strategy, weight, distance, totalValue } = req.body;

    if (!strategy || weight === undefined || distance === undefined) {
      return res.status(400).json({
        error: "Campos obrigatórios: strategy, weight, distance"
      });
    }

    let shippingStrategy;
    switch (strategy) {
      case "PAC":
        shippingStrategy = new ShippingStrategyPAC();
        break;
      case "SEDEX":
        shippingStrategy = new ShippingStrategySEDEX();
        break;
      case "Express":
        shippingStrategy = new ShippingStrategyExpress();
        break;
      default:
        return res.status(400).json({
          error: "Estratégia inválida. Use: PAC, SEDEX ou Express"
        });
    }

    const cost = shippingStrategy.calculate({ weight, distance, totalValue: totalValue || 0 });

    res.status(200).json({
      message: "Frete calculado com sucesso",
      strategy,
      cost,
      details: {
        weight,
        distance,
        totalValue: totalValue || 0
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/discount/calculate", (req, res) => {
  try {
    const { type, value, amount, items, decorators, context } = req.body;

    if (!type || value === undefined || amount === undefined) {
      return res.status(400).json({
        error: "Campos obrigatórios: type, value, amount"
      });
    }

    let discountStrategy;
    switch (type) {
      case "percentage":
        discountStrategy = new PercentageDiscount(value);
        break;
      case "fixed":
        discountStrategy = new FixedDiscount(value);
        break;
      case "progressive":
        discountStrategy = new ProgressiveDiscount(value);
        break;
      case "buyXgetY":
        discountStrategy = new BuyXGetYDiscount(value.buy, value.get);
        break;
      default:
        return res.status(400).json({
          error: "Tipo de desconto inválido"
        });
    }

    if (decorators && Array.isArray(decorators)) {
      decorators.forEach(decorator => {
        switch (decorator.type) {
          case "firstPurchase":
            discountStrategy = new FirstPurchaseDecorator(discountStrategy);
            break;
          case "loyalty":
            discountStrategy = new LoyaltyDecorator(discountStrategy, decorator.minPurchases);
            break;
          case "seasonal":
            discountStrategy = new SeasonalDecorator(discountStrategy, decorator.isActive);
            break;
        }
      });
    }

    const discount = discountStrategy.calculate(amount, items || [], context || {});
    const description = discountStrategy.getDescription ? discountStrategy.getDescription() : "Desconto";

    res.status(200).json({
      message: "Desconto calculado com sucesso",
      discount,
      description,
      originalAmount: amount,
      finalAmount: amount - discount
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

app.post("/checkout", (req, res) => {
  try {
    const { customer, items, shipping, payment, discount } = req.body;

    if (!customer || !items || !shipping || !payment) {
      return res.status(400).json({
        error: "Campos obrigatórios: customer, items, shipping, payment"
      });
    }

    const result = checkoutService.checkout({
      customer,
      items,
      shipping,
      payment,
      discount
    });

    res.status(200).json({
      message: "Checkout realizado com sucesso",
      ...result
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3009;
app.listen(PORT, () => {
  console.log(`Servidor E-commerce rodando na porta ${PORT}`);
});
