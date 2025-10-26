import Logger from "./logger.js";
import assert from "assert";

const logger = new Logger();
const logger2 = new Logger();

assert.deepEqual(logger, logger2, "Instâncias de Logger não são iguais");

logger.log("Esta é uma mensagem de log de teste.");
logger2.log("Esta é outra mensagem de log de teste.");

assert.deepEqual(logger.getLogs(), logger2.getLogs(), "Os logs não correspondem entre as instâncias");

for (let i = 0; i < 150; i++) {
    logger.log(`Log message ${i}`);
}

assert.strictEqual(logger.getLogs().length, 100, "A política de retenção de logs falhou");
assert.deepEqual(logger.getLogs(), logger2.getLogs(), "Os logs não correspondem após várias entradas");

console.log("Todos os testes passaram com sucesso.");

