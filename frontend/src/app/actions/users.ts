"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import type { Role } from "@/lib/types";

export async function changeRoleAction(id: string, role: Role) {
  try {
    await api(`/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not change role" };
  }
}
