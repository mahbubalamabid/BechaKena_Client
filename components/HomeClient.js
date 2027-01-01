"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowRight,
  ShieldCheck,
  Search,
  CreditCard,
  Star,
  Bot,
  UserPlus,
  ShoppingBag,
  PackageCheck,
  CheckCircle2,
  Tag,
} from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import ListingCard from "./ListingCard";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Sign up as a Buyer or apply to become a verified Seller with NID verification.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Browse or List Products",
    desc: "Filter new and pre-owned products by category, BDT budget, condition, and area, or post your own item.",
    icon: Search,
  },
  {
    step: "03",
    title: "Complete Secure Payment",
    desc: "Pay securely online in BDT with protected checkout.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Receive & Leave a Review",
    desc: "Track shipping from seller to doorstep, mark delivered, and rate your seller experience.",
    icon: PackageCheck,
  },
];

const BENEFITS = [
  {
    title: "Verified Sellers",
    desc: "Every seller account goes through NID/document review and admin approval before listing.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    desc: "Listings are reviewed by administrators before going live so buyers browse trusted deals.",
    icon: CheckCircle2,
  },
  {
    title: "Secure Online Payments",
    desc: "Protected checkout in BDT without unsafe manual transfers or hidden fees.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    desc: "Only buyers with verified delivered orders can submit ratings, building real trust scores.",
    icon: Star,
  },
  {
    title: "BechaKena AI Assistant",
    desc: "Describe what you need in plain Bangla or English to get real catalog recommendations.",
    icon: Bot,
  },
  {
    title: "Local & City-Wide Search",
    desc: "Filter listings by area, condition, and exact BDT budget across Dhaka, Chattogram, Sylhet & more.",
    icon: Tag,
  },
];

export default function HomeClient() {
  const { data: session } = useSession();
  const [featuredListings, setFeaturedListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [featRes, catRes, revRes] = await Promise.all([
          fetch(`${SERVER_URL}/api/listings/featured?limit=6`).then((r) =>
            r.ok ? r.json() : []
          ),
          fetch(`${SERVER_URL}/api/categories`).then((r) =>
            r.ok ? r.json() : []
          ),
          fetch(`${SERVER_URL}/api/reviews/testimonials?limit=3`).then((r) =>
            r.ok ? r.json() : []
          ),
        ]);
        if (!active) return;
        setFeaturedListings(Array.isArray(featRes) ? featRes : []);
        setCategories(Array.isArray(catRes) ? catRes : []);
        setTestimonials(Array.isArray(revRes) ? revRes : []);
      } catch {
        // Keep graceful empty states
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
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

  const handleToggleWishlist = async (listingId) => {
    if (!session?.user) {
      toast.error("Please sign in to save listings to your wishlist.");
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
    <div className="space-y-16 pb-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Bangladesh Buy &amp; Sell Marketplace
            </p>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Buy and sell new &amp; used goods across{" "}
              <span className="text-primary">Bangladesh.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Find brand-new boxed deals and pre-owned phones, laptops, Hatil
              furniture, books, bicycles, and clothing from verified local
              sellers in BDT.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link href="/listings">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Browse Products</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/become-seller">
                  <span>Start Selling</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-muted shadow-xl">
              <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-muted">
                <img
                  src="/images/hero-bechakena.jpg"
                  alt="Pre-owned electronics, books, and lifestyle items on BechaKena.com Bangladesh"
                  className="block h-full w-full object-cover object-center"
                />
              </div>
              <div className="border-t border-border bg-card/95 p-4 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Updated daily by local sellers
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      Electronics, Furniture, Fashion &amp; Books
                    </p>
                  </div>
                  <Link
                    href="/listings"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/15"
                  >
                    <span>Shop now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Recently checked pre-owned items from sellers across Bangladesh.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/listings">
              <span>View All Listings</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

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
        ) : featuredListings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-3 font-display text-lg font-bold">
                No Featured Listings Yet
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse all approved listings or become a seller to publish your
                first item.
              </p>
              <Button asChild className="mt-4" size="sm">
                <Link href="/listings">Browse Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredListings.map((item) => (
              <ListingCard
                key={item._id}
                listing={item}
                isWishlisted={effectiveWishlistIds.includes(item._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Popular Categories
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse items by category across the marketplace.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/categories">
              <span>All Categories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Categories will appear here once added by administrators.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                href={`/listings?categoryId=${cat._id}`}
                className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <Tag className="h-6 w-6 text-primary" aria-hidden="true" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-base font-bold leading-snug text-foreground group-hover:text-primary">
                      {cat.name}
                    </h3>
                    <Badge variant="secondary" className="shrink-0">
                      {cat.listingCount || 0} items
                    </Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.1rem] text-xs leading-relaxed text-muted-foreground">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How BechaKena.com Works */}
      <section className="border-y border-border bg-card py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              How BechaKena.com Works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Four simple steps from discovery to doorstep delivery.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="h-full bg-background/60">
                  <CardContent className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-display text-xl font-extrabold text-muted-foreground/40">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose BechaKena */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Why Choose BechaKena.com?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified sellers, moderated listings, and secure checkout in one place.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <Card key={b.title} className="h-full">
                <CardContent className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-foreground">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {b.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Dynamic Community Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Verified Buyer Reviews
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Real feedback submitted after verified deliveries on BechaKena.com.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((rev) => (
              <Card key={rev._id} className="h-full">
                <CardContent className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-foreground">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-border pt-3 text-xs">
                    <p className="font-bold text-foreground">
                      {rev.reviewerName}
                    </p>
                    <p className="text-muted-foreground">
                      Purchased: {rev.listingTitleSnapshot || "Verified Item"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Selling CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary px-6 py-10 text-primary-foreground shadow-lg sm:px-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Have quality electronics, furniture, or gear to sell?
            </h2>
            <p className="text-sm opacity-90 sm:text-base">
              Apply to become a verified BechaKena.com seller and reach local
              buyers with instant online checkout and order tracking.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="bg-white text-slate-900 hover:bg-slate-100"
            >
              <Link href="/become-seller">
                <span>Apply as Seller</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
