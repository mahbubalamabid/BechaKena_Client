"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import BecomeSellerView from "@/components/BecomeSellerView";

export default function DashboardBecomeSellerPage() {
  return (
    <PrivateRoute allowedRoles={["user", "seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Become a Seller"
          subtitle="Apply to upgrade your buyer account and list items on BechaKena.com."
        >
          <BecomeSellerView redirectOnApproved={true} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
