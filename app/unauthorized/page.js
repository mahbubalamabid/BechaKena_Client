import Link from "next/link";
import { ShieldAlert, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Unauthorized Access",
};

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
        <ShieldAlert className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-bold uppercase tracking-widest text-destructive">
        403 Restricted
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-foreground">
        Unauthorized Access
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You do not have permission to view this dashboard or resource with your
        current account role.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Return to Homepage</span>
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Go to My Dashboard</Link>
        </Button>
      </div>
    </section>
  );
}
