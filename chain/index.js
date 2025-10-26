import express from "express";
import {
    InventoryValidator,
    FraudDetector,
    PricingCalculator,
    DiscountApplier,
    OrderPersister
} from "./handlers.js";

const app = express();
app.use(express.json());

const inventoryValidator = new InventoryValidator();
const fraudDetector = new FraudDetector();
const pricingCalculator = new PricingCalculator();
const discountApplier = new DiscountApplier();
const orderPersister = new OrderPersister();

inventoryValidator
    .setNext(fraudDetector)
    .setNext(pricingCalculator)
    .setNext(discountApplier)
    .setNext(orderPersister);

app.post("/order/submit", (req, res) => {
    try {
        const { customerId, items } = req.body;

        if (!customerId || !items || !Array.isArray(items)) {
            return res.status(400).json({
                error: "Campos obrigatórios: customerId, items (array)"
            });
        }

        const order = {
            customerId,
            items,
            logs: []
        };

        const result = inventoryValidator.handle(order);

        if (result.status === 'REJECTED') {
            return res.status(400).json({
                message: "Pedido rejeitado",
                reason: result.reason,
                data: result
            });
        }

        res.status(200).json({
            message: "Pedido processado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/order/:orderId", (req, res) => {
    const { orderId } = req.params;
    const order = orderPersister.getOrder(orderId);

    if (!order) {
        return res.status(404).json({
            error: "Pedido não encontrado"
        });
    }

    res.json(order);
});

app.get("/orders", (_req, res) => {
    const orders = orderPersister.getAllOrders();
    res.json({
        total: orders.length,
        orders
    });
});

const PORT = process.env.PORT || 3007;

