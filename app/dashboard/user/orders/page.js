"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, CheckCircle2, XCircle, ShoppingBag } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function BuyerOrdersList({ user, detailsBasePath = "/dashboard/user/orders" }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionOrder, setActionOrder] = useState(null);
  const [actionType, setActionType] = useState("");
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await apiFetch("/api/orders/my-orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch("/api/orders/my-orders")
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
  }, []);

  const handleConfirmAction = async () => {
    if (!actionOrder) return;
    setBusy(true);
    try {
      if (actionType === "deliver") {
        await apiFetch(`/api/orders/${actionOrder._id}/deliver`, {
          method: "PATCH",
        });
        toast.success("Order marked as delivered!");
      } else if (actionType === "cancel") {
        await apiFetch(`/api/orders/${actionOrder._id}/cancel`, {
          method: "PATCH",
        });
        toast.success("Order cancelled.");
      }
      setActionOrder(null);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not update order.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-14 text-center">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-display text-lg font-bold">No Orders Yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse verified marketplace listings to make your first purchase.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/listings">Browse Products</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Listing</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs font-semibold">
                    #{String(order._id).slice(-6).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    <p className="max-w-[220px] truncate font-semibold">
                      {order.listingSnapshot?.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Seller: {order.sellerBusinessName || order.sellerName}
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
                    <div className="flex justify-end gap-2">
                      {order.status === "shipped" && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setActionOrder(order);
                            setActionType("deliver");
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Delivered</span>
                        </Button>
                      )}
                      {order.status === "pending" &&
                        order.paymentStatus !== "paid" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setActionOrder(order);
                              setActionType("cancel");
                            }}
                          >
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                            <span>Cancel</span>
                          </Button>
                        )}
                      <Button asChild size="sm" variant="outline">
                        <Link href={`${detailsBasePath}/${order._id}`}>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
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

      <ConfirmDialog
        open={Boolean(actionOrder)}
        title={
          actionType === "deliver"
            ? "Confirm Item Delivery"
            : "Cancel Pending Order"
        }
        message={
          actionType === "deliver"
            ? "Confirm you have received this item? You can submit a verified review afterwards."
            : "Are you sure you want to cancel this unpaid order?"
        }
        confirmLabel={
          actionType === "deliver" ? "Confirm Delivery" : "Cancel Order"
        }
        variant={actionType === "deliver" ? "default" : "destructive"}
        loading={busy}
        onConfirm={handleConfirmAction}
        onCancel={() => setActionOrder(null)}
      />
    </>
  );
}

export default function UserOrdersPage() {
  return (
    <PrivateRoute allowedRoles={["user"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="My Orders"
          subtitle="Track payments, shipping status, and leave reviews."
        >
          <BuyerOrdersList user={user} detailsBasePath="/dashboard/user/orders" />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
