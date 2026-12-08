import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/StatusBadge";

test("shows a readable label for the status", () => {
  render(<StatusBadge status="in_progress" />);
  expect(screen.getByText("In progress")).toHaveClass("rounded-full");
});
