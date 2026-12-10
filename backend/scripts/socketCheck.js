// Acceptance check for real-time events: run from the host with the stack up and seeded.
// Connects an Acme customer, an Acme agent and a Globex agent, plus one socket with an invalid token.
import { io } from "socket.io-client";

const base = process.env.SOCKET_URL ?? "http://localhost:4000";
const api = `${base}/api/v1`;
const password = "Password123!";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(method, path, token, body) {
  const response = await fetch(api + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return response.json();
}

const users = { customer: "customer1@acme.test", acmeAgent: "agent1@acme.test", globexAgent: "agent1@globex.test" };
const tokens = {};
for (const [role, email] of Object.entries(users)) tokens[role] = (await call("POST", "/auth/login", null, { email, password })).accessToken;

const received = { customer: [], acmeAgent: [], globexAgent: [] };
const sockets = {};
for (const role of Object.keys(users)) {
  const socket = io(base, { auth: { token: tokens[role] } });
  for (const event of ["ticket:created", "ticket:updated", "comment:added"]) socket.on(event, () => received[role].push([event, Date.now()]));
  sockets[role] = socket;
}

const invalid = io(base, { auth: { token: "not-a-valid-jwt" } });
const invalidResult = await new Promise((resolve) => {
  invalid.on("connect_error", (error) => resolve(`rejected (${error.message})`));
  invalid.on("connect", () => resolve("CONNECTED - this is a failure"));
});
await Promise.all(Object.values(sockets).map((socket) => new Promise((resolve) => (socket.connected ? resolve() : socket.on("connect", resolve)))));
const presence = await new Promise((resolve) => sockets.customer.emit("sync", (snapshot) => resolve(snapshot.agents.map((agent) => agent.name))));

const started = Date.now();
const ticket = await call("POST", "/tickets", tokens.customer, { title: "Socket check ticket", description: "Created by socketCheck.js", priority: "high" });
await wait(1000);
const created = received.acmeAgent.find(([event]) => event === "ticket:created");
const globexAfterCreate = received.globexAgent.length;

await call("PATCH", `/tickets/${ticket._id}`, tokens.acmeAgent, { status: "in_progress" });
await wait(1000);
const updated = received.customer.some(([event]) => event === "ticket:updated");

const pass = (ok) => (ok ? "PASS" : "FAIL");
const results = [
  [invalidResult.startsWith("rejected"), `Invalid token ${invalidResult}`],
  [presence.length > 0, `Online agents seen by the Acme customer: ${presence.join(", ")}`],
  [Boolean(created), `(1) Acme agent received ticket:created${created ? ` after ${created[1] - started} ms` : ""}`],
  [globexAfterCreate === 0, `(1) Globex agent received ${globexAfterCreate} events`],
  [updated, "(2) Acme customer received ticket:updated"],
  [received.globexAgent.length === 0, `(2) Globex agent received ${received.globexAgent.length} events in total`],
];
for (const [ok, text] of results) console.log(`${pass(ok)}  ${text}`);
for (const socket of [...Object.values(sockets), invalid]) socket.close();
process.exit(results.every(([ok]) => ok) ? 0 : 1);
