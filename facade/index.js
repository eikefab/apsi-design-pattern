import express from "express";
import { ECommerceFacade } from "./services.js";

const app = express();
app.use(express.json());

const facade = new ECommerceFacade();

app.post("/order", (req, res) => {
    try {
        const { customerId, products } = req.body;

        if (!customerId || !products || !Array.isArray(products)) {
            return res.status(400).json({
                error: "Campos obrigatórios: customerId, products (array)"
            });
        }

        const result = facade.placeOrder(customerId, products);

        res.status(200).json({
            message: "Pedido realizado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 3004;

app.listen(PORT, () => console.log(`Servidor E-Commerce Facade rodando na porta ${PORT}`));
