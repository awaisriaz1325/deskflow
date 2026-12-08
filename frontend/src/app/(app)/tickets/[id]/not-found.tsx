import Link from "next/link";

export default function TicketNotFound() {
  return (
    <div className="card space-y-3 text-center">
      <p className="text-5xl font-bold text-slate-400">404</p>
      <h1 className="text-xl font-semibold">Ticket not found</h1>
      <Link href="/tickets" className="button">Back to tickets</Link>
    </div>
  );
}
