import React, {
  createContext, useCallback, useContext,
  useEffect, useRef, useState,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole =
  | "super_admin"
  | "operations_manager"
  | "accountant"
  | "customer_service"
  | "system_monitor";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  lastLogin?: string;
  twoFactorEnabled: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<"ok" | "invalid" | "suspended" | "error">;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  logActivity: (action: string, details: string, target?: string) => void;
}

// ─── Role permissions ─────────────────────────────────────────────────────────

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin:        ["all"],
  operations_manager: ["orders", "agents", "customers", "notifications", "view_all"],
  accountant:         ["payments", "wallet", "reports", "notifications", "view_all"],
  customer_service:   ["customers", "orders", "notifications", "view_all"],
  system_monitor:     ["view_all", "notifications"],
};

const IDLE_MS = 8 * 60 * 60 * 1000; // 8 hours (match session cookie)

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // On mount: check if there's an active session
  useEffect(() => {
    fetch("/api/admin/me", { credentials: "same-origin" })
      .then(r => r.ok ? r.json() : null)
      .then((data: AuthUser | null) => {
        if (data?.id) setUser(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {}
    setUser(null);
    if (idleTimer.current) clearTimeout(idleTimer.current);
  }, []);

  const resetIdle = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(logout, IDLE_MS);
  }, [logout]);

  useEffect(() => {
    if (!user) return;
    resetIdle();
    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach(e => window.addEventListener(e, resetIdle, { passive: true }));
    return () => {
      events.forEach(e => window.removeEventListener(e, resetIdle));
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [user, resetIdle]);

  const login = useCallback(async (
    identifier: string,
    password: string,
  ): Promise<"ok" | "invalid" | "suspended" | "error"> => {
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ identifier, password }),
      });

      if (res.ok) {
        const data: AuthUser = await res.json();
        setUser(data);
        return "ok";
      }

      if (res.status === 403) return "suspended";
      if (res.status === 401) return "invalid";
      return "error";
    } catch {
      return "error";
    }
  }, []);

  const logActivity = useCallback((_action: string, _details: string, _target?: string) => {
    // Activity logging is handled server-side automatically
  }, []);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    const perms = ROLE_PERMISSIONS[user.role] ?? [];
    return perms.includes(permission) || perms.includes("view_all");
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      hasPermission,
      logActivity,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
