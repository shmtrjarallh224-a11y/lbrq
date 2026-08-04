import { useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { TrendingUp, TrendingDown, Package, Users, Truck, DollarSign, Clock, CheckCircle, Loader2 } from "lucide-react";
import { useGetStats, useGetOrders, useGetPayments } from "@workspace/api-client-react";
import {
  STATUS_LABELS, STATUS_COLORS, GOVERNORATES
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
  const { data: stats, isLoading: statsLoading, error: statsError } = useGetStats();
  const { data: orders = [], isLoading: ordersLoading, error: ordersError } = useGetOrders();
  const { data: payments = [], error: paymentsError } = useGetPayments();

  const recentOrders = useMemo(() => {
    return [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);
  }, [orders]);

  const { monthlyData, governorateRevenue, orderTypeData, recentActivity } = useMemo(() => {
    // 1. Monthly Data (last 6 months)
    const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    const now = new Date();
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return { month: months[d.getMonth()], monthNum: d.getMonth(), year: d.getFullYear(), orders: 0, revenue: 0 };
    }).reverse();

    orders.forEach(o => {
      const d = new Date(o.createdAt);
      const mData = last6Months.find(m => m.monthNum === d.getMonth() && m.year === d.getFullYear());
      if (mData) {
        mData.orders++;
      }
    });

    payments.forEach(p => {
      if (p.status === "paid" && p.paidAt) {
        const d = new Date(p.paidAt);
        const mData = last6Months.find(m => m.monthNum === d.getMonth() && m.year === d.getFullYear());
        if (mData && p.amount) {
          mData.revenue += p.amount;
        }
      }
    });

    // 2. Governorate Revenue
    const govRevMap: Record<string, number> = {};
    payments.forEach(p => {
      if (p.status === "paid" && p.amount) {
        const order = orders.find(o => o.id === p.orderId);
        if (order && order.toGovernorate) {
          govRevMap[order.toGovernorate] = (govRevMap[order.toGovernorate] || 0) + p.amount;
        }
      }
    });
    const govRev = Object.entries(govRevMap).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue).slice(0, 6);

    // 3. Order Type Data
    const parcels = orders.filter(o => o.type === "parcel").length;
    const transports = orders.filter(o => o.type === "transport").length;
    const orderTypes = [
      { name: "طرود", value: parcels },
      { name: "نقليات كاملة", value: transports }
    ];

    // 4. Recent Activity
    const activity = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8).map(o => {
      const isNew = o.status === "pending_driver";
      return {
        id: o.id,
        text: isNew ? `طلب جديد من ${o.fromGovernorate} إلى ${o.toGovernorate}` : `تحديث طلب ${o.trackingCode} - ${STATUS_LABELS[o.status] || o.status}`,
        time: new Date(o.createdAt).toLocaleDateString("ar-YE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        icon: isNew ? "📦" : "🔄"
      };
    });

    return {
      monthlyData: last6Months,
      governorateRevenue: govRev.length ? govRev : [{ name: "لا يوجد", revenue: 0 }],
      orderTypeData: orderTypes,
      recentActivity: activity
    };
  }, [orders, payments]);

  if (statsLoading || ordersLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A2744]" />
      </div>
    );
  }

  if (statsError || ordersError || paymentsError) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-red-500">
        <p className="text-lg font-semibold">خطأ في تحميل البيانات</p>
        <p className="text-sm text-muted-foreground">
          {statsError ? "تعذّر تحميل إحصائيات لوحة التحكم" :
           ordersError ? "تعذّر تحميل قائمة الطلبات" :
           "تعذّر تحميل بيانات المدفوعات"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-[#1A2744] text-white rounded-lg text-sm hover:bg-[#1A2744]/80 transition-colors"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  const S = stats || {
    totalRevenue: 0, totalOrders: 0, deliveredOrders: 0, activeOrders: 0,
    totalCustomers: 0, totalAgents: 0, verifiedAgents: 0, pendingAgents: 0, cancelledOrders: 0
  };

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground text-sm mt-1">نظرة عامة على أداء منصة البرق</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="إجمالي الإيرادات"
          value={`${(S.totalRevenue / 1000).toFixed(0)}k ر.ي`}
          icon={DollarSign}
          sub="+18% هذا الشهر"
          color="gold"
        />
        <StatCard
          label="إجمالي الطلبات"
          value={S.totalOrders}
          icon={Package}
          sub="+12 هذا الأسبوع"
          color="navy"
        />
        <StatCard
          label="الطلبات المكتملة"
          value={S.deliveredOrders}
          icon={CheckCircle}
          sub={`${S.totalOrders > 0 ? Math.round(S.deliveredOrders / S.totalOrders * 100) : 0}% معدل إتمام`}
          color="green"
        />
        <StatCard
          label="طلبات نشطة"
          value={S.activeOrders}
          icon={Clock}
          sub="تحتاج متابعة"
          positive={false}
          color="red"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="العملاء المسجلين" value={S.totalCustomers} icon={Users} sub="+3 هذا الأسبوع" color="navy" />
        <StatCard label="الوكلاء النشطون" value={S.totalAgents} icon={Truck} sub={`${S.verifiedAgents} موثق`} color="gold" />
        <StatCard label="بانتظار التوثيق" value={S.pendingAgents} icon={Truck} sub="وكلاء جدد" positive={false} color="red" />
        <StatCard label="الملغى" value={S.cancelledOrders} icon={Package} sub="تحليل الأسباب" positive={false} color="red" />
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
            <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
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
              <Bar dataKey="revenue" fill="#E8A020" radius={[6, 6, 0, 0]} name="revenue" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="w-3 h-3 rounded-sm bg-[#1A2744]" />الطلبات
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="w-3 h-3 rounded-sm bg-[#E8A020]" />الإيرادات (ر.ي)
            </span>
          </div>
        </div>

        {/* Pie chart */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-bold text-base mb-4">نوع الطلبات</h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={orderTypeData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {orderTypeData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {orderTypeData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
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
          <BarChart data={governorateRevenue} layout="vertical" margin={{ top: 0, right: 30, left: 80, bottom: 0 }}>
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
                  <p className="text-xs text-muted-foreground">{order.fromGovernorate} → {order.toGovernorate}</p>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_COLORS[order.status as keyof typeof STATUS_COLORS] || "bg-gray-100 text-gray-800")}>
                  {STATUS_LABELS[order.status as keyof typeof STATUS_LABELS] || order.status}
                </span>
              </div>
            ))}
            {recentOrders.length === 0 && (
              <div className="text-center text-sm text-muted-foreground py-4">لا توجد طلبات حديثة</div>
            )}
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
            {recentActivity.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <span className="text-lg">{activity.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{activity.text}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div className="text-center text-sm text-muted-foreground py-4">لا توجد نشاطات</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
