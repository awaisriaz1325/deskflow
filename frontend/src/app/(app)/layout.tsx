import { AppNav } from "@/components/AppNav";
import { Header } from "@/components/Header";
import { LiveUpdates } from "@/components/LiveUpdates";
import { requireSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  return (
    <>
      <Header>
        <AppNav user={user} />
      </Header>
      <LiveUpdates userId={user.id} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
