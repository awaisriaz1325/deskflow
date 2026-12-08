import { createClient } from "redis";
import { config } from "../config.js";
import { logger } from "./logger.js";

export const redis = createClient({
  url: config.redisUrl,
  disableOfflineQueue: true,
  socket: { connectTimeout: 2000, reconnectStrategy: (retries) => Math.min(retries * 500, 5000) },
});

redis.on("error", (error) => logger.warn({ error: error.message }, "redis error"));

export const connectRedis = () => redis.connect().catch((error) => logger.warn({ error: error.message }, "redis unavailable"));

export const isRedisUp = () => redis.isReady;

export async function safely(command, fallback = null) {
  if (!redis.isReady) return fallback;
  try {
    return await command();
  } catch {
    return fallback;
  }
}
