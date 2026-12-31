"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, Loader2 } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function PrivateRoute({ children, allowedRoles = null }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [checkingServer, setCheckingServer] = useState(true);
  const [bannedMessage, setBannedMessage] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, router, pathname]);

  useEffect(() => {
    let active = true;

    async function verifyLiveAccount() {
      if (isPending || !session?.user) return;
      setCheckingServer(true);
      try {
        const res = await apiFetch("/api/users/me");
        if (!active) return;
        const liveUser = res.user;
        setVerifiedUser(liveUser);

        if (allowedRoles && !allowedRoles.includes(liveUser.role)) {
          router.replace("/unauthorized");
        }
      } catch (err) {
        if (!active) return;
        if (err.code === "USER_BANNED" || err.code === "USER_BLOCKED") {
          setBannedMessage(
            err.message ||
              "Your account has been suspended or banned by an administrator."
          );
        } else if (err.status === 401) {
          router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        } else {
          // Do not clear credentials or log out on transient network errors
          const fallbackRole = session.user.role || "user";
          setVerifiedUser({ ...session.user, role: fallbackRole });
          if (allowedRoles && !allowedRoles.includes(fallbackRole)) {
            router.replace("/unauthorized");
          }
        }
      } finally {
        if (active) setCheckingServer(false);
      }
    }

    verifyLiveAccount();
    return () => {
      active = false;
    };
  }, [isPending, session, allowedRoles, router, pathname]);

  if (bannedMessage) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4">
        <div className="rounded-2xl border border-destructive/40 bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-foreground">
            Account Restricted
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{bannedMessage}</p>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
            className="mt-5"
          >
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  if (
    isPending ||
    !session?.user ||
    checkingServer ||
    !verifiedUser ||
    (allowedRoles && !allowedRoles.includes(verifiedUser.role))
  ) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-primary"
            aria-hidden="true"
          />
          <p className="text-sm text-muted-foreground">
            Verifying your account access...
          </p>
        </div>
      </div>
    );
  }

  return typeof children === "function" ? children(verifiedUser) : children;
}
