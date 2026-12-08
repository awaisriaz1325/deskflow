"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createTicketAction } from "@/app/actions/tickets";
import { fieldErrors, ticketSchema, type FieldErrors } from "@/lib/schemas";
import { Field } from "./Field";

export function NewTicketForm() {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = ticketSchema.safeParse(Object.fromEntries(new FormData(form)));
    setErrors(result.success ? {} : fieldErrors(result.error));
    if (!result.success) return;
    startTransition(async () => {
      const response = await createTicketAction(result.data);
      if ("error" in response) return void toast.error(response.error);
      toast.success(`Ticket #${response.ticket.number} created`);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    });
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-3">
      <h2 className="font-semibold">New ticket</h2>
      <Field label="Title" name="title" error={errors.title} />
      <div className="space-y-1">
        <label htmlFor="description" className="block text-sm font-medium">Description</label>
        <textarea id="description" name="description" rows={4} className="input" aria-invalid={Boolean(errors.description)} />
        {errors.description && <p className="text-sm text-red-600 dark:text-red-400">{errors.description}</p>}
      </div>
      <div className="space-y-1">
        <label htmlFor="priority" className="block text-sm font-medium">Priority</label>
        <select id="priority" name="priority" defaultValue="medium" className="input">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <button className="button w-full" disabled={pending}>
        {pending ? "Creating…" : "Create ticket"}
      </button>
    </form>
  );
}
