"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function AdminTransactionsInner({ user }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/payments/admin")
      .then((data) => setPayments(Array.isArray(data) ? data : []))
      .catch((err) => toast.error(err.message || "Failed to load transactions."))
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <DashboardShell
      user={user}
      title="Transactions"
      subtitle={`Platform-wide payment records • Total verified revenue: ${formatCurrency(totalPaid)}`}
    >
      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="max-w-[160px] truncate font-mono text-xs">
                      {p.transactionId}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      #{String(p.orderId).slice(-6).toUpperCase()}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-medium">{p.buyerName || "Buyer"}</p>
                      <p className="text-muted-foreground">{p.buyerEmail}</p>
                    </TableCell>
                    <TableCell className="text-xs">{p.sellerName || "—"}</TableCell>
                    <TableCell className="font-bold tabular-nums">
                      {formatCurrency(p.amount)}
                    </TableCell>
                    <TableCell className="text-xs uppercase">{p.method}</TableCell>
                    <TableCell>
                      <StatusBadge status={p.appStatus || p.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(p.payment_date || p.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminTransactionsInner user={user} />}
    </PrivateRoute>
  );
}
