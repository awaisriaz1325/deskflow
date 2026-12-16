import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import express from "express";
import { pinoHttp } from "pino-http";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { errorHandler, notFoundRoute } from "./middleware/errorHandler.js";
import { api, health } from "./routes/index.js";

export const app = express();

app.set("trust proxy", 1);
app.use(
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const id = req.get("x-request-id") ?? randomUUID();
      res.set("X-Request-Id", id);
      return id;
    },
  }),
);
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && config.clientOrigins.includes(origin)) res.set("Access-Control-Allow-Origin", origin);
  res.set("Vary", "Origin");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization, ngrok-skip-browser-warning");
  res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.set("Access-Control-Expose-Headers", "X-Cache, X-Request-Id, Retry-After");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "100kb" }));

app.get("/demo", (req, res) => res.sendFile(fileURLToPath(new URL("../socket-demo.html", import.meta.url))));
app.use("/health", health);
app.use("/api/v1", api);
app.use(notFoundRoute);
app.use(errorHandler);
