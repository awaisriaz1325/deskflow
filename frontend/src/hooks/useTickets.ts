import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { request } from "@/lib/client";
import type { Page, Ticket } from "@/lib/types";

export type TicketFilters = { status?: string; priority?: string; q?: string; page: number };

export function useTickets(filters: TicketFilters) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== "" && value !== undefined).map(([key, value]) => [key, String(value)]));
  return useQuery({
    queryKey: ["tickets", filters],
    queryFn: () => request<Page<Ticket>>(`/tickets?${params}`),
    placeholderData: keepPreviousData,
  });
}
