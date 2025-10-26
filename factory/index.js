import express from "express";
import NotificationFactory from "./notification.js";

const app = express();
app.use(express.json());

app.post("/notifications/send", (req, res) => {
    try {
        const { type, recipient, subject, content } = req.body;

        if (!type || !recipient || !content) {
            return res.status(400).json({
                error: "Campos obrigatórios: type, recipient, content"
            });
        }

        const result = NotificationFactory.notify(type, recipient, subject || "", content);

        res.status(200).json({
            message: "Notificação enviada com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/notifications/send-auto", (req, res) => {
    try {
        const { recipient, subject, content } = req.body;

        if (!recipient || !content) {
            return res.status(400).json({
                error: "Campos obrigatórios: recipient, content"
            });
        }

        const service = NotificationFactory.determineServiceByRecipient(recipient);
        const result = service.sendNotification(recipient, subject || "", content);

        res.status(200).json({
            message: "Notificação enviada com sucesso (canal auto-detectado)",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/notifications/email", (req, res) => {
    try {
        const { recipient, subject, content } = req.body;

        if (!recipient || !content) {
            return res.status(400).json({
                error: "Campos obrigatórios: recipient, content"
            });
        }

        const result = NotificationFactory.notify("email", recipient, subject || "", content);

        res.status(200).json({
            message: "Email enviado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/notifications/sms", (req, res) => {
    try {
        const { recipient, content } = req.body;

        if (!recipient || !content) {
            return res.status(400).json({
                error: "Campos obrigatórios: recipient, content"
            });
        }

        const result = NotificationFactory.notify("sms", recipient, "", content);

        res.status(200).json({
            message: "SMS enviado com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/notifications/push", (req, res) => {
    try {
        const { recipient, subject, content } = req.body;

        if (!recipient || !content) {
            return res.status(400).json({
                error: "Campos obrigatórios: recipient, content"
            });
        }

        const result = NotificationFactory.notify("push", recipient, subject || "", content);

        res.status(200).json({
            message: "Push notification enviada com sucesso",
            data: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/notifications/channels", (_req, res) => {
    res.json({
        channels: Object.keys(NotificationFactory.services),
        description: {
            email: "Notificações por email - requer endereço de email",
            sms: "Notificações por SMS - requer número de telefone",
            push: "Notificações push - requer ID de usuário"
        }
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => console.log(`Servidor de Notificações rodando na porta ${PORT}`));
