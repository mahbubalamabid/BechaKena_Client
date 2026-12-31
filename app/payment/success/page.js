"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Download,
  AlertCircle,
  Loader2,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatCurrency } from "@/lib/constants";
import { generateOrderReceiptPDF } from "@/lib/receiptPdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const inflightVerifications = new Map();

function verifySessionOnce(sessionId) {
  if (inflightVerifications.has(sessionId)) {
    return inflightVerifications.get(sessionId);
  }
  const promise = apiFetch("/api/payments/checkout-verify", {
    method: "POST",
    body: { sessionId },
    timeoutMs: 25000,
  }).finally(() => {
    inflightVerifications.delete(sessionId);
  });
  inflightVerifications.set(sessionId, promise);
  return promise;
}

function PaymentSuccessInner({ user }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [result, setResult] = useState(null);
  const [error, setError] = useState(
    sessionId ? "" : "Missing payment session ID in return URL."
  );
  const [countdown, setCountdown] = useState(3);

  const ordersHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : "/dashboard/user/orders";

  const targetHref = result?.order?._id
    ? `/dashboard/user/orders/${result.order._id}`
    : ordersHref;

  const verifyPayment = useCallback(async () => {
    if (!sessionId) return;

    setVerifying(true);
    setError("");
    try {
      const data = await verifySessionOnce(sessionId);
      setResult(data);
      await authClient.getSession().catch(() => {});
    } catch (err) {
      setError(
        err.message ||
          "Could not verify payment right now. You can safely retry."
      );
    } finally {
      setVerifying(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;

    verifySessionOnce(sessionId)
      .then((data) => {
        if (!active) return;
        setResult(data);
        return authClient.getSession().catch(() => {});
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.message ||
            "Could not verify payment right now. You can safely retry."
        );
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    if (!result?.success) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.replace(targetHref);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [result?.success, router, targetHref]);

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="p-8 text-center">
          {verifying ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <h1 className="font-display text-xl font-bold">
                Verifying Your Payment...
              </h1>
              <p className="text-sm text-muted-foreground">
                Confirming your payment and updating your order.
              </p>
            </div>
          ) : error ? (
            <div className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
                <AlertCircle className="h-8 w-8" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-bold">
                Payment Verification Pending
              </h1>
              <p className="text-sm text-destructive">{error}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button type="button" onClick={verifyPayment}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry Verification</span>
                </Button>
                <Button asChild variant="outline">
                  <Link href={ordersHref}>View My Orders</Link>
                </Button>
              </div>
            </div>
          ) : result?.success ? (
            <div className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <Badge variant="success">Payment Status: Success</Badge>
              <h1 className="font-display text-3xl font-extrabold">
                Payment Confirmed!
              </h1>
              <p className="text-sm text-muted-foreground">
                Your order is now confirmed. Redirecting you to your order page
                {countdown > 0 ? ` in ${countdown}s...` : "..."}
              </p>

              {result.order && (
                <div className="space-y-2 rounded-2xl border border-border bg-muted/40 p-4 text-left text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Item</span>
                    <span className="font-semibold">
                      {result.order.listingSnapshot?.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid</span>
                    <span className="font-bold">
                      {formatCurrency(result.order.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Status</span>
                    <span className="font-semibold capitalize">
                      {result.order.status}
                    </span>
                  </div>
                  {result.payment?.transactionId && (
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">
                        Transaction ID
                      </span>
                      <span className="truncate font-mono">
                        {result.payment.transactionId}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {result.order && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      generateOrderReceiptPDF({
                        order: result.order,
                        payment: result.payment,
                      })
                    }
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF Receipt</span>
                  </Button>
                )}
                <Button asChild>
                  <Link href={targetHref}>
                    <span>View Order Now</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PrivateRoute allowedRoles={["user", "seller", "admin"]}>
      {(user) => (
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          }
        >
          <PaymentSuccessInner user={user} />
        </Suspense>
      )}
    </PrivateRoute>
  );
}
