"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  LogOut,
  LayoutGrid,
  Package,
  Store,
  SlidersHorizontal,
  Heart,
  ChevronDown,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Products" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user?.role || "user";
  const dashboardPath = getDashboardPathForRole(role);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [failedImgSrc, setFailedImgSrc] = useState(null);

  const avatarSrc = user?.profileImage || user?.image || "";
  const showAvatar = Boolean(avatarSrc) && failedImgSrc !== avatarSrc;
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "B";

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/listings");
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not sign out. Please try again.");
      return;
    }
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href) =>
    `inline-flex h-9 items-center rounded-lg px-2.5 text-sm font-medium leading-none transition-colors whitespace-nowrap ${
      pathname === href
        ? "bg-primary/10 font-semibold text-primary"
        : "text-foreground/80 hover:bg-muted hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-display text-xl font-extrabold leading-none tracking-tight text-foreground"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            Becha<span className="text-primary">Kena</span>.com
          </span>
        </Link>

        <search className="hidden w-full max-w-xs flex-1 lg:block xl:max-w-sm">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search marketplace listings"
              className="h-9 rounded-full pr-20 pl-9"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-1 h-7 rounded-full px-3 text-xs"
            >
              Search
            </Button>
          </form>
        </search>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={navLinkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}

          <div className="mx-1.5">
            <ThemeToggle />
          </div>

          {isPending ? (
            <div
              className="h-9 w-28 animate-pulse rounded-lg bg-muted"
              aria-label="Checking session"
            />
          ) : !user ? (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Account menu for ${user.name}`}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 transition-colors hover:border-primary"
                >
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {showAvatar ? (
                      <img
                        src={avatarSrc}
                        alt={user.name}
                        onError={() => setFailedImgSrc(avatarSrc)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </span>
                  <span className="max-w-[110px] truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  <ChevronDown
                    className="h-3.5 w-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </p>
                  <span className="mt-1.5 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold capitalize text-primary">
                    {role === "user" ? "Buyer" : role}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={dashboardPath}>
                    <LayoutGrid className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                {role === "seller" && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/seller/listings">
                      <Store className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>My Listings</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link
                    href={
                      role === "seller"
                        ? "/dashboard/seller/purchases"
                        : role === "admin"
                          ? "/dashboard/admin/orders"
                          : "/dashboard/user/orders"
                    }
                  >
                    <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{role === "admin" ? "All Orders" : "My Orders"}</span>
                  </Link>
                </DropdownMenuItem>
                {role !== "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/user/wishlist">
                      <Heart className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>Saved Wishlist</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href={`${dashboardPath}/profile`}>
                    <SlidersHorizontal
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>Profile Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={handleLogout}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-border bg-card px-4 py-4 md:hidden"
        >
          <form onSubmit={handleSearch} className="mb-3 flex gap-2">
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search marketplace listings"
            />
            <Button type="submit" size="sm">
              Go
            </Button>
          </form>

          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                    pathname === item.href
                      ? "bg-primary/10 font-semibold text-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}

            {!isPending && !user ? (
              <li className="mt-3 grid grid-cols-2 gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    Register
                  </Link>
                </Button>
              </li>
            ) : user ? (
              <>
                <li className="my-2 flex items-center gap-3 rounded-xl bg-muted/70 px-3 py-2">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {showAvatar ? (
                      <img
                        src={avatarSrc}
                        alt={user.name}
                        onError={() => setFailedImgSrc(avatarSrc)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {role === "user" ? "Buyer" : role}
                    </p>
                  </div>
                </li>
                <li>
                  <Link
                    href={dashboardPath}
                    className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    Dashboard
                  </Link>
                </li>
                {role === "seller" && (
                  <li>
                    <Link
                      href="/dashboard/seller/listings"
                      className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      My Listings
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    href={
                      role === "seller"
                        ? "/dashboard/seller/purchases"
                        : role === "admin"
                          ? "/dashboard/admin/orders"
                          : "/dashboard/user/orders"
                    }
                    className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    {role === "admin" ? "All Orders" : "My Orders"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`${dashboardPath}/profile`}
                    className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    Profile Settings
                  </Link>
                </li>
                <li className="mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </Button>
                </li>
              </>
            ) : null}
          </ul>
        </div>
      )}
    </header>
  );
}
