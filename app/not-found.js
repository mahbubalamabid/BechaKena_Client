import Link from "next/link";
import { SearchX, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "404 Not Found",
};

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <SearchX className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-bold uppercase tracking-widest text-primary">
        404 Error
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-foreground">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The marketplace page or listing you are looking for does not exist or
        has been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/listings">Browse Products</Link>
        </Button>
      </div>
    </section>
  );
}
