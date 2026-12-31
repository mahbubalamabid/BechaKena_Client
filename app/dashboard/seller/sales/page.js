"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Truck, CheckCircle2, Eye, ListChecks } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SellerApprovalGate from "@/components/dashboard/SellerApprovalGate";
import StatusBadge from "@/components/dashboard/StatusBadge";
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

function SellerSalesInner({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(user.sellerStatus === "approved");
  const [updatingId, setUpdatingId] = useState("");

  const loadSales = useCallback(async () => {
    if (user.sellerStatus !== "approved") return;
    try {
      const data = await apiFetch("/api/orders/seller");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || "Failed to load sales orders.");
    } finally {
      setLoading(false);
    }
  }, [user.sellerStatus]);

  useEffect(() => {
    if (user.sellerStatus !== "approved") return;
    let active = true;
    apiFetch("/api/orders/seller")
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load sales orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.sellerStatus]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      toast.success(`Order marked as ${nextStatus}!`);
      await loadSales();
    } catch (err) {
      toast.error(err.message || "Could not update order status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <SellerApprovalGate user={user}>
      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <ListChecks className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-3 font-display text-lg font-bold">
              No Sales Orders Yet
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Orders from buyers who purchase your listings will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Buyer</TableHead>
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
                    <TableCell className="max-w-[200px] truncate font-semibold">
                      {order.listingSnapshot?.title}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{order.buyerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.buyerEmail}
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
                          order.status === "confirmed" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={updatingId === order._id}
                              onClick={() =>
                                handleStatusUpdate(order._id, "shipped")
                              }
                            >
                              <Truck className="h-3.5 w-3.5" />
                              <span>Mark Shipped</span>
                            </Button>
                          )}
                        {order.paymentStatus === "paid" &&
                          order.status === "shipped" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={updatingId === order._id}
                              onClick={() =>
                                handleStatusUpdate(order._id, "delivered")
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Mark Delivered</span>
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
    </SellerApprovalGate>
  );
}

export default function SellerSalesPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="My Sales"
          subtitle="Track paid buyer orders and update shipping progress."
        >
          <SellerSalesInner user={user} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
