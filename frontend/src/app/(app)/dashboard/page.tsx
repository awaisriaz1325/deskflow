import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { statusLabels, type Page, type Stats, type Status, type Ticket } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireSession();
  const [stats, recent] = await Promise.all([api<Stats>("/stats"), api<Page<Ticket>>("/tickets?limit=5")]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(Object.keys(statusLabels) as Status[]).map((status) => (
          <div key={status} className="card">
            <p className="text-sm text-slate-500 dark:text-slate-400">{statusLabels[status]}</p>
            <p className="mt-1 text-3xl font-bold">{stats[status]}</p>
          </div>
        ))}
      </section>
      <section className="card space-y-3">
        <h2 className="font-semibold">Recent tickets</h2>
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {recent.data.map((ticket) => (
            <li key={ticket._id} className="flex items-center justify-between py-2">
              <Link href={`/tickets/${ticket._id}`} className="hover:underline">
                #{ticket.number} {ticket.title}
              </Link>
              <StatusBadge status={ticket.status} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
