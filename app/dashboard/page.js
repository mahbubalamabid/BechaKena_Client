"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { getDashboardPathForRole } from "@/lib/constants";

function DashboardRedirectInner({ user }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(getDashboardPathForRole(user.role));
  }, [user.role, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Opening your {user.role === "user" ? "buyer" : user.role} dashboard...
        </p>
      </div>
    </div>
  );
}

export default function DashboardRedirectPage() {
  return (
    <PrivateRoute>
      {(user) => <DashboardRedirectInner user={user} />}
    </PrivateRoute>
  );
}
