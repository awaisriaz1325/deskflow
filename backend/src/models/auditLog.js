import mongoose from "mongoose";
import { tenantPlugin } from "./tenantPlugin.js";

const auditLogSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  ticketId: { type: String, required: true },
  occurredAt: { type: Date, required: true },
  payload: { type: Object, default: {} },
});

auditLogSchema.plugin(tenantPlugin);

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
