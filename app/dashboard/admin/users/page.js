"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, Ban, ShieldCheck, ArrowUpCircle, Eye } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function AdminUsersInner({ user }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsData, setDetailsData] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (search.trim()) params.set("search", search.trim());
      const data = await apiFetch(`/api/users/admin?${params.toString()}`);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (roleFilter !== "all") params.set("role", roleFilter);
    if (search.trim()) params.set("search", search.trim());

    apiFetch(`/api/users/admin?${params.toString()}`)
      .then((data) => {
        if (active) setUsers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roleFilter, search]);

  const handleViewDetails = async (targetUser) => {
    setDetailsOpen(true);
    setDetailsData(null);
    try {
      const data = await apiFetch(`/api/users/admin/${targetUser.id}`);
      setDetailsData(data);
    } catch (err) {
      toast.error(err.message || "Could not load user details.");
      setDetailsOpen(false);
    }
  };

  const executeConfirm = async () => {
    if (!confirmAction) return;
    setBusy(true);
    try {
      if (confirmAction.type === "ban") {
        await apiFetch(`/api/users/admin/${confirmAction.user.id}/ban`, {
          method: "PATCH",
          body: { isBanned: !confirmAction.user.isBanned },
        });
        toast.success(
          confirmAction.user.isBanned ? "User unbanned." : "User banned."
        );
      } else if (confirmAction.type === "promote") {
        await apiFetch(`/api/users/admin/${confirmAction.user.id}/promote`, {
          method: "PATCH",
          body: {},
        });
        toast.success("User promoted to approved seller!");
      }
      setConfirmAction(null);
      await loadUsers();
    } catch (err) {
      toast.error(err.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Users"
      subtitle="Search accounts, inspect orders, ban/unban, or promote buyers to sellers."
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="all">All Roles</option>
          <option value="user">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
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
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Account Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </TableCell>
                    <TableCell>
                      <span className="capitalize font-medium">
                        {u.role === "user" ? "Buyer" : u.role}
                      </span>
                      {u.role === "seller" && (
                        <span className="ml-2">
                          <StatusBadge status={u.sellerStatus} />
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={u.isBanned ? "Banned" : "Active"}
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDetails(u)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </Button>
                        {u.role === "user" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setConfirmAction({ type: "promote", user: u })
                            }
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5 text-primary" />
                            <span>Promote Seller</span>
                          </Button>
                        )}
                        {u.role !== "admin" && (
                          <Button
                            type="button"
                            size="sm"
                            variant={u.isBanned ? "outline" : "destructive"}
                            onClick={() =>
                              setConfirmAction({ type: "ban", user: u })
                            }
                          >
                            {u.isBanned ? (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            ) : (
                              <Ban className="h-3.5 w-3.5" />
                            )}
                            <span>{u.isBanned ? "Unban" : "Ban"}</span>
                          </Button>
                        )}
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
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === "promote"
            ? "Promote Buyer to Approved Seller"
            : confirmAction?.user?.isBanned
              ? "Unban User Account"
              : "Ban User Account"
        }
        message={
          confirmAction?.type === "promote"
            ? `Grant ${confirmAction?.user?.name} immediate approved seller permissions?`
            : confirmAction?.user?.isBanned
              ? `Restore access for ${confirmAction?.user?.name}?`
              : `Ban ${confirmAction?.user?.name}? They will immediately lose access to protected APIs.`
        }
        confirmLabel={
          confirmAction?.type === "promote"
            ? "Promote"
            : confirmAction?.user?.isBanned
              ? "Unban"
              : "Ban User"
        }
        variant={
          confirmAction?.type === "promote" || confirmAction?.user?.isBanned
            ? "default"
            : "destructive"
        }
        loading={busy}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {detailsData?.user?.name || "Loading User Details..."}
            </DialogTitle>
          </DialogHeader>
          {detailsData ? (
            <div className="space-y-4 text-sm">
              <div className="grid gap-2 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
                <p>
                  <strong>Email:</strong> {detailsData.user.email}
                </p>
                <p>
                  <strong>Phone:</strong> {detailsData.user.phone || "—"}
                </p>
                <p>
                  <strong>Address:</strong> {detailsData.user.address || "—"}
                </p>
                <p>
                  <strong>Role:</strong> {detailsData.user.role}
                </p>
              </div>
              <div>
                <h4 className="mb-2 font-bold">
                  Buyer Orders ({detailsData.orders?.length || 0})
                </h4>
                {detailsData.orders?.length ? (
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {detailsData.orders.map((o) => (
                      <div
                        key={o._id}
                        className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs"
                      >
                        <span className="truncate font-medium">
                          {o.listingSnapshot?.title}
                        </span>
                        <span className="font-bold">
                          {formatCurrency(o.amount)} • {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No orders.</p>
                )}
              </div>
            </div>
          ) : (
            <Skeleton className="h-40" />
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminUsersInner user={user} />}
    </PrivateRoute>
  );
}
