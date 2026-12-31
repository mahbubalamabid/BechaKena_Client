"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, XCircle, Ban, ShieldCheck, ExternalLink } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function AdminSellersInner({ user }) {
  const [applications, setApplications] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [appData, sellerData] = await Promise.all([
        apiFetch("/api/seller-applications/admin"),
        apiFetch(
          `/api/users/admin?role=seller${statusFilter !== "all" ? `&sellerStatus=${statusFilter}` : ""}`
        ),
      ]);
      setApplications(Array.isArray(appData) ? appData : []);
      setSellers(Array.isArray(sellerData) ? sellerData : []);
    } catch (err) {
      toast.error(err.message || "Failed to load sellers data.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/seller-applications/admin"),
      apiFetch(
        `/api/users/admin?role=seller${statusFilter !== "all" ? `&sellerStatus=${statusFilter}` : ""}`
      ),
    ])
      .then(([appData, sellerData]) => {
        if (!active) return;
        setApplications(Array.isArray(appData) ? appData : []);
        setSellers(Array.isArray(sellerData) ? sellerData : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load sellers data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleDecision = async (appId, decision) => {
    setBusyId(appId);
    try {
      await apiFetch(`/api/seller-applications/admin/${appId}/decision`, {
        method: "PATCH",
        body: { status: decision },
      });
      toast.success(`Seller application ${decision}!`);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to update application.");
    } finally {
      setBusyId("");
    }
  };

  const handleUpdateSellerStatus = async (sellerId, sellerStatus) => {
    setBusyId(sellerId);
    try {
      await apiFetch(`/api/users/admin/${sellerId}/seller-status`, {
        method: "PATCH",
        body: { sellerStatus },
      });
      toast.success(`Seller marked as ${sellerStatus}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Could not update seller status.");
    } finally {
      setBusyId("");
    }
  };

  const handleToggleBan = async (seller) => {
    setBusyId(seller.id);
    try {
      await apiFetch(`/api/users/admin/${seller.id}/ban`, {
        method: "PATCH",
        body: { isBanned: !seller.isBanned },
      });
      toast.success(seller.isBanned ? "Seller unbanned." : "Seller suspended.");
      await loadData();
    } catch (err) {
      toast.error(err.message || "Could not update ban status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Sellers"
      subtitle="Review NID verification applications, approve/reject sellers, or suspend accounts."
    >
      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications">
            Applications ({applications.filter((a) => a.status === "pending").length} pending)
          </TabsTrigger>
          <TabsTrigger value="accounts">
            Seller Accounts ({sellers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications">
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : applications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No seller applications submitted yet.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Applicant</TableHead>
                      <TableHead>Business Details</TableHead>
                      <TableHead>NID / Doc</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead className="text-right">Decision</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow key={app._id}>
                        <TableCell>
                          <p className="font-semibold">
                            {app.applicant?.name || "User"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {app.applicant?.email}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[260px]">
                          <p className="font-semibold">{app.businessName}</p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {app.businessDescription}
                          </p>
                        </TableCell>
                        <TableCell>
                          <a
                            href={app.nidOrDocument}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <span>View Doc</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(app.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          {app.status === "pending" ? (
                            <div className="flex justify-end gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                disabled={busyId === app._id}
                                onClick={() =>
                                  handleDecision(app._id, "approved")
                                }
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Approve</span>
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={busyId === app._id}
                                onClick={() =>
                                  handleDecision(app._id, "rejected")
                                }
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Reject</span>
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Reviewed
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="accounts">
          <div className="mb-4 flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="all">All Seller Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      <TableHead>Store</TableHead>
                      <TableHead>Seller Status</TableHead>
                      <TableHead>Access</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sellers.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <p className="font-semibold">{s.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {s.email}
                          </p>
                        </TableCell>
                        <TableCell>{s.businessName || "—"}</TableCell>
                        <TableCell>
                          <StatusBadge status={s.sellerStatus} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={s.isBanned ? "Banned" : "Active"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {s.sellerStatus !== "approved" && (
                              <Button
                                type="button"
                                size="sm"
                                disabled={busyId === s.id}
                                onClick={() =>
                                  handleUpdateSellerStatus(s.id, "approved")
                                }
                              >
                                Approve
                              </Button>
                            )}
                            {s.sellerStatus === "pending" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={busyId === s.id}
                                onClick={() =>
                                  handleUpdateSellerStatus(s.id, "rejected")
                                }
                              >
                                Reject
                              </Button>
                            )}
                            <Button
                              type="button"
                              size="sm"
                              variant={s.isBanned ? "outline" : "destructive"}
                              disabled={busyId === s.id}
                              onClick={() => handleToggleBan(s)}
                            >
                              {s.isBanned ? (
                                <ShieldCheck className="h-3.5 w-3.5" />
                              ) : (
                                <Ban className="h-3.5 w-3.5" />
                              )}
                              <span>{s.isBanned ? "Unban" : "Suspend"}</span>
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
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}

export default function AdminSellersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminSellersInner user={user} />}
    </PrivateRoute>
  );
}
