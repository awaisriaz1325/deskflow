import mongoose from "mongoose";

const processedEventSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  processedAt: { type: Date, default: Date.now },
});

export const ProcessedEvent = mongoose.model("ProcessedEvent", processedEventSchema);
