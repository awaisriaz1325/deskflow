import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "@/components/LoginForm";
import { loginAction } from "@/app/actions/auth";

jest.mock("@/app/actions/auth", () => ({ loginAction: jest.fn() }));

test("shows field errors and does not submit invalid input", async () => {
  render(<LoginForm />);
  await userEvent.type(screen.getByLabelText("Email"), "not-an-email");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  expect(screen.getByText("Password is required")).toBeInTheDocument();
  expect(loginAction).not.toHaveBeenCalled();
});

test("shows the server error inline", async () => {
  jest.mocked(loginAction).mockResolvedValue({ error: "Email or password is incorrect" });
  render(<LoginForm />);
  await userEvent.type(screen.getByLabelText("Email"), "agent1@acme.test");
  await userEvent.type(screen.getByLabelText("Password"), "wrong");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect");
});
