import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
          DeskFlow
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm">{children}</nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded-md px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
      {children}
    </Link>
  );
}
