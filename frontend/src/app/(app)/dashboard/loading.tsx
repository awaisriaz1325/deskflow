import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((key) => <Skeleton key={key} className="h-24" />)}
      </div>
      <Skeleton className="h-48" />
    </div>
  );
}
