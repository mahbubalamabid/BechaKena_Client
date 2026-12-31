import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Terms & Trust Policy",
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
        Terms &amp; Marketplace Trust Policy
      </h1>
      <Card>
        <CardContent className="space-y-4 p-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">1. Verified Sellers:</strong>{" "}
            Sellers must provide accurate business details and valid NID or
            identification documents. Listing creation is enabled only after
            administrator approval.
          </p>
          <p>
            <strong className="text-foreground">2. Listing Accuracy:</strong>{" "}
            All listings must accurately describe product condition (new,
            like-new, used, or refurbished), pricing in BDT (৳), and real photos.
            Administrators reserve the right to reject or remove misleading
            listings.
          </p>
          <p>
            <strong className="text-foreground">3. Secure Payments:</strong>{" "}
            All online card payments are processed securely in BDT and verified
            against listed prices before order confirmation.
          </p>
          <p>
            <strong className="text-foreground">
              4. Delivery &amp; Reviews:
            </strong>{" "}
            Buyers can leave one verified rating and review per delivered order.
            Abusive or fraudulent reviews may be removed by administrators.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
