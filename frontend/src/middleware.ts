import { NextResponse, type NextRequest } from "next/server";
import { backendFetch } from "@/lib/backend";
import { storeTokens } from "@/lib/tokens";

const apiUrl = process.env.API_URL ?? "http://localhost:4000/api/v1";

type RefreshResult = { tokens: { accessToken: string; refreshToken: string } } | "invalid" | "unavailable";

async function refreshTokens(refreshToken: string): Promise<RefreshResult> {
  try {
    const response = await backendFetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    return response.ok ? { tokens: await response.json() } : "invalid";
  } catch {
    return "unavailable";
  }
}

export async function middleware(request: NextRequest) {
  if (request.cookies.has("access")) return NextResponse.next();

  const refreshToken = request.cookies.get("refresh")?.value;
  const result = refreshToken ? await refreshTokens(refreshToken) : "invalid";
  if (typeof result === "object") {
    request.cookies.set("access", result.tokens.accessToken);
    request.cookies.set("refresh", result.tokens.refreshToken);
    const response = NextResponse.next({ request: { headers: request.headers } });
    storeTokens(response.cookies, result.tokens);
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    const message = result === "unavailable" ? "The server did not respond, please try again" : "Please log in again";
    return NextResponse.json({ error: { code: "UNAUTHENTICATED", message } }, { status: result === "unavailable" ? 503 : 401 });
  }
  const response = NextResponse.redirect(new URL("/login", request.url));
  if (result === "invalid") response.cookies.delete("refresh");
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/tickets/:path*", "/admin/:path*", "/api/proxy/:path*", "/api/socket-token"],
};
