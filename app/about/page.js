import Link from "next/link";
import { ShieldCheck, Users, Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description:
    "Learn how BechaKena.com makes buying and selling pre-owned goods in Bangladesh safe, organized, and transparent.",
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">
          Rebuilding Trust in Bangladesh&apos;s Pre-Owned Marketplace
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          BechaKena.com was created to eliminate the chaos of fragmented social
          media buy-and-sell groups. Instead of guessing whether a seller is
          real or negotiating over risky cash transfers, our platform combines
          verified seller onboarding, moderated listings, protected BDT
          checkout, and delivery-verified community reviews.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="space-y-2 p-6">
            <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Verified Sellers</h2>
            <p className="text-sm text-muted-foreground">
              Every seller submits business details and NID verification before
              administrators approve listing privileges.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2 p-6">
            <Users className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">
              Community Accountability
            </h2>
            <p className="text-sm text-muted-foreground">
              Reviews can only be submitted for delivered orders—ensuring every
              seller trust score reflects genuine transactions.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2 p-6">
            <Sparkles className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">AI-Guided Search</h2>
            <p className="text-sm text-muted-foreground">
              Search and filter by budget and location across real catalog
              inventory without hidden prices.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/listings">
            <span>Browse Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/become-seller">Become a Seller</Link>
        </Button>
      </div>
    </section>
  );
}
