import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Users, Truck,
  BarChart3, Settings, Bell, Search, Menu, X,
  ChevronLeft, LogOut
} from "lucide-react";
import { STATS } from "@/data/mockData";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/orders", label: "الطلبات", icon: Package, badge: STATS.activeOrders },
  { href: "/customers", label: "العملاء", icon: Users },
  { href: "/agents", label: "الوكلاء", icon: Truck, badge: STATS.pendingAgents },
  { href: "/revenue", label: "الإيرادات", icon: BarChart3 },
  { href: "/settings", label: "الإعدادات", icon: Settings },
];

interface LayoutProps { children: React.ReactNode; }

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8A020] flex items-center justify-center">
              <Truck size={20} className="text-[#0D1628]" />
            </div>
            <div>
              <p className="font-bold text-xl leading-tight">البرق</p>
              <p className="text-xs text-white/50">لوحة التحكم</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
            const active = location === href || (href !== "/" && location.startsWith(href));
            return (
              <Link key={href} href={href} onClick={() => setSidebarOpen(false)}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all",
                    active
                      ? "bg-[#E8A020] text-[#0D1628] font-bold"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon size={18} />
                  <span className="flex-1 text-sm font-medium">{label}</span>
                  {badge != null && badge > 0 && (
                    <span
                      className={cn(
                        "text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold",
                        active ? "bg-[#0D1628] text-[#E8A020]" : "bg-[#E8A020] text-[#0D1628]"
                      )}
                    >
                      {badge}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-3">
            <div className="w-9 h-9 rounded-full bg-[#E8A020] flex items-center justify-center font-bold text-[#0D1628]">
              م
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">المالك</p>
              <p className="text-xs text-white/50 truncate">admin@albarq.ye</p>
            </div>
            <button className="text-white/40 hover:text-white transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden sm:block">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="بحث في الطلبات والعملاء..."
                className="bg-muted border border-border rounded-xl pr-9 pl-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 focus:border-[#E8A020]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-700 font-semibold">مباشر</span>
            </div>
            <button className="relative p-2 rounded-xl hover:bg-muted transition-colors">
              <Bell size={20} className="text-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
