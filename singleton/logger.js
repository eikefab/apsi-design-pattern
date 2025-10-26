class Logger {
    static instance;
    
    logs;

    constructor() {
        if (Logger.instance) {
            return Logger.instance;
        }

        Logger.instance = this;

        this.logs = [];
    }

    log(message, level = "INFO", timestamp = new Date()) {
        this.logs.push({ message, level, timestamp });

        if (this.logs.length > 100) {
            this.logs.shift();
        }
    }

    getLogs() {
        return this.logs;
    }

}

export default Logger;