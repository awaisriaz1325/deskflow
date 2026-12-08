"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { changeRoleAction } from "@/app/actions/users";
import type { Role } from "@/lib/types";

export function RoleSelect({ id, role, disabled }: { id: string; role: Role; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();

  function change(next: Role) {
    startTransition(async () => {
      const result = await changeRoleAction(id, next);
      if (result.error) toast.error(result.error);
      else toast.success("Role updated");
    });
  }

  return (
    <select aria-label="Role" className="input w-auto" defaultValue={role} disabled={disabled || pending} onChange={(event) => change(event.target.value as Role)}>
      <option value="admin">Admin</option>
      <option value="agent">Agent</option>
      <option value="customer">Customer</option>
    </select>
  );
}
