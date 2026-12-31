"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  UserCheck,
  Upload,
  Trash2,
  Store,
  User as UserIcon,
  Loader2,
} from "lucide-react";
import { signIn, signUp, useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/api";
import { getDashboardPathForRole } from "@/lib/constants";
import {
  validateEmail,
  validateRegisterName,
  validateRegisterPassword,
} from "@/lib/authValidation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function RegisterForm() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [businessName, setBusinessName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    businessName: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    businessName: false,
    password: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const businessRef = useRef(null);
  const passwordRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardPathForRole(session.user.role || "user"));
    }
  }, [isPending, session, router]);

  const validateField = (field, value) => {
    if (field === "name") return validateRegisterName(value);
    if (field === "email") return validateEmail(value);
    if (field === "password") return validateRegisterPassword(value);
    if (
      field === "businessName" &&
      role === "seller" &&
      value.trim().length < 2
    ) {
      return "Store / business name must be at least 2 characters.";
    }
    return "";
  };

  const handleBlur = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "businessName") setBusinessName(value);
    if (field === "password") setPassword(value);

    if (touched[field] && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleImageFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError("");
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      const msg = "Please choose a JPG, PNG, WebP, or GIF image.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = "Profile image must be 5 MB or smaller.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      setPhotoURL(uploadedUrl);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      const msg = err.message || "Could not upload profile photo.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (uploadingImage) {
      toast.error("Please wait for your profile image to finish uploading.");
      return;
    }

    const nextErrors = {
      name: validateRegisterName(name),
      email: validateEmail(email),
      businessName:
        role === "seller" && businessName.trim().length < 2
          ? "Store / business name must be at least 2 characters."
          : "",
      password: validateRegisterPassword(password),
    };

    setTouched({
      name: true,
      email: true,
      businessName: true,
      password: true,
    });
    setErrors(nextErrors);

    if (nextErrors.name) {
      toast.error(nextErrors.name);
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      toast.error(nextErrors.email);
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.businessName) {
      toast.error(nextErrors.businessName);
      businessRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      toast.error(nextErrors.password);
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      image: photoURL.trim() || undefined,
      profileImage: photoURL.trim() || "",
      password,
      role,
      businessName: role === "seller" ? businessName.trim() : "",
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error.message || "Could not create account.");
      return;
    }

    toast.success(
      role === "seller"
        ? "Seller account created (pending admin approval)!"
        : "Account created! Welcome to BechaKena.com."
    );
    router.push(getDashboardPathForRole(role));
    router.refresh();
  };

  const handleGoogleSignup = async () => {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message || "Google sign in failed.");
    }
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Create Your BechaKena.com Account
          </CardTitle>
          <CardDescription>
            Choose whether you want to buy pre-owned goods or apply to sell.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <Label className="mb-2 block">
                I want to <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole("user");
                    setErrors((prev) => ({ ...prev, businessName: "" }));
                  }}
                  aria-pressed={role === "user"}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                    role === "user"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <UserIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Buy (Active Now)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("seller")}
                  aria-pressed={role === "seller"}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                    role === "seller"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>Sell (Approval Req.)</span>
                </button>
              </div>
              {role === "seller" && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  Seller accounts start as <strong>pending</strong> and unlock
                  listing creation after admin approval.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                ref={nameRef}
                id="register-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => handleChange("name", e.target.value)}
                onBlur={(e) => handleBlur("name", e.target.value)}
                placeholder="Your full name"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name}</p>
              )}
            </div>

            {role === "seller" && (
              <div className="space-y-1.5">
                <Label htmlFor="register-business">
                  Store / Business Name{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  ref={businessRef}
                  id="register-business"
                  name="businessName"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => handleChange("businessName", e.target.value)}
                  onBlur={(e) => handleBlur("businessName", e.target.value)}
                  placeholder="e.g., Dhaka ReTech & Living"
                  className={errors.businessName ? "border-destructive" : ""}
                />
                {errors.businessName && (
                  <p className="text-xs text-destructive">
                    {errors.businessName}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="register-email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                ref={emailRef}
                id="register-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                value={email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={(e) => handleBlur("email", e.target.value)}
                placeholder="you@example.com"
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>
                Profile Image{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (Optional)
                </span>
              </Label>
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-border bg-muted/40 p-3.5">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt="Profile preview"
                    className="h-14 w-14 rounded-full border-2 border-primary object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <UserIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}

                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadingImage ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {uploadingImage
                        ? "Uploading..."
                        : photoURL
                          ? "Change Photo"
                          : "Upload Photo"}
                    </span>
                  </Button>

                  {photoURL && !uploadingImage && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPhotoURL("");
                        setUploadError("");
                      }}
                      className="text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </Button>
                  )}
                </div>
              </div>
              {uploadError && (
                <p className="text-xs text-destructive">{uploadError}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-password">
                Password <span className="text-destructive">*</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters with at least one uppercase and one
                lowercase letter.
              </p>
              <div className="relative">
                <Input
                  ref={passwordRef}
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  onBlur={(e) => handleBlur("password", e.target.value)}
                  placeholder="Create a strong password"
                  className={`pr-10 ${errors.password ? "border-destructive" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2 flex items-center px-2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || uploadingImage}
              className="w-full"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium text-muted-foreground">OR</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignup}
            className="w-full"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            <span>Continue with Google (Buyer)</span>
          </Button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign In
            </Link>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
