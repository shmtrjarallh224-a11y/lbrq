import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { Download, TrendingUp, FileText, BarChart3, Calendar } from "lucide-react";
import { MONTHLY_ORDERS, GOVERNORATE_REVENUE, ORDER_TYPE_DATA, STATS, COMMISSION_RATE } from "@/data/mockData";
import { cn } from "@/lib/utils";

function fmt(n: number) { return n.toLocaleString("ar-YE") + " ر.ي"; }

const COLORS = ["#1A2744", "#E8A020", "#10B981", "#EF4444", "#8B5CF6", "#3B82F6"];

type Period = "week" | "month" | "quarter" | "year";

const PERIOD_LABELS: Record<Period, string> = {
  week: "هذا الأسبوع",
  month: "هذا الشهر",
  quarter: "هذا الربع",
  year: "هذا العام",
};

export default function Reports() {
  const [period, setPeriod] = useState<Period>("month");

  const totalRevenue = MONTHLY_ORDERS.reduce((s, m) => s + m.revenue, 0);
  const totalCommission = MONTHLY_ORDERS.reduce((s, m) => s + m.commission, 0);
  const totalOrdersChart = MONTHLY_ORDERS.reduce((s, m) => s + m.orders, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">التقارير</h1>
          <p className="text-sm text-muted-foreground mt-0.5">تحليل الأداء والإيرادات والطلبات</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-muted p-1 rounded-xl">
            {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn("px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                  period===p ? "bg-white shadow text-[#1A2744]" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-[#1A2744] text-white rounded-xl text-xs font-medium hover:bg-[#253563] transition-colors">
            <Download size={12}/>
            تصدير PDF
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:"إجمالي الإيرادات",   value:fmt(totalRevenue),       sub:`${totalOrdersChart} طلب`, color:"text-emerald-600", bg:"bg-emerald-50" },
          { label:"عمولة المنصة",        value:fmt(totalCommission),    sub:`${(COMMISSION_RATE*100).toFixed(1)}% معدل العمولة`, color:"text-blue-600", bg:"bg-blue-50" },
          { label:"صافي الوكلاء",        value:fmt(totalRevenue-totalCommission), sub:"بعد خصم العمولة", color:"text-purple-600", bg:"bg-purple-50" },
          { label:"معدل التسليم",         value:`${Math.round((STATS.deliveredOrders/STATS.totalOrders)*100)}%`, sub:`${STATS.deliveredOrders} من ${STATS.totalOrders}`, color:"text-orange-600", bg:"bg-orange-50" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-4">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", s.bg)}>
              <TrendingUp size={14} className={s.color}/>
            </div>
            <p className={cn("text-xl font-bold", s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            <p className="text-xs text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Monthly revenue bar chart */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm">الإيرادات الشهرية</h3>
            <BarChart3 size={16} className="text-muted-foreground"/>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MONTHLY_ORDERS} margin={{top:0,right:0,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="month" tick={{fontSize:10}} />
              <YAxis tick={{fontSize:10}} tickFormatter={v => (v/1000)+"k"}/>
              <Tooltip formatter={(v:number) => [fmt(v), "الإيراد"]}/>
              <Bar dataKey="revenue" fill="#1A2744" radius={[4,4,0,0]}/>
              <Bar dataKey="commission" fill="#E8A020" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1A2744] inline-block"/>إجمالي الإيرادات</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#E8A020] inline-block"/>عمولة المنصة</span>
          </div>
        </div>

        {/* Line chart orders */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm">حجم الطلبات الشهري</h3>
            <TrendingUp size={16} className="text-muted-foreground"/>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MONTHLY_ORDERS} margin={{top:0,right:0,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="month" tick={{fontSize:10}}/>
              <YAxis tick={{fontSize:10}}/>
              <Tooltip formatter={(v:number) => [v+" طلب", "الطلبات"]}/>
              <Line type="monotone" dataKey="orders" stroke="#E8A020" strokeWidth={2.5} dot={{fill:"#E8A020"}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Order type pie */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-bold text-sm mb-4">أنواع الطلبات</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={ORDER_TYPE_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" label={({name,percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {ORDER_TYPE_DATA.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
              </Pie>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Governorate revenue */}
        <div className="md:col-span-2 bg-card border border-border rounded-2xl p-5">
          <h3 className="font-bold text-sm mb-4">الإيرادات حسب المحافظة</h3>
          <div className="space-y-3">
            {GOVERNORATE_REVENUE.map((g, i) => (
              <div key={g.name} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-28 shrink-0 truncate">{g.name}</span>
                <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(g.revenue / GOVERNORATE_REVENUE[0].revenue) * 100}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
                <span className="text-xs font-semibold w-28 text-left shrink-0">{fmt(g.revenue)}</span>
                <span className="text-xs text-muted-foreground w-14 text-left shrink-0">{g.orders} طلب</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report types */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { title:"تقرير المدفوعات",     icon:"💳", desc:"مدفوعات الفترة المحددة" },
          { title:"تقرير الوكلاء",       icon:"🚛", desc:"أداء ومكاسب الوكلاء"    },
          { title:"تقرير العملاء",        icon:"👥", desc:"نشاط وإنفاق العملاء"   },
          { title:"تقرير المحافظات",     icon:"🗺️", desc:"توزيع الشحنات جغرافياً"},
        ].map(r => (
          <button key={r.title} className="bg-card border border-border rounded-2xl p-4 text-right hover:border-[#E8A020]/50 hover:shadow-sm transition-all group">
            <div className="text-2xl mb-2">{r.icon}</div>
            <p className="font-bold text-sm group-hover:text-[#1A2744] transition-colors">{r.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{r.desc}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-[#1A2744] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <Download size={11}/> تحميل
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
