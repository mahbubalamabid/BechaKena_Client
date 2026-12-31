"use client";

import { use } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import OrderDetailsView from "@/components/dashboard/OrderDetailsView";

export default function UserOrderDetailsPage({ params }) {
  const { id } = use(params);

  return (
    <PrivateRoute allowedRoles={["user", "seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Order Details"
          subtitle="Review timeline, payment verification, receipt PDF, and review."
        >
          <OrderDetailsView
            orderId={id}
            backHref={
              user.role === "seller"
                ? "/dashboard/seller/purchases"
                : "/dashboard/user/orders"
            }
          />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
