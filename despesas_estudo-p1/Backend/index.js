import "dotenv/config";

import express from "express";
import cors from "cors";

import { createServer } from "http";
import { createRequire } from "module";
import swaggerUi from "swagger-ui-express";

import routesUsuario from "./Routes/routesUsuario.js"
import routesDespesa from "./Routes/routesDespesa.js";
import cookieParser from "cookie-parser";
import routesCategoria from "./Routes/routesCategoria.js";
import routesFamilia from "./Routes/routesFamilia.js";
import routesChat from "./Routes/routesChat.js";

const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || "https://localhost:5173";

const require = createRequire(import.meta.url);
const swaggerDocument = require("./swagger-output.json");
const app = new express();

app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}));

const httpServer = createServer(app);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/Despesas", routesDespesa);
app.use("/Despesas", routesUsuario);
app.use("/Despesas", routesCategoria);
app.use("/Despesas", routesFamilia);
app.use("/Despesas", routesChat);

httpServer.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});