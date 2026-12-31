"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Users,
  UserCheck,
  Store,
  Package,
  Banknote,
  Clock,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatsChart from "@/components/dashboard/StatsChart";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function AdminDashboardInner({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/dashboard/admin")
      .then((data) => setStats(data))
      .catch((err) => toast.error(err.message || "Failed to load admin analytics."))
      .finally(() => setLoading(false));
  }, []);

  const dist = stats?.listingStatusDistribution || {};

  return (
    <DashboardShell
      user={user}
      title="Admin Overview"
      subtitle="Platform-wide analytics powered by MongoDB aggregation pipelines."
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Users
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.totalUsers || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {stats?.totalBuyers || 0} buyers • {stats?.totalSellers || 0}{" "}
                    sellers
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Sellers (Approved / Pending)
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.approvedSellers || 0} / {stats?.pendingSellers || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {stats?.pendingSellerApplications || 0} pending
                    application(s)
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <UserCheck className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Listings
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.totalListings || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {dist.approved || 0} live • {dist.pending || 0} pending •{" "}
                    {dist.sold || 0} sold
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                  <Store className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Orders
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.totalOrders || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Across all marketplace buyers
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                  <Package className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Verified Revenue
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {formatCurrency(stats?.totalRevenue || 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {stats?.paidTransactions || 0} paid transactions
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
                    Moderation Queue
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {(dist.pending || 0) +
                      (stats?.pendingSellerApplications || 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Pending listings &amp; seller apps
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
                  <Clock className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <StatsChart
              title="Listing Status Distribution"
              subtitle="MongoDB $group aggregation across listings"
              items={[
                {
                  label: "Approved / Active",
                  value: dist.approved || 0,
                  colorClass: "bg-emerald-500",
                },
                {
                  label: "Pending Approval",
                  value: dist.pending || 0,
                  colorClass: "bg-amber-500",
                },
                {
                  label: "Sold",
                  value: dist.sold || 0,
                  colorClass: "bg-primary",
                },
                {
                  label: "Rejected",
                  value: dist.rejected || 0,
                  colorClass: "bg-destructive",
                },
              ]}
            />

            <StatsChart
              title="Popular Categories"
              subtitle="Top categories by listing count ($lookup + $group)"
              items={(stats?.popularCategories || []).map((c) => ({
                label: c.category,
                value: c.count,
                colorClass: "bg-primary",
              }))}
            />

            <StatsChart
              title="Monthly Listing Trends"
              subtitle="New listings created per month"
              items={(stats?.monthlyListingTrends || []).map((m) => ({
                label: m.month,
                value: m.count,
                colorClass: "bg-sky-500",
              }))}
            />

            <StatsChart
              title="Monthly Order & Revenue Trends"
              subtitle="Monthly paid revenue (BDT)"
              valueFormatter={(v) => formatCurrency(v)}
              items={(stats?.monthlyRevenue || []).map((m) => ({
                label: `${m.month} (${m.transactions} paid)`,
                value: m.revenue,
                colorClass: "bg-emerald-500",
              }))}
            />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminDashboardInner user={user} />}
    </PrivateRoute>
  );
}
