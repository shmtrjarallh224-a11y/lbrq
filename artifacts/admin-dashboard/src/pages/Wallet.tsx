import { useState } from "react";
import { Wallet as WalletIcon, TrendingUp, ArrowDownLeft, Download, Filter } from "lucide-react";
import { WALLET_BALANCE, WALLET_TRANSACTIONS, STATS, PAYMENT_METHOD_LABELS, COMMISSION_RATE } from "@/data/mockData";
import { cn } from "@/lib/utils";

function fmt(n: number) {
  return n.toLocaleString("ar-YE") + " ر.ي";
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-YE", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function Wallet() {
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  const sorted = [...WALLET_TRANSACTIONS].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const paginated = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(sorted.length / PER_PAGE);

  const methodTotals = WALLET_TRANSACTIONS.reduce((acc, t) => {
    acc[t.method] = (acc[t.method] ?? 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const topMethod = Object.entries(methodTotals).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">محفظة البرق</h1>
          <p className="text-sm text-muted-foreground mt-0.5">إجمالي العمولات المحصّلة من المنصة</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1A2744] text-white rounded-xl text-sm font-medium hover:bg-[#253563] transition-colors">
          <Download size={14} />
          تصدير الكشف
        </button>
      </div>

      {/* Balance card */}
      <div className="bg-gradient-to-br from-[#1A2744] to-[#253563] rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#E8A020]/10 rounded-full translate-x-1/4 translate-y-1/4" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <WalletIcon size={18} className="text-[#E8A020]" />
            <span className="text-sm text-white/60">رصيد المحفظة الإجمالي</span>
          </div>
          <p className="text-4xl font-black text-white">{fmt(WALLET_BALANCE)}</p>
          <p className="text-sm text-white/50 mt-1">من {WALLET_TRANSACTIONS.length} معاملة</p>

          <div className="flex gap-6 mt-5 pt-5 border-t border-white/10">
            <div>
              <p className="text-xs text-white/50 mb-0.5">معدل العمولة</p>
              <p className="font-bold text-[#E8A020] text-lg">{(COMMISSION_RATE * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-0.5">طلبات مدفوعة</p>
              <p className="font-bold text-white text-lg">{STATS.deliveredOrders}</p>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-0.5">أعلى وسيلة دفع</p>
              <p className="font-bold text-white text-lg">
                {topMethod ? (PAYMENT_METHOD_LABELS as any)[topMethod[0]] : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "عمولة هذا الشهر",    value: WALLET_TRANSACTIONS.filter(t => new Date(t.date).getMonth() === new Date().getMonth()).reduce((s,t)=>s+t.amount,0), color: "text-emerald-600" },
          { label: "متوسط العمولة / طلب", value: Math.round(WALLET_BALANCE / (WALLET_TRANSACTIONS.length || 1)), color: "text-blue-600" },
          { label: "إجمالي صافي الوكلاء", value: WALLET_TRANSACTIONS.reduce((s,t)=>s+t.netAmount,0), color: "text-purple-600" },
          { label: "إجمالي مبيعات المنصة", value: WALLET_TRANSACTIONS.reduce((s,t)=>s+t.netAmount+t.amount,0), color: "text-orange-600" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={14} className={s.color} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            <p className={cn("text-lg font-bold", s.color)}>{fmt(s.value)}</p>
          </div>
        ))}
      </div>

      {/* Transactions */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-bold">سجل المعاملات</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{WALLET_TRANSACTIONS.length} معاملة</span>
        </div>
        <div className="divide-y divide-border">
          {paginated.map(t => (
            <div key={t.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                <ArrowDownLeft size={16} className="text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{t.description}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {(PAYMENT_METHOD_LABELS as any)[t.method]} • {t.agentName}
                </p>
              </div>
              <div className="text-left shrink-0">
                <p className="text-sm font-bold text-emerald-600">+{fmt(t.amount)}</p>
                <p className="text-xs text-muted-foreground">{fmtDate(t.date)}</p>
              </div>
            </div>
          ))}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-3 border-t border-border">
            <button disabled={page===1} onClick={() => setPage(p=>p-1)} className="px-3 py-1.5 text-xs rounded-lg bg-muted disabled:opacity-40">السابق</button>
            <span className="text-xs text-muted-foreground">{page} / {totalPages}</span>
            <button disabled={page===totalPages} onClick={() => setPage(p=>p+1)} className="px-3 py-1.5 text-xs rounded-lg bg-muted disabled:opacity-40">التالي</button>
          </div>
        )}
      </div>
    </div>
  );
}
