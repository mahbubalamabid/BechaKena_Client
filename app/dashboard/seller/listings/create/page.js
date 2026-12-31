"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SellerApprovalGate from "@/components/dashboard/SellerApprovalGate";
import ListingForm from "@/components/dashboard/ListingForm";

export default function CreateListingPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Create Listing"
          subtitle="Submit a verified pre-owned product for moderation."
        >
          <SellerApprovalGate user={user}>
            <ListingForm />
          </SellerApprovalGate>
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
