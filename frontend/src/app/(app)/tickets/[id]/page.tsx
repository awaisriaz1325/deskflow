import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TicketView } from "@/components/TicketView";
import { api, ApiError } from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { Ticket } from "@/lib/types";

export const metadata: Metadata = { title: "Ticket" };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireSession();
  const ticket = await api<Ticket>(`/tickets/${id}`).catch((error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  return <TicketView initial={ticket} role={user.role} />;
}
