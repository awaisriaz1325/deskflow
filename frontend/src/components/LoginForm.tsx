"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { loginAction } from "@/app/actions/auth";
import { fieldErrors, loginSchema, type FieldErrors } from "@/lib/schemas";
import { Field } from "./Field";

export function LoginForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setErrors(result.success ? {} : fieldErrors(result.error));
    setServerError("");
    if (!result.success) return;
    startTransition(async () => {
      const response = await loginAction(result.data);
      if (response?.error) setServerError(response.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-4">
      <h1 className="text-2xl font-semibold">Log in</h1>
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" error={errors.password} />
      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {serverError}
        </p>
      )}
      <button className="button w-full" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-center text-sm">
        New company? <Link href="/register" className="text-indigo-600 underline dark:text-indigo-400">Register</Link>
      </p>
    </form>
  );
}
