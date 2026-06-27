import { useState } from "react";
import { useLocation } from "wouter";
import { Truck, Eye, EyeOff, Lock, Mail, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/data/mockData";

const DEMO_ACCOUNTS = [
  { label: "المدير العام",          user: "admin",   pass: "admin123"   },
  { label: "مدير العمليات",         user: "ops",     pass: "ops123"     },
  { label: "المحاسب",               user: "acc",     pass: "acc123"     },
  { label: "خدمة العملاء",          user: "cs",      pass: "cs123"      },
  { label: "مراقب النظام",          user: "monitor", pass: "monitor123" },
];

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword]     = useState("");
  const [remember, setRemember]     = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [success, setSuccess]       = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError("يرجى إدخال اسم المستخدم وكلمة المرور");
      return;
    }
    setLoading(true);
    setError(null);

    const result = await login(identifier.trim(), password, remember);
    setLoading(false);

    if (result === "ok") {
      setSuccess(true);
      setTimeout(() => setLocation("/"), 800);
    } else if (result === "suspended") {
      setError("تم إيقاف هذا الحساب. تواصل مع المدير العام.");
    } else {
      setError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  const fillDemo = (user: string, pass: string) => {
    setIdentifier(user);
    setPassword(pass);
    setError(null);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    await new Promise(r => setTimeout(r, 1000));
    setForgotSent(true);
  };

  return (
    <div className="min-h-screen bg-[#0D1628] flex items-center justify-center p-4" dir="rtl">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#E8A020]/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#E8A020]/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.02] rounded-full" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-[#E8A020] mb-4 shadow-2xl shadow-[#E8A020]/30">
            <Truck size={36} className="text-[#0D1628]" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-wide">البرق</h1>
          <p className="text-sm text-white/40 mt-1">لوحة تحكم الإدارة</p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-1">تسجيل الدخول</h2>
          <p className="text-sm text-white/40 mb-6">أدخل بيانات حسابك للوصول للوحة التحكم</p>

          {/* Success */}
          {success && (
            <div className="flex items-center gap-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 mb-4">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              <p className="text-emerald-300 text-sm font-medium">تم تسجيل الدخول بنجاح! جارٍ التوجيه...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 bg-red-500/20 border border-red-500/30 rounded-xl p-4 mb-4">
              <AlertCircle size={18} className="text-red-400 shrink-0" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Identifier */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70">البريد الإلكتروني أو اسم المستخدم</label>
              <div className="relative">
                <Mail size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={identifier}
                  onChange={e => { setIdentifier(e.target.value); setError(null); }}
                  placeholder="admin@albarq.ye أو admin"
                  autoComplete="username"
                  className="w-full bg-white/10 border border-white/20 rounded-xl pr-10 pl-4 py-3 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 focus:border-[#E8A020]/50 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70">كلمة المرور</label>
              <div className="relative">
                <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(null); }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full bg-white/10 border border-white/20 rounded-xl pr-10 pl-10 py-3 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 focus:border-[#E8A020]/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => { setShowForgot(true); setForgotSent(false); setForgotEmail(""); }}
                className="text-xs text-[#E8A020]/80 hover:text-[#E8A020] transition-colors"
              >
                نسيت كلمة المرور؟
              </button>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-white/50">تذكرني</span>
                <div
                  onClick={() => setRemember(!remember)}
                  className={`w-10 h-5 rounded-full transition-all cursor-pointer relative ${remember ? "bg-[#E8A020]" : "bg-white/20"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${remember ? "right-0.5" : "left-0.5"}`} />
                </div>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-[#E8A020] hover:bg-[#d4911c] disabled:opacity-60 text-[#0D1628] font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#E8A020]/20"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>جارٍ التحقق...</span>
                </>
              ) : success ? (
                <>
                  <CheckCircle2 size={18} />
                  <span>تم تسجيل الدخول</span>
                </>
              ) : (
                <span>تسجيل الدخول</span>
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="text-xs text-white/30 text-center mb-3">حسابات تجريبية للعرض</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map(({ label, user, pass }) => (
                <button
                  key={user}
                  onClick={() => fillDemo(user, pass)}
                  className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white/60 hover:text-white transition-all text-right"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-white/20 mt-6">
          منصة البرق © 2024 — جميع الحقوق محفوظة
        </p>
      </div>

      {/* Forgot password modal */}
      {showForgot && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0D1628] border border-white/20 rounded-2xl p-6 w-full max-w-sm" dir="rtl">
            <h3 className="text-white font-bold text-lg mb-1">استعادة كلمة المرور</h3>
            {!forgotSent ? (
              <>
                <p className="text-white/50 text-sm mb-4">أدخل بريدك الإلكتروني وسنرسل رمز التحقق</p>
                <form onSubmit={handleForgot} className="space-y-3">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    placeholder="admin@albarq.ye"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#E8A020] text-[#0D1628] font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    إرسال رمز التحقق
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="w-full text-white/40 hover:text-white text-sm py-2 transition-colors"
                  >
                    إلغاء
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <CheckCircle2 size={40} className="text-emerald-400 mx-auto mb-3" />
                <p className="text-white font-medium mb-1">تم إرسال رمز التحقق</p>
                <p className="text-white/50 text-sm mb-4">تحقق من بريدك الإلكتروني: {forgotEmail}</p>
                <button
                  onClick={() => setShowForgot(false)}
                  className="text-[#E8A020] text-sm font-medium hover:underline"
                >
                  العودة لتسجيل الدخول
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
