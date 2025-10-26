import express from "express";
import Logger from "./logger.js";

const app = express();
const logger = new Logger();

app.use((req, _res, next) => {
    logger.log(`[${req.method}] ${req.url}`);

    next();
});

app.get("/logs", (_, res) => {
    res.json(logger.getLogs());
});

const logger2 = new Logger();

app.get("/logs-2", (_, res) => {
    res.json(logger2.getLogs());
});

console.log("Singleton:", logger === logger2);

app.listen(3000, () => console.log("Singleton pattern server running on port 3000"));
