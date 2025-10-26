import express from "express";
import { LegacyPaymentProcessor, NewPaymentSystem, PaymentAdapter } from "./payment.js";

const app = express();
app.use(express.json());

const newPaymentSystem = new NewPaymentSystem();
const paymentAdapter = new PaymentAdapter(newPaymentSystem);

app.post("/payment/legacy", (req, res) => {
    try {
        const { orderId, amount } = req.body;

        if (!orderId || !amount) {
            return res.status(400).json({
                error: "Campos obrigatórios: orderId, amount"
            });
        }

        const result = paymentAdapter.processPayment(orderId, amount);

        res.status(200).json({
            message: "Pagamento processado via interface legada (usando adapter)",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/payment/new", (req, res) => {
    try {
        const { orderId, amount, currency } = req.body;

        if (!orderId || !amount) {
            return res.status(400).json({
                error: "Campos obrigatórios: orderId, amount"
            });
        }

        const paymentRequest = {
            orderId,
            amount,
            timestamp: new Date().toISOString(),
            currency: currency || "BRL"
        };

        const result = newPaymentSystem.executePayment(paymentRequest);

        res.status(200).json({
            message: "Pagamento processado via novo sistema (direto)",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/payment/adapter", (req, res) => {
    try {
        const { orderId, amount } = req.body;

        if (!orderId || !amount) {
            return res.status(400).json({
                error: "Campos obrigatórios: orderId, amount"
            });
        }

        const result = paymentAdapter.processPayment(orderId, amount);

        res.status(200).json({
            message: "Pagamento processado via adapter",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => console.log(`Servidor de Pagamentos rodando na porta ${PORT}`));
