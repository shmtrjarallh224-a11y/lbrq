import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import { DollarSign, TrendingUp, Package, Percent } from "lucide-react";
import { MONTHLY_ORDERS, GOVERNORATE_REVENUE, ORDERS, AGENTS } from "@/data/mockData";
import { cn } from "@/lib/utils";

const VEHICLE_REVENUE = [
  { name: "قاطرة", revenue: 198000, trips: 28 },
  { name: "شاحنة كبيرة", revenue: 142000, trips: 22 },
  { name: "شاحنة متوسطة", revenue: 87000, trips: 18 },
  { name: "ديانة", revenue: 43000, trips: 14 },
];

const PIE_COLORS = ["#1A2744", "#E8A020", "#3B82F6", "#10B981"];

const MONTHLY_REVENUE_ONLY = MONTHLY_ORDERS.map(m => ({ ...m, growth: Math.round((Math.random() * 30) - 5) }));

const totalRevenue = ORDERS.filter(o => o.price).reduce((s, o) => s + (o.price ?? 0), 0);
const deliveredCount = ORDERS.filter(o => o.status === "delivered").length;
const avgOrder = deliveredCount ? Math.round(totalRevenue / deliveredCount) : 0;
const completionRate = Math.round(deliveredCount / ORDERS.length * 100);

export default function Revenue() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">تحليل الإيرادات</h1>
        <p className="text-sm text-muted-foreground mt-0.5">نظرة شاملة على الإيرادات والأداء المالي</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الإيرادات", val: `${(totalRevenue / 1000).toFixed(0)}k ر.ي`, icon: DollarSign, color: "text-[#E8A020]", bg: "bg-amber-50", sub: "+18% هذا الشهر" },
          { label: "متوسط قيمة الطلب", val: `${avgOrder.toLocaleString()} ر.ي`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", sub: "لكل طلب مكتمل" },
          { label: "الطلبات المكتملة", val: deliveredCount, icon: Package, color: "text-[#1A2744]", bg: "bg-[#1A2744]/10", sub: `${completionRate}% معدل إتمام` },
          { label: "نسبة الإتمام", val: `${completionRate}%`, icon: Percent, color: "text-blue-600", bg: "bg-blue-50", sub: "بعد استبعاد الملغى" },
        ].map(({ label, val, icon: Icon, color, bg, sub }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-5">
            <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-3", bg)}>
              <Icon size={20} className={color} />
            </div>
            <p className="text-2xl font-bold">{val}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Monthly Revenue Line Chart */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">الإيرادات الشهرية (ريال يمني)</h2>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">نمو مستمر</span>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={MONTHLY_REVENUE_ONLY} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fontFamily: "Cairo" }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(v: any) => [`${Number(v).toLocaleString()} ر.ي`, "الإيرادات"]}
              contentStyle={{ fontFamily: "Cairo", fontSize: 12, direction: "rtl" }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#E8A020"
              strokeWidth={3}
              dot={{ r: 5, fill: "#E8A020", stroke: "#fff", strokeWidth: 2 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Two charts side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* By Governorate */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-bold text-base mb-4">الإيرادات حسب المحافظة</h2>
          <div className="space-y-3">
            {GOVERNORATE_REVENUE.map((item, i) => {
              const max = GOVERNORATE_REVENUE[0].revenue;
              const pct = Math.round(item.revenue / max * 100);
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">{item.orders} طلب</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{(item.revenue / 1000).toFixed(0)}k ر.ي</span>
                      <span className="text-sm font-semibold text-foreground">{item.name}</span>
                    </div>
                  </div>
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: i === 0 ? "#E8A020" : "#1A2744", opacity: 1 - i * 0.1 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* By Vehicle Type */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-bold text-base mb-4">الإيرادات حسب نوع المركبة</h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={VEHICLE_REVENUE}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="revenue"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {VEHICLE_REVENUE.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: any) => [`${Number(v).toLocaleString()} ر.ي`, "الإيرادات"]} contentStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {VEHICLE_REVENUE.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                <span className="text-xs text-muted-foreground truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Agents Revenue */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-bold text-base mb-4">أعلى الوكلاء إيرادات</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="text-right pb-3 font-semibold text-muted-foreground">#</th>
                <th className="text-right pb-3 font-semibold text-muted-foreground">الوكيل</th>
                <th className="text-right pb-3 font-semibold text-muted-foreground">المحافظة</th>
                <th className="text-right pb-3 font-semibold text-muted-foreground">الرحلات</th>
                <th className="text-right pb-3 font-semibold text-muted-foreground">الإيرادات</th>
              </tr>
            </thead>
            <tbody>
              {[...AGENTS].sort((a, b) => b.totalEarned - a.totalEarned).slice(0, 5).map((agent, i) => (
                <tr key={agent.id} className="border-b border-border last:border-0">
                  <td className="py-3">
                    <span className={cn(
                      "w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold",
                      i === 0 ? "bg-[#E8A020] text-[#1A2744]" : "bg-muted text-muted-foreground"
                    )}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#1A2744] flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {agent.name.charAt(0)}
                      </div>
                      <span className="font-semibold">{agent.name.split(" ").slice(0, 2).join(" ")}</span>
                    </div>
                  </td>
                  <td className="py-3 text-muted-foreground">{agent.governorate}</td>
                  <td className="py-3 font-semibold">{agent.tripsCount}</td>
                  <td className="py-3 font-bold text-[#1A2744]">{agent.totalEarned.toLocaleString()} ر.ي</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
