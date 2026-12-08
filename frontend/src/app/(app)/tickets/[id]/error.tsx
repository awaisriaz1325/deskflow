"use client";

export default function TicketError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="card space-y-3 text-center">
      <h1 className="text-xl font-semibold">Could not load this ticket</h1>
      <p className="text-sm text-slate-500">{error.message}</p>
      <button className="button" onClick={reset}>Try again</button>
    </div>
  );
}
