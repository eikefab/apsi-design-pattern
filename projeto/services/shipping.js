class ShippingStrategy {
  calculate(order) {
    throw new Error("calculate() deve ser implementado pela subclasse");
  }
}

export class ShippingStrategyPAC extends ShippingStrategy {
  calculate(order) {
    const baseCost = 10;
    const weightCost = order.weight * 2;
    const distanceCost = order.distance * 0.1;
    return baseCost + weightCost + distanceCost;
  }
}

export class ShippingStrategySEDEX extends ShippingStrategy {
  calculate(order) {
    const baseCost = 20;
    const weightCost = order.weight * 3;
    const distanceCost = order.distance * 0.15;
    return baseCost + weightCost + distanceCost;
  }
}

export class ShippingStrategyExpress extends ShippingStrategy {
  calculate(order) {
    const baseCost = 40;
    const weightCost = order.weight * 5;
    const distanceCost = order.distance * 0.25;
    return baseCost + weightCost + distanceCost;
  }
}
