import { createServer } from "node:http";
import { app } from "./app.js";
import { config } from "./config.js";
import { connectDb } from "./lib/db.js";
import { connectKafka } from "./lib/kafka.js";
import { logger } from "./lib/logger.js";
import { connectRedis } from "./lib/redis.js";
import { createSocketServer } from "./socket.js";

await connectDb();
connectRedis();
connectKafka();

const server = createServer(app);
createSocketServer(server);

server.listen(config.port, () => logger.info(`DeskFlow API on http://localhost:${config.port}`));
