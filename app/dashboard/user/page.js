"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Package,
  Banknote,
  Heart,
  Star,
  ArrowRight,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function UserDashboardInner({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/dashboard/buyer")
      .then((data) => setStats(data))
      .catch((err) => toast.error(err.message || "Failed to load overview."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      user={user}
      title="Buyer Dashboard"
      subtitle="Track your orders, wishlist deals, and verified reviews."
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Orders Placed
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.totalOrders || 0}
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Package className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Amount Spent
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {formatCurrency(stats?.totalAmountSpent || 0)}
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Banknote className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Saved Wishlist Items
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.wishlistCount || 0}
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
                  <Heart className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Orders</CardTitle>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard/user/orders">
                    <span>View All</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {!stats?.recentOrders?.length ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No orders placed yet.{" "}
                    <Link href="/listings" className="text-primary underline">
                      Browse Products
                    </Link>
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentOrders.map((order) => (
                      <Link
                        key={order._id}
                        href={`/dashboard/user/orders/${order._id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 transition hover:border-primary/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {order.listingSnapshot?.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(order.amount)} •{" "}
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <StatusBadge status={order.paymentStatus} />
                          <StatusBadge status={order.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Reviews</CardTitle>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard/user/reviews">
                    <span>View All</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {!stats?.recentReviews?.length ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    You haven&apos;t submitted any reviews yet. Delivered orders
                    can be reviewed anytime.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentReviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="rounded-xl border border-border p-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="truncate text-sm font-semibold">
                            {rev.listingTitleSnapshot || "Listing"}
                          </p>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            <span>{rev.rating}/5</span>
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["user"]}>
      {(user) => <UserDashboardInner user={user} />}
    </PrivateRoute>
  );
}
