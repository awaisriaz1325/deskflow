const attemptTimeoutMs = 7000;

export class BackendUnavailableError extends Error {
  constructor() {
    super("The server did not respond, please try again");
  }
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), attemptTimeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function backendFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const attempts = method === "GET" ? 2 : 1;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchWithTimeout(url, init);
    } catch {
      if (attempt >= attempts) throw new BackendUnavailableError();
    }
  }
}
