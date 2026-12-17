import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { statusLabels, type Page, type Stats, type Status, type Ticket } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

const accents: Record<Status, string> = {
  open: "border-l-sky-500",
  in_progress: "border-l-amber-500",
  resolved: "border-l-emerald-500",
  closed: "border-l-slate-400",
};

export default async function DashboardPage() {
  const user = await requireSession();
  const [stats, recent] = await Promise.all([api<Stats>("/stats"), api<Page<Ticket>>("/tickets?limit=5")]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here is what is happening with your tickets today.</p>
      </div>
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(Object.keys(statusLabels) as Status[]).map((status) => (
          <div key={status} className={`card card-hover border-l-4 ${accents[status]}`}>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{statusLabels[status]}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{stats[status]}</p>
          </div>
        ))}
      </section>
      <section className="card space-y-3">
        <h2 className="font-semibold">Recent tickets</h2>
        {recent.data.length === 0 && <p className="text-sm text-slate-500">No tickets yet.</p>}
        <ul className="-mx-2 divide-y divide-slate-200 dark:divide-slate-800">
          {recent.data.map((ticket) => (
            <li key={ticket._id} className="flex items-center justify-between rounded-lg px-2 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <Link href={`/tickets/${ticket._id}`} className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
                <span className="text-slate-400">#{ticket.number}</span> {ticket.title}
              </Link>
              <StatusBadge status={ticket.status} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
