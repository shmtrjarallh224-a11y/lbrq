import { useState } from "react";
import { Save, Bell, Shield, Truck, Globe, DollarSign, Users, Calculator, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { COMMISSION_RATE } from "@/data/mockData";

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    appName: "البرق",
    supportPhone: "777000111",
    supportEmail: "support@albarq.ye",
    officeAddress: "صنعاء - شارع حدة - برج الأعمال",
    // ── Pricing ──
    pricePerKm: 35,
    parcelBasePrice: 1500,
    transportBasePrice: 8000,
    minParcelWeight: 0.5,
    maxParcelWeight: 100,
    commissionRate: COMMISSION_RATE * 100,
    // ── Notifications ──
    notifyNewOrder: true,
    notifyNewAgent: true,
    notifyDelivery: false,
    notifyCancel: true,
    // ── Operations ──
    requireDriverVerification: true,
    requireCustomerPhone: true,
    allowGuestBrowse: false,
    autoAssignDriver: false,
    hideContactBeforePayment: true,
  });

  const set = (key: keyof typeof settings, value: any) =>
    setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  // Price preview
  const exampleKm = 150;
  const parcelExample = Math.ceil((settings.parcelBasePrice + exampleKm * settings.pricePerKm) / 100) * 100;
  const transportExample = Math.ceil((settings.transportBasePrice + exampleKm * settings.pricePerKm * 1.5) / 100) * 100;
  const commissionExample = Math.round(parcelExample * (settings.commissionRate / 100));

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">الإعدادات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">إدارة إعدادات منصة البرق</p>
        </div>
        <button
          onClick={handleSave}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all",
            saved ? "bg-emerald-600 text-white" : "bg-[#1A2744] text-white hover:bg-[#253563]"
          )}
        >
          {saved ? <CheckCircle size={15}/> : <Save size={15}/>}
          {saved ? "تم الحفظ!" : "حفظ الإعدادات"}
        </button>
      </div>

      {/* ── Section: General ── */}
      <Section icon={<Globe size={18} className="text-[#1A2744]"/>} title="معلومات التطبيق">
        {[
          { key:"appName",       label:"اسم التطبيق",    type:"text" },
          { key:"supportPhone",  label:"جوال الدعم",     type:"text" },
          { key:"supportEmail",  label:"بريد الدعم",     type:"email" },
          { key:"officeAddress", label:"عنوان المكتب",   type:"text" },
        ].map(f => (
          <FieldRow key={f.key} label={f.label}>
            <input
              type={f.type}
              value={(settings as any)[f.key]}
              onChange={e => set(f.key as any, e.target.value)}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
          </FieldRow>
        ))}
      </Section>

      {/* ── Section: Pricing Calculator ── */}
      <Section icon={<Calculator size={18} className="text-[#E8A020]"/>} title="إعدادات الأسعار والعمولة">
        <div className="bg-[#1A2744]/5 border border-[#1A2744]/15 rounded-xl p-4 mb-3">
          <p className="text-xs font-semibold text-[#1A2744] mb-2">📐 معادلة الحساب:</p>
          <p className="text-xs text-muted-foreground font-mono">
            سعر الطرد = السعر الأساسي + (عدد الكيلومترات × سعر الكيلو)
          </p>
          <p className="text-xs text-muted-foreground font-mono mt-1">
            عمولة البرق = المبلغ الإجمالي × معدل العمولة%
          </p>
        </div>

        {/* Price per km */}
        <FieldRow label="سعر الكيلومتر (ريال يمني)">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={10} max={100} step={5}
              value={settings.pricePerKm}
              onChange={e => set("pricePerKm", Number(e.target.value))}
              className="flex-1 accent-[#E8A020]"
            />
            <div className="flex items-center gap-1 bg-[#E8A020]/10 border border-[#E8A020]/30 rounded-xl px-3 py-1.5 min-w-20">
              <input
                type="number"
                min={10} max={200}
                value={settings.pricePerKm}
                onChange={e => set("pricePerKm", Number(e.target.value))}
                className="w-16 text-center bg-transparent font-bold text-[#1A2744] focus:outline-none text-sm"
              />
              <span className="text-xs text-muted-foreground">ر.ي</span>
            </div>
          </div>
        </FieldRow>

        <FieldRow label="السعر الأساسي — طرد (ريال يمني)">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={settings.parcelBasePrice}
              onChange={e => set("parcelBasePrice", Number(e.target.value))}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-xs text-muted-foreground">ر.ي كحد أدنى</span>
          </div>
        </FieldRow>

        <FieldRow label="السعر الأساسي — نقلة كاملة (ريال يمني)">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={settings.transportBasePrice}
              onChange={e => set("transportBasePrice", Number(e.target.value))}
              className="bg-muted border border-border rounded-xl px-3 py-2 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
            />
            <span className="text-xs text-muted-foreground">ر.ي كحد أدنى</span>
          </div>
        </FieldRow>

        <FieldRow label="معدل عمولة المنصة (%)">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1} max={20} step={0.5}
              value={settings.commissionRate}
              onChange={e => set("commissionRate", Number(e.target.value))}
              className="flex-1 accent-[#E8A020]"
            />
            <div className="flex items-center gap-1 bg-[#E8A020]/10 border border-[#E8A020]/30 rounded-xl px-3 py-1.5 min-w-20">
              <input
                type="number"
                min={0.5} max={30} step={0.5}
                value={settings.commissionRate}
                onChange={e => set("commissionRate", Number(e.target.value))}
                className="w-12 text-center bg-transparent font-bold text-[#1A2744] focus:outline-none text-sm"
              />
              <span className="text-xs text-muted-foreground">%</span>
            </div>
          </div>
        </FieldRow>

        {/* Live preview */}
        <div className="bg-gradient-to-r from-[#1A2744] to-[#253563] rounded-xl p-4 text-white mt-2">
          <p className="text-xs text-white/60 mb-3">معاينة مباشرة — رحلة {exampleKm} كم</p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-white/50 mb-1">سعر الطرد</p>
              <p className="font-bold text-lg text-[#E8A020]">{parcelExample.toLocaleString()}</p>
              <p className="text-xs text-white/40">ر.ي</p>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-1">سعر النقلة</p>
              <p className="font-bold text-lg text-[#E8A020]">{transportExample.toLocaleString()}</p>
              <p className="text-xs text-white/40">ر.ي</p>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-1">عمولة البرق</p>
              <p className="font-bold text-lg text-emerald-400">{commissionExample.toLocaleString()}</p>
              <p className="text-xs text-white/40">ر.ي</p>
            </div>
          </div>
        </div>
      </Section>

      {/* ── Section: Notifications ── */}
      <Section icon={<Bell size={18} className="text-blue-600"/>} title="إشعارات النظام">
        {[
          { key:"notifyNewOrder",  label:"إشعار عند ورود طلب جديد"   },
          { key:"notifyNewAgent",  label:"إشعار عند تسجيل وكيل جديد" },
          { key:"notifyDelivery",  label:"إشعار عند اكتمال التسليم"  },
          { key:"notifyCancel",    label:"إشعار عند إلغاء طلب"       },
        ].map(f => (
          <ToggleRow
            key={f.key}
            label={f.label}
            value={(settings as any)[f.key]}
            onChange={v => set(f.key as any, v)}
          />
        ))}
      </Section>

      {/* ── Section: Operations ── */}
      <Section icon={<Truck size={18} className="text-purple-600"/>} title="إعدادات التشغيل">
        {[
          { key:"requireDriverVerification", label:"توثيق الوكيل إلزامي قبل قبول الطلبات"  },
          { key:"requireCustomerPhone",       label:"رقم الجوال إلزامي عند تسجيل العميل"    },
          { key:"allowGuestBrowse",           label:"السماح بالتصفح بدون تسجيل"             },
          { key:"autoAssignDriver",           label:"تعيين وكيل تلقائياً (أعلى تقييم)"     },
          { key:"hideContactBeforePayment",   label:"إخفاء تواصل الوكيل قبل إتمام الدفع"  },
        ].map(f => (
          <ToggleRow
            key={f.key}
            label={f.label}
            value={(settings as any)[f.key]}
            onChange={v => set(f.key as any, v)}
          />
        ))}
      </Section>

      {/* ── Section: Security ── */}
      <Section icon={<Shield size={18} className="text-red-600"/>} title="الأمان والحماية">
        <p className="text-sm text-muted-foreground py-2">
          لإدارة كلمات المرور، التحقق الثنائي، والجلسات النشطة — انتقل إلى صفحة
          <a href="/security" className="text-[#1A2744] font-semibold mr-1 hover:underline">الأمان والحماية</a>.
        </p>
        <div className="grid grid-cols-3 gap-3 mt-2">
          {[
            { label:"مستوى الحماية",    value:"عالٍ",    color:"text-emerald-600" },
            { label:"الجلسات النشطة",   value:"4",       color:"text-blue-600"    },
            { label:"تسجيلات الدخول اليوم", value:"12",  color:"text-purple-600"  },
          ].map(s => (
            <div key={s.label} className="bg-muted rounded-xl p-3 text-center">
              <p className={cn("font-bold text-lg", s.color)}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">{icon}</div>
        <h2 className="font-bold text-base">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium text-muted-foreground min-w-40">{label}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "w-11 h-6 rounded-full transition-all relative shrink-0",
          value ? "bg-[#1A2744]" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all",
            value ? "right-0.5" : "left-0.5"
          )}
        />
      </button>
    </div>
  );
}
