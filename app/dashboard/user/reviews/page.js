"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function UserReviewsInner({ user }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/reviews/my-reviews")
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch((err) => toast.error(err.message || "Failed to load reviews."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      user={user}
      title="My Reviews"
      subtitle="Verified reviews you submitted for delivered orders."
    >
      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <Star className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-3 font-display text-lg font-bold">
              No Reviews Submitted Yet
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Once an order is marked as delivered, you can submit one verified
              review from its order details page.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/dashboard/user/orders">View My Orders</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <Card key={rev._id}>
              <CardContent className="space-y-2 p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-bold">
                    {rev.listingTitle || rev.listingTitleSnapshot || "Listing"}
                  </p>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Seller: {rev.sellerName} • Order #
                  {String(rev.orderId).slice(-6).toUpperCase()}
                </p>
                <p className="text-sm text-foreground">{rev.comment}</p>
                <p className="text-xs text-muted-foreground">
                  Submitted {formatDate(rev.createdAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserReviewsPage() {
  return (
    <PrivateRoute allowedRoles={["user", "seller"]}>
      {(user) => <UserReviewsInner user={user} />}
    </PrivateRoute>
  );
}
