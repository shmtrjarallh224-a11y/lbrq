import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { TrendingUp, TrendingDown, Package, Users, Truck, DollarSign, Clock, CheckCircle } from "lucide-react";
import {
  STATS, MONTHLY_ORDERS, GOVERNORATE_REVENUE,
  ORDER_TYPE_DATA, RECENT_ACTIVITY, ORDERS, STATUS_LABELS, STATUS_COLORS
} from "@/data/mockData";
import { cn } from "@/lib/utils";

const PIE_COLORS = ["#1A2744", "#E8A020"];

function StatCard({
  label, value, icon: Icon, sub, positive = true, color = "navy"
}: {
  label: string; value: string | number; icon: any; sub?: string; positive?: boolean; color?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex items-start gap-4">
      <div
        className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
          color === "gold" ? "bg-amber-50" : color === "green" ? "bg-emerald-50" : color === "red" ? "bg-red-50" : "bg-[#1A2744]/10"
        )}
      >
        <Icon size={22} className={cn(
          color === "gold" ? "text-[#E8A020]" : color === "green" ? "text-emerald-600" : color === "red" ? "text-red-600" : "text-[#1A2744]"
        )} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
        {sub && (
          <div className="flex items-center gap-1 mt-1.5">
            {positive ? <TrendingUp size={12} className="text-emerald-500" /> : <TrendingDown size={12} className="text-red-500" />}
            <span className={cn("text-xs font-medium", positive ? "text-emerald-600" : "text-red-600")}>{sub}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const recentOrders = ORDERS.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground text-sm mt-1">نظرة عامة على أداء منصة واصِل</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="إجمالي الإيرادات"
          value={`${(STATS.totalRevenue / 1000).toFixed(0)}k ر.ي`}
          icon={DollarSign}
          sub="+18% هذا الشهر"
          color="gold"
        />
        <StatCard
          label="إجمالي الطلبات"
          value={STATS.totalOrders}
          icon={Package}
          sub="+12 هذا الأسبوع"
          color="navy"
        />
        <StatCard
          label="الطلبات المكتملة"
          value={STATS.deliveredOrders}
          icon={CheckCircle}
          sub={`${Math.round(STATS.deliveredOrders / STATS.totalOrders * 100)}% معدل إتمام`}
          color="green"
        />
        <StatCard
          label="طلبات نشطة"
          value={STATS.activeOrders}
          icon={Clock}
          sub="تحتاج متابعة"
          positive={false}
          color="red"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="العملاء المسجلين" value={STATS.totalCustomers} icon={Users} sub="+3 هذا الأسبوع" color="navy" />
        <StatCard label="الوكلاء النشطون" value={STATS.totalAgents} icon={Truck} sub={`${STATS.verifiedAgents} موثق`} color="gold" />
        <StatCard label="بانتظار التوثيق" value={STATS.pendingAgents} icon={Truck} sub="وكلاء جدد" positive={false} color="red" />
        <StatCard label="الملغى" value={STATS.cancelledOrders} icon={Package} sub="تحليل الأسباب" positive={false} color="red" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Orders + Revenue */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">الطلبات والإيرادات الشهرية</h2>
            <span className="text-xs bg-[#1A2744]/10 text-[#1A2744] px-2 py-1 rounded-full font-medium">آخر 6 أشهر</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_ORDERS} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: "Cairo" }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(v: any, name: string) =>
                  name === "revenue" ? [`${Number(v).toLocaleString()} ر.ي`, "الإيرادات"] : [v, "الطلبات"]
                }
                contentStyle={{ fontFamily: "Cairo", fontSize: 12, direction: "rtl" }}
              />
              <Bar dataKey="orders" fill="#1A2744" radius={[6, 6, 0, 0]} name="orders" />
              <Bar dataKey="revenue" fill="#E8A020" radius={[6, 6, 0, 0]} name="revenue" hide />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="w-3 h-3 rounded-sm bg-[#1A2744]" />الطلبات
            </span>
          </div>
        </div>

        {/* Pie chart */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-bold text-base mb-4">نوع الطلبات</h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={ORDER_TYPE_DATA}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {ORDER_TYPE_DATA.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {ORDER_TYPE_DATA.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  {item.name}
                </span>
                <span className="font-bold text-sm">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue by Governorate */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-bold text-base mb-4">الإيرادات حسب المحافظة</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={GOVERNORATE_REVENUE} layout="vertical" margin={{ top: 0, right: 30, left: 80, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fontFamily: "Cairo" }} />
            <Tooltip formatter={(v: any) => [`${Number(v).toLocaleString()} ر.ي`, "الإيرادات"]} contentStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
            <Bar dataKey="revenue" fill="#E8A020" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">آخر الطلبات</h2>
            <a href="/orders" className="text-xs text-[#E8A020] font-semibold hover:underline">عرض الكل</a>
          </div>
          <div className="space-y-3">
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                <div className="w-8 h-8 rounded-lg bg-[#1A2744]/10 flex items-center justify-center shrink-0">
                  <Package size={14} className="text-[#1A2744]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{order.trackingCode}</p>
                  <p className="text-xs text-muted-foreground">{order.from} → {order.to}</p>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_COLORS[order.status])}>
                  {STATUS_LABELS[order.status]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Activity */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">النشاط الحي</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs text-emerald-600 font-medium">مباشر</span>
            </div>
          </div>
          <div className="space-y-3">
            {RECENT_ACTIVITY.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <span className="text-lg">{activity.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{activity.text}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
