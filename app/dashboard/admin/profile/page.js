"use client";

import { useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileSettingsView from "@/components/dashboard/ProfileSettingsView";

function AdminProfileInner({ initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Admin Profile"
      subtitle="Update your administrator account details."
    >
      <ProfileSettingsView user={user} onUserUpdated={setUser} />
    </DashboardShell>
  );
}

export default function AdminProfilePage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminProfileInner initialUser={user} />}
    </PrivateRoute>
  );
}
