"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Store,
  PackageCheck,
  Clock,
  Banknote,
  Truck,
  ArrowRight,
  FilePlus2,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SellerApprovalGate from "@/components/dashboard/SellerApprovalGate";
import StatsChart from "@/components/dashboard/StatsChart";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function SellerDashboardContent({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(user.sellerStatus === "approved");

  useEffect(() => {
    if (user.sellerStatus !== "approved") return;
    let active = true;
    apiFetch("/api/dashboard/seller")
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load seller stats.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.sellerStatus]);

  return (
    <SellerApprovalGate user={user}>
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Store: <strong className="text-foreground">{user.businessName || user.name}</strong>
            </p>
            <Button asChild size="sm">
              <Link href="/dashboard/seller/listings/create">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Create Listing</span>
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                    {stats?.activeListings || 0} active •{" "}
                    {stats?.pendingListings || 0} pending •{" "}
                    {stats?.soldListings || 0} sold
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Store className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Orders Received
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.totalOrdersReceived || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {stats?.totalSales || 0} paid sales
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                  <PackageCheck className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardContent className="flex h-full items-start justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Sales Revenue
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {formatCurrency(stats?.totalSalesRevenue || 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Verified earnings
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
                    Pending Shipments
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tabular-nums">
                    {stats?.pendingShipments || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Paid orders awaiting dispatch
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <Truck className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <StatsChart
              title="Listing Status Distribution"
              subtitle="Calculated via MongoDB aggregation"
              items={[
                {
                  label: "Active / Approved",
                  value: stats?.activeListings || 0,
                  colorClass: "bg-emerald-500",
                },
                {
                  label: "Pending Review",
                  value: stats?.pendingListings || 0,
                  colorClass: "bg-amber-500",
                },
                {
                  label: "Sold",
                  value: stats?.soldListings || 0,
                  colorClass: "bg-primary",
                },
                {
                  label: "Rejected",
                  value: stats?.rejectedListings || 0,
                  colorClass: "bg-destructive",
                },
              ]}
            />

            <StatsChart
              title="Monthly Sales Revenue"
              subtitle="Paid orders grouped by month"
              valueFormatter={(v) => formatCurrency(v)}
              items={(stats?.monthlySalesTrends || []).map((m) => ({
                label: `${m.month} (${m.sales} sales)`,
                value: m.revenue,
                colorClass: "bg-primary",
              }))}
            />
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Incoming Orders</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/seller/sales">
                  <span>Manage Sales</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {!stats?.recentOrders?.length ? (
                <div className="flex flex-col items-center py-8 text-center text-sm text-muted-foreground">
                  <Clock className="mb-2 h-8 w-8" />
                  <span>No incoming orders yet.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {order.listingSnapshot?.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Buyer: {order.buyerName} • {formatCurrency(order.amount)} •{" "}
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={order.paymentStatus} />
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </SellerApprovalGate>
  );
}

export default function SellerDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Seller Dashboard"
          subtitle="Monitor listings, revenue trends, and fulfill buyer shipments."
        >
          <SellerDashboardContent user={user} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
