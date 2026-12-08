import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
    ticketCounter: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Tenant = mongoose.model("Tenant", tenantSchema);
