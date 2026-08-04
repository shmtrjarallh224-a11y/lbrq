import { useState, useMemo } from "react";
import { Search, Users, UserCheck, ShoppingBag, Loader2 } from "lucide-react";
import { useGetCustomers, useUpdateCustomer } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function Customers() {
  const queryClient = useQueryClient();
  const { data: customers = [], isLoading } = useGetCustomers();
  const updateCustomer = useUpdateCustomer();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "suspended">("all");

  const filtered = useMemo(() => {
    return customers.filter(c => {
      const match = !search || c.name.includes(search) || c.phone.includes(search) || c.governorate.includes(search);
      const filt = filter === "all" ? true : c.status === filter;
      return match && filt;
    });
  }, [search, filter, customers]);

  const toggleStatus = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    updateCustomer.mutate({ id, data: { status: newStatus as any } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A2744]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">إدارة العملاء</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{customers.length} عميل مسجل</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "إجمالي العملاء", val: customers.length, icon: Users, color: "text-[#1A2744]", bg: "bg-[#1A2744]/10" },
          { label: "عملاء نشطون", val: customers.filter(c => c.status === "active").length, icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "إجمالي الإنفاق", val: `${(customers.reduce((s, c) => s + c.totalSpent, 0) / 1000).toFixed(0)}k ر.ي`, icon: ShoppingBag, color: "text-[#E8A020]", bg: "bg-amber-50" },
        ].map(({ label, val, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
            <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", bg)}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-xl font-bold">{val}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="اسم العميل، الجوال، المحافظة..."
            className="w-full bg-muted border border-border rounded-xl pr-9 pl-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
          />
        </div>
        <div className="flex gap-2">
          {(["all","active","suspended"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "text-xs px-3 py-2 rounded-xl font-semibold border transition-all",
                filter === f ? "bg-[#1A2744] text-white border-[#1A2744]" : "bg-muted border-border text-muted-foreground hover:bg-muted/80"
              )}
            >
              {f === "all" ? "الكل" : f === "active" ? "نشطون" : "موقوفون"}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 border-b border-border">
              <tr>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">العميل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">المحافظة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الجوال</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الطلبات</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">إجمالي الإنفاق</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">تاريخ التسجيل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#E8A020] flex items-center justify-center text-[#1A2744] font-bold text-sm shrink-0">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{c.name.split(" ").slice(0, 2).join(" ")}</p>
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">{c.governorate}</td>
                  <td className="py-3 px-4 text-sm font-mono">{c.phone}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-sm bg-[#1A2744]/10 text-[#1A2744] px-2.5 py-0.5 rounded-full">
                      {c.ordersCount}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-sm">{c.totalSpent.toLocaleString()} ر.ي</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString("ar-YE", { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn(
                      "text-xs px-2.5 py-1 rounded-full font-semibold",
                      c.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    )}>
                      {c.status === "active" ? "نشط" : "موقوف"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      disabled={updateCustomer.isPending}
                      onClick={() => toggleStatus(c.id, c.status)}
                      className={cn(
                        "text-xs px-3 py-1.5 rounded-lg font-semibold transition-all disabled:opacity-50",
                        c.status === "active"
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      )}
                    >
                      {c.status === "active" ? "إيقاف" : "تفعيل"}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-muted-foreground">لا توجد نتائج</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
