class Observer {
    update(symbol, price, oldPrice) {
        throw new Error("update() must be implemented by subclass");
    }
}

class SMSObserver extends Observer {
    constructor(name, phone) {
        super();
        this.name = name;
        this.phone = phone;
    }

    update(symbol, price, oldPrice) {
        const change = ((price - oldPrice) / oldPrice * 100).toFixed(2);
        return {
            type: 'SMS',
            recipient: this.phone,
            message: `${symbol} mudou para R$ ${price.toFixed(2)}`
        };
    }
}

class EmailObserver extends Observer {
    constructor(name, email) {
        super();
        this.name = name;
        this.email = email;
    }

    update(symbol, price, oldPrice) {
        const change = price - oldPrice;
        return {
            type: 'EMAIL',
            recipient: this.email,
            subject: `Atualização de ${symbol}`,
            body: `O preço mudou de R$ ${oldPrice.toFixed(2)} para R$ ${price.toFixed(2)} (${change > 0 ? '+' : ''}R$ ${change.toFixed(2)})`
        };
    }
}

class DashboardObserver extends Observer {
    constructor(dashboardId) {
        super();
        this.dashboardId = dashboardId;
        this.history = [];
    }

    update(symbol, price, oldPrice) {
        const entry = {
            symbol,
            price,
            oldPrice,
            timestamp: new Date().toISOString()
        };
        this.history.push(entry);
        return {
            type: 'DASHBOARD',
            dashboardId: this.dashboardId,
            data: entry
        };
    }

    getHistory() {
        return this.history;
    }
}

class StockMarket {
    constructor() {
        this.observers = {};
        this.stocks = {};
    }

    subscribe(symbol, observer) {
        if (!this.observers[symbol]) {
            this.observers[symbol] = [];
        }

        if (!this.observers[symbol].includes(observer)) {
            this.observers[symbol].push(observer);
            return true;
        }

        return false;
    }

    unsubscribe(symbol, observer) {
        if (!this.observers[symbol]) {
            return false;
        }

        const index = this.observers[symbol].indexOf(observer);
        if (index > -1) {
            this.observers[symbol].splice(index, 1);
            return true;
        }

        return false;
    }

    updatePrice(symbol, newPrice) {
        const oldPrice = this.stocks[symbol] || newPrice;
        this.stocks[symbol] = newPrice;


        const notifications = [];

        if (this.observers[symbol]) {
            for (const observer of this.observers[symbol]) {
                const notification = observer.update(symbol, newPrice, oldPrice);
                notifications.push(notification);
            }
        }

        return {
            symbol,
            oldPrice,
            newPrice,
            notificationsSent: notifications.length,
            notifications
        };
    }

    getPrice(symbol) {
        return this.stocks[symbol];
    }

    getObserverCount(symbol) {
        return this.observers[symbol] ? this.observers[symbol].length : 0;
    }
}

export {
    Observer,
    SMSObserver,
    EmailObserver,
    DashboardObserver,
    StockMarket
};
