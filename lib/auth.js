import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { db } from "./mongodb.js";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "";

const previewUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "";

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  productionUrl ||
  previewUrl ||
  "http://localhost:3000"
).replace(/\/$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.NEXT_PUBLIC_APP_URL
        ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")
        : "",
      productionUrl,
      previewUrl,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ].filter(Boolean)
  )
);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,
  trustedOrigins,
  database: mongodbAdapter(db),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      profileImage: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole =
            typeof user.role === "string" ? user.role.trim().toLowerCase() : "";
          const safeRole = requestedRole === "seller" ? "seller" : "user";
          const safeSellerStatus = safeRole === "seller" ? "pending" : null;
          const safeBusinessName =
            safeRole === "seller" && typeof user.businessName === "string"
              ? user.businessName.trim()
              : "";
          const safeImage =
            typeof user.image === "string" && user.image.trim()
              ? user.image.trim()
              : typeof user.profileImage === "string"
                ? user.profileImage.trim()
                : "";

          return {
            data: {
              ...user,
              image: safeImage,
              profileImage: safeImage,
              role: safeRole,
              sellerStatus: safeSellerStatus,
              businessName: safeBusinessName,
              businessDescription:
                typeof user.businessDescription === "string"
                  ? user.businessDescription.trim()
                  : "",
              phone: typeof user.phone === "string" ? user.phone.trim() : "",
              address:
                typeof user.address === "string" ? user.address.trim() : "",
              isBanned: false,
              wishlist: [],
            },
          };
        },
      },
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            mapProfileToUser: () => ({
              role: "user",
              sellerStatus: null,
              isBanned: false,
            }),
          },
        },
      }
    : {}),
  plugins: [jwt()],
});
