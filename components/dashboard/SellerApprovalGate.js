"use client";

import Link from "next/link";
import { Clock, XCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "./StatusBadge";

export default function SellerApprovalGate({ user, children }) {
  if (user?.sellerStatus === "approved") {
    return children;
  }

  const isRejected = user?.sellerStatus === "rejected";

  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="space-y-4 p-8 text-center">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            isRejected
              ? "bg-destructive/15 text-destructive"
              : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
          }`}
        >
          {isRejected ? (
            <XCircle className="h-7 w-7" aria-hidden="true" />
          ) : (
            <Clock className="h-7 w-7" aria-hidden="true" />
          )}
        </div>
        <div className="flex justify-center">
          <StatusBadge status={user?.sellerStatus || "pending"} />
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground">
          {isRejected
            ? "Seller Account Not Approved"
            : "Seller Approval Pending"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isRejected
            ? "Your seller verification was not approved. You can submit updated business & NID documents or continue shopping as a buyer."
            : `Your seller account${user?.businessName ? ` (${user.businessName})` : ""} is awaiting administrator verification. Once approved, listing creation and sales analytics will unlock automatically.`}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/dashboard/user/become-seller">
              <span>
                {isRejected ? "Reapply / Update Docs" : "Submit NID Verification"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/listings">Browse Products</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
