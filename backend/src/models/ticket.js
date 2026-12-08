import mongoose from "mongoose";
import { tenantPlugin } from "./tenantPlugin.js";

export const statuses = ["open", "in_progress", "resolved", "closed"];
export const priorities = ["low", "medium", "high"];

export const nextStatus = { open: "in_progress", in_progress: "resolved", resolved: "closed" };

const ticketSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    priority: { type: String, enum: priorities, default: "medium" },
    status: { type: String, enum: statuses, default: "open" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

ticketSchema.plugin(tenantPlugin);
ticketSchema.index({ tenantId: 1, number: 1 }, { unique: true });
ticketSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

export const Ticket = mongoose.model("Ticket", ticketSchema);
