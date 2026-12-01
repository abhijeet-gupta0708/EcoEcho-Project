import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS, readJSON, writeJSON } from "../lib/storage";
import { AuthContext } from "./authStore";
import { DEMO_ACCOUNT } from "../constants/demo";

const SESSION_KEY = STORAGE_KEYS.session;
const USERS_KEY = STORAGE_KEYS.users;

function readSession() {
  try {
    const remembered = localStorage.getItem(SESSION_KEY);

    if (remembered) return JSON.parse(remembered);

    const active = sessionStorage.getItem(SESSION_KEY);

    return active ? JSON.parse(active) : null;
  } catch {
    return null;
  }
}

function saveSession(user, remember) {
  const payload = JSON.stringify(user);

  try {
    if (remember) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Session simply stays in memory when storage is unavailable.
  }
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage failures.
  }
}

async function hashPassword(password) {
  const value = `ecoecho::${password}`;

  try {
    if (globalThis.crypto?.subtle) {
      const bytes = new TextEncoder().encode(value);
      const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);

      return `sha256:${Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")}`;
    }
  } catch {
    // Fall through to the lightweight hash below.
  }

  let hash = 5381;

  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash) ^ value.charCodeAt(i);
  }

  return `local:${(hash >>> 0).toString(16)}`;
}

async function ensureDemoAccount() {
  const users = readJSON(USERS_KEY, []);

  if (users.some((account) => account.email === DEMO_ACCOUNT.email)) {
    return users;
  }

  const demoUser = {
    id: "demo-admin",
    name: DEMO_ACCOUNT.name,
    email: DEMO_ACCOUNT.email,
    role: DEMO_ACCOUNT.role,
    organization: DEMO_ACCOUNT.organization,
    passwordHash: await hashPassword(DEMO_ACCOUNT.password),
    createdAt: new Date("2026-01-12T09:00:00.000Z").toISOString(),
    demo: true,
  };

  writeJSON(USERS_KEY, [...users, demoUser]);

  return [...users, demoUser];
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function sanitize(account) {
  const safe = { ...account };
  delete safe.passwordHash;
  return safe;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readSession());

  useEffect(() => {
    ensureDemoAccount().catch(() => {
      // The demo account is also created lazily during sign in.
    });
  }, []);

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    await delay(650);

    const users = await ensureDemoAccount();
    const account = users.find(
      (entry) => entry.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!account) {
      throw new Error(
        "No account found with that email. Try the demo account or create a new one."
      );
    }

    const passwordHash = await hashPassword(password);

    if (account.passwordHash !== passwordHash) {
      throw new Error("That password doesn't match. Please try again.");
    }

    const safeUser = sanitize(account);

    saveSession(safeUser, remember);
    setUser(safeUser);

    return safeUser;
  }, []);

  const signUp = useCallback(
    async ({ name, email, password, role, organization }) => {
      await delay(750);

      const users = await ensureDemoAccount();
      const normalizedEmail = email.trim().toLowerCase();

      if (
        users.some(
          (entry) => entry.email.toLowerCase() === normalizedEmail
        )
      ) {
        throw new Error(
          "An account with this email already exists. Try signing in instead."
        );
      }

      const account = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        role: role || "NGO Admin",
        organization: organization.trim(),
        passwordHash: await hashPassword(password),
        createdAt: new Date().toISOString(),
      };

      writeJSON(USERS_KEY, [...users, account]);

      const safeUser = sanitize(account);

      saveSession(safeUser, true);
      setUser(safeUser);

      return safeUser;
    },
    []
  );

  const signOut = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates) => {
    setUser((current) => {
      if (!current) return current;

      const next = {
        ...current,
        ...updates,
        name: updates.name?.trim() || current.name,
        organization: updates.organization?.trim() ?? current.organization,
      };

      saveSession(next, Boolean(localStorage.getItem(SESSION_KEY)));

      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ user, signIn, signUp, signOut, updateProfile }),
    [user, signIn, signUp, signOut, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
