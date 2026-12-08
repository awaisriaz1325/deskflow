import { AppError } from "../lib/errors.js";
import { redis, safely } from "../lib/redis.js";

const limit = 5;
const windowSeconds = 60;

export async function loginLimiter(req, res, next) {
  const email = String(req.body?.email ?? "").toLowerCase();
  const key = `login:${req.ip}:${email}`;
  const attempts = await safely(async () => {
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, windowSeconds);
    return count;
  }, 0);
  if (attempts > limit) {
    const ttl = await safely(() => redis.ttl(key), windowSeconds);
    res.set("Retry-After", String(ttl));
    throw new AppError(429, "TOO_MANY_REQUESTS", "Too many login attempts, try again later");
  }
  next();
}
