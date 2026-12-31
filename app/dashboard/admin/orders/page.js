"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search, Eye, RotateCcw } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function AdminOrdersInner({ user }) {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [loading, setLoading] = useState(true);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refunding, setRefunding] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
      if (search.trim()) params.set("search", search.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      const data = await apiFetch(`/api/orders/admin?${params.toString()}`);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [status, paymentStatus, search, dateFrom]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
    if (search.trim()) params.set("search", search.trim());
    if (dateFrom) params.set("dateFrom", dateFrom);

    apiFetch(`/api/orders/admin?${params.toString()}`)
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, paymentStatus, search, dateFrom]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      await apiFetch(`/api/orders/admin/${refundTarget._id}/refund`, {
        method: "PATCH",
      });
      toast.success("Order refunded and listing restored!");
      setRefundTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not process refund.");
    } finally {
      setRefunding(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Orders"
      subtitle="Search orders, filter by status/payment/date, and handle refunds."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID, buyer, or seller..."
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="all">All Payment Statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <Input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Filter from date"
          className="w-40"
        />
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Buyer &amp; Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell>
                      <p className="font-mono text-xs font-semibold">
                        #{String(order._id).slice(-6).toUpperCase()}
                      </p>
                      <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                        {order.listingSnapshot?.title}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p>
                        <strong>B:</strong> {order.buyerName}
                      </p>
                      <p className="text-muted-foreground">
                        <strong>S:</strong>{" "}
                        {order.sellerBusinessName || order.sellerName}
                      </p>
                    </TableCell>
                    <TableCell className="font-bold tabular-nums">
                      {formatCurrency(order.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {order.paymentStatus === "paid" &&
                          order.status !== "refunded" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setRefundTarget(order)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Refund</span>
                            </Button>
                          )}
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/user/orders/${order._id}`}>
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Process Order Refund"
        message={`Refund ${formatCurrency(refundTarget?.amount)} for order #${String(refundTarget?._id || "").slice(-6).toUpperCase()}?`}
        confirmLabel="Confirm Refund"
        loading={refunding}
        onConfirm={handleRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminOrdersInner user={user} />}
    </PrivateRoute>
  );
}
