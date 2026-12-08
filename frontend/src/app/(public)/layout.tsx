import { Header, NavLink } from "@/components/Header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header>
        <NavLink href="/pricing">Pricing</NavLink>
        <span className="ml-auto" />
        <NavLink href="/login">Log in</NavLink>
        <NavLink href="/register">Register</NavLink>
      </Header>
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
    </>
  );
}
