import * as tickets from "../services/ticketService.js";
import { commentSchema, createTicketSchema, ticketQuerySchema, updateTicketSchema } from "../validation.js";

export const list = async (req, res) => res.json(await tickets.listTickets(req.user, ticketQuerySchema.parse(req.query)));

export const create = async (req, res) => res.status(201).json(await tickets.createTicket(req.user, createTicketSchema.parse(req.body)));

export async function show(req, res) {
  const ticket = await tickets.getTicket(req.user, req.params.id);
  const comments = await tickets.listComments(req.user, req.params.id);
  res.json({ ...ticket.toObject(), comments });
}

export const update = async (req, res) => res.json(await tickets.updateTicket(req.user, req.params.id, updateTicketSchema.parse(req.body)));

export const comments = async (req, res) => res.json(await tickets.listComments(req.user, req.params.id));

export const addComment = async (req, res) =>
  res.status(201).json(await tickets.addComment(req.user, req.params.id, commentSchema.parse(req.body).body));

export const stats = async (req, res) => res.json(await tickets.getStats(req.user));
