import mongoose from "mongoose";
import { currentTenant } from "../lib/tenantContext.js";

const queries = ["find", "findOne", "countDocuments", "findOneAndUpdate", "updateOne", "updateMany", "deleteOne", "deleteMany"];

export function tenantPlugin(schema) {
  schema.add({ tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", required: true, index: true } });

  schema.pre(queries, function () {
    const tenantId = currentTenant();
    if (tenantId) this.where({ tenantId });
  });

  schema.pre("aggregate", function () {
    const tenantId = currentTenant();
    if (tenantId) this.pipeline().unshift({ $match: { tenantId: new mongoose.Types.ObjectId(String(tenantId)) } });
  });

  schema.pre("validate", function () {
    const tenantId = currentTenant();
    if (tenantId) this.tenantId = tenantId;
  });
}
