import { useState } from "react";
import { Save, Bell, Shield, Truck, Globe, DollarSign, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    appName: "البرق",
    supportPhone: "777000111",
    supportEmail: "support@albarq.ye",
    officeAddress: "صنعاء - شارع حدة - برج الأعمال",
    parcelRate: 300,
    minParcelWeight: 0.5,
    maxParcelWeight: 100,
    commissionRate: 10,
    notifyNewOrder: true,
    notifyNewAgent: true,
    notifyDelivery: false,
    notifyCancel: true,
    requireDriverVerification: true,
    requireCustomerPhone: true,
    allowGuestBrowse: false,
    autoAssignDriver: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">الإعدادات</h1>
        <p className="text-sm text-muted-foreground mt-0.5">إدارة إعدادات منصة البرق</p>
      </div>

      {/* General */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="w-9 h-9 rounded-xl bg-[#1A2744]/10 flex items-center justify-center">
            <Globe size={18} className="text-[#1A2744]" />
          </div>
          <h2 className="font-bold text-base">معلومات التطبيق</h2>
        </div>

        {[
          { key: "appName", label: "اسم التطبيق" },
          { key: "supportPhone", label: "جوال الدعم" },
          { key: "supportEmail", label: "بريد الدعم" },
          { key: "officeAddress", label: "عنوان المكتب" },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center gap-4">
            <label className="text-sm font-semibold text-foreground w-36 shrink-0 text-right">{label}</label>
            <input
              value={(settings as any)[key]}
              onChange={e => setSettings(prev => ({ ...prev, [key]: e.target.value }))}
              className="flex-1 bg-muted border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
          </div>
        ))}
      </div>

      {/* Pricing */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
            <DollarSign size={18} className="text-[#E8A020]" />
          </div>
          <h2 className="font-bold text-base">إعدادات التسعير</h2>
        </div>

        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold w-36 shrink-0 text-right">سعر الكيلو (طرود)</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={settings.parcelRate}
              onChange={e => setSettings(p => ({ ...p, parcelRate: +e.target.value }))}
              className="w-28 bg-muted border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-sm text-muted-foreground">ريال / كغ</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold w-36 shrink-0 text-right">عمولة المنصة</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={settings.commissionRate}
              onChange={e => setSettings(p => ({ ...p, commissionRate: +e.target.value }))}
              className="w-28 bg-muted border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-sm text-muted-foreground">% من قيمة الطلب</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold w-36 shrink-0 text-right">حدود الوزن</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={settings.minParcelWeight}
              onChange={e => setSettings(p => ({ ...p, minParcelWeight: +e.target.value }))}
              className="w-20 bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-sm text-muted-foreground">كغ — حتى</span>
            <input
              type="number"
              value={settings.maxParcelWeight}
              onChange={e => setSettings(p => ({ ...p, maxParcelWeight: +e.target.value }))}
              className="w-20 bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-sm text-muted-foreground">كغ</span>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
            <Bell size={18} className="text-blue-600" />
          </div>
          <h2 className="font-bold text-base">إشعارات المالك</h2>
        </div>
        {[
          { key: "notifyNewOrder", label: "إشعار عند كل طلب جديد" },
          { key: "notifyNewAgent", label: "إشعار عند تسجيل وكيل جديد" },
          { key: "notifyDelivery", label: "إشعار عند اكتمال كل تسليم" },
          { key: "notifyCancel", label: "إشعار عند إلغاء طلب" },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between">
            <div
              onClick={() => setSettings(p => ({ ...p, [key]: !(p as any)[key] }))}
              className={cn(
                "w-11 h-6 rounded-full cursor-pointer transition-all relative",
                (settings as any)[key] ? "bg-[#1A2744]" : "bg-muted border border-border"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all",
                  (settings as any)[key] ? "right-0.5" : "left-0.5"
                )}
              />
            </div>
            <span className="text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* Security */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Shield size={18} className="text-emerald-600" />
          </div>
          <h2 className="font-bold text-base">الأمان والصلاحيات</h2>
        </div>
        {[
          { key: "requireDriverVerification", label: "اشترط توثيق الوكيل قبل قبول الطلبات" },
          { key: "requireCustomerPhone", label: "اشترط تحقق رقم الجوال عند التسجيل" },
          { key: "autoAssignDriver", label: "تعيين وكيل تلقائياً (الأقرب)" },
          { key: "allowGuestBrowse", label: "السماح بتصفح التطبيق بدون تسجيل" },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between">
            <div
              onClick={() => setSettings(p => ({ ...p, [key]: !(p as any)[key] }))}
              className={cn(
                "w-11 h-6 rounded-full cursor-pointer transition-all relative",
                (settings as any)[key] ? "bg-[#1A2744]" : "bg-muted border border-border"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all",
                  (settings as any)[key] ? "right-0.5" : "left-0.5"
                )}
              />
            </div>
            <span className="text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className={cn(
          "flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-base transition-all",
          saved
            ? "bg-emerald-500 text-white"
            : "bg-[#1A2744] text-white hover:bg-[#0D1628]"
        )}
      >
        <Save size={18} />
        {saved ? "تم الحفظ ✓" : "حفظ الإعدادات"}
      </button>
    </div>
  );
}
