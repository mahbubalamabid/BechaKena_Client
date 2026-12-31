import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import AppShell from "@/components/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  title: {
    default: "BechaKena.com | Community Buy & Sell Marketplace",
    template: "%s | BechaKena.com",
  },
  description:
    "Bangladesh's trusted community marketplace to buy and sell new and pre-owned electronics, furniture, vehicles, books, and more with secure online payments.",
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("color-scheme");var m=document.querySelector('meta[name="color-scheme"]');var sys=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var t=(s==="light"||s==="dark")?s:sys;if(m){m.setAttribute("content",(s==="light"||s==="dark")?s:"light dark");}document.documentElement.setAttribute("data-theme",t);if(t==="dark"){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-background font-sans text-foreground"
      >
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "!bg-card !text-foreground !border !border-border !shadow-lg",
          }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
