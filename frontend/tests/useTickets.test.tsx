import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useTickets } from "@/hooks/useTickets";

const page = { data: [{ _id: "1", title: "Printer broken" }], page: 1, limit: 10, total: 1, pages: 1 };

test("loads tickets from the API with the active filters", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => page });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;

  const { result } = renderHook(() => useTickets({ status: "open", q: "", page: 1 }), { wrapper });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.data[0].title).toBe("Printer broken");
  expect(global.fetch).toHaveBeenCalledWith("/api/proxy/tickets?status=open&page=1", expect.any(Object));
});
