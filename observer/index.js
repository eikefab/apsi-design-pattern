import express from "express";
import {
    SMSObserver,
    EmailObserver,
    DashboardObserver,
    StockMarket
} from "./stock.js";

const app = express();
app.use(express.json());

const market = new StockMarket();
const observers = new Map();

app.post("/observer/subscribe", (req, res) => {
    try {
        const { symbol, type, name, contact, dashboardId } = req.body;

        if (!symbol || !type) {
            return res.status(400).json({
                error: "Campos obrigatórios: symbol, type"
            });
        }

        let observer;
        const observerId = `${type}-${Date.now()}`;

        switch (type.toLowerCase()) {
            case 'sms':
                if (!contact) return res.status(400).json({ error: "Campo 'contact' obrigatório para SMS" });
                observer = new SMSObserver(name || 'Anônimo', contact);
                break;
            case 'email':
                if (!contact) return res.status(400).json({ error: "Campo 'contact' obrigatório para Email" });
                observer = new EmailObserver(name || 'Anônimo', contact);
                break;
            case 'dashboard':
                observer = new DashboardObserver(dashboardId || `dash-${Date.now()}`);
                break;
            default:
                return res.status(400).json({ error: "Tipo inválido. Use: sms, email ou dashboard" });
        }

        market.subscribe(symbol, observer);
        observers.set(observerId, { symbol, observer });

        res.status(200).json({
            message: "Observer inscrito com sucesso",
            observerId,
            symbol,
            type
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/observer/unsubscribe", (req, res) => {
    try {
        const { observerId } = req.body;

        if (!observerId) {
            return res.status(400).json({
                error: "Campo obrigatório: observerId"
            });
        }

        const data = observers.get(observerId);
        if (!data) {
            return res.status(404).json({
                error: "Observer não encontrado"
            });
        }

        market.unsubscribe(data.symbol, data.observer);
        observers.delete(observerId);

        res.status(200).json({
            message: "Observer removido com sucesso"
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/stock/update", (req, res) => {
    try {
        const { symbol, price } = req.body;

        if (!symbol || price === undefined) {
            return res.status(400).json({
                error: "Campos obrigatórios: symbol, price"
            });
        }

        const result = market.updatePrice(symbol, parseFloat(price));

        res.status(200).json({
            message: "Preço atualizado e observers notificados",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/stock/:symbol", (req, res) => {
    const { symbol } = req.params;
    const price = market.getPrice(symbol);
    const observerCount = market.getObserverCount(symbol);

    res.json({
        symbol,
        price: price || null,
        observers: observerCount
    });
});

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => console.log(`Servidor Stock Market Observer rodando na porta ${PORT}`));
