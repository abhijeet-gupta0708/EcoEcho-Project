import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS } from "../lib/storage";
import { ThemeContext } from "./themeStore";

function getPreferredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme);

    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Ignore storage failures.
  }

  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getPreferredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Theme still applies for this session.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
