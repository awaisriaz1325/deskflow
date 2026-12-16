import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { api, ApiError } from "./api";
import type { User } from "./types";

export const getSession = cache(async () => {
  try {
    return await api<User>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404)) return null;
    throw error;
  }
});

export async function requireSession() {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}
