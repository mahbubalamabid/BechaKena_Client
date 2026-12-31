"use client";

import { useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileSettingsView from "@/components/dashboard/ProfileSettingsView";

function UserProfileInner({ initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Profile Settings"
      subtitle="Manage your personal information and delivery address."
    >
      <ProfileSettingsView user={user} onUserUpdated={setUser} />
    </DashboardShell>
  );
}

export default function UserProfilePage() {
  return (
    <PrivateRoute allowedRoles={["user"]}>
      {(user) => <UserProfileInner initialUser={user} />}
    </PrivateRoute>
  );
}
