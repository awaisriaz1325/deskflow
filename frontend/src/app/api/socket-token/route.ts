import { cookies } from "next/headers";

export async function GET() {
  const token = (await cookies()).get("access")?.value;
  return Response.json({ token }, { headers: { "Cache-Control": "no-store" } });
}
