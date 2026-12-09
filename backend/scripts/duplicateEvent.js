import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db.js";
import { disconnectKafka, producer, sendRaw, TOPIC } from "../src/lib/kafka.js";
import { Ticket } from "../src/models/ticket.js";

await connectDb();
await producer.connect();
const ticket = await Ticket.findOne().sort({ updatedAt: -1 });
const event = {
  eventId: randomUUID(),
  type: "ticket.status_changed",
  tenantId: String(ticket.tenantId),
  ticketId: String(ticket._id),
  occurredAt: new Date().toISOString(),
  payload: { from: "open", to: "in_progress", customerId: ticket.createdBy },
};
await sendRaw(TOPIC, event.ticketId, event);
await sendRaw(TOPIC, event.ticketId, event);
console.log(`Sent event ${event.eventId} twice. The notification log must show one EMAIL SENT and one duplicate skip.`);
await disconnectKafka();
await mongoose.disconnect();
