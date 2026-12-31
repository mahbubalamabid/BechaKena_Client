"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

function applyThemeToDocument(storedPreference) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved =
    storedPreference === "dark" || storedPreference === "light"
      ? storedPreference
      : systemDark
        ? "dark"
        : "light";

  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.classList.toggle("dark", resolved === "dark");

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute(
      "content",
      storedPreference === "dark" || storedPreference === "light"
        ? storedPreference
        : "light dark"
    );
  }
}

export default function ThemeToggle() {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleSystemChange = () => {
      try {
        const stored = localStorage.getItem("color-scheme");
        if (!stored) applyThemeToDocument(null);
      } catch {
        applyThemeToDocument(null);
      }
    };

    const handleStorage = (event) => {
      if (event.key === "color-scheme") {
        applyThemeToDocument(event.newValue);
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleToggle = () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    const target = current === "dark" ? "light" : "dark";
    const systemScheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";

    let nextStored = null;
    try {
      if (target === systemScheme) {
        localStorage.removeItem("color-scheme");
        nextStored = null;
      } else {
        localStorage.setItem("color-scheme", target);
        nextStored = target;
      }
    } catch {
      nextStored = target;
    }

    if (nextStored === null) {
      document.documentElement.setAttribute("data-theme", target);
      document.documentElement.classList.toggle("dark", target === "dark");
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", "light dark");
    } else {
      applyThemeToDocument(nextStored);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleToggle}
      aria-label="Toggle light and dark theme"
      className="rounded-full"
    >
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      <Sun
        className="hidden h-4 w-4 text-amber-400 dark:inline"
        aria-hidden="true"
      />
    </Button>
  );
}
