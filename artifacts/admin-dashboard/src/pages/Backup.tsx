import { useState } from "react";
import { HardDrive, Download, Upload, Clock, CheckCircle, AlertCircle, RefreshCw, Shield, Database, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface BackupEntry {
  id: string;
  name: string;
  size: string;
  date: string;
  type: "daily" | "weekly" | "manual";
  status: "completed" | "failed";
}

const BACKUPS: BackupEntry[] = [
  { id:"b1", name:"backup_2024-12-27_daily.zip",   size:"4.2 MB",  date:"2024-12-27 02:00",  type:"daily",  status:"completed" },
  { id:"b2", name:"backup_2024-12-26_daily.zip",   size:"4.1 MB",  date:"2024-12-26 02:00",  type:"daily",  status:"completed" },
  { id:"b3", name:"backup_2024-12-25_weekly.zip",  size:"12.7 MB", date:"2024-12-25 01:00",  type:"weekly", status:"completed" },
  { id:"b4", name:"backup_2024-12-24_daily.zip",   size:"3.9 MB",  date:"2024-12-24 02:00",  type:"daily",  status:"completed" },
  { id:"b5", name:"backup_2024-12-23_daily.zip",   size:"4.0 MB",  date:"2024-12-23 02:00",  type:"daily",  status:"failed"    },
  { id:"b6", name:"backup_2024-12-22_daily.zip",   size:"3.8 MB",  date:"2024-12-22 02:00",  type:"daily",  status:"completed" },
  { id:"b7", name:"backup_2024-12-18_weekly.zip",  size:"11.4 MB", date:"2024-12-18 01:00",  type:"weekly", status:"completed" },
  { id:"b8", name:"backup_2024-12-20_manual.zip",  size:"4.0 MB",  date:"2024-12-20 14:35",  type:"manual", status:"completed" },
];

type Tab = "files" | "schedule" | "restore";

export default function Backup() {
  const [tab, setTab]           = useState<Tab>("files");
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupDone, setBackupDone]   = useState(false);
  const [dailyTime, setDailyTime]     = useState("02:00");
  const [weeklyDay, setWeeklyDay]     = useState("5");
  const [keepDays, setKeepDays]       = useState("30");
  const [restoreId, setRestoreId]     = useState<string | null>(null);
  const [restoreDone, setRestoreDone] = useState(false);

  const handleManualBackup = async () => {
    setIsBackingUp(true);
    setBackupDone(false);
    await new Promise(r => setTimeout(r, 2500));
    setIsBackingUp(false);
    setBackupDone(true);
    setTimeout(() => setBackupDone(false), 4000);
  };

  const handleRestore = async (id: string) => {
    setRestoreId(id);
    await new Promise(r => setTimeout(r, 2000));
    setRestoreId(null);
    setRestoreDone(true);
    setTimeout(() => setRestoreDone(false), 4000);
  };

  const TYPE_LABELS = { daily:"يومي", weekly:"أسبوعي", manual:"يدوي" };
  const TYPE_COLORS = { daily:"bg-blue-50 text-blue-700", weekly:"bg-purple-50 text-purple-700", manual:"bg-orange-50 text-orange-700" };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">النسخ الاحتياطي</h1>
          <p className="text-sm text-muted-foreground mt-0.5">إدارة وجدولة النسخ الاحتياطية لبيانات المنصة</p>
        </div>
        <button
          onClick={handleManualBackup}
          disabled={isBackingUp}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all",
            backupDone ? "bg-emerald-600 text-white" : "bg-[#1A2744] text-white hover:bg-[#253563]",
            isBackingUp && "opacity-70"
          )}
        >
          {isBackingUp ? <RefreshCw size={14} className="animate-spin" /> : backupDone ? <CheckCircle size={14} /> : <HardDrive size={14} />}
          {isBackingUp ? "جارٍ النسخ..." : backupDone ? "تمت النسخة!" : "نسخ احتياطي الآن"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:"آخر نسخة احتياطية",    value:"اليوم 02:00", icon:<Clock size={16} className="text-blue-500"/>,   bg:"bg-blue-50"    },
          { label:"إجمالي النسخ",         value:BACKUPS.length+" نسخة", icon:<Database size={16} className="text-purple-500"/>, bg:"bg-purple-50" },
          { label:"النسخ الناجحة",         value:BACKUPS.filter(b=>b.status==="completed").length+" نسخة", icon:<CheckCircle size={16} className="text-emerald-500"/>, bg:"bg-emerald-50" },
          { label:"الحجم الكلي",          value:"57.2 MB",    icon:<HardDrive size={16} className="text-orange-500"/>, bg:"bg-orange-50"  },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-4">
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-2", s.bg)}>{s.icon}</div>
            <p className="text-lg font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {(["files","schedule","restore"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", tab===t ? "bg-white shadow text-[#1A2744]" : "text-muted-foreground hover:text-foreground")}
          >
            {t==="files"?"الملفات":t==="schedule"?"الجدول الزمني":"الاستعادة"}
          </button>
        ))}
      </div>

      {/* Files tab */}
      {tab === "files" && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">اسم الملف</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">النوع</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الحجم</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">التاريخ</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {BACKUPS.map(b => (
                <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4 text-xs font-mono text-muted-foreground">{b.name}</td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", TYPE_COLORS[b.type])}>
                      {TYPE_LABELS[b.type]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs">{b.size}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{b.date}</td>
                  <td className="py-3 px-4">
                    {b.status === "completed" ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle size={12}/> مكتملة</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-red-500"><AlertCircle size={12}/> فشلت</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {b.status === "completed" && (
                      <a href="#" onClick={e=>e.preventDefault()} className="inline-flex items-center gap-1 text-xs text-[#1A2744] hover:underline font-medium">
                        <Download size={12}/>
                        تحميل
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Schedule tab */}
      {tab === "schedule" && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <Calendar size={16} className="text-[#1A2744]"/>
              <h3 className="font-bold">النسخ اليومي</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-1">وقت التنفيذ</label>
                <input
                  type="time"
                  value={dailyTime}
                  onChange={e=>setDailyTime(e.target.value)}
                  className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-1">الاحتفاظ بالنسخ (أيام)</label>
                <input
                  type="number"
                  value={keepDays}
                  onChange={e=>setKeepDays(e.target.value)}
                  min={7} max={90}
                  className="bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none w-full"
                />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <Calendar size={16} className="text-purple-600"/>
              <h3 className="font-bold">النسخ الأسبوعي</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-1">يوم التنفيذ</label>
                <select
                  value={weeklyDay}
                  onChange={e=>setWeeklyDay(e.target.value)}
                  className="bg-muted border border-border rounded-xl px-3 py-2 text-sm w-full focus:outline-none"
                >
                  {["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"].map((d,i)=>(
                    <option key={i} value={i.toString()}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <button className="bg-[#1A2744] text-white rounded-xl px-6 py-2.5 text-sm font-bold hover:bg-[#253563] transition-colors flex items-center gap-2">
              <CheckCircle size={14}/> حفظ إعدادات الجدول
            </button>
          </div>
        </div>
      )}

      {/* Restore tab */}
      {tab === "restore" && (
        <div className="space-y-3">
          {restoreDone && (
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 text-sm">
              <CheckCircle size={16}/> تمت استعادة النسخة الاحتياطية بنجاح
            </div>
          )}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5"/>
            <p className="text-sm text-amber-700">
              <strong>تحذير:</strong> استعادة النسخة الاحتياطية ستستبدل البيانات الحالية. تأكد من عمل نسخة احتياطية أولاً.
            </p>
          </div>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الملف</th>
                  <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">التاريخ</th>
                  <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الحجم</th>
                  <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {BACKUPS.filter(b=>b.status==="completed").map(b=>(
                  <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-mono text-muted-foreground">{b.name}</td>
                    <td className="py-3 px-4 text-xs">{b.date}</td>
                    <td className="py-3 px-4 text-xs">{b.size}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleRestore(b.id)}
                        disabled={restoreId === b.id}
                        className="inline-flex items-center gap-1.5 text-xs bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                      >
                        {restoreId === b.id ? <RefreshCw size={11} className="animate-spin"/> : <Upload size={11}/>}
                        {restoreId === b.id ? "جارٍ الاستعادة..." : "استعادة"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
