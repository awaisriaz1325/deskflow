import { z } from "zod";
import { priorities, statuses } from "./models/ticket.js";
import { roles } from "./models/user.js";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const email = z.email().transform((value) => value.toLowerCase());
const password = z.string().min(8, "Password must be at least 8 characters");

export const registerSchema = z.object({
  company: z.string().trim().min(2),
  name: z.string().trim().min(2),
  email,
  password,
});

export const loginSchema = z.object({ email, password: z.string().min(1) });

export const refreshSchema = z.object({ refreshToken: z.string().min(1) });

export const createUserSchema = z.object({
  name: z.string().trim().min(2),
  email,
  password,
  role: z.enum(["agent", "customer"]),
});

export const roleSchema = z.object({ role: z.enum(roles) });

export const createTicketSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(5).max(5000),
  priority: z.enum(priorities).default("medium"),
  assignee: objectId.nullable().optional(),
});

export const updateTicketSchema = z
  .object({
    status: z.enum(statuses),
    priority: z.enum(priorities),
    assignee: objectId.nullable(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field to update");

export const ticketQuerySchema = z.object({
  status: z.enum(statuses).optional(),
  priority: z.enum(priorities).optional(),
  assignee: objectId.optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const pageSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const commentSchema = z.object({ body: z.string().trim().min(1).max(2000) });
