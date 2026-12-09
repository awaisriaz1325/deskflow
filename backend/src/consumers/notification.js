import { config } from "../config.js";
import { connectDb } from "../lib/db.js";
import { DLQ, ensureTopics, kafka, producer, sendRaw, TOPIC } from "../lib/kafka.js";
import { logger } from "../lib/logger.js";
import { ProcessedEvent } from "../models/processedEvent.js";
import { User } from "../models/user.js";

const maxAttempts = 3;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const subjects = {
  "ticket.created": "We received your ticket",
  "ticket.status_changed": "Your ticket status changed",
  "comment.added": "New comment on your ticket",
};

async function sendEmail(event) {
  if (config.failNotify) throw new Error("FAIL_NOTIFY is on");
  const customer = await User.findById(event.payload.customerId);
  logger.info({ to: customer?.email, subject: subjects[event.type], eventId: event.eventId, ticketId: event.ticketId }, "EMAIL SENT");
}

async function handle(event) {
  if (await ProcessedEvent.exists({ eventId: event.eventId })) {
    return logger.info({ eventId: event.eventId }, "duplicate event skipped");
  }
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await sendEmail(event);
      return ProcessedEvent.create({ eventId: event.eventId });
    } catch (error) {
      logger.warn({ eventId: event.eventId, attempt, error: error.message }, "notification failed");
      if (attempt < maxAttempts) await wait(500 * 2 ** attempt);
    }
  }
  await sendRaw(DLQ, event.ticketId, { ...event, failedAt: new Date().toISOString() });
  logger.error({ eventId: event.eventId }, "event moved to dead-letter topic");
}

await connectDb();
await ensureTopics();
const consumer = kafka.consumer({ groupId: "notification-service" });
await consumer.connect();
await producer.connect();
await consumer.subscribe({ topic: TOPIC, fromBeginning: true });
await consumer.run({ eachMessage: ({ message }) => handle(JSON.parse(message.value.toString())) });
logger.info("notification-service running");
