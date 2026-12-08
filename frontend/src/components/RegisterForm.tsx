"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { registerAction } from "@/app/actions/auth";
import { fieldErrors, registerSchema, type FieldErrors } from "@/lib/schemas";
import { Field } from "./Field";

export function RegisterForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = registerSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setErrors(result.success ? {} : fieldErrors(result.error));
    setServerError("");
    if (!result.success) return;
    startTransition(async () => {
      const response = await registerAction(result.data);
      if (response?.error) setServerError(response.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-4">
      <h1 className="text-2xl font-semibold">Register your company</h1>
      <Field label="Company name" name="company" error={errors.company} />
      <Field label="Your name" name="name" autoComplete="name" error={errors.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" error={errors.password} />
      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {serverError}
        </p>
      )}
      <button className="button w-full" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </button>
      <p className="text-center text-sm">
        Already registered? <Link href="/login" className="text-indigo-600 underline dark:text-indigo-400">Log in</Link>
      </p>
    </form>
  );
}
