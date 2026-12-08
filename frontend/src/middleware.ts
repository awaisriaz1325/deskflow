import { NextResponse, type NextRequest } from "next/server";
import { storeTokens } from "@/lib/tokens";

const apiUrl = process.env.API_URL ?? "http://localhost:4000/api/v1";

async function refreshTokens(refreshToken: string) {
  try {
    const response = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  if (request.cookies.has("access")) return NextResponse.next();

  const refreshToken = request.cookies.get("refresh")?.value;
  const tokens = refreshToken && (await refreshTokens(refreshToken));
  if (tokens) {
    request.cookies.set("access", tokens.accessToken);
    request.cookies.set("refresh", tokens.refreshToken);
    const response = NextResponse.next({ request: { headers: request.headers } });
    storeTokens(response.cookies, tokens);
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Please log in again" } }, { status: 401 });
  }
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete("refresh");
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/tickets/:path*", "/admin/:path*", "/api/proxy/:path*", "/api/socket-token"],
};
