import { isDbUp } from "../lib/db.js";
import { isKafkaUp } from "../lib/kafka.js";
import { isRedisUp } from "../lib/redis.js";
import { AuditLog } from "../models/auditLog.js";
import { Tenant } from "../models/tenant.js";
import { pageSchema } from "../validation.js";

const plans = [
  { id: "free", name: "Free", price: 0, agents: 2, features: ["Up to 2 agents", "100 tickets / month", "Email support"] },
  { id: "pro", name: "Pro", price: 29, agents: 10, features: ["Up to 10 agents", "Unlimited tickets", "Live updates", "Priority support"] },
  { id: "enterprise", name: "Enterprise", price: 99, agents: null, features: ["Unlimited agents", "Audit log", "SSO", "Dedicated manager"] },
];

export const listPlans = (req, res) => res.json(plans);

export const currentTenant = async (req, res) => res.json(await Tenant.findById(req.user.tenantId).select("name plan createdAt"));

export async function audit(req, res) {
  const { page, limit } = pageSchema.parse(req.query);
  const [data, total] = await Promise.all([
    AuditLog.find().sort({ occurredAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditLog.countDocuments(),
  ]);
  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
}

export const live = (req, res) => res.json({ status: "ok" });

export function ready(req, res) {
  const checks = { mongo: isDbUp(), redis: isRedisUp(), kafka: isKafkaUp() };
  const status = !checks.mongo ? "down" : checks.redis && checks.kafka ? "ok" : "degraded";
  res.status(status === "down" ? 503 : 200).json({ status, checks, uptime: process.uptime() });
}
