import mongoose from "mongoose";
import { tenantPlugin } from "./tenantPlugin.js";

export const roles = ["admin", "agent", "customer"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, default: "customer" },
  },
  { timestamps: true },
);

userSchema.plugin(tenantPlugin);

export const User = mongoose.model("User", userSchema);
