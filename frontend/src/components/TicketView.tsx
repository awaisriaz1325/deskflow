"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { request } from "@/lib/client";
import { getSocket } from "@/lib/socket";
import { nextStatus, statusLabels, type Role, type Status, type Ticket } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

type Props = { initial: Ticket; role: Role };

export function TicketView({ initial, role }: Props) {
  const id = initial._id;
  const queryClient = useQueryClient();
  const [statusError, setStatusError] = useState("");
  const [comment, setComment] = useState("");
  const [typing, setTyping] = useState("");
  const { data: ticket = initial } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => request<Ticket>(`/tickets/${id}`),
    initialData: initial,
  });

  useEffect(() => {
    const socket = getSocket();
    const join = () => socket.emit("ticket:join", id);
    const showTyping = (event: { typing: boolean; user: { name: string } }) => setTyping(event.typing ? event.user.name : "");
    join();
    socket.on("connect", join);
    socket.on("ticket:typing", showTyping);
    return () => {
      socket.emit("ticket:leave", id);
      socket.off("connect", join);
      socket.off("ticket:typing", showTyping);
    };
  }, [id]);

  const changeStatus = useMutation({
    mutationFn: (status: Status) => request<Ticket>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onMutate: async (status) => {
      setStatusError("");
      await queryClient.cancelQueries({ queryKey: ["ticket", id] });
      const previous = queryClient.getQueryData<Ticket>(["ticket", id]);
      queryClient.setQueryData<Ticket>(["ticket", id], (current) => current && { ...current, status });
      return { previous };
    },
    onError: (error, status, context) => {
      queryClient.setQueryData(["ticket", id], context?.previous);
      setStatusError(error.message);
      toast.error(error.message);
    },
    onSuccess: () => toast.success("Status updated"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["ticket", id] }),
  });

  const addComment = useMutation({
    mutationFn: (body: string) => request(`/tickets/${id}/comments`, { method: "POST", body: JSON.stringify({ body }) }),
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    },
    onError: (error) => toast.error(error.message),
  });

  function typeComment(value: string) {
    setComment(value);
    getSocket().emit("ticket:typing", { ticketId: id, typing: value.length > 0 });
  }

  const staff = role !== "customer";

  return (
    <div className="space-y-6">
      <article className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">
            <span className="text-slate-400">#{ticket.number}</span> {ticket.title}
          </h1>
          <StatusBadge status={ticket.status} />
        </div>
        <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">{ticket.description}</p>
        <p className="text-sm text-slate-500 capitalize">
          {ticket.priority} priority · opened by {ticket.createdBy.name} · assignee {ticket.assignee?.name ?? "none"}
        </p>

        {staff && (
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <label htmlFor="status-change" className="block text-sm font-medium">Change status</label>
            <select
              id="status-change"
              className="input max-w-xs"
              value={ticket.status}
              disabled={changeStatus.isPending}
              onChange={(event) => changeStatus.mutate(event.target.value as Status)}
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}{value === nextStatus[ticket.status] ? " (next)" : ""}
                </option>
              ))}
            </select>
            {statusError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{statusError}</p>}
          </div>
        )}
      </article>

      <section className="card space-y-4">
        <h2 className="font-semibold">Comments</h2>
        {ticket.comments?.length === 0 && <p className="text-sm text-slate-500">No comments yet.</p>}
        <ul className="space-y-3">
          {ticket.comments?.map((item) => (
            <li key={item._id} className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
              <p className="text-sm font-medium">{item.author.name} <span className="text-xs font-normal capitalize text-slate-500">{item.author.role}</span></p>
              <p className="whitespace-pre-wrap text-sm">{item.body}</p>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (comment.trim()) addComment.mutate(comment.trim());
          }}
          className="space-y-2"
        >
          <label htmlFor="comment" className="block text-sm font-medium">Add a comment</label>
          <textarea id="comment" rows={3} className="input" value={comment} onChange={(event) => typeComment(event.target.value)} />
          {typing && <p className="text-xs text-slate-500">{typing} is typing…</p>}
          <button className="button" disabled={addComment.isPending || !comment.trim()}>Post comment</button>
        </form>
      </section>
    </div>
  );
}
