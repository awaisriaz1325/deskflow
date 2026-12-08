import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { api } from "./api";
import type { User } from "./types";

export const getSession = cache(async () => {
  try {
    return await api<User>("/auth/me");
  } catch {
    return null;
  }
});

export async function requireSession() {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}
