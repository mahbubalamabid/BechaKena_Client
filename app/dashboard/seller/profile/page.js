"use client";

import { useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileSettingsView from "@/components/dashboard/ProfileSettingsView";

function SellerProfileInner({ initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Seller Profile"
      subtitle="Manage your store name, business description, and contact info."
    >
      <ProfileSettingsView user={user} onUserUpdated={setUser} />
    </DashboardShell>
  );
}

export default function SellerProfilePage() {
  return (
    <PrivateRoute allowedRoles={["seller"]}>
      {(user) => <SellerProfileInner initialUser={user} />}
    </PrivateRoute>
  );
}
