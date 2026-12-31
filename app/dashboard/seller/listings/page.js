"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FilePlus2,
  Pencil,
  Trash2,
  Sparkles,
  Eye,
  Store,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SellerApprovalGate from "@/components/dashboard/SellerApprovalGate";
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

function SellerListingsInner({ user }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(user.sellerStatus === "approved");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user.sellerStatus !== "approved") return;
    let active = true;
    apiFetch("/api/listings/seller/mine")
      .then((data) => {
        if (active) setListings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load your listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.sellerStatus]);

  const handleTogglePromote = async (listing) => {
    try {
      const res = await apiFetch(`/api/listings/${listing._id}/promote`, {
        method: "PATCH",
      });
      toast.success(res.message);
      setListings((prev) =>
        prev.map((l) =>
          l._id === listing._id ? { ...l, isFeatured: res.isFeatured } : l
        )
      );
    } catch (err) {
      toast.error(err.message || "Could not update promotion status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Listing deleted.");
      setListings((prev) => prev.filter((l) => l._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete listing.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SellerApprovalGate user={user}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {listings.length} listing(s) in your store
        </p>
        <Button asChild size="sm">
          <Link href="/dashboard/seller/listings/create">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Create Listing</span>
          </Link>
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <Store className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-3 font-display text-lg font-bold">
              No Listings Created Yet
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Publish your first pre-owned item to start receiving buyer orders.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/dashboard/seller/listings/create">
                Create Your First Listing
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Views &amp; Sales</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listings.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {item.images?.[0] && (
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              className="block h-full w-full object-cover object-center"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-[210px] truncate font-semibold">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.categoryName} • {item.condition}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold tabular-nums">
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.isFeatured && (
                          <StatusBadge status="Featured" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        <span>{item.views || 0}</span>
                      </span>{" "}
                      • {item.salesCount || 0} sale(s)
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {(item.status === "approved" ||
                          item.status === "active") && (
                          <Button
                            type="button"
                            size="sm"
                            variant={item.isFeatured ? "secondary" : "outline"}
                            onClick={() => handleTogglePromote(item)}
                            title="Promote as Featured Listing"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            <span>
                              {item.isFeatured ? "Promoted" : "Promote"}
                            </span>
                          </Button>
                        )}
                        {item.status !== "sold" && (
                          <Button asChild size="sm" variant="outline">
                            <Link
                              href={`/dashboard/seller/listings/${item._id}/edit`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </Link>
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Delete "${deleteTarget?.title}"? Historical order records will remain preserved.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </SellerApprovalGate>
  );
}

export default function SellerListingsPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="My Listings"
          subtitle="Manage your listings, track views & sales, and promote featured items."
        >
          <SellerListingsInner user={user} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
