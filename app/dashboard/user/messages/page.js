"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MessagesView from "@/components/dashboard/MessagesView";

export default function UserMessagesPage() {
  return (
    <PrivateRoute allowedRoles={["user", "seller"]}>
      {(user) => (
        <DashboardShell
          user={user}
          title="Messages"
          subtitle="Chat directly with sellers on listings."
        >
          <MessagesView user={user} />
        </DashboardShell>
      )}
    </PrivateRoute>
  );
}
