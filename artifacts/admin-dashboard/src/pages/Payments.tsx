import { useState, useMemo } from "react";
import { DollarSign, Search, CheckCircle, XCircle, Clock, AlertCircle, Eye, Download, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetPayments, useGetOrders, useGetCustomers, useUpdatePayment } from "@workspace/api-client-react";
import {
  PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS,
  PAYMENT_METHOD_LABELS, PaymentStatus, PaymentMethod,
} from "@/data/mockData";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const PAYMENT_ICONS: Record<string, React.ReactNode> = {
  paid:         <CheckCircle size={14} className="text-emerald-500" />,
  pending:      <Clock       size={14} className="text-yellow-500"  />,
  under_review: <AlertCircle size={14} className="text-orange-500"  />,
  rejected:     <XCircle     size={14} className="text-red-500"     />,
};

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-YE") + " ر.ي";
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("ar-YE", { year: "numeric", month: "short", day: "numeric" });
}

export default function Payments() {
  const { logActivity } = useAuth();
  const queryClient = useQueryClient();
  const { data: payments = [], isLoading: paymentsLoading } = useGetPayments();
  const { data: orders = [], isLoading: ordersLoading } = useGetOrders();
  const { data: customers = [], isLoading: customersLoading } = useGetCustomers();
  const updatePayment = useUpdatePayment();

  const [search, setSearch]         = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | "all">("all");
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);

  const enrichedPayments = useMemo(() => {
    return payments.map(p => {
      const order = orders.find(o => o.id === p.orderId);
      const customer = order ? customers.find(c => c.id === order.customerId) : null;
      return {
        ...p,
        trackingCode: order?.trackingCode || `طلب (${p.orderId.slice(-4)})`,
        customerName: customer?.name || "عميل",
        agentId: order?.agentId
      };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [payments, orders, customers]);

  const filtered = useMemo(() => enrichedPayments.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.trackingCode.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchMethod = methodFilter === "all" || p.method === methodFilter;
    return matchSearch && matchStatus && matchMethod;
  }), [enrichedPayments, search, statusFilter, methodFilter]);

  const selected = enrichedPayments.find(p => p.id === selectedPaymentId);

  const handleUpdatePayment = (id: string, status: "paid" | "rejected", trackingCode: string) => {
    updatePayment.mutate({ id, data: { status } }, {
      onSuccess: () => {
        logActivity(status === "paid" ? "payment_confirm" : "payment_reject", `${status === "paid" ? "تأكيد" : "رفض"} دفع ${trackingCode}`, trackingCode);
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      }
    });
  };

  const statsData = [
    { label: "إجمالي المدفوع",      value: payments.filter(p => p.status === "paid").reduce((s,p) => s+(p.amount??0),0), color:"bg-emerald-50 text-emerald-700", icon:<CheckCircle size={18} className="text-emerald-500"/> },
    { label: "بانتظار الدفع",       value: payments.filter(p => p.status === "pending").length,      color:"bg-yellow-50 text-yellow-700",  icon:<Clock size={18} className="text-yellow-500"/>     , isCount:true },
    { label: "قيد المراجعة",        value: payments.filter(p => p.status === "under_review").length, color:"bg-orange-50 text-orange-700",  icon:<AlertCircle size={18} className="text-orange-500"/>, isCount:true },
    { label: "مدفوعات مرفوضة",      value: payments.filter(p => p.status === "rejected").length,     color:"bg-red-50 text-red-700",        icon:<XCircle size={18} className="text-red-500"/>      , isCount:true },
  ];

  if (paymentsLoading || ordersLoading || customersLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A2744]" />
      </div>
    );
  }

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
                  {filtered.map(p => (
                    <tr
                      key={p.id}
                      className={cn(
                        "hover:bg-muted/30 transition-colors cursor-pointer",
                        selectedPaymentId === p.id && "bg-[#E8A020]/5"
                      )}
                      onClick={() => setSelectedPaymentId(p.id === selectedPaymentId ? null : p.id)}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1A2744]">{p.trackingCode}</td>
                      <td className="py-3 px-4 text-sm font-medium">{p.customerName}</td>
                      <td className="py-3 px-4 font-bold text-[#1A2744]">
                        {p.amount ? fmt(p.amount) : "—"}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {p.method ? PAYMENT_METHOD_LABELS[p.method as keyof typeof PAYMENT_METHOD_LABELS] || p.method : "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn("inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border", PAYMENT_STATUS_COLORS[p.status as keyof typeof PAYMENT_STATUS_COLORS])}>
                          {PAYMENT_ICONS[p.status]}
                          {PAYMENT_STATUS_LABELS[p.status as keyof typeof PAYMENT_STATUS_LABELS] || p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={e => { e.stopPropagation(); setSelectedPaymentId(p.id); }}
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
                <button onClick={() => setSelectedPaymentId(null)} className="text-muted-foreground hover:text-foreground"><XCircle size={16}/></button>
              </div>

              {/* Status badge */}
              <span className={cn(
                "inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full font-bold border",
                PAYMENT_STATUS_COLORS[selected.status as keyof typeof PAYMENT_STATUS_COLORS]
              )}>
                {PAYMENT_ICONS[selected.status]}
                {PAYMENT_STATUS_LABELS[selected.status as keyof typeof PAYMENT_STATUS_LABELS] || selected.status}
              </span>

              {/* Info grid */}
              <div className="space-y-3">
                {[
                  { label: "رقم التتبع",    value: selected.trackingCode },
                  { label: "العميل",         value: selected.customerName },
                  { label: "رقم الوكيل",     value: selected.agentId ? selected.agentId.slice(-6) : "—" },
                  { label: "المبلغ الكلي",   value: selected.amount ? fmt(selected.amount) : "—" },
                  { label: "عمولة المنصة", value: selected.commission ? fmt(selected.commission) : "—" },
                  { label: "صافي الوكيل",   value: selected.netAmount ? fmt(selected.netAmount) : "—" },
                  { label: "وسيلة الدفع",   value: selected.method ? PAYMENT_METHOD_LABELS[selected.method as keyof typeof PAYMENT_METHOD_LABELS] || selected.method : "—" },
                  { label: "رقم العملية",    value: selected.transactionId ?? "—" },
                  { label: "تاريخ الدفع",    value: selected.paidAt ? fmtDate(selected.paidAt) : "—" },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-xs text-muted-foreground">{row.label}</span>
                    <span className="text-sm font-semibold">{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              {selected.status === "under_review" && (
                <div className="flex gap-2 pt-2">
                  <button
                    disabled={updatePayment.isPending}
                    onClick={() => handleUpdatePayment(selected.id, "paid", selected.trackingCode)}
                    className="flex-1 bg-emerald-600 text-white rounded-xl py-2.5 text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <CheckCircle size={14} />
                    قبول الدفع
                  </button>
                  <button
                    disabled={updatePayment.isPending}
                    onClick={() => handleUpdatePayment(selected.id, "rejected", selected.trackingCode)}
                    className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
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
              <p className="text-sm">اختر مدفوعات لعرض التفاصيل</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
