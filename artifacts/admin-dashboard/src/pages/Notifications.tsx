import { useState, useEffect } from "react";
import { Bell, CheckCheck, Package, DollarSign, Truck, AlertCircle, Settings, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetNotifications, useMarkNotificationRead } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const TYPE_CONFIG: Record<string, any> = {
  order:   { icon: Package,      color: "text-blue-600",   bg: "bg-blue-50"   },
  payment: { icon: DollarSign,   color: "text-emerald-600",bg: "bg-emerald-50"},
  agent:   { icon: Truck,        color: "text-purple-600", bg: "bg-purple-50" },
  system:  { icon: Settings,     color: "text-gray-600",   bg: "bg-gray-50"   },
  alert:   { icon: AlertCircle,  color: "text-red-600",    bg: "bg-red-50"    },
};

const TYPE_LABELS: Record<string, string> = {
  order:"طلبات", payment:"مدفوعات", agent:"وكلاء", system:"النظام", alert:"تنبيهات"
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = diffMs / 3600000;
  if (diffH < 1)   return `منذ ${Math.max(1, Math.round(diffMs/60000))} دقيقة`;
  if (diffH < 24)  return `منذ ${Math.round(diffH)} ساعة`;
  return d.toLocaleDateString("ar-YE", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit", hour12:true });
}

export default function Notifications() {
  const queryClient = useQueryClient();
  const { data: serverNotifs = [], isLoading } = useGetNotifications();
  const markReadMut = useMarkNotificationRead();
  
  // We use local state to manage instant deletion since there's no DELETE endpoint
  const [localNotifs, setLocalNotifs] = useState<typeof serverNotifs>([]);
  
  useEffect(() => {
    // Only update from server if we don't have local data yet or server sends new items
    if (serverNotifs.length > 0 && localNotifs.length === 0) {
      setLocalNotifs([...serverNotifs].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }
  }, [serverNotifs]);

  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all" ? localNotifs : localNotifs.filter(n => n.type === filter);
  const unread = localNotifs.filter(n => !n.read).length;

  const markAllRead = () => {
    const unreadIds = localNotifs.filter(n => !n.read).map(n => n.id);
    if (unreadIds.length === 0) return;
    
    // Optimistic
    setLocalNotifs(prev => prev.map(n => ({ ...n, read: true })));
    
    // Mutation - we would normally loop, but since we don't have a bulk API:
    unreadIds.forEach(id => {
      markReadMut.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/notifications"] })
      });
    });
  };

  const markRead = (id: string) => {
    const notif = localNotifs.find(n => n.id === id);
    if (notif?.read) return;
    
    setLocalNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    markReadMut.mutate({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/notifications"] })
    });
  };

  const deleteNotif = (id: string) => {
    setLocalNotifs(prev => prev.filter(n => n.id !== id));
  };

  const types = ["all", "order", "payment", "agent", "system", "alert"] as const;

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A2744]" />
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">الإشعارات</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{unread} إشعار غير مقروء</p>
          </div>
          {unread > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{unread}</span>
          )}
        </div>
        <button
          onClick={markAllRead}
          disabled={unread === 0 || markReadMut.isPending}
          className="flex items-center gap-1.5 text-sm text-[#1A2744] hover:bg-muted px-3 py-2 rounded-xl transition-colors disabled:opacity-40 font-medium"
        >
          <CheckCheck size={14}/>
          تحديد الكل كمقروء
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {types.map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={cn("px-3 py-1.5 text-xs font-medium rounded-xl transition-all border",
              filter === t
                ? "bg-[#1A2744] text-white border-[#1A2744]"
                : "bg-card text-muted-foreground border-border hover:border-muted-foreground"
            )}
          >
            {t === "all" ? "الكل" : TYPE_LABELS[t] || t}
            {t !== "all" && (
              <span className="mr-1 opacity-60">({localNotifs.filter(n=>n.type===t).length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl py-12 text-center text-muted-foreground">
            <Bell size={32} className="mx-auto mb-3 opacity-30"/>
            <p className="text-sm">لا توجد إشعارات</p>
          </div>
        ) : (
          filtered.map(notif => {
            const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.system;
            const Icon = config.icon;
            return (
              <div
                key={notif.id}
                onClick={() => markRead(notif.id)}
                className={cn(
                  "bg-card border rounded-2xl p-4 cursor-pointer hover:shadow-sm transition-all group",
                  notif.read ? "border-border" : "border-[#E8A020]/50 shadow-sm"
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", config.bg)}>
                    <Icon size={18} className={config.color}/>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn("text-sm font-semibold leading-snug", !notif.read && "text-[#1A2744]")}>
                        {notif.title}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-[#E8A020] shrink-0"/>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); deleteNotif(notif.id); }}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-all text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{notif.body}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-muted-foreground/70">{fmtDate(notif.createdAt)}</p>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", config.bg, config.color)}>
                        {TYPE_LABELS[notif.type] || notif.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
