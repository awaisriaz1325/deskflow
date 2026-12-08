"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { storeTokens } from "@/lib/tokens";

type Result = { error: string } | undefined;

async function authenticate(path: string, values: object): Promise<Result> {
  try {
    const tokens = await api<{ accessToken: string; refreshToken: string }>(path, { method: "POST", body: JSON.stringify(values) });
    storeTokens(await cookies(), tokens);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Something went wrong" };
  }
  redirect("/dashboard");
}

export const loginAction = async (values: { email: string; password: string }) => authenticate("/auth/login", values);

export const registerAction = async (values: { company: string; name: string; email: string; password: string }) =>
  authenticate("/auth/register", values);

export async function logoutAction() {
  const store = await cookies();
  const refreshToken = store.get("refresh")?.value;
  if (refreshToken) await api("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }).catch(() => null);
  store.delete("access");
  store.delete("refresh");
  redirect("/login");
}
