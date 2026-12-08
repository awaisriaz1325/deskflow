import mongoose from "mongoose";
import { AppError, notFound } from "../lib/errors.js";
import { publish } from "../lib/kafka.js";
import { emitTicketEvent } from "../lib/realtime.js";
import { invalidateTenant } from "../middleware/cache.js";
import { Comment } from "../models/comment.js";
import { Tenant } from "../models/tenant.js";
import { nextStatus, statuses, Ticket } from "../models/ticket.js";
import { User } from "../models/user.js";

const people = "name email role";

const ownScope = (user) => (user.role === "customer" ? { createdBy: new mongoose.Types.ObjectId(user.id) } : {});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listTickets(user, { status, priority, assignee, q, page = 1, limit = 10 } = {}) {
  const filter = { ...ownScope(user) };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;
  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

  const [data, total] = await Promise.all([
    Ticket.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("createdBy assignee", people).lean(),
    Ticket.countDocuments(filter),
  ]);
  return { data, page, limit, total, pages: Math.ceil(total / limit) };
}

export async function getTicket(user, id) {
  const ticket = await Ticket.findOne({ _id: id, ...ownScope(user) }).populate("createdBy assignee", people);
  if (!ticket) throw notFound("Ticket");
  return ticket;
}

async function checkAssignee(assignee) {
  if (assignee && !(await User.exists({ _id: assignee, role: { $in: ["agent", "admin"] } }))) {
    throw new AppError(400, "VALIDATION_ERROR", "Assignee must be an agent of this tenant");
  }
}

async function afterWrite(type, ticket, payload) {
  await invalidateTenant(ticket.tenantId);
  publish(type, ticket.tenantId, ticket._id, payload);
}

export async function createTicket(user, input) {
  const data = user.role === "customer" ? { ...input, assignee: null } : input;
  await checkAssignee(data.assignee);
  const tenant = await Tenant.findByIdAndUpdate(user.tenantId, { $inc: { ticketCounter: 1 } }, { new: true });
  const created = await Ticket.create({ ...data, number: tenant.ticketCounter, createdBy: user.id });
  const ticket = await created.populate("createdBy assignee", people);

  await afterWrite("ticket.created", ticket, { title: ticket.title, priority: ticket.priority, customerId: user.id });
  emitTicketEvent("ticket:created", ticket);
  return ticket;
}

export async function updateTicket(user, id, changes) {
  const ticket = await getTicket(user, id);
  const previous = ticket.status;

  if (changes.status && changes.status !== previous && nextStatus[previous] !== changes.status) {
    throw new AppError(409, "INVALID_TRANSITION", `Cannot move a ticket from ${previous} to ${changes.status}`);
  }
  await checkAssignee(changes.assignee);

  ticket.set(changes);
  await ticket.save();
  await ticket.populate("createdBy assignee", people);

  if (ticket.status !== previous) {
    await afterWrite("ticket.status_changed", ticket, { from: previous, to: ticket.status, customerId: ticket.createdBy._id });
  } else {
    await invalidateTenant(ticket.tenantId);
  }
  emitTicketEvent("ticket:updated", ticket);
  return ticket;
}

export async function listComments(user, ticketId) {
  await getTicket(user, ticketId);
  return Comment.find({ ticket: ticketId }).sort({ createdAt: 1 }).populate("author", people).lean();
}

export async function addComment(user, ticketId, body) {
  const ticket = await getTicket(user, ticketId);
  const created = await Comment.create({ ticket: ticket._id, author: user.id, body });
  const comment = await created.populate("author", people);

  await afterWrite("comment.added", ticket, { commentId: comment._id, body, customerId: ticket.createdBy._id });
  emitTicketEvent("comment:added", ticket, { ticketId: ticket._id, comment });
  return comment;
}

export async function getStats(user) {
  const rows = await Ticket.aggregate([{ $match: ownScope(user) }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(statuses.map((status) => [status, 0]));
  for (const row of rows) stats[row._id] = row.count;
  return stats;
}
