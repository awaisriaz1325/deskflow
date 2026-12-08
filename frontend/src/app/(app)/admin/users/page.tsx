import type { Metadata } from "next";
import { Forbidden } from "@/components/Forbidden";
import { RoleSelect } from "@/components/RoleSelect";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { Person } from "@/lib/types";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const user = await requireSession();
  if (user.role !== "admin") return <Forbidden />;

  const users = await api<Person[]>("/users");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person._id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="p-3">{person.name}</td>
                <td className="p-3">{person.email}</td>
                <td className="p-3">
                  <RoleSelect id={person._id} role={person.role} disabled={person._id === user.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
