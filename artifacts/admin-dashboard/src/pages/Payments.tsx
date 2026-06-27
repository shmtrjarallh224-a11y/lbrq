import { useState, useMemo } from "react";
import { DollarSign, Search, CheckCircle, XCircle, Clock, AlertCircle, Eye, Download } from "lucide-react";
import {
  ORDERS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS,
  PAYMENT_METHOD_LABELS, STATUS_LABELS, STATS, PaymentStatus, PaymentMethod,
} from "@/data/mockData";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const PAYMENT_ICONS: Record<PaymentStatus, React.ReactNode> = {
  paid:         <CheckCircle size={14} className="text-emerald-500" />,
  pending:      <Clock       size={14} className="text-yellow-500"  />,
  under_review: <AlertCircle size={14} className="text-orange-500"  />,
  rejected:     <XCircle     size={14} className="text-red-500"     />,
};

function fmt(n: number) {
  return n.toLocaleString("ar-YE") + " ر.ي";
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-YE", { year: "numeric", month: "short", day: "numeric" });
}

export default function Payments() {
  const { logActivity } = useAuth();
  const [search, setSearch]         = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | "all">("all");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  const ordersWithPayment = useMemo(() =>
    ORDERS.filter(o => o.payment).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ), []);

  const filtered = useMemo(() => ordersWithPayment.filter(o => {
    const q = search.toLowerCase();
    const matchSearch = !q || o.trackingCode.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.payment?.status === statusFilter;
    const matchMethod = methodFilter === "all" || o.payment?.method === methodFilter;
    return matchSearch && matchStatus && matchMethod;
  }), [ordersWithPayment, search, statusFilter, methodFilter]);

  const selected = ordersWithPayment.find(o => o.id === selectedOrder);

  const statsData = [
    { label: "إجمالي المدفوع",      value: ORDERS.filter(o => o.payment?.status === "paid").reduce((s,o) => s+(o.payment?.amount??0),0), color:"bg-emerald-50 text-emerald-700", icon:<CheckCircle size={18} className="text-emerald-500"/> },
    { label: "بانتظار الدفع",       value: ORDERS.filter(o => o.payment?.status === "pending").length,      color:"bg-yellow-50 text-yellow-700",  icon:<Clock size={18} className="text-yellow-500"/>     , isCount:true },
    { label: "قيد المراجعة",        value: ORDERS.filter(o => o.payment?.status === "under_review").length, color:"bg-orange-50 text-orange-700",  icon:<AlertCircle size={18} className="text-orange-500"/>, isCount:true },
    { label: "مدفوعات مرفوضة",      value: ORDERS.filter(o => o.payment?.status === "rejected").length,     color:"bg-red-50 text-red-700",        icon:<XCircle size={18} className="text-red-500"/>      , isCount:true },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">المدفوعات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">متابعة وإدارة مدفوعات الطلبات</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1A2744] text-white rounded-xl text-sm font-medium hover:bg-[#253563] transition-colors">
          <Download size={14} />
          تصدير التقرير
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statsData.map(s => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-4">
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-2", s.color.split(" ")[0])}>
              {s.icon}
            </div>
            <p className="text-xl font-bold">{(s as any).isCount ? s.value : fmt(s.value as number)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Table */}
        <div className="xl:col-span-2 space-y-3">
          {/* Filters */}
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-40">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                className="w-full bg-muted border border-border rounded-xl pr-9 pl-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
                placeholder="رقم التتبع أو اسم العميل..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as PaymentStatus | "all")}
            >
              <option value="all">كل الحالات</option>
              {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map(s =>
                <option key={s} value={s}>{PAYMENT_STATUS_LABELS[s]}</option>
              )}
            </select>
            <select
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
              value={methodFilter}
              onChange={e => setMethodFilter(e.target.value as PaymentMethod | "all")}
            >
              <option value="all">كل وسائل الدفع</option>
              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(m =>
                <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>
              )}
            </select>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">رقم التتبع</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">العميل</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">المبلغ</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">وسيلة الدفع</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">حالة الدفع</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map(order => (
                    <tr
                      key={order.id}
                      className={cn(
                        "hover:bg-muted/30 transition-colors cursor-pointer",
                        selectedOrder === order.id && "bg-[#E8A020]/5"
                      )}
                      onClick={() => setSelectedOrder(order.id === selectedOrder ? null : order.id)}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1A2744]">{order.trackingCode}</td>
                      <td className="py-3 px-4 text-sm font-medium">{order.customerName}</td>
                      <td className="py-3 px-4 font-bold text-[#1A2744]">
                        {order.payment?.amount ? fmt(order.payment.amount) : "—"}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {order.payment?.method ? PAYMENT_METHOD_LABELS[order.payment.method] : "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn("inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border", PAYMENT_STATUS_COLORS[order.payment!.status])}>
                          {PAYMENT_ICONS[order.payment!.status]}
                          {PAYMENT_STATUS_LABELS[order.payment!.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={e => { e.stopPropagation(); setSelectedOrder(order.id); }}
                          className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
                        >
                          <Eye size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="py-10 text-center text-muted-foreground text-sm">لا توجد مدفوعات مطابقة</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div>
          {selected ? (
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4 sticky top-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base">تفاصيل الدفع</h3>
                <button onClick={() => setSelectedOrder(null)} className="text-muted-foreground hover:text-foreground"><XCircle size={16}/></button>
              </div>

              {/* Status badge */}
              <span className={cn(
                "inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full font-bold border",
                PAYMENT_STATUS_COLORS[selected.payment!.status]
              )}>
                {PAYMENT_ICONS[selected.payment!.status]}
                {PAYMENT_STATUS_LABELS[selected.payment!.status]}
              </span>

              {/* Info grid */}
              <div className="space-y-3">
                {[
                  { label: "رقم التتبع",    value: selected.trackingCode },
                  { label: "العميل",         value: selected.customerName },
                  { label: "الوكيل",         value: selected.driverName ?? "—" },
                  { label: "المبلغ الكلي",   value: selected.payment?.amount ? fmt(selected.payment.amount) : "—" },
                  { label: "عمولة المنصة (6.5%)", value: selected.payment?.commission ? fmt(selected.payment.commission) : "—" },
                  { label: "صافي الوكيل",   value: selected.payment?.netAmount ? fmt(selected.payment.netAmount) : "—" },
                  { label: "وسيلة الدفع",   value: selected.payment?.method ? PAYMENT_METHOD_LABELS[selected.payment.method] : "—" },
                  { label: "رقم العملية",    value: selected.payment?.transactionId ?? "—" },
                  { label: "تاريخ الدفع",    value: selected.payment?.paidAt ? fmtDate(selected.payment.paidAt) : "—" },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-xs text-muted-foreground">{row.label}</span>
                    <span className="text-sm font-semibold">{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              {selected.payment?.status === "under_review" && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => logActivity("payment_confirm", `تأكيد دفع ${selected.trackingCode}`, selected.trackingCode)}
                    className="flex-1 bg-emerald-600 text-white rounded-xl py-2.5 text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={14} />
                    قبول الدفع
                  </button>
                  <button
                    onClick={() => logActivity("payment_reject", `رفض دفع ${selected.trackingCode}`, selected.trackingCode)}
                    className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle size={14} />
                    رفض الدفع
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
              <DollarSign size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">اختر طلباً لعرض تفاصيل الدفع</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
