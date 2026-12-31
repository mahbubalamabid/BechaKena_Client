"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { XCircle, ArrowLeft, RotateCcw, Loader2 } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function PaymentCancelInner({ user }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "";
  const [retrying, setRetrying] = useState(false);

  const ordersHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : "/dashboard/user/orders";

  const handleRetryPayment = async () => {
    if (!orderId) return;
    setRetrying(true);
    try {
      const res = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });
      if (res.url) {
        window.location.href = res.url;
      } else {
        throw new Error("Could not create payment session.");
      }
    } catch (err) {
      toast.error(err.message || "Unable to retry payment for this order.");
      setRetrying(false);
    }
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
            <XCircle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold">
            Payment Cancelled
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            No charges were made to your card. Your session remains active and
            your pending order is saved if you want to complete checkout.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {orderId && (
              <Button
                type="button"
                disabled={retrying}
                onClick={handleRetryPayment}
              >
                {retrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{retrying ? "Redirecting to Payment..." : "Retry Payment"}</span>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={ordersHref}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>View My Orders</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default function PaymentCancelPage() {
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
          <PaymentCancelInner user={user} />
        </Suspense>
      )}
    </PrivateRoute>
  );
}
