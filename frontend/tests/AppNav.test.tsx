import { render, screen } from "@testing-library/react";
import { AppNav } from "@/components/AppNav";
import type { Role } from "@/lib/types";

jest.mock("@/app/actions/auth", () => ({ logoutAction: jest.fn() }));

const user = (role: Role) => ({ id: "1", name: "Sam", email: "sam@acme.test", tenantId: "t", role });

test("shows the Users link to admins only", () => {
  const { unmount } = render(<AppNav user={user("admin")} />);
  expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
  unmount();

  render(<AppNav user={user("customer")} />);
  expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Tickets" })).toBeInTheDocument();
});
