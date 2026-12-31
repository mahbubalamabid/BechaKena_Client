"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Heart } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ListingCard from "@/components/ListingCard";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function UserWishlistInner({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/wishlist")
      .then((res) => {
        if (active) setItems(Array.isArray(res.items) ? res.items : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load wishlist.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (listingId) => {
    try {
      await apiFetch(`/api/wishlist/${listingId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item._id !== listingId));
      toast.success("Removed from wishlist.");
    } catch (err) {
      toast.error(err.message || "Could not remove item.");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Saved Wishlist"
      subtitle="Saved listings — you'll also get notified if a seller lowers the price."
    >
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-80" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <Heart className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-3 font-display text-lg font-bold">
              Your Wishlist Is Empty
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap the heart icon on any listing to save it for later and watch
              for price drops.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/listings">Explore Listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item._id}
              listing={item}
              isWishlisted={true}
              onToggleWishlist={handleRemove}
            />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserWishlistPage() {
  return (
    <PrivateRoute allowedRoles={["user", "seller"]}>
      {(user) => <UserWishlistInner user={user} />}
    </PrivateRoute>
  );
}
