let io;

export const setIo = (server) => (io = server);

export function emitTicketEvent(event, ticket, data = ticket) {
  if (!io) return;
  const tenantId = String(ticket.tenantId);
  const ownerId = String(ticket.createdBy?._id ?? ticket.createdBy);
  io.to([`staff:${tenantId}`, `user:${ownerId}`, `ticket:${ticket._id}`]).emit(event, data);
}
