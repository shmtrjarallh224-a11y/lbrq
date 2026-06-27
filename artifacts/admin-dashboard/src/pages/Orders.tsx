import { useState, useMemo } from "react";
import {
  Search, Package, CheckCircle, XCircle, Clock, AlertCircle,
  Eye, X, MapPin, User, Truck, DollarSign, Calendar,
} from "lucide-react";
import {
  ORDERS, STATUS_LABELS, STATUS_COLORS, OrderStatus, OrderType,
  PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS, PAYMENT_METHOD_LABELS,
  Order,
} from "@/data/mockData";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const ALL_STATUSES: OrderStatus[] = [
  "pending_driver","driver_accepted","price_pending","payment_pending",
  "confirmed","packed","in_transit","approaching","arriving",
  "on_the_way","destination_reached","delivered","cancelled",
];

const PAYMENT_ICONS = {
  paid:         <CheckCircle size={12} className="text-emerald-500" />,
  pending:      <Clock       size={12} className="text-yellow-500"  />,
  under_review: <AlertCircle size={12} className="text-orange-500"  />,
  rejected:     <XCircle     size={12} className="text-red-500"     />,
};

function fmt(n: number) { return n.toLocaleString("ar-YE") + " ر.ي"; }

function fmtDate(s: string) {
  return new Date(s).toLocaleDateString("ar-YE", { year:"numeric", month:"short", day:"numeric" });
}

// ─── Order Detail Panel ───────────────────────────────────────────────────────

function OrderDetail({ order, onClose }: { order: Order; onClose: () => void }) {
  const { logActivity } = useAuth();

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-5 sticky top-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono font-bold text-[#1A2744]">{order.trackingCode}</p>
          <span className={cn("inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium mt-1.5", STATUS_COLORS[order.status])}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
          <X size={16}/>
        </button>
      </div>

      {/* Route */}
      <div className="bg-muted/50 rounded-xl p-3">
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={13} className="text-[#E8A020]"/>
          <span className="text-xs font-semibold text-muted-foreground">المسار</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span>{order.from}</span>
          <span className="text-muted-foreground">←</span>
          <span>{order.to}</span>
        </div>
        {order.distanceKm && (
          <p className="text-xs text-muted-foreground mt-1">{order.distanceKm} كم • {order.type === "parcel" ? "طرد" : "نقلة كاملة"}</p>
        )}
      </div>

      {/* Order info */}
      <div className="space-y-2.5">
        <SectionTitle icon={<User size={13}/>} title="العميل" />
        <InfoRow label="الاسم"        value={order.customerName}  />
        {order.recipientName && <InfoRow label="المستلم"     value={order.recipientName}  />}
        {order.recipientPhone && <InfoRow label="جوال المستلم" value={order.recipientPhone} />}
        <InfoRow label="تاريخ الطلب" value={fmtDate(order.createdAt)} />
        {order.cargoDescription && <InfoRow label="المحتوى"  value={order.cargoDescription} />}
        {order.weight && <InfoRow label="الوزن" value={order.weight + " كغ"} />}
      </div>

      {/* Agent info */}
      {order.driverName && (
        <div className="space-y-2.5">
          <SectionTitle icon={<Truck size={13}/>} title="الوكيل" />
          <InfoRow label="اسم الوكيل" value={order.driverName} />
        </div>
      )}

      {/* Payment info */}
      <div className="space-y-2.5">
        <SectionTitle icon={<DollarSign size={13}/>} title="معلومات الدفع" />
        {order.payment ? (
          <>
            {/* Payment status */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">حالة الدفع</span>
              <span className={cn("inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold border", PAYMENT_STATUS_COLORS[order.payment.status])}>
                {PAYMENT_ICONS[order.payment.status]}
                {PAYMENT_STATUS_LABELS[order.payment.status]}
              </span>
            </div>
            {order.payment.method && <InfoRow label="وسيلة الدفع" value={PAYMENT_METHOD_LABELS[order.payment.method]} />}
            {order.payment.transactionId && <InfoRow label="رقم العملية" value={order.payment.transactionId} mono />}
            {order.payment.amount != null && <InfoRow label="المبلغ الكلي" value={fmt(order.payment.amount)} bold />}
            {order.payment.commission != null && (
              <InfoRow label="عمولة البرق (6.5%)" value={fmt(order.payment.commission)} color="text-amber-700" />
            )}
            {order.payment.netAmount != null && (
              <InfoRow label="صافي الوكيل" value={fmt(order.payment.netAmount)} color="text-emerald-700" bold />
            )}
            {order.payment.paidAt && <InfoRow label="تاريخ الدفع" value={fmtDate(order.payment.paidAt)} />}

            {/* Review actions */}
            {order.payment.status === "under_review" && (
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => logActivity("payment_confirm", `قبول دفع ${order.trackingCode}`, order.trackingCode)}
                  className="flex-1 bg-emerald-600 text-white rounded-xl py-2 text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1"
                >
                  <CheckCircle size={12}/>قبول الدفع
                </button>
                <button
                  onClick={() => logActivity("payment_reject", `رفض دفع ${order.trackingCode}`, order.trackingCode)}
                  className="flex-1 bg-red-600 text-white rounded-xl py-2 text-xs font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-1"
                >
                  <XCircle size={12}/>رفض الدفع
                </button>
              </div>
            )}

            {order.payment.status === "pending" && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs text-yellow-700 flex items-start gap-2">
                <Clock size={12} className="shrink-0 mt-0.5"/>
                العميل لم يُتمّ عملية الدفع بعد. بانتظار الإيصال.
              </div>
            )}
          </>
        ) : (
          <div className="text-xs text-muted-foreground py-2 text-center bg-muted rounded-xl">
            {["pending_driver","driver_accepted"].includes(order.status)
              ? "لم يتم تحديد السعر بعد"
              : "لا توجد معلومات دفع"}
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="space-y-2.5">
        <SectionTitle icon={<Calendar size={13}/>} title="دورة الطلب" />
        <div className="space-y-1">
          {[
            { status:"pending_driver",    label:"تم إنشاء الطلب"       },
            { status:"driver_accepted",   label:"قبل الوكيل الطلب"     },
            { status:"price_pending",     label:"إرسال التسعيرة"        },
            { status:"payment_pending",   label:"بانتظار الدفع"         },
            { status:"confirmed",         label:"تأكيد الدفع"           },
            { status:"in_transit",        label:"بدأ الشحن"            },
            { status:"delivered",         label:"تم التسليم"           },
          ].map(step => {
            const completed = isCompleted(order.status, step.status as OrderStatus);
            const current   = order.status === step.status;
            return (
              <div key={step.status} className="flex items-center gap-2.5">
                <div className={cn("w-4 h-4 rounded-full flex items-center justify-center shrink-0",
                  completed ? "bg-emerald-500" : current ? "bg-[#E8A020]" : "bg-muted border-2 border-border"
                )}>
                  {completed && <CheckCircle size={10} className="text-white"/>}
                  {current && <span className="w-1.5 h-1.5 rounded-full bg-white"/>}
                </div>
                <span className={cn("text-xs", completed || current ? "text-foreground font-medium" : "text-muted-foreground")}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const STATUS_ORDER: OrderStatus[] = [
  "pending_driver","driver_accepted","price_pending","payment_pending",
  "confirmed","packed","in_transit","approaching","arriving","on_the_way",
  "destination_reached","delivered",
];

function isCompleted(current: OrderStatus, check: OrderStatus): boolean {
  if (current === "cancelled") return false;
  const ci = STATUS_ORDER.indexOf(current);
  const si = STATUS_ORDER.indexOf(check);
  return si >= 0 && ci > si;
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-1.5 pb-1.5 border-b border-border">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{title}</span>
    </div>
  );
}

function InfoRow({ label, value, mono, bold, color }: { label: string; value: string; mono?: boolean; bold?: boolean; color?: string }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <span className="text-xs text-muted-foreground shrink-0">{label}</span>
      <span className={cn("text-xs text-right", mono && "font-mono", bold && "font-bold", color ?? "text-foreground")}>
        {value}
      </span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Orders() {
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [typeFilter, setTypeFilter]   = useState<OrderType | "all">("all");
  const [payFilter, setPayFilter]     = useState<string>("all");
  const [page, setPage]               = useState(1);
  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const PER_PAGE = 12;

  const filtered = useMemo(() => ORDERS.filter(o => {
    const q = search.toLowerCase();
    const matchSearch = !q || o.trackingCode.toLowerCase().includes(q) || o.customerName.includes(q) || o.from.includes(q) || o.to.includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchType   = typeFilter === "all" || o.type === typeFilter;
    const matchPay    = payFilter === "all" || o.payment?.status === payFilter || (payFilter === "no_payment" && !o.payment);
    return matchSearch && matchStatus && matchType && matchPay;
  }), [search, statusFilter, typeFilter, payFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const selectedOrder = ORDERS.find(o => o.id === selectedId);

  // Stats
  const stats = [
    { label:"إجمالي الطلبات",  value: ORDERS.length,                                              color:"text-[#1A2744]"   },
    { label:"نشطة",            value: ORDERS.filter(o => !["delivered","cancelled"].includes(o.status)).length, color:"text-blue-600" },
    { label:"مكتملة",          value: ORDERS.filter(o => o.status === "delivered").length,         color:"text-emerald-600" },
    { label:"دفع قيد المراجعة",value: ORDERS.filter(o => o.payment?.status === "under_review").length, color:"text-orange-600" },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">إدارة الطلبات</h1>
        <p className="text-sm text-muted-foreground mt-0.5">متابعة ومراجعة جميع الطلبات والشحنات</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl px-4 py-3 text-center">
            <p className={cn("text-2xl font-black", s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className={cn("grid gap-5", selectedOrder ? "xl:grid-cols-3" : "grid-cols-1")}>
        <div className={cn("space-y-3", selectedOrder ? "xl:col-span-2" : "col-span-1")}>
          {/* Filters */}
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap gap-2.5">
            <div className="relative flex-1 min-w-40">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="رقم التتبع، العميل، المحافظة..."
                className="w-full bg-muted border border-border rounded-xl pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value as any); setPage(1); }}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
            >
              <option value="all">كل الحالات</option>
              {ALL_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            <select
              value={typeFilter}
              onChange={e => { setTypeFilter(e.target.value as any); setPage(1); }}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
            >
              <option value="all">كل الأنواع</option>
              <option value="parcel">طرود</option>
              <option value="transport">نقليات</option>
            </select>
            <select
              value={payFilter}
              onChange={e => { setPayFilter(e.target.value); setPage(1); }}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
            >
              <option value="all">كل حالات الدفع</option>
              <option value="paid">مدفوع</option>
              <option value="pending">بانتظار الدفع</option>
              <option value="under_review">قيد المراجعة</option>
              <option value="rejected">مرفوض</option>
              <option value="no_payment">بدون دفع</option>
            </select>
            <span className="text-xs text-muted-foreground font-medium self-center">{filtered.length} نتيجة</span>
          </div>

          {/* Table */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">رقم التتبع</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">العميل</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">المسار</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">حالة الطلب</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">حالة الدفع</th>
                    <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">المبلغ</th>
                    <th className="py-3 px-4"/>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paged.map(order => (
                    <tr
                      key={order.id}
                      className={cn(
                        "hover:bg-muted/30 transition-colors cursor-pointer",
                        selectedId === order.id && "bg-[#E8A020]/5"
                      )}
                      onClick={() => setSelectedId(order.id === selectedId ? null : order.id)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-6 h-6 rounded-lg flex items-center justify-center shrink-0",
                            order.type === "parcel" ? "bg-blue-50" : "bg-purple-50"
                          )}>
                            {order.type === "parcel"
                              ? <Package size={12} className="text-blue-600"/>
                              : <Truck size={12} className="text-purple-600"/>}
                          </div>
                          <span className="font-mono font-semibold text-xs text-[#1A2744]">{order.trackingCode}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-xs whitespace-nowrap">{order.customerName}</td>
                      <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">
                        {order.from} ← {order.to}
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_COLORS[order.status])}>
                          {STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {order.payment ? (
                          <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium border", PAYMENT_STATUS_COLORS[order.payment.status])}>
                            {PAYMENT_ICONS[order.payment.status]}
                            {PAYMENT_STATUS_LABELS[order.payment.status]}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-[#1A2744]">
                        {order.payment?.amount ? fmt(order.payment.amount) : order.price ? fmt(order.price) : "—"}
                      </td>
                      <td className="py-3 px-4 text-left">
                        <button
                          onClick={e => { e.stopPropagation(); setSelectedId(order.id === selectedId ? null : order.id); }}
                          className="p-1.5 rounded-lg bg-muted hover:bg-muted/70 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Eye size={13}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {paged.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-muted-foreground text-sm">
                        لا توجد طلبات مطابقة للمعايير المحددة
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <p className="text-xs text-muted-foreground">صفحة {page} من {totalPages}</p>
                <div className="flex gap-1">
                  <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-40">السابق</button>
                  {Array.from({length:Math.min(5,totalPages)},(_,i)=>{
                    const p = Math.max(1,Math.min(page-2,totalPages-4))+i;
                    return <button key={p} onClick={()=>setPage(p)} className={cn("px-3 py-1.5 text-xs rounded-lg transition-colors", p===page?"bg-[#1A2744] text-white":"bg-muted hover:bg-muted/70")}>{p}</button>;
                  })}
                  <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/70 disabled:opacity-40">التالي</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Side panel */}
        {selectedOrder && (
          <div className="xl:col-span-1">
            <OrderDetail order={selectedOrder} onClose={() => setSelectedId(null)} />
          </div>
        )}
      </div>
    </div>
  );
}
