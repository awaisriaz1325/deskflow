import mongoose from "mongoose";
import { tenantPlugin } from "./tenantPlugin.js";

const commentSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
  },
  { timestamps: true },
);

commentSchema.plugin(tenantPlugin);
commentSchema.index({ tenantId: 1, ticket: 1, createdAt: 1 });

export const Comment = mongoose.model("Comment", commentSchema);
