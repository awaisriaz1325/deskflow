import mongoose from "mongoose";
import { connectDb } from "../src/lib/db.js";
import { tenantContext } from "../src/lib/tenantContext.js";
import { AuditLog } from "../src/models/auditLog.js";
import { Comment } from "../src/models/comment.js";
import { Session } from "../src/models/session.js";
import { Tenant } from "../src/models/tenant.js";
import { Ticket } from "../src/models/ticket.js";
import { User } from "../src/models/user.js";
import { hashPassword } from "../src/services/authService.js";

const password = "Password123!";
const samples = [
  ["Cannot log in to my account", "high", "open"],
  ["Invoice shows wrong amount", "medium", "in_progress"],
  ["Feature request: export to CSV", "low", "open"],
  ["App crashes on upload", "high", "resolved"],
  ["Change my billing email", "low", "closed"],
];

async function seedTenant(name, domain, passwordHash) {
  const tenant = await Tenant.create({ name, plan: "pro", ticketCounter: samples.length });
  await tenantContext.run({ tenantId: tenant._id }, async () => {
    const person = (label, role) => ({ name: `${name} ${label}`, email: `${label.toLowerCase().replace(" ", "")}@${domain}`, role, passwordHash });
    const [, agentOne, agentTwo, customerOne, customerTwo] = await User.create([
      person("Admin", "admin"),
      person("Agent 1", "agent"),
      person("Agent 2", "agent"),
      person("Customer 1", "customer"),
      person("Customer 2", "customer"),
    ]);
    await Ticket.create(
      samples.map(([title, priority, status], index) => ({
        number: index + 1,
        title,
        description: `${title}. Please help as soon as possible.`,
        priority,
        status,
        createdBy: index % 2 ? customerTwo._id : customerOne._id,
        assignee: status === "open" ? null : index % 2 ? agentTwo._id : agentOne._id,
      })),
    );
  });
}

await connectDb();
await Promise.all([Tenant, User, Ticket, Comment, Session, AuditLog].map((model) => model.deleteMany({})));
await Promise.all([Ticket, User].map((model) => model.syncIndexes()));
const passwordHash = await hashPassword(password);
await seedTenant("Acme", "acme.test", passwordHash);
await seedTenant("Globex", "globex.test", passwordHash);
console.log(`Seeded Acme and Globex. Every user's password is ${password}`);
console.log("Example logins: admin@acme.test, agent1@acme.test, customer1@acme.test, agent1@globex.test");
await mongoose.disconnect();
