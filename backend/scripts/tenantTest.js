const base = process.env.API_URL ?? "http://localhost:4000/api/v1";
const password = "Password123!";

async function call(method, path, token, body) {
  const response = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, body: await response.json().catch(() => null) };
}

const login = async (email) => (await call("POST", "/auth/login", null, { email, password })).body.accessToken;

const acme = await login("admin@acme.test");
const globex = await login("admin@globex.test");
const acmeTicket = (await call("GET", "/tickets?limit=1", acme)).body.data[0];
const acmeUser = (await call("GET", "/users", acme)).body[0];

const checks = [
  ["Globex reads Acme ticket", await call("GET", `/tickets/${acmeTicket._id}`, globex)],
  ["Globex updates Acme ticket", await call("PATCH", `/tickets/${acmeTicket._id}`, globex, { priority: "low" })],
  ["Globex comments on Acme ticket", await call("POST", `/tickets/${acmeTicket._id}/comments`, globex, { body: "hi" })],
  ["Globex changes Acme user role", await call("PATCH", `/users/${acmeUser._id}/role`, globex, { role: "customer" })],
];

const listed = (await call("GET", "/tickets?limit=50", globex)).body.data;
const leaked = listed.some((ticket) => ticket._id === acmeTicket._id);

let failed = leaked;
for (const [name, result] of checks) {
  const pass = result.status === 404;
  failed ||= !pass;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name} -> ${result.status}`);
}
console.log(`${leaked ? "FAIL" : "PASS"}  Globex ticket list contains no Acme ticket`);
console.log(failed ? "\nTenant isolation BROKEN" : "\nTenant isolation OK: tenant A cannot touch tenant B");
process.exit(failed ? 1 : 0);
