import BecomeSellerView from "@/components/BecomeSellerView";

export const metadata = {
  title: "Become a Seller",
  description:
    "Apply to become an approved seller on BechaKena.com and start listing verified pre-owned items.",
};

export default function BecomeSellerPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <BecomeSellerView />
    </section>
  );
}
