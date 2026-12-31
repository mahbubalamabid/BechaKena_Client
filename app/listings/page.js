import { Suspense } from "react";
import BrowseListingsClient from "@/components/BrowseListingsClient";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Browse Products",
  description:
    "Search, filter, sort, and explore verified pre-owned listings across Bangladesh on BechaKena.com.",
};

export default function BrowseListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-36 w-full" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-80 w-full" />
            ))}
          </div>
        </div>
      }
    >
      <BrowseListingsClient />
    </Suspense>
  );
}
