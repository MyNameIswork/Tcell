import "dotenv/config";
import express from "express";
import type { NextFunction, Request } from "express";
const app = express();

import { createServer } from "node:http";
import conn from "../database/conn.js";
import router from "../routes/index.js";
import bodyParser from "body-parser";
const serverHTTP = createServer(app);
import cors from "cors";
import { corsConfig } from "../config/corsConfig.js";
console.log("CORS Config:", corsConfig);
app.use(cors(corsConfig));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.disable("x-powered-by");
app.use("/", (req: Request, _, next: NextFunction) => {
    console.log(`Method: ${req.method} | Path: ${req.path}`);
    next();
});
app.use("/api/v1", router);

const port = (process.env.PORT as string) || 8080;

serverHTTP.listen(port, async () => {
    try {
        console.log(`Servidor rodando na porta ${port}`);
        await conn();
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
});
