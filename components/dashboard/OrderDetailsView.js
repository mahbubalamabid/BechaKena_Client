"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Star,
  Truck,
  CreditCard,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { generateOrderReceiptPDF } from "@/lib/receiptPdf";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "./StatusBadge";
import ConfirmDialog from "./ConfirmDialog";

export default function OrderDetailsView({ orderId, backHref = "/dashboard/user/orders" }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [markingDelivered, setMarkingDelivered] = useState(false);
  const [confirmDeliverOpen, setConfirmDeliverOpen] = useState(false);
  const [retryingPay, setRetryingPay] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const data = await apiFetch(`/api/orders/${orderId}`);
      setDetails(data);
    } catch (err) {
      toast.error(err.message || "Failed to load order details.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;
    apiFetch(`/api/orders/${orderId}`)
      .then((data) => {
        if (active) setDetails(data);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load order details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const handleMarkDelivered = async () => {
    setMarkingDelivered(true);
    try {
      await apiFetch(`/api/orders/${orderId}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered!");
      setConfirmDeliverOpen(false);
      await loadOrder();
    } catch (err) {
      toast.error(err.message || "Could not mark order as delivered.");
    } finally {
      setMarkingDelivered(false);
    }
  };

  const handleRetryPayment = async () => {
    setRetryingPay(true);
    try {
      const res = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      toast.error(err.message || "Could not resume payment.");
      setRetryingPay(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error("Please write a review comment (min 5 characters).");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: { orderId, rating, comment: comment.trim() },
      });
      toast.success("Review submitted! Thank you for your feedback.");
      setComment("");
      await loadOrder();
    } catch (err) {
      toast.error(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!details?.order) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">Order could not be found.</p>
          <Button asChild variant="outline" className="mt-4">
            <Link href={backHref}>Back to Orders</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { order, payment, review, seller } = details;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Orders</span>
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus === "paid" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => generateOrderReceiptPDF({ order, payment })}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF Receipt</span>
            </Button>
          )}
          {order.status === "pending" && order.paymentStatus !== "paid" && (
            <Button
              type="button"
              size="sm"
              disabled={retryingPay}
              onClick={handleRetryPayment}
            >
              {retryingPay ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              <span>Complete Payment</span>
            </Button>
          )}
          {order.status === "shipped" && (
            <Button
              type="button"
              size="sm"
              onClick={() => setConfirmDeliverOpen(true)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Mark as Delivered</span>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>
                Order #{String(order._id).slice(-8).toUpperCase()}
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
              {order.listingSnapshot?.image && (
                <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  <img
                    src={order.listingSnapshot.image}
                    alt={order.listingSnapshot.title}
                    className="block h-full w-full object-cover object-center"
                  />
                </div>
              )}
              <div className="flex-1">
                <Link
                  href={`/listings/${order.listingId}`}
                  className="font-display text-base font-bold hover:text-primary"
                >
                  {order.listingSnapshot?.title}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">
                  Condition: {order.listingSnapshot?.condition} • Location:{" "}
                  {order.listingSnapshot?.location}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="font-display text-xl font-extrabold text-foreground">
                  {formatCurrency(order.amount)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold">
                <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Order Timeline</span>
              </h3>
              <ol className="space-y-3 border-l-2 border-primary/30 pl-4">
                {(order.statusHistory || []).map((entry, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                    <p className="text-sm font-semibold capitalize text-foreground">
                      {entry.status}
                    </p>
                    <p className="text-xs text-muted-foreground">{entry.note}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(entry.at)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Seller &amp; Shipping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Seller Store</p>
                <p className="font-semibold">
                  {seller?.businessName ||
                    order.sellerBusinessName ||
                    order.sellerName}
                </p>
              </div>
              {seller?.email && (
                <div>
                  <p className="text-xs text-muted-foreground">Seller Email</p>
                  <p>{seller.email}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Shipping Address</p>
                <p>{order.shippingAddress}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4 text-primary" />
                <span>Payment Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={payment?.status || order.paymentStatus} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium uppercase">
                  {payment?.method || "Stripe"}
                </span>
              </div>
              {payment?.transactionId && (
                <div>
                  <p className="text-xs text-muted-foreground">Transaction ID</p>
                  <p className="break-all font-mono text-xs">
                    {payment.transactionId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {order.status === "delivered" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" aria-hidden="true" />
              <span>Seller Review</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {review ? (
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-foreground">
                    {review.rating}/5
                  </span>
                </div>
                <p className="mt-2 text-sm text-foreground">{review.comment}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Submitted on {formatDate(review.createdAt)}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="max-w-xl space-y-4">
                <div>
                  <Label className="mb-2 block">Your Rating (1–5 Stars)</Label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        aria-label={`Rate ${num} stars`}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition ${
                          rating >= num
                            ? "border-amber-400 bg-amber-50 text-amber-500 dark:bg-amber-950/40"
                            : "border-border text-muted-foreground"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${rating >= num ? "fill-current" : ""}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="review-comment">Your Review</Label>
                  <Textarea
                    id="review-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the item condition, communication, and delivery were..."
                    required
                  />
                </div>
                <Button type="submit" disabled={submittingReview}>
                  {submittingReview && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span>Submit Review</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={confirmDeliverOpen}
        title="Confirm Order Delivery"
        message="Have you received the item in expected condition? Marking this order delivered lets you submit a verified seller review."
        confirmLabel="Yes, Mark Delivered"
        variant="default"
        loading={markingDelivered}
        onConfirm={handleMarkDelivered}
        onCancel={() => setConfirmDeliverOpen(false)}
      />
    </div>
  );
}
