"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { BuyerOrdersList } from "@/app/dashboard/user/orders/page";

export default function SellerPurchasesPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="My Purchases"
          subtitle="Orders you placed as a buyer on BechaKena.com."
        >
          <BuyerOrdersList user={user} detailsBasePath="/dashboard/user/orders" />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
