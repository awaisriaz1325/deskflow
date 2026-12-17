import type { User } from "@/lib/types";
import { logoutAction } from "@/app/actions/auth";
import { NavLink } from "./Header";

export function AppNav({ user }: { user: User }) {
  return (
    <>
      <NavLink href="/dashboard">Dashboard</NavLink>
      <NavLink href="/tickets">Tickets</NavLink>
      {user.role === "admin" && <NavLink href="/admin/users">Users</NavLink>}
      <span className="ml-auto mr-2 flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200">
          {user.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <span className="hidden sm:inline">
          {user.name} · <span className="capitalize">{user.role}</span>
        </span>
      </span>
      <form action={logoutAction}>
        <button className="button-ghost">Log out</button>
      </form>
    </>
  );
}
