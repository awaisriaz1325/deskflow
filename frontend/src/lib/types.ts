export type Role = "admin" | "agent" | "customer";
export type Status = "open" | "in_progress" | "resolved" | "closed";
export type Priority = "low" | "medium" | "high";

export type User = { id: string; name: string; email: string; role: Role; tenantId: string };

export type Person = { _id: string; name: string; email: string; role: Role };

export type Comment = { _id: string; body: string; author: Person; createdAt: string };

export type Ticket = {
  _id: string;
  number: number;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  createdBy: Person;
  assignee: Person | null;
  createdAt: string;
  comments?: Comment[];
};

export type Page<T> = { data: T[]; page: number; limit: number; total: number; pages: number };

export type Stats = Record<Status, number>;

export type Plan = { id: string; name: string; price: number; features: string[] };

export const statusLabels: Record<Status, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

export const nextStatus: Partial<Record<Status, Status>> = { open: "in_progress", in_progress: "resolved", resolved: "closed" };
