import assert from "assert";
import {
    DataExporter,
    JSONExporter,
    XMLExporter,
    CSVExporter,
    CompressionDecorator,
    EncryptionDecorator,
    ValidationDecorator,
    TimestampDecorator
} from "./exporter.js";

try {
    const baseExporter = new DataExporter();
    baseExporter.export({});
    assert.fail("DataExporter deveria lançar erro");
} catch (error) {
    assert.strictEqual(
        error.message,
        "export() must be implemented by subclass",
        "Mensagem de erro incorreta"
    );
}

const jsonExporter = new JSONExporter();
const jsonResult = jsonExporter.export({ name: "Test", value: 123 });

assert.ok(jsonResult.includes('"name"'), "JSON deve conter name");
assert.ok(jsonResult.includes('"Test"'), "JSON deve conter Test");
assert.ok(jsonResult.includes('"value"'), "JSON deve conter value");
assert.ok(jsonResult.includes('123'), "JSON deve conter 123");

const xmlExporter = new XMLExporter();
const xmlResult = xmlExporter.export({ name: "Test", value: 123 });

assert.ok(xmlResult.includes('<?xml version="1.0"'), "XML deve ter declaração");
assert.ok(xmlResult.includes('<name>Test</name>'), "XML deve conter elemento name");
assert.ok(xmlResult.includes('<value>123</value>'), "XML deve conter elemento value");

const csvExporter = new CSVExporter();
const csvData = [
    { name: "Alice", age: 30 },
    { name: "Bob", age: 25 }
];
const csvResult = csvExporter.export(csvData);

assert.ok(csvResult.includes('name,age'), "CSV deve ter headers");
assert.ok(csvResult.includes('Alice,30'), "CSV deve conter dados da Alice");
assert.ok(csvResult.includes('Bob,25'), "CSV deve conter dados do Bob");

const compressedExporter = new CompressionDecorator(jsonExporter);
const compressedResult = compressedExporter.export({ test: "data" });

assert.ok(compressedResult.includes('[COMPRESSED:'), "Resultado deve estar comprimido");
assert.ok(compressedResult.includes('bytes]'), "Deve indicar tamanho");

const encryptedExporter = new EncryptionDecorator(jsonExporter, "my-secret-key");
const encryptedResult = encryptedExporter.export({ test: "data" });

assert.ok(encryptedResult.includes('[ENCRYPTED:'), "Resultado deve estar criptografado");
assert.ok(encryptedResult.includes('key=my-secret-key'), "Deve conter a chave");

const validatedExporter = new ValidationDecorator(jsonExporter);
const validatedResult = validatedExporter.export({ test: "data" });

assert.ok(validatedResult.includes('[VALIDATED:'), "Resultado deve estar validado");
assert.ok(validatedResult.includes('checksum='), "Deve conter checksum");

try {
    validatedExporter.export(null);
    assert.fail("Validação deveria falhar com null");
} catch (error) {
    assert.ok(error.message.includes("cannot be null"), "Erro de validação incorreto");
}

const timestampExporter = new TimestampDecorator(jsonExporter);
const timestampResult = timestampExporter.export({ test: "data" });

assert.ok(timestampResult.includes('[TIMESTAMP:'), "Resultado deve ter timestamp");
assert.ok(timestampResult.includes(new Date().getFullYear()), "Timestamp deve ter ano atual");

let exporter = new JSONExporter();
exporter = new ValidationDecorator(exporter);
exporter = new EncryptionDecorator(exporter, "key123");
exporter = new CompressionDecorator(exporter);
exporter = new TimestampDecorator(exporter);

const multiDecoratorResult = exporter.export({ complex: "test" });

assert.ok(multiDecoratorResult.includes('[TIMESTAMP:'), "Deve ter timestamp (último decorator)");
assert.ok(multiDecoratorResult.includes('[COMPRESSED:'), "Deve ter compressão");

const xmlCompressed = new CompressionDecorator(xmlExporter);
const xmlCompressedResult = xmlCompressed.export({ tag: "value" });

assert.ok(xmlCompressedResult.includes('[COMPRESSED:'), "XML comprimido deve ter marcador");

const csvEncrypted = new EncryptionDecorator(csvExporter);
const csvEncryptedResult = csvEncrypted.export([{ a: 1 }, { a: 2 }]);

assert.ok(csvEncryptedResult.includes('[ENCRYPTED:'), "CSV criptografado deve ter marcador");

assert.ok(jsonExporter instanceof DataExporter, "JSONExporter deve ser DataExporter");
assert.ok(compressedExporter instanceof DataExporter, "CompressionDecorator deve ser DataExporter");
assert.ok(encryptedExporter instanceof DataExporter, "EncryptionDecorator deve ser DataExporter");

console.log("Todos os testes passaram com sucesso.");
