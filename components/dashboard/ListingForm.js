"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Upload, Trash2, Save, Loader2, Sparkles } from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { apiFetch, uploadImageToImgBB } from "@/lib/api";
import { LISTING_CONDITIONS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function ListingForm({ existingListing = null }) {
  const router = useRouter();
  const isEditing = Boolean(existingListing?._id);

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState(existingListing?.title || "");
  const [description, setDescription] = useState(
    existingListing?.description || ""
  );
  const [categoryId, setCategoryId] = useState(
    existingListing?.categoryId || ""
  );
  const [condition, setCondition] = useState(
    existingListing?.condition || "used"
  );
  const [price, setPrice] = useState(
    existingListing?.price ? String(existingListing.price) : ""
  );
  const [location, setLocation] = useState(existingListing?.location || "");
  const [images, setImages] = useState(
    Array.isArray(existingListing?.images) ? existingListing.images : []
  );
  const [featuredRequested, setFeaturedRequested] = useState(
    Boolean(existingListing?.featuredRequested || existingListing?.isFeatured)
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    fetch(`${SERVER_URL}/api/categories`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        const activeList = Array.isArray(list) ? list : [];
        setCategories(activeList);
        if (!categoryId && activeList[0]?._id) {
          setCategoryId(activeList[0]._id);
        }
      })
      .catch(() => {});
  }, [categoryId]);

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= 5) {
      toast.error("Maximum 5 images allowed per listing.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImages((prev) => [...prev, url]);
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 5) {
      toast.error("Maximum 5 images allowed.");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error();
      }
      setImages((prev) => [...prev, trimmed]);
      setImageUrlInput("");
    } catch {
      toast.error("Please enter a valid http/https image URL.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (title.trim().length < 3) {
      toast.error("Listing title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 15) {
      toast.error("Description must be at least 15 characters.");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a category.");
      return;
    }
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 60) {
      toast.error("Price must be at least ৳60 BDT.");
      return;
    }
    if (location.trim().length < 2) {
      toast.error("Please enter item location (area, city).");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload or add at least one product image.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        condition,
        price: Math.round(numPrice),
        location: location.trim(),
        images,
        featuredRequested,
      };

      if (isEditing) {
        await apiFetch(`/api/listings/${existingListing._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Listing updated successfully!");
      } else {
        await apiFetch("/api/listings", {
          method: "POST",
          body: payload,
        });
        toast.success("Listing submitted for admin approval!");
      }

      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Failed to save listing.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>
          {isEditing ? "Edit Listing" : "Create New Marketplace Listing"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Update product details or lower the price (saved wishlist buyers are automatically notified of price drops!)."
            : "New listings enter pending moderation and become publicly visible once approved by an admin."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="listing-title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="listing-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., iPhone 13 128GB Midnight (Box + Cable)"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="listing-category">
                Category <span className="text-destructive">*</span>
              </Label>
              <select
                id="listing-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="listing-condition">
                Condition <span className="text-destructive">*</span>
              </Label>
              <select
                id="listing-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                required
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {LISTING_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="listing-price">
                Price (BDT ৳) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="listing-price"
                type="number"
                min={60}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="listing-location">
              Location (Area, City) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="listing-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Banani, Dhaka"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="listing-description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="listing-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include condition details, accessories included, battery health, or purchase history..."
              required
            />
          </div>

          <div className="space-y-3">
            <Label>
              Product Photos (1–5) <span className="text-destructive">*</span>
            </Label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleUploadImage}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || images.length >= 5}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
              </Button>

              <div className="flex flex-1 gap-2">
                <Input
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  className="h-9"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAddImageUrl}
                >
                  Add URL
                </Button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
                  >
                    <img
                      src={img}
                      alt={`Listing preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/30 p-3 text-sm">
            <input
              type="checkbox"
              checked={featuredRequested}
              onChange={(e) => setFeaturedRequested(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>
              Request Featured Placement (higher visibility on homepage once
              approved)
            </span>
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled={saving || uploading}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {saving
                  ? "Saving..."
                  : isEditing
                    ? "Save Listing Changes"
                    : "Submit Listing"}
              </span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard/seller/listings")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
