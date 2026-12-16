import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  socket ??= io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000", {
    autoConnect: false,
    extraHeaders: { "ngrok-skip-browser-warning": "1" },
    auth: async (send) => {
      const response = await fetch("/api/socket-token");
      send(response.ok ? await response.json() : {});
    },
  });
  return socket;
}
