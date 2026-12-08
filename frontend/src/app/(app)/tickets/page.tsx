import type { Metadata } from "next";
import { TicketsBoard } from "@/components/TicketsBoard";

export const metadata: Metadata = { title: "Tickets" };

export default function TicketsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Tickets</h1>
      <TicketsBoard />
    </div>
  );
}
