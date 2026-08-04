import { useState, useMemo } from "react";
import { Search, Shield, ShieldOff, ShieldCheck, Star, Truck, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetAgents, useUpdateAgent } from "@workspace/api-client-react";
import { VEHICLE_LABELS } from "@/data/mockData";
import { cn } from "@/lib/utils";

type Filter = "all" | "verified" | "pending" | "active" | "suspended";

export default function Agents() {
  const queryClient = useQueryClient();
  const { data: agents = [], isLoading } = useGetAgents();
  const updateAgent = useUpdateAgent();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    return agents.filter(a => {
      const match = !search || a.name.includes(search) || a.phone.includes(search) || a.governorate.includes(search);
      const filt =
        filter === "all" ? true :
        filter === "verified" ? a.verified :
        filter === "pending" ? a.status === "pending" :
        filter === "active" ? a.status === "active" :
        a.status === "suspended";
      return match && filt;
    });
  }, [search, filter, agents]);

  const toggleVerify = (id: string, verified: boolean) => {
    updateAgent.mutate({ id, data: { verified: !verified } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/agents"] })
    });
  };

  const toggleSuspend = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    updateAgent.mutate({ id, data: { status: newStatus as any } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/agents"] })
    });
  };

  const filterBtns: { key: Filter; label: string; count: number; color: string }[] = [
    { key: "all", label: "الكل", count: agents.length, color: "bg-gray-100 text-gray-700" },
    { key: "verified", label: "موثقون", count: agents.filter(a => a.verified).length, color: "bg-emerald-100 text-emerald-700" },
    { key: "pending", label: "قيد التوثيق", count: agents.filter(a => a.status === "pending").length, color: "bg-amber-100 text-amber-800" },
    { key: "active", label: "نشطون", count: agents.filter(a => a.status === "active").length, color: "bg-blue-100 text-blue-700" },
    { key: "suspended", label: "موقوفون", count: agents.filter(a => a.status === "suspended").length, color: "bg-red-100 text-red-700" },
  ];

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
        <h1 className="text-2xl font-bold">إدارة الوكلاء</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{agents.length} وكيل مسجل في المنصة</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الوكلاء", val: agents.length, icon: Truck, color: "text-[#1A2744]", bg: "bg-[#1A2744]/10" },
          { label: "موثقون", val: agents.filter(a => a.verified).length, icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "قيد التوثيق", val: agents.filter(a => a.status === "pending").length, icon: Shield, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "موقوفون", val: agents.filter(a => a.status === "suspended").length, icon: ShieldOff, color: "text-red-600", bg: "bg-red-50" },
        ].map(({ label, val, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", bg)}>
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
            placeholder="اسم الوكيل، الجوال، المحافظة..."
            className="w-full bg-muted border border-border rounded-xl pr-9 pl-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {filterBtns.map(b => (
            <button
              key={b.key}
              onClick={() => setFilter(b.key)}
              className={cn(
                "text-xs px-3 py-2 rounded-xl font-semibold transition-all border",
                filter === b.key ? "ring-2 ring-[#1A2744] border-[#1A2744]" : "border-border",
                b.color
              )}
            >
              {b.label} {b.count > 0 && `(${b.count})`}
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
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الوكيل</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">المحافظة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">المركبة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">التقييم</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الرحلات</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الإيرادات</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(agent => (
                <tr key={agent.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#1A2744] flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {agent.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-sm">{agent.name.split(" ").slice(0, 2).join(" ")}</p>
                          {agent.verified && <ShieldCheck size={13} className="text-emerald-500" />}
                        </div>
                        <p className="text-xs text-muted-foreground">{agent.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">{agent.governorate}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs bg-[#1A2744]/10 text-[#1A2744] px-2 py-0.5 rounded-full font-medium">
                      {VEHICLE_LABELS[agent.vehicleType as keyof typeof VEHICLE_LABELS] || agent.vehicleType}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <Star size={13} className="text-[#E8A020] fill-[#E8A020]" />
                      <span className="font-bold text-sm">{agent.rating}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold">{agent.tripsCount}</td>
                  <td className="py-3 px-4 font-bold text-sm">{(agent.totalEarned / 1000).toFixed(0)}k ر.ي</td>
                  <td className="py-3 px-4">
                    <span className={cn(
                      "text-xs px-2.5 py-1 rounded-full font-semibold",
                      agent.status === "active"
                        ? agent.verified ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                        : agent.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-700"
                    )}>
                      {agent.status === "active"
                        ? agent.verified ? "موثق ✓" : "نشط"
                        : agent.status === "pending"
                        ? "قيد التوثيق"
                        : "موقوف"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        disabled={updateAgent.isPending}
                        onClick={() => toggleVerify(agent.id, agent.verified)}
                        className={cn(
                          "text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all disabled:opacity-50",
                          agent.verified
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        )}
                      >
                        {agent.verified ? "إلغاء التوثيق" : "توثيق"}
                      </button>
                      <button
                        disabled={updateAgent.isPending}
                        onClick={() => toggleSuspend(agent.id, agent.status)}
                        className={cn(
                          "text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all disabled:opacity-50",
                          agent.status === "suspended"
                            ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                      >
                        {agent.status === "suspended" ? "تفعيل" : "إيقاف"}
                      </button>
                    </div>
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
