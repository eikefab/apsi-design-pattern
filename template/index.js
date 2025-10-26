import express from "express";
import {
    CreditCardProcessor,
    PayPalProcessor,
    BankTransferProcessor
} from "./processor.js";

const app = express();
app.use(express.json());

const processors = {
    'credit_card': new CreditCardProcessor(),
    'paypal': new PayPalProcessor(),
    'bank_transfer': new BankTransferProcessor()
};

app.post("/payment/process", (req, res) => {
    try {
        const { method, paymentInfo } = req.body;

        if (!method || !paymentInfo) {
            return res.status(400).json({
                error: "Campos obrigatórios: method, paymentInfo"
            });
        }

        const processor = processors[method.toLowerCase()];

        if (!processor) {
            return res.status(400).json({
                error: `Método não suportado: ${method}. Use: credit_card, paypal ou bank_transfer`
            });
        }

        const result = processor.processPayment(paymentInfo);

        res.status(200).json({
            message: "Pagamento processado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/payment/methods", (_req, res) => {
    res.json({
        methods: [
            {
                type: 'credit_card',
                name: 'Cartão de Crédito',
                requiredFields: ['cardNumber', 'cvv', 'expiryDate', 'amount'],
                fee: '3%'
            },
            {
                type: 'paypal',
                name: 'PayPal',
                requiredFields: ['email', 'amount'],
                fee: '4.5%',
                maxAmount: 10000
            },
            {
                type: 'bank_transfer',
                name: 'Transferência Bancária',
                requiredFields: ['bankCode', 'agency', 'accountNumber', 'amount'],
                fee: '0%',
                processingTime: '1-2 dias úteis'
            }
        ]
    });
});

const PORT = process.env.PORT || 3008;

app.listen(PORT, () => console.log(`Servidor Payment Template rodando na porta ${PORT}`));
