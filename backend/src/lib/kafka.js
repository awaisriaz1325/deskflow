import { randomUUID } from "node:crypto";
import { Kafka, logLevel } from "kafkajs";
import { config } from "../config.js";
import { logger } from "./logger.js";

export const TOPIC = "ticket.events";
export const DLQ = "ticket.events.dlq";

export const kafka = new Kafka({
  clientId: "deskflow",
  brokers: config.kafkaBrokers,
  logLevel: logLevel.NOTHING,
  retry: { retries: 2 },
});

export const producer = kafka.producer();
let connected = false;
let stopping = false;

producer.on(producer.events.CONNECT, () => (connected = true));
producer.on(producer.events.DISCONNECT, () => {
  connected = false;
  if (!stopping) setTimeout(connectKafka, 5000);
});

export async function disconnectKafka() {
  stopping = true;
  await producer.disconnect();
}

export const isKafkaUp = () => connected;

export async function ensureTopics() {
  const admin = kafka.admin();
  await admin.connect();
  try {
    await admin.createTopics({
      waitForLeaders: true,
      topics: [
        { topic: TOPIC, numPartitions: 3 },
        { topic: DLQ, numPartitions: 1 },
      ],
    });
  } finally {
    await admin.disconnect();
  }
}

export async function connectKafka() {
  try {
    await ensureTopics();
    await producer.connect();
  } catch (error) {
    logger.warn({ error: error.message }, "kafka unavailable, retrying in 5s");
    setTimeout(connectKafka, 5000);
  }
}

export async function sendRaw(topic, key, value) {
  await producer.send({ topic, messages: [{ key, value: JSON.stringify(value) }] });
}

export function publish(type, tenantId, ticketId, payload) {
  const event = {
    eventId: randomUUID(),
    type,
    tenantId: String(tenantId),
    ticketId: String(ticketId),
    occurredAt: new Date().toISOString(),
    payload,
  };
  if (!connected) return logger.warn({ type }, "kafka down, event skipped");
  sendRaw(TOPIC, event.ticketId, event).catch((error) => logger.warn({ error: error.message }, "publish failed"));
}
