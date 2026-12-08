import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterForm } from "@/components/RegisterForm";
import { registerAction } from "@/app/actions/auth";

jest.mock("@/app/actions/auth", () => ({ registerAction: jest.fn() }));

test("requires a company name and a strong enough password", async () => {
  render(<RegisterForm />);
  await userEvent.type(screen.getByLabelText("Your name"), "Sara");
  await userEvent.type(screen.getByLabelText("Email"), "sara@acme.test");
  await userEvent.type(screen.getByLabelText("Password"), "short");
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(screen.getByText("Company name must be at least 2 characters")).toBeInTheDocument();
  expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
  expect(registerAction).not.toHaveBeenCalled();
});
