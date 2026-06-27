import React, {
  createContext, useCallback, useContext,
  useEffect, useRef, useState,
} from "react";
import { ADMIN_USERS, UserRole } from "@/data/mockData";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  lastLogin: string;
  avatar: string;
  twoFactorEnabled: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string, remember: boolean) => Promise<"ok" | "invalid" | "suspended">;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  logActivity: (action: string, details: string, target?: string) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
}

// ─── Role permissions ─────────────────────────────────────────────────────────

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin:        ["all"],
  operations_manager: ["orders", "agents", "customers", "notifications", "view_all"],
  accountant:         ["payments", "wallet", "reports", "notifications", "view_all"],
  customer_service:   ["customers", "orders", "notifications", "view_all"],
  system_monitor:     ["view_all", "notifications"],
};

// ─── Storage keys ─────────────────────────────────────────────────────────────

const SESSION_KEY  = "albarq_admin_session";
const ACTIVITY_KEY = "albarq_activity";
const IDLE_MS      = 30 * 60 * 1000; // 30 minutes

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveSession = (u: AuthUser) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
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
    remember: boolean,
  ): Promise<"ok" | "invalid" | "suspended"> => {
    await new Promise(r => setTimeout(r, 900));

    const found = ADMIN_USERS.find(
      u => (u.email === identifier || u.username === identifier) && u.password === password
    );
    if (!found) return "invalid";
    if (found.status === "suspended") return "suspended";

    const now = new Date().toLocaleString("ar-YE", { hour12: true });
    const authUser: AuthUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      username: found.username,
      role: found.role as UserRole,
      lastLogin: now,
      avatar: found.name.charAt(0),
      twoFactorEnabled: found.twoFactorEnabled ?? false,
    };

    setUser(authUser);
    if (remember) saveSession(authUser);

    // Log activity
    const log = {
      id: Date.now().toString(),
      userId: authUser.id,
      userName: authUser.name,
      userRole: authUser.role,
      action: "login",
      details: `تسجيل دخول ناجح — ${authUser.email}`,
      timestamp: new Date().toISOString(),
      ip: "192.168.1.x",
      device: navigator.userAgent.includes("Mobile") ? "جوال" : "حاسوب",
    };
    const existing = JSON.parse(localStorage.getItem(ACTIVITY_KEY) ?? "[]");
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify([log, ...existing].slice(0, 500)));

    return "ok";
  }, []);

  const logActivity = useCallback((action: string, details: string, target?: string) => {
    if (!user) return;
    const log = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      details,
      target,
      timestamp: new Date().toISOString(),
      ip: "192.168.1.x",
      device: navigator.userAgent.includes("Mobile") ? "جوال" : "حاسوب",
    };
    const existing = JSON.parse(localStorage.getItem(ACTIVITY_KEY) ?? "[]");
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify([log, ...existing].slice(0, 500)));
  }, [user]);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    const perms = ROLE_PERMISSIONS[user.role] ?? [];
    return perms.includes(permission) || perms.includes("view_all");
  }, [user]);

  const updateUser = useCallback((updates: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) saveSession(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      logout,
      hasPermission,
      logActivity,
      updateUser,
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
