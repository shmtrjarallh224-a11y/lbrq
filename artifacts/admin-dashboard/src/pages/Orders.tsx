import { useState, useMemo } from "react";
import { Search, Filter, Package, ChevronDown } from "lucide-react";
import { ORDERS, STATUS_LABELS, STATUS_COLORS, OrderStatus, OrderType } from "@/data/mockData";
import { cn } from "@/lib/utils";

const ALL_STATUSES: OrderStatus[] = [
  "pending_driver","driver_accepted","price_pending","confirmed",
  "in_transit","arriving","delivered","cancelled"
];

export default function Orders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<OrderType | "all">("all");
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  const filtered = useMemo(() => {
    return ORDERS.filter(o => {
      const matchSearch =
        !search ||
        o.trackingCode.includes(search) ||
        o.customerName.includes(search) ||
        o.from.includes(search) ||
        o.to.includes(search);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const matchType = typeFilter === "all" || o.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [search, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">إدارة الطلبات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{ORDERS.length} طلب إجمالاً</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="رقم التتبع، اسم العميل، المحافظة..."
            className="w-full bg-muted border border-border rounded-xl pr-9 pl-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value as any); setPage(1); }}
          className="bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
        >
          <option value="all">كل الحالات</option>
          {ALL_STATUSES.map(s => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value as any); setPage(1); }}
          className="bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
        >
          <option value="all">كل الأنواع</option>
          <option value="parcel">طرود</option>
          <option value="transport">نقليات</option>
        </select>

        {(search || statusFilter !== "all" || typeFilter !== "all") && (
          <button
            onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); setPage(1); }}
            className="text-sm text-red-600 hover:underline px-2"
          >
            مسح الفلاتر
          </button>
        )}
      </div>

      {/* Summary badges */}
      <div className="flex flex-wrap gap-2">
        {ALL_STATUSES.map(s => {
          const count = ORDERS.filter(o => o.status === s).length;
          if (!count) return null;
          return (
            <button
              key={s}
              onClick={() => { setStatusFilter(statusFilter === s ? "all" : s); setPage(1); }}
              className={cn(
                "text-xs px-3 py-1.5 rounded-full font-semibold border transition-all",
                statusFilter === s ? "ring-2 ring-[#1A2744]" : "opacity-70 hover:opacity-100",
                STATUS_COLORS[s]
              )}
            >
              {STATUS_LABELS[s]} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 border-b border-border">
              <tr>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">رقم التتبع</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">النوع</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">من → إلى</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">العميل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الوكيل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">المبلغ</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(order => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#1A2744]/10 flex items-center justify-center">
                        <Package size={13} className="text-[#1A2744]" />
                      </div>
                      <span className="font-mono font-bold text-xs">{order.trackingCode}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full font-medium",
                      order.type === "parcel" ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-orange-700"
                    )}>
                      {order.type === "parcel" ? "طرد" : "نقلة"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <span className="font-medium">{order.from}</span>
                    <span className="text-muted-foreground mx-1">→</span>
                    <span>{order.to}</span>
                  </td>
                  <td className="py-3 px-4 text-sm">{order.customerName.split(" ").slice(0, 2).join(" ")}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {order.driverName ? order.driverName.split(" ").slice(0, 2).join(" ") : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2.5 py-1 rounded-full font-semibold", STATUS_COLORS[order.status])}>
                      {STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-sm">
                    {order.price ? `${order.price.toLocaleString()} ر.ي` : "—"}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{order.createdAt}</td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-muted-foreground">
                    لا توجد نتائج للبحث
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
              عرض {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} من {filtered.length}
            </p>
            <div className="flex gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-sm font-semibold transition-all",
                    p === page ? "bg-[#1A2744] text-white" : "hover:bg-muted text-muted-foreground"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
