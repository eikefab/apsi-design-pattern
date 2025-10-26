import express from "express";
import {
    JSONExporter,
    XMLExporter,
    CSVExporter,
    CompressionDecorator,
    EncryptionDecorator,
    ValidationDecorator,
    TimestampDecorator
} from "./exporter.js";

const app = express();
app.use(express.json());

const createExporter = (format, decorators = []) => {
    let exporter;

    switch (format.toLowerCase()) {
        case 'json':
            exporter = new JSONExporter();
            break;
        case 'xml':
            exporter = new XMLExporter();
            break;
        case 'csv':
            exporter = new CSVExporter();
            break;
        default:
            throw new Error(`Formato não suportado: ${format}`);
    }

    decorators.forEach(decorator => {
        switch (decorator.type.toLowerCase()) {
            case 'compression':
                exporter = new CompressionDecorator(exporter);
                break;
            case 'encryption':
                exporter = new EncryptionDecorator(exporter, decorator.key);
                break;
            case 'validation':
                exporter = new ValidationDecorator(exporter);
                break;
            case 'timestamp':
                exporter = new TimestampDecorator(exporter);
                break;
            default:
                throw new Error(`Decorator não suportado: ${decorator.type}`);
        }
    });

    return exporter;
};

app.post("/export", (req, res) => {
    try {
        const { data, format, decorators } = req.body;

        if (!data || !format) {
            return res.status(400).json({
                error: "Campos obrigatórios: data, format"
            });
        }

        const exporter = createExporter(format, decorators || []);
        const result = exporter.export(data);

        res.status(200).json({
            message: "Dados exportados com sucesso",
            format,
            decorators: (decorators || []).map(d => d.type),
            exported: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/export/json", (req, res) => {
    try {
        const { data, decorators } = req.body;

        if (!data) {
            return res.status(400).json({
                error: "Campo obrigatório: data"
            });
        }

        const exporter = createExporter('json', decorators || []);
        const result = exporter.export(data);

        res.status(200).json({
            message: "Dados exportados em JSON",
            exported: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/export/xml", (req, res) => {
    try {
        const { data, decorators } = req.body;

        if (!data) {
            return res.status(400).json({
                error: "Campo obrigatório: data"
            });
        }

        const exporter = createExporter('xml', decorators || []);
        const result = exporter.export(data);

        res.status(200).json({
            message: "Dados exportados em XML",
            exported: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/export/csv", (req, res) => {
    try {
        const { data, decorators } = req.body;

        if (!data) {
            return res.status(400).json({
                error: "Campo obrigatório: data"
            });
        }

        const exporter = createExporter('csv', decorators || []);
        const result = exporter.export(data);

        res.status(200).json({
            message: "Dados exportados em CSV",
            exported: result
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.get("/export/formats", (_req, res) => {
    res.json({
        formats: ['json', 'xml', 'csv'],
        decorators: [
            { type: 'compression', description: 'Comprime os dados exportados' },
            { type: 'encryption', description: 'Criptografa os dados exportados', options: { key: 'string' } },
            { type: 'validation', description: 'Valida e adiciona checksum aos dados' },
            { type: 'timestamp', description: 'Adiciona timestamp aos dados exportados' }
        ]
    });
});

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => console.log(`Servidor de Exportação rodando na porta ${PORT}`));
