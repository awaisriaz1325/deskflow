import type { User } from "@/lib/types";
import { logoutAction } from "@/app/actions/auth";
import { NavLink } from "./Header";

export function AppNav({ user }: { user: User }) {
  return (
    <>
      <NavLink href="/dashboard">Dashboard</NavLink>
      <NavLink href="/tickets">Tickets</NavLink>
      {user.role === "admin" && <NavLink href="/admin/users">Users</NavLink>}
      <span className="ml-auto text-slate-500 dark:text-slate-400">
        {user.name} · <span className="capitalize">{user.role}</span>
      </span>
      <form action={logoutAction}>
        <button className="button-ghost">Log out</button>
      </form>
    </>
  );
}
