"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ShoppingBag, Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function XSocialLogo({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed to BechaKena.com community deal alerts!");
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-card text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Becha<span className="text-primary">Kena</span>.com
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Bangladesh&apos;s trusted community buy-and-sell marketplace for
              verified pre-owned electronics, furniture, vehicles, and everyday
              finds.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow BechaKena.com on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <XSocialLogo className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow BechaKena.com on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-xs font-bold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                f
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow BechaKena.com on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-xs font-bold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                in
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/listings" className="hover:text-primary">
                  Browse Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-primary">
                  Explore Categories
                </Link>
              </li>
              <li>
                <Link href="/become-seller" className="hover:text-primary">
                  Become a Verified Seller
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-primary">
                  My Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Company &amp; Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary">
                  Terms &amp; Trust Policy
                </Link>
              </li>
            </ul>
            <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>support@bechakena.com</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>+880 1700-000000</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Banani, Dhaka 1213, Bangladesh</span>
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Weekly Deal Alerts
            </h3>
            <p className="mt-4 text-sm text-muted-foreground">
              Get curated pre-owned deals and verified seller drops straight to
              your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex items-center gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="h-10"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Subscribe"
                className="h-10 w-10 shrink-0"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} BechaKena.com. All rights reserved.
          </p>
          <p>Built for safe community commerce across Bangladesh (BDT ৳).</p>
        </div>
      </div>
    </footer>
  );
}
