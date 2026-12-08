import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { apiUrl } from "@/lib/api";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  const token = (await cookies()).get("access")?.value;
  const response = await fetch(`${apiUrl}/${path.join("/")}${request.nextUrl.search}`, {
    method: request.method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: request.method === "GET" ? undefined : await request.text(),
    cache: "no-store",
  });
  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": "application/json", "X-Cache": response.headers.get("X-Cache") ?? "" },
  });
}

export { forward as GET, forward as PATCH, forward as POST };
