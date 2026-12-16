import "server-only";
import { cookies } from "next/headers";
import { backendFetch } from "./backend";

export const apiUrl = process.env.API_URL ?? "http://localhost:4000/api/v1";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get("access")?.value;
  const response = await backendFetch(apiUrl + path, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...init.headers },
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new ApiError(response.status, body?.error?.message ?? "Request failed");
  return body;
}
