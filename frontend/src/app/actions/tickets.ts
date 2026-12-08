"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { ticketSchema } from "@/lib/schemas";
import type { Ticket } from "@/lib/types";

export async function createTicketAction(values: unknown) {
  const parsed = ticketSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    const ticket = await api<Ticket>("/tickets", { method: "POST", body: JSON.stringify(parsed.data) });
    revalidatePath("/dashboard");
    return { ticket };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not create ticket" };
  }
}
