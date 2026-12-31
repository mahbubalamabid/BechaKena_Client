"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  PackageX,
} from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { LISTING_CONDITIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ListingCard from "./ListingCard";

export default function BrowseListingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const urlSearch = searchParams.get("search") || "";
  const urlCategoryId = searchParams.get("categoryId") || "all";
  const urlCondition = searchParams.get("condition") || "all";
  const urlLocation = searchParams.get("location") || "all";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";
  const urlSort = searchParams.get("sort") || "newest";
  const urlPage = Math.max(Number(searchParams.get("page")) || 1, 1);

  const [search, setSearch] = useState(urlSearch);
  const [categoryId, setCategoryId] = useState(urlCategoryId);
  const [condition, setCondition] = useState(urlCondition);
  const [location, setLocation] = useState(urlLocation);
  const [minPrice, setMinPrice] = useState(urlMinPrice);
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice);
  const [sort, setSort] = useState(urlSort);
  const [page, setPage] = useState(urlPage);

  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalResults: 0,
    pageSize: 6,
  });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${SERVER_URL}/api/categories`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let active = true;
    apiFetch("/api/wishlist")
      .then((res) => {
        if (active) setWishlistIds(res.ids || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user]);

  const effectiveWishlistIds = session?.user ? wishlistIds : [];

  const syncUrlAndFetch = useCallback(
    (overrides = {}) => {
      const next = {
        search: overrides.search ?? search,
        categoryId: overrides.categoryId ?? categoryId,
        condition: overrides.condition ?? condition,
        location: overrides.location ?? location,
        minPrice: overrides.minPrice ?? minPrice,
        maxPrice: overrides.maxPrice ?? maxPrice,
        sort: overrides.sort ?? sort,
        page: overrides.page ?? page,
      };
      if (overrides.page !== undefined) setPage(overrides.page);

      const params = new URLSearchParams();
      if (next.search.trim()) params.set("search", next.search.trim());
      if (next.categoryId && next.categoryId !== "all")
        params.set("categoryId", next.categoryId);
      if (next.condition && next.condition !== "all")
        params.set("condition", next.condition);
      if (next.location && next.location !== "all")
        params.set("location", next.location);
      if (next.minPrice !== "") params.set("minPrice", next.minPrice);
      if (next.maxPrice !== "") params.set("maxPrice", next.maxPrice);
      if (next.sort && next.sort !== "newest") params.set("sort", next.sort);
      if (next.page > 1) params.set("page", String(next.page));

      const qs = params.toString();
      router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false });
    },
    [search, categoryId, condition, location, minPrice, maxPrice, sort, page, router]
  );

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (urlSearch.trim()) params.set("search", urlSearch.trim());
    if (urlCategoryId && urlCategoryId !== "all")
      params.set("categoryId", urlCategoryId);
    if (urlCondition && urlCondition !== "all")
      params.set("condition", urlCondition);
    if (urlLocation && urlLocation !== "all")
      params.set("location", urlLocation);
    if (urlMinPrice !== "") params.set("minPrice", urlMinPrice);
    if (urlMaxPrice !== "") params.set("maxPrice", urlMaxPrice);
    if (urlSort) params.set("sort", urlSort);
    params.set("page", String(urlPage));
    params.set("limit", "6");

    fetch(`${SERVER_URL}/api/listings?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setListings(Array.isArray(data.listings) ? data.listings : []);
        if (data.pagination) setPagination(data.pagination);
        if (Array.isArray(data.locations)) setLocations(data.locations);
      })
      .catch(() => {
        if (active) toast.error("Failed to load listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [urlSearch, urlCategoryId, urlCondition, urlLocation, urlMinPrice, urlMaxPrice, urlSort, urlPage]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    syncUrlAndFetch({ page: 1 });
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategoryId("all");
    setCondition("all");
    setLocation("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    router.replace("/listings", { scroll: false });
  };

  const handleToggleWishlist = async (listingId) => {
    if (!session?.user) {
      toast.error("Please sign in to save listings.");
      return;
    }
    const exists = wishlistIds.includes(listingId);
    try {
      await apiFetch(`/api/wishlist/${listingId}`, {
        method: exists ? "DELETE" : "POST",
      });
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== listingId) : [...prev, listingId]
      );
      toast.success(exists ? "Removed from wishlist" : "Saved to wishlist!");
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Browse Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find new and pre-owned products across Bangladesh.
          </p>
        </div>
        <p className="text-sm font-semibold text-muted-foreground">
          {pagination.totalResults} product(s) found
        </p>
      </div>

      <Card className="mb-8">
        <CardContent className="p-5">
          <form onSubmit={handleApplyFilters} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="filter-search">Search Title or Description</Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="filter-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-category">Category</Label>
                <select
                  id="filter-category"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    syncUrlAndFetch({ categoryId: e.target.value, page: 1 });
                  }}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-sort">Sort By</Label>
                <select
                  id="filter-sort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    syncUrlAndFetch({ sort: e.target.value, page: 1 });
                  }}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="popular">Most Popular (Views)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <Label htmlFor="filter-condition">Condition</Label>
                <select
                  id="filter-condition"
                  value={condition}
                  onChange={(e) => {
                    setCondition(e.target.value);
                    syncUrlAndFetch({ condition: e.target.value, page: 1 });
                  }}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="all">All Conditions</option>
                  {LISTING_CONDITIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-location">Location</Label>
                <select
                  id="filter-location"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    syncUrlAndFetch({ location: e.target.value, page: 1 });
                  }}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="all">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-min">Min Price (BDT)</Label>
                <Input
                  id="filter-min"
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-max">Max Price (BDT)</Label>
                <Input
                  id="filter-max"
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="100000"
                />
              </div>

              <div className="flex items-end gap-2">
                <Button type="submit" className="h-10 flex-1">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Apply</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleClearFilters}
                  aria-label="Reset filters"
                  className="h-10 w-10 shrink-0"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3 rounded-2xl border border-border p-4">
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <PackageX className="h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 font-display text-xl font-bold">
              No Listings Match Your Filters
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Try broadening your price range, clearing the search query, or
              switching categories.
            </p>
            <Button onClick={handleClearFilters} className="mt-5" size="sm">
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ListingCard
                key={item._id}
                listing={item}
                isWishlisted={effectiveWishlistIds.includes(item._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">
              Page{" "}
              <span className="font-semibold text-foreground">
                {pagination.currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {pagination.totalPages}
              </span>{" "}
              ({pagination.totalResults} total results)
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  syncUrlAndFetch({ page: pagination.currentPage - 1 })
                }
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Button>

              {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Button
                    key={pageNum}
                    type="button"
                    size="sm"
                    variant={
                      pageNum === pagination.currentPage ? "default" : "outline"
                    }
                    onClick={() => syncUrlAndFetch({ page: pageNum })}
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() =>
                  syncUrlAndFetch({ page: pagination.currentPage + 1 })
                }
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
