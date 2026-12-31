"use client";

import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { Upload, Save, Trash2, User as UserIcon, Loader2 } from "lucide-react";
import { apiFetch, uploadImageToImgBB } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function ProfileSettingsView({ user, onUserUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(
    user?.businessDescription || ""
  );
  const [profileImage, setProfileImage] = useState(
    user?.profileImage || user?.image || ""
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setProfileImage(url);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(err.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Full name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        profileImage: profileImage.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };
      if (user?.role === "seller") {
        payload.businessName = businessName.trim();
        payload.businessDescription = businessDescription.trim();
      }

      const res = await apiFetch("/api/users/me", {
        method: "PATCH",
        body: payload,
      });

      await authClient.getSession();
      toast.success("Profile updated successfully!");
      onUserUpdated?.(res.user);
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>
          Update your contact details, profile photo, and marketplace preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
            {profileImage ? (
              <img
                src={profileImage}
                alt={name || "Profile"}
                className="h-16 w-16 rounded-full border-2 border-primary object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <UserIcon className="h-6 w-6" aria-hidden="true" />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
              </Button>
              {profileImage && !uploading && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setProfileImage("")}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                value={user?.email || ""}
                disabled
                className="opacity-70"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-phone">Phone Number</Label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-address">Address</Label>
              <Input
                id="profile-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Area, City"
              />
            </div>
          </div>

          {user?.role === "seller" && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="profile-business">Business / Store Name</Label>
                <Input
                  id="profile-business"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Your verified seller store name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-business-desc">
                  Business Description
                </Label>
                <Textarea
                  id="profile-business-desc"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Describe what you sell and your verification promise..."
                />
              </div>
            </>
          )}

          <Button type="submit" disabled={saving || uploading}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
