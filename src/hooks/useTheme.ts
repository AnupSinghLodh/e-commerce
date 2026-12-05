import { useEffect, useState } from "react";
import { readStored, writeStored } from "../lib/storage";

export type Theme = "light" | "dark";

function initialTheme(): Theme {
  const stored = readStored<Theme | null>("the-studybox-theme", null);
  if (stored) return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStored("the-studybox-theme", theme);
  }, [theme]);

  return { theme, toggle: () => setTheme((current) => (current === "dark" ? "light" : "dark")) };
}
