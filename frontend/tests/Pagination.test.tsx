import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "@/components/Pagination";

test("disables previous on the first page and moves to the next page", async () => {
  const onChange = jest.fn();
  render(<Pagination page={1} pages={3} onChange={onChange} />);

  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onChange).toHaveBeenCalledWith(2);
});
