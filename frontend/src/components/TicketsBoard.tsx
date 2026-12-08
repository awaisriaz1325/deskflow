"use client";

import Link from "next/link";
import { useState } from "react";
import { useTickets, type TicketFilters } from "@/hooks/useTickets";
import { statusLabels } from "@/lib/types";
import { NewTicketForm } from "./NewTicketForm";
import { Pagination } from "./Pagination";
import { Skeleton } from "./Skeleton";
import { StatusBadge } from "./StatusBadge";

export function TicketsBoard() {
  const [filters, setFilters] = useState<TicketFilters>({ status: "", priority: "", q: "", page: 1 });
  const { data, isPending, isError, error } = useTickets(filters);
  const update = (change: Partial<TicketFilters>) => setFilters((current) => ({ ...current, page: 1, ...change }));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="search">Search tickets</label>
          <input id="search" className="input max-w-xs" placeholder="Search by title…" value={filters.q} onChange={(event) => update({ q: event.target.value })} />
          <label className="sr-only" htmlFor="status">Status</label>
          <select id="status" className="input w-auto" value={filters.status} onChange={(event) => update({ status: event.target.value })}>
            <option value="">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="priority-filter">Priority</label>
          <select id="priority-filter" className="input w-auto" value={filters.priority} onChange={(event) => update({ priority: event.target.value })}>
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {isError && <p role="alert" className="text-red-600">{error.message}</p>}

        <ul className="card divide-y divide-slate-200 p-0 dark:divide-slate-800">
          {isPending &&
            Array.from({ length: 5 }, (item, index) => (
              <li key={index} className="p-4"><Skeleton /></li>
            ))}
          {data?.data.length === 0 && <li className="p-4 text-slate-500">No tickets found.</li>}
          {data?.data.map((ticket) => (
            <li key={ticket._id}>
              <Link href={`/tickets/${ticket._id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <span>
                  <span className="text-slate-400">#{ticket.number}</span> {ticket.title}
                  <span className="block text-xs text-slate-500 capitalize">{ticket.priority} priority · {ticket.createdBy.name}</span>
                </span>
                <StatusBadge status={ticket.status} />
              </Link>
            </li>
          ))}
        </ul>

        {data && <Pagination page={data.page} pages={data.pages} onChange={(page) => setFilters({ ...filters, page })} />}
      </section>

      <NewTicketForm />
    </div>
  );
}
