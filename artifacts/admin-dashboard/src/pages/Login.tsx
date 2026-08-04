import { useState } from "react";
import { useLocation } from "wouter";
import { Truck, Eye, EyeOff, Lock, User, AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword]     = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [success, setSuccess]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError("يرجى إدخال اسم المستخدم وكلمة المرور");
      return;
    }
    setLoading(true);
    setError(null);

    const result = await login(identifier.trim(), password);
    setLoading(false);

    if (result === "ok") {
      setSuccess(true);
      setTimeout(() => setLocation("/"), 600);
    } else if (result === "suspended") {
      setError("تم إيقاف هذا الحساب. تواصل مع المدير العام.");
    } else if (result === "error") {
      setError("تعذّر الاتصال بالخادم. حاول مرة أخرى.");
    } else {
      setError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1628] flex items-center justify-center p-4" dir="rtl">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#E8A020]/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#E8A020]/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.02] rounded-full" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-[#E8A020] mb-4 shadow-2xl shadow-[#E8A020]/30">
            <Truck size={36} className="text-[#0D1628]" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-wide">واصِل</h1>
          <p className="text-sm text-white/40 mt-1">لوحة تحكم الإدارة</p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#E8A020]/10 flex items-center justify-center">
              <ShieldCheck size={20} className="text-[#E8A020]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">تسجيل الدخول</h2>
              <p className="text-xs text-white/40">النظام مقيّد للمستخدمين المصرّحين</p>
            </div>
          </div>

          {/* Success */}
          {success && (
            <div className="flex items-center gap-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 mb-4">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              <p className="text-emerald-300 text-sm font-medium">تم تسجيل الدخول بنجاح...</p>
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
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70">
                اسم المستخدم أو البريد الإلكتروني
              </label>
              <div className="relative">
                <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={identifier}
                  onChange={e => { setIdentifier(e.target.value); setError(null); }}
                  placeholder="اسم المستخدم"
                  autoComplete="username"
                  autoFocus
                  className="w-full bg-white/10 border border-white/20 rounded-xl pr-10 pl-4 py-3 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 focus:border-[#E8A020]/50 transition-all"
                />
              </div>
            </div>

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

            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-[#E8A020] hover:bg-[#d4911c] disabled:opacity-60 text-[#0D1628] font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#E8A020]/20 mt-2"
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
                <span>دخول</span>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-white/20 mt-6">
          منصة واصِل © {new Date().getFullYear()} — جميع الحقوق محفوظة
        </p>
      </div>
    </div>
  );
}
