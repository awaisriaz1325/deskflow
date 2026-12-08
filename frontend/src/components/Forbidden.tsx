import Link from "next/link";

export function Forbidden() {
  return (
    <div className="card mx-auto max-w-md text-center">
      <p className="text-5xl font-bold text-red-500">403</p>
      <h1 className="mt-2 text-xl font-semibold">Access denied</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Only admins can open this page.</p>
      <Link href="/dashboard" className="button mt-4">
        Back to dashboard
      </Link>
    </div>
  );
}
