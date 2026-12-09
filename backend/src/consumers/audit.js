import { connectDb } from "../lib/db.js";
import { ensureTopics, kafka, TOPIC } from "../lib/kafka.js";
import { logger } from "../lib/logger.js";
import { AuditLog } from "../models/auditLog.js";

async function store(event) {
  await AuditLog.updateOne(
    { eventId: event.eventId },
    { $setOnInsert: { ...event, occurredAt: new Date(event.occurredAt) } },
    { upsert: true },
  );
  logger.info({ eventId: event.eventId, type: event.type }, "audit stored");
}

await connectDb();
await ensureTopics();
const consumer = kafka.consumer({ groupId: "audit-service" });
await consumer.connect();
await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
await consumer.run({ eachMessage: ({ message }) => store(JSON.parse(message.value.toString())) });
logger.info("audit-service running");
