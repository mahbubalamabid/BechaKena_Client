"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${SERVER_URL}/api/categories`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          Browse by Category
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Explore pre-owned listings organized across verified community
          categories.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 w-full" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No active categories found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/listings?categoryId=${cat._id}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-muted">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Tag className="h-10 w-10 text-primary" />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold leading-snug text-foreground group-hover:text-primary">
                      {cat.name}
                    </h2>
                    <Badge variant="secondary" className="shrink-0">
                      {cat.listingCount || 0} listings
                    </Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-[2.45rem] text-xs leading-relaxed text-muted-foreground">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <span>Explore {cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
