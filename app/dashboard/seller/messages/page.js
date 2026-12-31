"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MessagesView from "@/components/dashboard/MessagesView";

export default function SellerMessagesPage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Buyer Messages"
          subtitle="Respond to buyer questions about your listings."
        >
          <MessagesView user={user} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
