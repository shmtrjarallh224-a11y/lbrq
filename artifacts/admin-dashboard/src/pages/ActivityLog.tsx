import { useState, useMemo } from "react";
import { Activity, Search, Filter, Download, RefreshCw, LogIn, LogOut, Edit, XCircle, CheckCircle, Ban, DollarSign, HardDrive, User } from "lucide-react";
import { ACTIVITY_LOGS, ROLE_LABELS, ROLE_COLORS, ActivityLog as ActivityLogType, UserRole } from "@/data/mockData";
import { cn } from "@/lib/utils";

const ACTION_ICONS: Record<string, React.ReactNode> = {
  login:            <LogIn  size={14} className="text-emerald-500" />,
  logout:           <LogOut size={14} className="text-gray-400"    />,
  order_edit:       <Edit   size={14} className="text-blue-500"    />,
  order_cancel:     <XCircle    size={14} className="text-red-500"    />,
  agent_verify:     <CheckCircle size={14} className="text-emerald-500"/>,
  agent_suspend:    <Ban    size={14} className="text-orange-500"  />,
  payment_confirm:  <DollarSign size={14} className="text-emerald-500"/>,
  payment_reject:   <XCircle    size={14} className="text-red-500"    />,
  customer_suspend: <User   size={14} className="text-orange-500"  />,
  backup:           <HardDrive  size={14} className="text-purple-500" />,
};

const ACTION_LABELS: Record<string, string> = {
  login:            "تسجيل دخول",
  logout:           "تسجيل خروج",
  order_edit:       "تعديل طلب",
  order_cancel:     "إلغاء طلب",
  agent_verify:     "توثيق وكيل",
  agent_suspend:    "إيقاف وكيل",
  payment_confirm:  "تأكيد دفع",
  payment_reject:   "رفض دفع",
  customer_suspend: "إيقاف عميل",
  backup:           "نسخ احتياطي",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("ar-YE", { dateStyle: "short", timeStyle: "short", hour12: true });
}

export default function ActivityLog() {
  const [search, setSearch]         = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [page, setPage]             = useState(1);
  const PER_PAGE = 15;

  // Merge localStorage logs with mock data
  const allLogs = useMemo(() => {
    try {
      const stored: ActivityLogType[] = JSON.parse(localStorage.getItem("albarq_activity") ?? "[]");
      const combined = [...stored, ...ACTIVITY_LOGS];
      return combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch {
      return [...ACTIVITY_LOGS].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
  }, []);

  const filtered = useMemo(() => {
    return allLogs.filter(log => {
      const q = search.toLowerCase();
      const matchSearch = !q || log.userName.includes(q) || log.details.includes(q) || (log.target ?? "").includes(q);
      const matchAction = actionFilter === "all" || log.action === actionFilter;
      const matchRole   = roleFilter === "all" || log.userRole === roleFilter;
      return matchSearch && matchAction && matchRole;
    });
  }, [allLogs, search, actionFilter, roleFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const roles = Object.keys(ROLE_LABELS) as UserRole[];
  const actions = Object.keys(ACTION_LABELS);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">سجل النشاطات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">تتبع جميع العمليات والتغييرات في النظام</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-muted rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
          >
            <RefreshCw size={14} />
            تحديث
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#1A2744] text-white rounded-xl text-sm font-medium hover:bg-[#253563] transition-colors">
            <Download size={14} />
            تصدير
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "إجمالي السجلات", value: allLogs.length, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "تسجيلات الدخول",  value: allLogs.filter(l => l.action === "login").length, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "تعديلات الطلبات", value: allLogs.filter(l => l.action === "order_edit").length, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "عمليات اليوم",    value: allLogs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString()).length, color: "text-orange-600", bg: "bg-orange-50" },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border rounded-2xl p-4">
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-2", stat.bg)}>
              <Activity size={16} className={stat.color} />
            </div>
            <p className="text-xl font-bold">{stat.value.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-40">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full bg-muted border border-border rounded-xl pr-9 pl-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            placeholder="بحث في السجلات..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
          value={actionFilter}
          onChange={e => { setActionFilter(e.target.value); setPage(1); }}
        >
          <option value="all">كل العمليات</option>
          {actions.map(a => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
        </select>
        <select
          className="bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
          value={roleFilter}
          onChange={e => { setRoleFilter(e.target.value as UserRole | "all"); setPage(1); }}
        >
          <option value="all">كل الأدوار</option>
          {roles.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </select>
        <span className="text-xs text-muted-foreground font-medium">{filtered.length} نتيجة</span>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">التاريخ والوقت</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">المستخدم</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الدور</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">العملية</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">التفاصيل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الجهاز</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginated.map((log) => (
                <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">
                    {formatDate(log.timestamp)}
                  </td>
                  <td className="py-3 px-4 font-medium whitespace-nowrap">{log.userName}</td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-1 rounded-full font-medium", ROLE_COLORS[log.userRole])}>
                      {ROLE_LABELS[log.userRole]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {ACTION_ICONS[log.action] ?? <Activity size={14} className="text-gray-400" />}
                      <span className="text-xs font-medium">{ACTION_LABELS[log.action] ?? log.action}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground max-w-52 truncate">{log.details}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">{log.device}</td>
                  <td className="py-3 px-4 text-xs font-mono text-muted-foreground">{log.ip}</td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    لا توجد نتائج مطابقة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              صفحة {page} من {totalPages} — {filtered.length} سجل
            </p>
            <div className="flex gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-40 transition-colors"
              >
                السابق
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      "px-3 py-1.5 text-xs rounded-lg transition-colors",
                      p === page ? "bg-[#1A2744] text-white" : "bg-muted hover:bg-muted/70"
                    )}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-40 transition-colors"
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
