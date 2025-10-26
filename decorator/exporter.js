class DataExporter {
    export(data) {
        throw new Error("export() must be implemented by subclass");
    }
}

class JSONExporter extends DataExporter {
    export(data) {
        return JSON.stringify(data, null, 2);
    }
}

class XMLExporter extends DataExporter {
    export(data) {
        const buildXML = (obj, indent = 0) => {
            const spaces = '  '.repeat(indent);
            let xml = '';

            for (const [key, value] of Object.entries(obj)) {
                if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
                    xml += `${spaces}<${key}>\n${buildXML(value, indent + 1)}${spaces}</${key}>\n`;
                } else if (Array.isArray(value)) {
                    value.forEach(item => {
                        if (typeof item === 'object') {
                            xml += `${spaces}<${key}>\n${buildXML(item, indent + 1)}${spaces}</${key}>\n`;
                        } else {
                            xml += `${spaces}<${key}>${item}</${key}>\n`;
                        }
                    });
                } else {
                    xml += `${spaces}<${key}>${value}</${key}>\n`;
                }
            }
            return xml;
        };

        return `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n${buildXML(data, 1)}</root>`;
    }
}

class CSVExporter extends DataExporter {
    export(data) {
        if (Array.isArray(data)) {
            if (data.length === 0) return '';

            const headers = Object.keys(data[0]);
            const csv = [headers.join(',')];

            data.forEach(row => {
                const values = headers.map(header => {
                    const value = row[header];
                    if (typeof value === 'string' && value.includes(',')) {
                        return `"${value}"`;
                    }
                    return value;
                });
                csv.push(values.join(','));
            });

            return csv.join('\n');
        }

        const entries = Object.entries(data);
        return entries.map(([key, value]) => `${key},${value}`).join('\n');
    }
}

class ExporterDecorator extends DataExporter {
    constructor(exporter) {
        super();
        this.exporter = exporter;
    }

    export(data) {
        return this.exporter.export(data);
    }
}

class CompressionDecorator extends ExporterDecorator {
    export(data) {
        const exportedData = this.exporter.export(data);
        const compressed = this.compress(exportedData);
        return compressed;
    }

    compress(str) {
        const base64 = Buffer.from(str).toString('base64');
        return `[COMPRESSED:${base64.length}bytes]${base64}`;
    }
}

class EncryptionDecorator extends ExporterDecorator {
    constructor(exporter, key = 'default-key') {
        super(exporter);
        this.key = key;
    }

    export(data) {
        const exportedData = this.exporter.export(data);
        const encrypted = this.encrypt(exportedData);
        return encrypted;
    }

    encrypt(str) {
        const base64 = Buffer.from(str).toString('base64');
        return `[ENCRYPTED:key=${this.key}]${base64}`;
    }
}

class ValidationDecorator extends ExporterDecorator {
    export(data) {
        this.validate(data);
        const exportedData = this.exporter.export(data);
        const checksum = this.generateChecksum(exportedData);
        return `[VALIDATED:checksum=${checksum}]\n${exportedData}`;
    }

    validate(data) {
        if (data === null || data === undefined) {
            throw new Error("Data cannot be null or undefined");
        }
        if (typeof data === 'object' && Object.keys(data).length === 0) {
            throw new Error("Data cannot be empty");
        }
    }

    generateChecksum(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    }
}

class TimestampDecorator extends ExporterDecorator {
    export(data) {
        const exportedData = this.exporter.export(data);
        const timestamp = new Date().toISOString();
        return `[TIMESTAMP:${timestamp}]\n${exportedData}`;
    }
}

export {
    DataExporter,
    JSONExporter,
    XMLExporter,
    CSVExporter,
    ExporterDecorator,
    CompressionDecorator,
    EncryptionDecorator,
    ValidationDecorator,
    TimestampDecorator
};
