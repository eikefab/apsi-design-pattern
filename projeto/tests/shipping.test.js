import assert from "assert";
import { ShippingStrategyPAC, ShippingStrategySEDEX, ShippingStrategyExpress } from "../services/shipping.js";

const pacStrategy = new ShippingStrategyPAC();
const sedexStrategy = new ShippingStrategySEDEX();
const expressStrategy = new ShippingStrategyExpress();

const order = { weight: 2, distance: 100, totalValue: 500 };

const pacCost = pacStrategy.calculate(order);
const sedexCost = sedexStrategy.calculate(order);
const expressCost = expressStrategy.calculate(order);

assert.ok(pacCost < sedexCost, "PAC deveria ser mais barato que SEDEX");
assert.ok(sedexCost < expressCost, "SEDEX deveria ser mais barato que Express");
assert.ok(pacCost > 0, "Custo PAC deveria ser maior que zero");

console.log("Todos os testes passaram com sucesso.");
