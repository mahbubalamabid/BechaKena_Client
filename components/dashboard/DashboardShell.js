"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShoppingBag,
  LayoutGrid,
  Package,
  Store,
  FilePlus2,
  ListChecks,
  UserCog,
  Banknote,
  SlidersHorizontal,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Heart,
  Star,
  UserCheck,
  Bell,
  MessageSquare,
  FolderTree,
  CheckCheck,
  ShoppingCart,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "../ThemeToggle";

const NAV_BY_ROLE = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/wishlist", label: "Saved Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    {
      href: "/dashboard/user/messages",
      label: "Messages",
      icon: MessageSquare,
    },
    {
      href: "/dashboard/user/become-seller",
      label: "Become a Seller",
      icon: UserCheck,
    },
    {
      href: "/dashboard/user/profile",
      label: "Profile Settings",
      icon: SlidersHorizontal,
    },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Store },
    {
      href: "/dashboard/seller/listings/create",
      label: "Create Listing",
      icon: FilePlus2,
    },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: ListChecks },
    {
      href: "/dashboard/seller/purchases",
      label: "My Purchases",
      icon: ShoppingCart,
    },
    {
      href: "/dashboard/seller/messages",
      label: "Messages",
      icon: MessageSquare,
    },
    {
      href: "/dashboard/seller/profile",
      label: "Profile Settings",
      icon: SlidersHorizontal,
    },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: UserCog },
    {
      href: "/dashboard/admin/sellers",
      label: "Manage Sellers",
      icon: UserCheck,
    },
    {
      href: "/dashboard/admin/listings",
      label: "Manage Listings",
      icon: Store,
    },
    {
      href: "/dashboard/admin/categories",
      label: "Manage Categories",
      icon: FolderTree,
    },
    {
      href: "/dashboard/admin/orders",
      label: "Manage Orders",
      icon: ListChecks,
    },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: Banknote,
    },
    {
      href: "/dashboard/admin/reviews",
      label: "Manage Reviews",
      icon: Star,
    },
    {
      href: "/dashboard/admin/profile",
      label: "Profile Settings",
      icon: SlidersHorizontal,
    },
  ],
};

function SidebarInner({
  user,
  navItems,
  pathname,
  onNavigate,
  onLogout,
  failedImg,
  setFailedImg,
}) {
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "B";
  const avatarSrc = user?.profileImage || user?.image || "";
  const showAvatar = Boolean(avatarSrc) && failedImg !== avatarSrc;

  return (
    <div className="flex h-full flex-col justify-between overflow-y-auto">
      <div>
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-lg font-extrabold text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              Becha<span className="text-primary">Kena</span>
            </span>
          </Link>
        </div>

        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary/15 text-sm font-bold text-primary">
              {showAvatar ? (
                <img
                  src={avatarSrc}
                  alt={user.name}
                  onError={() => setFailedImg(avatarSrc)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-primary">
              {user.role === "user" ? "Buyer" : user.role}
            </span>
            {user.role === "seller" && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                  user.sellerStatus === "approved"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : user.sellerStatus === "rejected"
                      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                }`}
              >
                {user.sellerStatus || "pending"}
              </span>
            )}
          </div>
        </div>

        <nav aria-label="Dashboard navigation" className="p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-foreground/80 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="space-y-2 border-t border-border p-4">
        <Link
          href="/listings"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-foreground/80 transition hover:bg-muted"
        >
          <span>Browse Products</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ user, title, subtitle, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [failedImg, setFailedImg] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.user;

  useEffect(() => {
    let active = true;
    apiFetch("/api/notifications")
      .then((res) => {
        if (!active) return;
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleMarkRead = async (id, link) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(c - 1, 0));
      if (link) router.push(link);
    } catch {
      if (link) router.push(link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      toast.error("Could not mark notifications read.");
    }
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not log out.");
      return;
    }
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-border bg-card lg:block">
        <SidebarInner
          user={user}
          navItems={navItems}
          pathname={pathname}
          onNavigate={() => {}}
          onLogout={handleLogout}
          failedImg={failedImg}
          setFailedImg={setFailedImg}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-border bg-card shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 rounded-full p-1.5 hover:bg-muted"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarInner
              user={user}
              navItems={navItems}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
              failedImg={failedImg}
              setFailedImg={setFailedImg}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-card/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Open notifications"
                  className="relative rounded-full"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-2">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <DropdownMenuLabel className="p-0 text-sm">
                    Notifications
                  </DropdownMenuLabel>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                    No notifications yet.
                  </p>
                ) : (
                  <div className="max-h-80 space-y-1 overflow-y-auto">
                    {notifications.slice(0, 12).map((n) => (
                      <button
                        key={n._id}
                        type="button"
                        onClick={() => handleMarkRead(n._id, n.link)}
                        className={`w-full cursor-pointer rounded-xl px-3 py-2 text-left transition hover:bg-muted ${
                          n.isRead ? "opacity-70" : "bg-primary/5"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {n.title}
                          </span>
                          {!n.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                          {n.message}
                        </p>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {formatDate(n.createdAt)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
