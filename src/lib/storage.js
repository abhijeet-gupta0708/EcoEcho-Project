import { useEffect, useState } from "react";

export const STORAGE_KEYS = {
  reports: "ecoecho.reports.v1",
  volunteers: "ecoecho.volunteers.v1",
  activities: "ecoecho.activities.v1",
  theme: "ecoecho.theme",
  users: "ecoecho.auth.users.v1",
  session: "ecoecho.auth.session.v1",
};

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);

    if (raw === null) return fallback;

    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode / quota). The app still works in memory.
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}

/**
 * State that survives refreshes using localStorage. Falls back to plain
 * React state when storage is blocked.
 */
export function usePersistentState(key, initialValue) {
  const [state, setState] = useState(() => {
    const stored = readJSON(key, undefined);

    if (stored !== undefined) return stored;

    return typeof initialValue === "function" ? initialValue() : initialValue;
  });

  useEffect(() => {
    writeJSON(key, state);
  }, [key, state]);

  return [state, setState];
}

export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";

  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
