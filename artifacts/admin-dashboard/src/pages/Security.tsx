import { useState } from "react";
import { Shield, Lock, Smartphone, Monitor, LogOut, CheckCircle, Eye, EyeOff, AlertCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS, ADMIN_USERS } from "@/data/mockData";

type Tab = "password" | "twofa" | "sessions" | "users";

const SESSIONS = [
  { id:"s1", device:"Chrome — Windows 11",      ip:"192.168.1.10", location:"صنعاء، اليمن",    time:"الآن",          current:true  },
  { id:"s2", device:"Safari — iPhone 14 Pro",   ip:"10.0.0.5",     location:"عدن، اليمن",      time:"منذ 2 ساعة",    current:false },
  { id:"s3", device:"Firefox — Ubuntu 22",      ip:"172.16.0.22",  location:"تعز، اليمن",      time:"منذ 6 ساعات",   current:false },
  { id:"s4", device:"Chrome — Android 13",      ip:"192.168.0.100",location:"الحديدة، اليمن",  time:"منذ أمس",       current:false },
];

export default function Security() {
  const { user, logActivity } = useAuth();
  const [tab, setTab] = useState<Tab>("password");

  // Password
  const [oldPass, setOldPass]       = useState("");
  const [newPass, setNewPass]       = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showOld, setShowOld]       = useState(false);
  const [showNew, setShowNew]       = useState(false);
  const [passMsg, setPassMsg]       = useState<{type:"ok"|"err"; text:string} | null>(null);
  const [passLoading, setPassLoading] = useState(false);

  // 2FA
  const [twofa, setTwofa] = useState(user?.twoFactorEnabled ?? false);
  const [otpMethod, setOtpMethod] = useState<"phone"|"email">("phone");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [twofaMsg, setTwofaMsg] = useState<string|null>(null);

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPass || !newPass || !confirmPass) { setPassMsg({type:"err",text:"يرجى إكمال جميع الحقول"}); return; }
    if (newPass !== confirmPass) { setPassMsg({type:"err",text:"كلمتا المرور غير متطابقتين"}); return; }
    if (newPass.length < 6) { setPassMsg({type:"err",text:"كلمة المرور يجب أن تكون 6 أحرف على الأقل"}); return; }
    setPassLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setPassLoading(false);
    setPassMsg({type:"ok",text:"تم تغيير كلمة المرور بنجاح"});
    logActivity("password_change","تم تغيير كلمة المرور");
    setOldPass(""); setNewPass(""); setConfirmPass("");
    setTimeout(()=>setPassMsg(null),4000);
  };

  const handleSendOtp = async () => {
    await new Promise(r => setTimeout(r, 800));
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 6) { setTwofaMsg("رمز التحقق 6 أرقام"); return; }
    await new Promise(r => setTimeout(r, 1000));
    setTwofa(!twofa);
    setTwofaMsg(twofa ? "تم إلغاء تفعيل التحقق الثنائي" : "تم تفعيل التحقق الثنائي بنجاح");
    setOtpSent(false);
    setOtpCode("");
    logActivity("2fa_change", twofa ? "إلغاء التحقق الثنائي" : "تفعيل التحقق الثنائي");
    setTimeout(() => setTwofaMsg(null), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">الأمان والحماية</h1>
        <p className="text-sm text-muted-foreground mt-0.5">إعدادات الأمان وإدارة الجلسات والصلاحيات</p>
      </div>

      {/* Security score */}
      <div className="bg-gradient-to-r from-[#1A2744] to-[#253563] rounded-2xl p-5 text-white flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield size={18} className="text-[#E8A020]" />
            <span className="text-sm text-white/60">مستوى أمان الحساب</span>
          </div>
          <p className="text-3xl font-black">{twofa ? "عالٍ جداً" : "متوسط"}</p>
          <p className="text-xs text-white/40 mt-1">
            {twofa ? "التحقق الثنائي مفعّل — حسابك محمي" : "فعّل التحقق الثنائي لرفع مستوى الحماية"}
          </p>
        </div>
        <div className="relative w-20 h-20">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3"/>
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#E8A020" strokeWidth="3"
              strokeDasharray={`${twofa ? 92 : 65} 100`}
              strokeLinecap="round"/>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">{twofa ? "92%" : "65%"}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit flex-wrap">
        {(["password","twofa","sessions","users"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
              tab===t ? "bg-white shadow text-[#1A2744]" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t==="password"?"كلمة المرور":t==="twofa"?"التحقق الثنائي":t==="sessions"?"الجلسات النشطة":"إدارة المستخدمين"}
          </button>
        ))}
      </div>

      {/* Password tab */}
      {tab === "password" && (
        <div className="bg-card border border-border rounded-2xl p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Lock size={16} className="text-[#1A2744]"/>
            <h3 className="font-bold">تغيير كلمة المرور</h3>
          </div>
          {passMsg && (
            <div className={cn("flex items-center gap-2 p-3 rounded-xl text-sm", passMsg.type==="ok" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200")}>
              {passMsg.type==="ok" ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
              {passMsg.text}
            </div>
          )}
          <form onSubmit={handleChangePass} className="space-y-3">
            {[
              { label:"كلمة المرور الحالية",  val:oldPass,      set:setOldPass,      show:showOld,    toggleShow:()=>setShowOld(!showOld)    },
              { label:"كلمة المرور الجديدة",  val:newPass,      set:setNewPass,      show:showNew,    toggleShow:()=>setShowNew(!showNew)    },
              { label:"تأكيد كلمة المرور",    val:confirmPass,  set:setConfirmPass,  show:showNew,    toggleShow:()=>setShowNew(!showNew)    },
            ].map(f => (
              <div key={f.label} className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">{f.label}</label>
                <div className="relative">
                  <input
                    type={f.show ? "text" : "password"}
                    value={f.val}
                    onChange={e => f.set(e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl px-3 pl-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
                  />
                  <button type="button" onClick={f.toggleShow} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {f.show ? <EyeOff size={14}/> : <Eye size={14}/>}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="submit"
              disabled={passLoading}
              className="w-full bg-[#1A2744] text-white rounded-xl py-2.5 text-sm font-bold hover:bg-[#253563] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {passLoading ? <span className="animate-spin">⏳</span> : <Lock size={14}/>}
              {passLoading ? "جارٍ التغيير..." : "تغيير كلمة المرور"}
            </button>
          </form>
          <p className="text-xs text-muted-foreground">كلمات المرور مشفّرة ولا يمكن الاطلاع عليها بأي طريقة</p>
        </div>
      )}

      {/* 2FA tab */}
      {tab === "twofa" && (
        <div className="bg-card border border-border rounded-2xl p-6 max-w-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Smartphone size={16} className="text-[#1A2744]"/>
              <h3 className="font-bold">التحقق بخطوتين (2FA)</h3>
            </div>
            <span className={cn("text-xs px-2.5 py-1 rounded-full font-bold", twofa ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500")}>
              {twofa ? "مفعّل" : "معطّل"}
            </span>
          </div>
          {twofaMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm border border-emerald-200">
              <CheckCircle size={14}/>{twofaMsg}
            </div>
          )}
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">اختر طريقة استلام رمز التحقق:</p>
            <div className="grid grid-cols-2 gap-2">
              {(["phone","email"] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setOtpMethod(m)}
                  className={cn("p-3 rounded-xl border-2 text-sm font-medium transition-all",
                    otpMethod===m ? "border-[#1A2744] bg-[#1A2744]/5 text-[#1A2744]" : "border-border text-muted-foreground hover:border-muted-foreground"
                  )}
                >
                  {m==="phone" ? "📱 رسالة SMS" : "📧 بريد إلكتروني"}
                </button>
              ))}
            </div>
            {!otpSent ? (
              <button
                onClick={handleSendOtp}
                className="w-full bg-[#1A2744] text-white rounded-xl py-2.5 text-sm font-bold hover:bg-[#253563] transition-colors"
              >
                {twofa ? "إلغاء التحقق الثنائي — أرسل رمزاً" : "تفعيل التحقق الثنائي — أرسل رمزاً"}
              </button>
            ) : (
              <div className="space-y-2">
                <label className="text-sm font-medium">أدخل رمز التحقق المرسل</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value.replace(/\D/g,""))}
                    className="flex-1 bg-muted border border-border rounded-xl px-3 py-2.5 text-center text-xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
                  />
                  <button
                    onClick={handleVerifyOtp}
                    className="bg-emerald-600 text-white rounded-xl px-4 text-sm font-bold hover:bg-emerald-700 transition-colors"
                  >
                    تحقق
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sessions tab */}
      {tab === "sessions" && (
        <div className="space-y-3 max-w-2xl">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5"/>
            <p className="text-sm text-amber-700">يمكنك إنهاء أي جلسة نشطة من هنا. الجلسة الحالية لا يمكن إنهاؤها من هنا.</p>
          </div>
          <div className="space-y-2">
            {SESSIONS.map(s => (
              <div key={s.id} className={cn("bg-card border rounded-2xl p-4 flex items-center gap-4", s.current ? "border-[#E8A020]" : "border-border")}>
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", s.current ? "bg-[#E8A020]/10" : "bg-muted")}>
                  {s.device.includes("iPhone") || s.device.includes("Android") ? <Smartphone size={18} className={s.current?"text-[#E8A020]":"text-muted-foreground"}/> : <Monitor size={18} className={s.current?"text-[#E8A020]":"text-muted-foreground"}/>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold truncate">{s.device}</p>
                    {s.current && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">الجلسة الحالية</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.ip} • {s.location} • {s.time}</p>
                </div>
                {!s.current && (
                  <button className="flex items-center gap-1.5 text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-medium">
                    <LogOut size={12}/> إنهاء
                  </button>
                )}
              </div>
            ))}
          </div>
          <button className="w-full border border-red-200 text-red-600 rounded-xl py-2.5 text-sm font-bold hover:bg-red-50 transition-colors flex items-center justify-center gap-2 max-w-2xl">
            <LogOut size={14}/> إنهاء جميع الجلسات الأخرى
          </button>
        </div>
      )}

      {/* Users tab */}
      {tab === "users" && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden max-w-3xl">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-bold">مستخدمو النظام</h3>
            <button className="text-xs bg-[#1A2744] text-white px-3 py-1.5 rounded-lg font-medium hover:bg-[#253563] transition-colors">
              + إضافة مستخدم
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">المستخدم</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الدور</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">آخر دخول</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">2FA</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground text-xs">الحالة</th>
                <th className="py-3 px-4"/>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ADMIN_USERS.map(u => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#1A2744] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs bg-[#1A2744]/10 text-[#1A2744] px-2 py-1 rounded-full font-medium">
                      {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString("ar-YE", {dateStyle:"short",timeStyle:"short"}) : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", u.twoFactorEnabled ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500")}>
                      {u.twoFactorEnabled ? "مفعّل" : "معطّل"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", u.status==="active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
                      {u.status==="active" ? "نشط" : "موقوف"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-left">
                    <button className="text-muted-foreground hover:text-red-500 transition-colors">
                      <Trash2 size={14}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
