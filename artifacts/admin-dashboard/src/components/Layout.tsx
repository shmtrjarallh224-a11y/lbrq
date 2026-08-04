import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Users, Truck,
  BarChart3, Settings, Bell, Search, Menu,
  LogOut, DollarSign, Wallet, FileText, Activity,
  HardDrive, Shield, ChevronDown, X, UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { STATS, ROLE_LABELS, NOTIFICATIONS } from "@/data/mockData";

const NAV_GROUPS = [
  {
    label: "القائمة الرئيسية",
    items: [
      { href: "/",             label: "الرئيسية",        icon: LayoutDashboard },
      { href: "/orders",       label: "الطلبات",          icon: Package,   badge: () => STATS.activeOrders },
      { href: "/customers",    label: "العملاء",          icon: Users       },
      { href: "/agents",       label: "الوكلاء",          icon: Truck,     badge: () => STATS.pendingAgents },
    ],
  },
  {
    label: "المالية",
    items: [
      { href: "/payments",     label: "المدفوعات",        icon: DollarSign, badge: () => STATS.underReviewPayments || undefined },
      { href: "/wallet",       label: "المحفظة",          icon: Wallet      },
      { href: "/reports",      label: "التقارير",         icon: BarChart3   },
    ],
  },
  {
    label: "النظام",
    items: [
      { href: "/admin-users",  label: "إدارة الموظفين",   icon: UserCog     },
      { href: "/notifications",label: "الإشعارات",        icon: Bell,       badge: () => NOTIFICATIONS.filter(n => !n.read).length || undefined },
      { href: "/activity",     label: "سجل النشاطات",    icon: Activity    },
      { href: "/backup",       label: "النسخ الاحتياطي", icon: HardDrive   },
      { href: "/security",     label: "الأمان والحماية", icon: Shield      },
      { href: "/settings",     label: "الإعدادات",        icon: Settings    },
    ],
  },
];

interface LayoutProps { children: React.ReactNode; }

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const unread = NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="flex h-screen bg-background overflow-hidden" dir="rtl">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-64 bg-[#0D1628] text-white z-40 transition-transform duration-300 flex flex-col",
          "lg:translate-x-0 lg:static lg:z-auto",
          sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8A020] flex items-center justify-center">
              <Truck size={20} className="text-[#0D1628]" />
            </div>
            <div>
              <p className="font-black text-xl leading-tight">البرق</p>
              <p className="text-xs text-white/40">لوحة التحكم</p>
            </div>
          </div>
          <button
            className="lg:hidden text-white/40 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto space-y-4">
          {NAV_GROUPS.map(group => (
            <div key={group.label}>
              <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest px-3 mb-1">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ href, label, icon: Icon, badge }) => {
                  const active = location === href || (href !== "/" && location.startsWith(href));
                  const badgeVal = badge?.();
                  return (
                    <Link key={href} href={href} onClick={() => setSidebarOpen(false)}>
                      <div
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all",
                          active
                            ? "bg-[#E8A020] text-[#0D1628] font-bold shadow-lg shadow-[#E8A020]/20"
                            : "text-white/60 hover:bg-white/8 hover:text-white"
                        )}
                      >
                        <Icon size={16} />
                        <span className="flex-1 text-sm">{label}</span>
                        {badgeVal != null && badgeVal > 0 && (
                          <span
                            className={cn(
                              "text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold",
                              active ? "bg-[#0D1628] text-[#E8A020]" : "bg-[#E8A020] text-[#0D1628]"
                            )}
                          >
                            {badgeVal}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User profile */}
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-3">
            <div className="w-9 h-9 rounded-full bg-[#E8A020] flex items-center justify-center font-bold text-[#0D1628] text-sm shrink-0">
              {user?.name?.[0] ?? "م"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-white">{user?.name ?? "المالك"}</p>
              <p className="text-xs text-white/40 truncate">{user?.role ? ROLE_LABELS[user.role] : "المدير العام"}</p>
            </div>
            <button
              onClick={logout}
              className="text-white/30 hover:text-red-400 transition-colors p-1"
              title="تسجيل الخروج"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 lg:px-5 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden sm:block">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="بحث في الطلبات والعملاء..."
                className="bg-muted border border-border rounded-xl pr-9 pl-4 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 focus:border-[#E8A020]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-700 font-semibold">مباشر</span>
            </div>
            <Link href="/notifications">
              <button className="relative p-2 rounded-xl hover:bg-muted transition-colors">
                <Bell size={18} className="text-foreground" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white font-bold flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
            </Link>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted cursor-pointer hover:bg-muted/80 transition-colors">
              <div className="w-6 h-6 rounded-full bg-[#E8A020] flex items-center justify-center text-[#0D1628] text-xs font-bold">
                {user?.name?.[0] ?? "م"}
              </div>
              <span className="text-sm font-medium text-foreground">{user?.name?.split(" ")[0] ?? "المالك"}</span>
              <ChevronDown size={14} className="text-muted-foreground" />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
