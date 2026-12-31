"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Store,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ArrowRight,
  FileCheck2,
} from "lucide-react";
import { useSession, authClient } from "@/lib/auth-client";
import { apiFetch, uploadImageToImgBB } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "./dashboard/StatusBadge";

export default function BecomeSellerView({ redirectOnApproved = false }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [liveUser, setLiveUser] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }

    let active = true;
    Promise.all([
      apiFetch("/api/users/me"),
      apiFetch("/api/seller-applications/me"),
    ])
      .then(([meRes, appRes]) => {
        if (!active) return;

        setLiveUser(meRes.user);
        setApplication(appRes.application || null);
        setBusinessName(meRes.user?.businessName || "");
        setBusinessDescription(meRes.user?.businessDescription || "");

        if (
          redirectOnApproved &&
          meRes.user?.role === "seller" &&
          meRes.user?.sellerStatus === "approved"
        ) {
          router.replace("/dashboard/seller");
        }
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Could not load seller status.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isPending, session?.user, redirectOnApproved, router]);

  const handleUploadDoc = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setNidOrDocument(url);
      toast.success("Verification document uploaded!");
    } catch (err) {
      toast.error(err.message || "Failed to upload document.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (businessName.trim().length < 2) {
      toast.error("Please enter a valid business or store name.");
      return;
    }
    if (businessDescription.trim().length < 15) {
      toast.error("Business description must be at least 15 characters.");
      return;
    }
    if (!nidOrDocument) {
      toast.error("Please upload your NID or verification document image.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/seller-applications", {
        method: "POST",
        body: {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument,
        },
      });
      setApplication(res.application);
      await authClient.getSession();
      toast.success("Seller application submitted for admin review!");
    } catch (err) {
      toast.error(err.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Store className="h-6 w-6 text-primary" aria-hidden="true" />
            <span>Become a Verified Seller on BechaKena.com</span>
          </CardTitle>
          <CardDescription>
            Sign in as a buyer to submit your store verification, or register a
            new seller account directly.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/login?redirect=/become-seller">
              <span>Login to Apply</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">Register New Account</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (liveUser?.role === "admin") {
    return (
      <Card className="mx-auto max-w-xl">
        <CardContent className="py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Administrator accounts manage seller approvals from the Admin
            Dashboard.
          </p>
          <Button asChild className="mt-4">
            <Link href="/dashboard/admin/sellers">Manage Seller Applications</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (liveUser?.role === "seller" && liveUser?.sellerStatus === "approved") {
    return (
      <Card className="mx-auto max-w-xl">
        <CardContent className="py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold">
            You Are an Approved Seller!
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your store <strong>{liveUser.businessName || liveUser.name}</strong>{" "}
            is verified and ready to publish listings.
          </p>
          <Button asChild className="mt-5">
            <Link href="/dashboard/seller">
              <span>Open Seller Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (application && application.status === "pending") {
    return (
      <Card className="mx-auto max-w-xl">
        <CardContent className="space-y-4 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex justify-center">
            <StatusBadge status="pending" />
          </div>
          <h2 className="font-display text-2xl font-bold">
            Seller Application Under Review
          </h2>
          <p className="text-sm text-muted-foreground">
            Your application for <strong>{application.businessName}</strong> was
            submitted on {formatDate(application.createdAt)}. Once approved by an
            admin, you can start creating listings.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {application?.status === "rejected" && (
        <Card className="border-destructive/40">
          <CardContent className="flex items-start gap-3 p-5">
            <XCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-destructive">
                Previous Application Rejected
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {application.rejectionReason ||
                  "Your previous application did not meet verification requirements. You may submit updated details below."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Store className="h-6 w-6 text-primary" aria-hidden="true" />
            <span>Apply to Become a Seller</span>
          </CardTitle>
          <CardDescription>
            Submit your store details and NID/verification document. Admins
            review applications to keep BechaKena.com safe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="seller-app-name">
                Business / Store Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="seller-app-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g., Banani Tech Resale"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="seller-app-desc">
                Business Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="seller-app-desc"
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Tell us what kinds of pre-owned items you sell and how you verify their condition..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label>
                NID / Verification Document{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-border bg-muted/40 p-4">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleUploadDoc}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {uploading
                      ? "Uploading Document..."
                      : nidOrDocument
                        ? "Replace Document"
                        : "Upload NID / ID Image"}
                  </span>
                </Button>

                {nidOrDocument && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                    <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                    <span>Document uploaded securely</span>
                  </span>
                )}
              </div>
              {nidOrDocument && (
                <img
                  src={nidOrDocument}
                  alt="Uploaded verification document preview"
                  className="mt-2 h-36 rounded-xl border border-border object-cover"
                />
              )}
            </div>

            <Button type="submit" disabled={submitting || uploading}>
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? "Submitting Application..."
                  : "Submit Seller Application"}
              </span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
