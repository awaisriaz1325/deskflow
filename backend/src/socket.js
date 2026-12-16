import { Server } from "socket.io";
import { config } from "./config.js";
import { setIo } from "./lib/realtime.js";
import { tenantContext } from "./lib/tenantContext.js";
import { verifyToken } from "./middleware/auth.js";
import { getTicket, listTickets } from "./services/ticketService.js";

const asTenant = (user, work) => tenantContext.run({ tenantId: user.tenantId }, work);

async function onlineAgents(io, tenantId) {
  const sockets = await io.in(`agents:${tenantId}`).fetchSockets();
  const agents = new Map(sockets.map((socket) => [socket.data.user.id, socket.data.user.name]));
  return [...agents].map(([id, name]) => ({ id, name }));
}

async function broadcastPresence(io, tenantId) {
  io.to(`tenant:${tenantId}`).emit("presence:agents", await onlineAgents(io, tenantId));
}

export function createSocketServer(httpServer) {
  const io = new Server(httpServer, { cors: { origin: config.clientOrigins, allowedHeaders: ["ngrok-skip-browser-warning"] } });
  setIo(io);

  io.use((socket, next) => {
    try {
      const claims = verifyToken(socket.handshake.auth?.token);
      socket.data.user = { id: claims.sub, tenantId: claims.tenantId, role: claims.role, name: claims.name };
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.data.user;
    socket.join([`tenant:${user.tenantId}`, `user:${user.id}`]);
    if (user.role !== "customer") socket.join(`staff:${user.tenantId}`);
    if (user.role === "agent") socket.join(`agents:${user.tenantId}`);
    await broadcastPresence(io, user.tenantId);

    socket.on("ticket:join", async (ticketId, ack) => {
      try {
        const ticket = await asTenant(user, () => getTicket(user, ticketId));
        socket.join(`ticket:${ticketId}`);
        ack?.({ ok: true, ticket });
      } catch {
        ack?.({ ok: false, error: "Ticket not found" });
      }
    });

    socket.on("ticket:leave", (ticketId) => socket.leave(`ticket:${ticketId}`));

    socket.on("ticket:typing", ({ ticketId, typing }) => {
      if (socket.rooms.has(`ticket:${ticketId}`)) {
        socket.to(`ticket:${ticketId}`).emit("ticket:typing", { ticketId, typing, user: { id: user.id, name: user.name } });
      }
    });

    socket.on("sync", async (ack) => {
      const tickets = await asTenant(user, () => listTickets(user, { limit: 20 }));
      ack?.({ tickets, agents: await onlineAgents(io, user.tenantId) });
    });

    socket.on("disconnect", () => broadcastPresence(io, user.tenantId));
  });

  return io;
}
