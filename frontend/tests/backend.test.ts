import { backendFetch, BackendUnavailableError } from "@/lib/backend";

const ok = { ok: true, status: 200 } as Response;

test("retries a GET request once when the server does not respond", async () => {
  global.fetch = jest.fn().mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(ok);

  await expect(backendFetch("http://api.test/tickets")).resolves.toBe(ok);
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test("never repeats a POST request, so a ticket cannot be created twice", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("timeout"));

  await expect(backendFetch("http://api.test/tickets", { method: "POST" })).rejects.toBeInstanceOf(BackendUnavailableError);
  expect(global.fetch).toHaveBeenCalledTimes(1);
});
