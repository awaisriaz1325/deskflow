import Link from "next/link";

const features = [
  {
    title: "Multi-tenant",
    text: "Every company gets its own private space. Data never mixes.",
    icon: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
  },
  {
    title: "Live updates",
    text: "Agents and customers see changes instantly, without refreshing.",
    icon: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  },
  {
    title: "Role based",
    text: "Admins, agents and customers each see exactly what they need.",
    icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z",
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-16">
      <section className="space-y-6 py-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Real-time help desk for growing teams
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Customer support,{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
            simply organised.
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          DeskFlow helps teams track support tickets from open to closed, with real-time collaboration built in.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/register" className="button px-6 py-2.5">Start free</Link>
          <Link href="/pricing" className="button-ghost px-6 py-2.5">See pricing</Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="card card-hover">
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={feature.icon} />
              </svg>
            </span>
            <h2 className="mt-4 font-semibold">{feature.title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
