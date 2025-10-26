import express from "express";
import {
    NoDiscount,
    PercentageDiscount,
    FixedDiscount,
    BuyXGetYDiscount,
    ProgressiveDiscount,
    PricingService
} from "./discount.js";

const app = express();
app.use(express.json());

const createStrategy = (strategyConfig) => {
    const { type, ...params } = strategyConfig;

    switch (type.toLowerCase()) {
        case 'none':
            return new NoDiscount();
        case 'percentage':
            return new PercentageDiscount(params.percentage);
        case 'fixed':
            return new FixedDiscount(params.amount);
        case 'buyxgety':
            return new BuyXGetYDiscount(params.buy, params.get, params.itemPrice);
        case 'progressive':
            return new ProgressiveDiscount(params.thresholds);
        default:
            throw new Error(`Estratégia não suportada: ${type}`);
    }
};

app.post("/pricing/calculate", (req, res) => {
    try {
        const { amount, strategy } = req.body;

        if (amount === undefined || !strategy) {
            return res.status(400).json({
                error: "Campos obrigatórios: amount, strategy"
            });
        }

        const discountStrategy = createStrategy(strategy);
        const pricingService = new PricingService(discountStrategy);
        const result = pricingService.calculatePrice(amount);

        res.status(200).json({
            message: "Preço calculado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/pricing/strategies", (_req, res) => {
    res.json({
        strategies: [
            {
                type: 'none',
                description: 'Sem desconto',
                example: { type: 'none' }
            },
            {
                type: 'percentage',
                description: 'Desconto percentual',
                params: { percentage: 'number (0-100)' },
                example: { type: 'percentage', percentage: 10 }
            },
            {
                type: 'fixed',
                description: 'Desconto fixo em reais',
                params: { amount: 'number' },
                example: { type: 'fixed', amount: 50 }
            },
            {
                type: 'buyxgety',
                description: 'Compre X leve Y',
                params: { buy: 'number', get: 'number', itemPrice: 'number' },
                example: { type: 'buyxgety', buy: 2, get: 1, itemPrice: 10 }
            },
            {
                type: 'progressive',
                description: 'Desconto progressivo por faixa de valor',
                params: { thresholds: 'array<{minAmount, percentage}>' },
                example: {
                    type: 'progressive',
                    thresholds: [
                        { minAmount: 100, percentage: 5 },
                        { minAmount: 500, percentage: 10 },
                        { minAmount: 1000, percentage: 15 }
                    ]
                }
            }
        ]
    });
});

const PORT = process.env.PORT || 3006;

app.listen(PORT, () => console.log(`Servidor Pricing Strategy rodando na porta ${PORT}`));
