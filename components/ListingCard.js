"use client";

import Link from "next/link";
import { MapPin, Sparkles, Eye, ArrowUpRight, Heart } from "lucide-react";
import { formatCurrency, formatConditionLabel } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ListingCard({
  listing,
  isWishlisted = false,
  onToggleWishlist = null,
}) {
  const imageUrl =
    Array.isArray(listing.images) && listing.images[0]
      ? listing.images[0]
      : "/images/cat-electronics.jpg";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-muted">
        <img
          src={imageUrl}
          alt={listing.title}
          className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {listing.isFeatured && (
            <Badge variant="warning" className="shadow-xs">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Featured</span>
            </Badge>
          )}
          <Badge variant="secondary" className="bg-card/90 backdrop-blur-xs">
            {formatConditionLabel(listing.condition)}
          </Badge>
        </div>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(listing._id);
            }}
            aria-label={
              isWishlisted ? "Remove from wishlist" : "Save to wishlist"
            }
            className={`absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xs transition ${
              isWishlisted
                ? "border-rose-500 bg-rose-500 text-white"
                : "border-border bg-card/85 text-foreground hover:border-rose-400 hover:text-rose-500"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate font-medium text-primary">
              {listing.categoryName || "Marketplace"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{listing.views || 0}</span>
            </span>
          </div>

          <h3 className="line-clamp-1 font-display text-base font-bold leading-snug text-foreground">
            {listing.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 min-h-[2.45rem] text-xs leading-relaxed text-muted-foreground">
            {listing.description}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-lg font-extrabold leading-none tabular-nums text-foreground">
              {formatCurrency(listing.price)}
            </span>
            <span className="inline-flex max-w-[55%] items-center gap-1 truncate text-xs leading-none text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{listing.location}</span>
            </span>
          </div>

          <Button asChild size="sm" className="w-full">
            <Link href={`/listings/${listing._id}`}>
              <span>View Details</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
