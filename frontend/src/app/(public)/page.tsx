import Link from "next/link";

const features = [
  ["Multi-tenant", "Every company gets its own private space. Data never mixes."],
  ["Live updates", "Agents and customers see changes instantly, without refreshing."],
  ["Role based", "Admins, agents and customers each see exactly what they need."],
];

export default function LandingPage() {
  return (
    <div className="space-y-16">
      <section className="space-y-6 py-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Customer support, simply organised.</h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          DeskFlow helps teams track support tickets from open to closed, with real-time collaboration built in.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/register" className="button">Start free</Link>
          <Link href="/pricing" className="button-ghost">See pricing</Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {features.map(([title, text]) => (
          <div key={title} className="card">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
