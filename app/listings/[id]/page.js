import ListingDetailsClient from "@/components/ListingDetailsClient";

export const metadata = {
  title: "Listing Details",
  description: "Inspect verified pre-owned listing details, seller trust rating, and checkout securely.",
};

export default async function ListingDetailsPage({ params }) {
  const { id } = await params;
  return <ListingDetailsClient listingId={id} />;
}
