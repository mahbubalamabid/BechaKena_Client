"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Star, Trash2 } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function AdminReviewsInner({ user }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch("/api/reviews/admin")
      .then((data) => {
        if (active) setReviews(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load reviews.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/reviews/admin/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Review removed.");
      setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not delete review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Reviews"
      subtitle="Moderate platform reviews and remove abusive or fraudulent feedback."
    >
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No reviews found on the platform.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <Card key={rev._id}>
              <CardContent className="flex items-start justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                    <span className="ml-2 text-xs font-bold text-foreground">
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="font-semibold text-sm">
                    {rev.listingTitleSnapshot || "Marketplace Item"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    By {rev.reviewerName} for {rev.sellerName} •{" "}
                    {formatDate(rev.createdAt)}
                  </p>
                  <p className="text-sm text-foreground">{rev.comment}</p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => setDeleteTarget(rev)}
                  aria-label="Remove review"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Review"
        message="Remove this review permanently from the platform?"
        confirmLabel="Remove Review"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminReviewsPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminReviewsInner user={user} />}
    </PrivateRoute>
  );
}
