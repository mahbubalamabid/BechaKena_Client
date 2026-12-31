"use client";

import { use, useEffect, useState } from "react";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SellerApprovalGate from "@/components/dashboard/SellerApprovalGate";
import ListingForm from "@/components/dashboard/ListingForm";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

function EditListingInner({ user, listingId }) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(user.sellerStatus === "approved");

  useEffect(() => {
    if (user.sellerStatus !== "approved") return;
    let active = true;
    apiFetch(`/api/listings/${listingId}`)
      .then((data) => {
        if (!active) return;
        if (data.sellerId !== user.id) {
          toast.error("You can only edit your own listings.");
          setListing(null);
        } else {
          setListing(data);
        }
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load listing.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId, user.id, user.sellerStatus]);

  return (
    <SellerApprovalGate user={user}>
      {loading ? (
        <Skeleton className="h-96 max-w-3xl" />
      ) : listing ? (
        <ListingForm existingListing={listing} />
      ) : (
        <p className="text-sm text-destructive">
          Listing not found or unauthorized.
        </p>
      )}
    </SellerApprovalGate>
  );
}

export default function EditListingPage({ params }) {
  const { id } = use(params);

  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Edit Listing"
          subtitle="Update product details, photos, or pricing."
        >
          <EditListingInner user={user} listingId={id} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
