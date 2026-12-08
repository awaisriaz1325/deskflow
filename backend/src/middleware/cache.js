import { redis, safely } from "../lib/redis.js";

const ttlSeconds = 60;

const versionKey = (tenantId) => `cache:version:${tenantId}`;

export function cached(name) {
  return async (req, res, next) => {
    const { tenantId, role, id } = req.user;
    const version = (await safely(() => redis.get(versionKey(tenantId)))) ?? "0";
    const viewer = role === "customer" ? id : "staff";
    const key = `cache:${tenantId}:${version}:${name}:${viewer}:${req.originalUrl}`;

    const hit = await safely(() => redis.get(key));
    if (hit) {
      res.set("X-Cache", "HIT");
      return res.json(JSON.parse(hit));
    }

    res.set("X-Cache", "MISS");
    const send = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) safely(() => redis.set(key, JSON.stringify(body), { EX: ttlSeconds }));
      return send(body);
    };
    next();
  };
}

export const invalidateTenant = (tenantId) => safely(() => redis.incr(versionKey(tenantId)));
