"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BechaKenaAssistant from "./chatbot/BechaKenaAssistant";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  if (isDashboard) {
    return (
      <>
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <BechaKenaAssistant />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer />
      <BechaKenaAssistant />
    </>
  );
}
