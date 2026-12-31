"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Eye,
  ShieldCheck,
  Star,
  Heart,
  MessageSquare,
  CreditCard,
  Loader2,
  Sparkles,
  Store,
} from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import {
  formatCurrency,
  formatConditionLabel,
  formatDate,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ListingDetailsClient({ listingId }) {
  const router = useRouter();
  const { data: session } = useSession();

  const [listing, setListing] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatText, setChatText] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadListing() {
      setLoading(true);
      try {
        const res = await fetch(`${SERVER_URL}/api/listings/${listingId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Listing not found.");
        if (active) setListing(data);
      } catch (err) {
        if (active) toast.error(err.message || "Failed to load listing.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadListing();
    return () => {
      active = false;
    };
  }, [listingId]);

  useEffect(() => {
    if (!session?.user) return;
    let active = true;
    apiFetch("/api/users/me")
      .then((meRes) => {
        if (!active || !meRes?.user) return;
        setShippingAddress((prev) => prev || meRes.user.address || "");
        setPhone((prev) => prev || meRes.user.phone || "");
      })
      .catch(() => {});
    apiFetch("/api/wishlist")
      .then((res) => {
        if (active) setIsWishlisted((res.ids || []).includes(listingId));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user, listingId]);

  const handleToggleWishlist = async () => {
    if (!session?.user) {
      router.push(`/login?redirect=/listings/${listingId}`);
      return;
    }
    try {
      await apiFetch(`/api/wishlist/${listingId}`, {
        method: isWishlisted ? "DELETE" : "POST",
      });
      setIsWishlisted(!isWishlisted);
      toast.success(
        isWishlisted ? "Removed from wishlist" : "Saved to wishlist!"
      );
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    }
  };

  const handleOpenBuyNow = () => {
    if (!session?.user) {
      router.push(`/login?redirect=/listings/${listingId}`);
      return;
    }
    if (listing?.sellerId === session.user.id) {
      toast.error("You cannot purchase your own listing.");
      return;
    }
    setCheckoutOpen(true);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (shippingAddress.trim().length < 5) {
      toast.error("Please enter a complete shipping address.");
      return;
    }

    setCheckingOut(true);
    try {
      const res = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: {
          listingId,
          shippingAddress: shippingAddress.trim(),
          phone: phone.trim(),
          note: note.trim(),
        },
      });
      if (res.url) {
        window.location.href = res.url;
      } else {
        throw new Error("Could not start payment session.");
      }
    } catch (err) {
      toast.error(err.message || "Could not start payment.");
      setCheckingOut(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    setSendingChat(true);
    try {
      await apiFetch("/api/messages", {
        method: "POST",
        body: {
          listingId,
          text: chatText.trim(),
        },
      });
      toast.success("Message sent! View replies in your Messages inbox.");
      setChatText("");
      setChatOpen(false);
    } catch (err) {
      toast.error(err.message || "Failed to send message.");
    } finally {
      setSendingChat(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-36" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] lg:col-span-7" />
          <Skeleton className="h-96 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Listing Unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have been removed or is no longer public.
        </p>
        <Button asChild className="mt-5">
          <Link href="/listings">Back to Listings</Link>
        </Button>
      </div>
    );
  }

  const images =
    Array.isArray(listing.images) && listing.images.length > 0
      ? listing.images
      : ["/images/cat-electronics.jpg"];

  const isSold = listing.status === "sold";
  const isOwner = session?.user?.id === listing.sellerId;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/listings">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Products</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {listing.isFeatured && (
            <Badge variant="warning">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Featured</span>
            </Badge>
          )}
          <Badge variant={isSold ? "destructive" : "success"} className="capitalize">
            {listing.status}
          </Badge>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            <img
              src={images[selectedImage] || images[0]}
              alt={listing.title}
              className="block h-full w-full object-cover object-center"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`flex h-20 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 bg-muted transition ${
                    selectedImage === idx
                      ? "border-primary"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${listing.title} photo ${idx + 1}`}
                    className="block h-full w-full object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Item Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {listing.description}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Purchase & Seller Sidebar */}
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{listing.categoryName}</Badge>
                <Badge variant="outline">
                  {formatConditionLabel(listing.condition)}
                </Badge>
                <span className="ml-auto inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{listing.views || 0} views</span>
                </span>
              </div>

              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                  {listing.title}
                </h1>
                <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-primary">
                  {formatCurrency(listing.price)}
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{listing.location}</span>
                <span>•</span>
                <span>Posted {formatDate(listing.createdAt)}</span>
              </div>

              <div className="space-y-2.5 pt-2">
                <Button
                  type="button"
                  size="lg"
                  disabled={isSold || isOwner}
                  onClick={handleOpenBuyNow}
                  className="w-full"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSold
                      ? "Item Sold"
                      : isOwner
                        ? "Your Own Listing"
                        : "Buy Now"}
                  </span>
                </Button>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleToggleWishlist}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWishlisted ? "fill-rose-500 text-rose-500" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span>{isWishlisted ? "Saved" : "Save"}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isOwner}
                    onClick={() => {
                      if (!session?.user) {
                        router.push(`/login?redirect=/listings/${listingId}`);
                        return;
                      }
                      setChatOpen(true);
                    }}
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Message Seller</span>
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-2 font-semibold text-foreground">
                  <ShieldCheck
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>BechaKena Buyer Protection</span>
                </p>
                <p className="mt-1">
                  Price is verified securely at checkout. No fake links or
                  manual transfers.
                </p>
              </div>
            </CardContent>
          </Card>

          {listing.seller && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Store className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Verified Seller Profile</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground">
                      {listing.seller.businessName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Managed by {listing.seller.name}
                    </p>
                  </div>
                  <Badge variant="success">
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>
                      {listing.seller.reviewCount > 0
                        ? `${listing.seller.avgRating} (${listing.seller.reviewCount})`
                        : "New Seller"}
                    </span>
                  </Badge>
                </div>
                {listing.seller.businessDescription && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {listing.seller.businessDescription}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Seller Reviews */}
      {Array.isArray(listing.reviews) && listing.reviews.length > 0 && (
        <Card className="mt-10">
          <CardHeader>
            <CardTitle>Recent Reviews for This Seller</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {listing.reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{rev.reviewerName}</p>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {rev.comment}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {formatDate(rev.createdAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Buy Now Checkout Dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Shipping &amp; Proceed to Payment</DialogTitle>
            <DialogDescription>
              You are purchasing <strong>{listing.title}</strong> for{" "}
              <strong>{formatCurrency(listing.price)}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCheckoutSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="checkout-address">
                Shipping Address <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="checkout-address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House, Road, Area, City (e.g., House 12, Road 4, Banani, Dhaka)"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-phone">Contact Phone</Label>
              <Input
                id="checkout-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-note">Note for Seller (Optional)</Label>
              <Input
                id="checkout-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Preferred delivery window or pickup note"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCheckoutOpen(false)}
                disabled={checkingOut}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={checkingOut}>
                {checkingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                <span>
                  {checkingOut
                    ? "Redirecting to Payment..."
                    : `Pay ${formatCurrency(listing.price)}`}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Message Seller Dialog */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Seller</DialogTitle>
            <DialogDescription>
              Ask {listing.seller?.businessName || "the seller"} about &ldquo;
              {listing.title}&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendChat} className="space-y-4">
            <Textarea
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Hi, is this item still available? Can you share more details about its condition?"
              required
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setChatOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={sendingChat || !chatText.trim()}>
                {sendingChat && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Send Message</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
