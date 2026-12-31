"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Search,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trash2,
} from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function AdminListingsInner({ user }) {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      if (sort) params.set("sort", sort);
      const data = await apiFetch(`/api/listings/admin/all?${params.toString()}`);
      setListings(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || "Failed to load listings.");
    } finally {
      setLoading(false);
    }
  }, [status, search, sort]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    if (sort) params.set("sort", sort);

    apiFetch(`/api/listings/admin/all?${params.toString()}`)
      .then((data) => {
        if (active) setListings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, search, sort]);

  const updateListing = async (id, body, msg) => {
    try {
      await apiFetch(`/api/listings/admin/${id}/status`, {
        method: "PATCH",
        body,
      });
      toast.success(msg);
      await loadListings();
    } catch (err) {
      toast.error(err.message || "Failed to update listing.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/admin/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Listing removed.");
      setListings((prev) => prev.filter((l) => l._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete listing.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Listings"
      subtitle="Approve pending listings, feature items on homepage, or remove violations."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings or sellers..."
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price Low-High</option>
          <option value="price_desc">Price High-Low</option>
          <option value="popular">Most Viewed</option>
        </select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Moderation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listings.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <p className="max-w-[220px] truncate font-semibold">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.categoryName} • {item.location}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-medium">
                        {item.sellerBusinessName || item.sellerName}
                      </p>
                      <p className="text-muted-foreground">{item.sellerEmail}</p>
                    </TableCell>
                    <TableCell className="font-bold tabular-nums">
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.isFeatured && <StatusBadge status="Featured" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {item.status !== "approved" && item.status !== "sold" && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                              updateListing(
                                item._id,
                                { status: "approved" },
                                "Listing approved!"
                              )
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </Button>
                        )}
                        {item.status === "pending" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateListing(
                                item._id,
                                { status: "rejected" },
                                "Listing rejected."
                              )
                            }
                          >
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                            <span>Reject</span>
                          </Button>
                        )}
                        {item.status === "approved" && (
                          <Button
                            type="button"
                            size="sm"
                            variant={item.isFeatured ? "secondary" : "outline"}
                            onClick={() =>
                              updateListing(
                                item._id,
                                { isFeatured: !item.isFeatured },
                                item.isFeatured
                                  ? "Removed from Featured."
                                  : "Marked as Featured!"
                              )
                            }
                          >
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            <span>{item.isFeatured ? "Unfeature" : "Feature"}</span>
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setDeleteTarget(item)}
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
        title="Remove Listing"
        message={`Permanently remove "${deleteTarget?.title}"?`}
        confirmLabel="Remove Listing"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminListingsPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminListingsInner user={user} />}
    </PrivateRoute>
  );
}
