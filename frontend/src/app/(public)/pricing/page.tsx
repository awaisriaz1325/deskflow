import type { Metadata } from "next";
import Link from "next/link";
import { backendFetch } from "@/lib/backend";
import type { Plan } from "@/lib/types";

export const revalidate = 120;
export const metadata: Metadata = { title: "Pricing" };

async function getPlans(): Promise<Plan[]> {
  try {
    const response = await backendFetch(`${process.env.API_URL ?? "http://localhost:4000/api/v1"}/plans`, { next: { revalidate: 120 } });
    return response.ok ? response.json() : [];
  } catch {
    return [];
  }
}

export default async function PricingPage() {
  const plans = await getPlans();
  return (
    <div className="space-y-8">
      <h1 className="text-center text-3xl font-bold">Simple pricing</h1>
      {plans.length === 0 && <p className="text-center text-slate-500">Plans are unavailable right now. Please check back soon.</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className={`card card-hover relative flex flex-col ${plan.id === "pro" ? "border-indigo-400 ring-2 ring-indigo-500/20 dark:border-indigo-600" : ""}`}>
            {plan.id === "pro" && (
              <span className="absolute -top-3 left-5 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-medium text-white">Most popular</span>
            )}
            <h2 className="text-xl font-semibold">{plan.name}</h2>
            <p className="mt-2 text-3xl font-bold">
              ${plan.price}<span className="text-base font-normal text-slate-500">/month</span>
            </p>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature}>✓ {feature}</li>
              ))}
            </ul>
            <Link href="/register" className="button mt-6">Choose {plan.name}</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
