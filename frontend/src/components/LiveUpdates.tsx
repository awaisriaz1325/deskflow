"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";
import type { Ticket } from "@/lib/types";

export function LiveUpdates({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket();
    const refresh = (ticketId?: string) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      if (ticketId) queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
      router.refresh();
    };
    const created = (ticket: Ticket) => {
      if (ticket.createdBy._id !== userId) toast.info(`New ticket #${ticket.number}: ${ticket.title}`);
      refresh();
    };
    const updated = (ticket: Ticket) => refresh(ticket._id);
    const commented = ({ ticketId }: { ticketId: string }) => refresh(ticketId);
    const synced = () => socket.emit("sync", () => refresh());

    socket.on("ticket:created", created);
    socket.on("ticket:updated", updated);
    socket.on("comment:added", commented);
    socket.on("connect", synced);
    socket.connect();

    return () => {
      socket.off("ticket:created", created);
      socket.off("ticket:updated", updated);
      socket.off("comment:added", commented);
      socket.off("connect", synced);
      socket.disconnect();
    };
  }, [queryClient, router, userId]);

  return null;
}
