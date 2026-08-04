import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Users, Plus, Shield, ShieldCheck, ShieldOff,
  Pencil, Trash2, X, Eye, EyeOff, Loader2, CheckCircle, AlertCircle,
} from "lucide-react";
import {
  useGetAdminUsers,
  useCreateAdminUser,
  useUpdateAdminUser,
  useDeleteAdminUser,
  getGetAdminUsersQueryKey,
  type AdminUser,
} from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const ROLE_LABELS: Record<string, string> = {
  super_admin:        "المدير العام",
  operations_manager: "مدير العمليات",
  accountant:         "المحاسب",
  customer_service:   "خدمة العملاء",
  system_monitor:     "مراقب النظام",
};

const ROLE_COLORS: Record<string, string> = {
  super_admin:        "bg-red-100 text-red-800 border-red-200",
  operations_manager: "bg-blue-100 text-blue-800 border-blue-200",
  accountant:         "bg-green-100 text-green-800 border-green-200",
  customer_service:   "bg-purple-100 text-purple-800 border-purple-200",
  system_monitor:     "bg-gray-100 text-gray-800 border-gray-200",
};

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("ar-YE", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

// ─── Create / Edit Modal ──────────────────────────────────────────────────────

interface UserForm {
  name: string;
  email: string;
  username: string;
  password: string;
  role: string;
}

const BLANK_FORM: UserForm = { name: "", email: "", username: "", password: "", role: "customer_service" };

function UserModal({
  mode,
  initial,
  onClose,
}: {
  mode: "create" | "edit";
  initial?: AdminUser;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState<UserForm>(
    mode === "edit" && initial
      ? { name: initial.name, email: initial.email, username: initial.username, password: "", role: initial.role }
      : BLANK_FORM,
  );
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const createMutation = useCreateAdminUser({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() });
        onClose();
      },
      onError: (e: any) => setErr(e?.data?.error ?? "حدث خطأ"),
    },
  });

  const updateMutation = useUpdateAdminUser({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() });
        onClose();
      },
      onError: (e: any) => setErr(e?.data?.error ?? "حدث خطأ"),
    },
  });

  const set = (k: keyof UserForm, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!form.name || !form.email || !form.username || (mode === "create" && !form.password)) {
      setErr("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    if (mode === "create") {
      createMutation.mutate({ data: { name: form.name, email: form.email, username: form.username, password: form.password, role: form.role as any } });
    } else {
      const updates: any = { name: form.name, email: form.email, role: form.role };
      if (form.password) updates.password = form.password;
      updateMutation.mutate({ id: initial!.id, data: updates });
    }
  };

  const busy = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">{mode === "create" ? "إضافة موظف جديد" : "تعديل الحساب"}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <X size={16} />
          </button>
        </div>

        {err && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700">
            <AlertCircle size={15} className="shrink-0" />
            {err}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">الاسم الكامل *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="مثال: أحمد محمد"
              className="w-full bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50" />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">البريد الإلكتروني *</label>
            <input type="email" value={form.email} onChange={e => set("email", e.target.value)}
              placeholder="employee@company.com"
              className="w-full bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50" />
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              اسم المستخدم * {mode === "edit" && <span className="text-xs text-muted-foreground">(لا يمكن تغييره)</span>}
            </label>
            <input value={form.username} onChange={e => set("username", e.target.value.toLowerCase())}
              placeholder="username"
              disabled={mode === "edit"}
              className="w-full bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50 disabled:opacity-50 disabled:cursor-not-allowed" />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              كلمة المرور {mode === "edit" ? <span className="text-xs text-muted-foreground">(اتركها فارغة للإبقاء على الحالية)</span> : "*"}
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={e => set("password", e.target.value)}
                placeholder={mode === "edit" ? "••••••••" : "8 أحرف على الأقل"}
                className="w-full bg-muted border border-border rounded-xl px-3 pl-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Role */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">الصلاحية *</label>
            <select value={form.role} onChange={e => set("role", e.target.value)}
              className="w-full bg-muted border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8A020]/50">
              {Object.entries(ROLE_LABELS).filter(([k]) => k !== "super_admin").map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-border rounded-xl py-2.5 text-sm text-muted-foreground hover:bg-muted transition-colors">
              إلغاء
            </button>
            <button type="submit" disabled={busy}
              className="flex-1 bg-[#1A2744] text-white rounded-xl py-2.5 text-sm font-bold hover:bg-[#253563] disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />}
              {mode === "create" ? "إضافة الموظف" : "حفظ التعديلات"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const qc = useQueryClient();
  const isSuperAdmin = currentUser?.role === "super_admin";

  const { data: users = [], isLoading, isError } = useGetAdminUsers({
    query: { queryKey: getGetAdminUsersQueryKey() },
  });

  const [modal, setModal] = useState<null | "create" | { mode: "edit"; user: AdminUser }>(null);

  const deleteMutation = useDeleteAdminUser({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() }),
    },
  });

  const updateMutation = useUpdateAdminUser({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() }),
    },
  });

  const handleDelete = (u: AdminUser) => {
    if (u.id === currentUser?.id) return;
    if (confirm(`هل تريد حذف حساب "${u.name}"؟ هذا الإجراء لا يمكن التراجع عنه.`)) {
      deleteMutation.mutate({ id: u.id });
    }
  };

  const toggleStatus = (u: AdminUser) => {
    if (u.id === currentUser?.id) return;
    updateMutation.mutate({
      id: u.id,
      data: { status: u.status === "active" ? "suspended" : "active" },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={28} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-3">
        <AlertCircle size={28} className="text-red-400" />
        <p>تعذّر تحميل قائمة المستخدمين</p>
      </div>
    );
  }

  const active    = users.filter(u => u.status === "active").length;
  const suspended = users.filter(u => u.status === "suspended").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">إدارة الموظفين</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{users.length} حساب مسجل في النظام</p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={() => setModal("create")}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1A2744] text-white rounded-xl text-sm font-bold hover:bg-[#253563] transition-colors"
          >
            <Plus size={16} />
            إضافة موظف
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "إجمالي الحسابات",  val: users.length, icon: Users,      color: "text-[#1A2744]",  bg: "bg-[#1A2744]/10" },
          { label: "حسابات نشطة",      val: active,        icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50"   },
          { label: "حسابات موقوفة",    val: suspended,     icon: ShieldOff,   color: "text-red-600",    bg: "bg-red-50"       },
        ].map(({ label, val, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
            <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", bg)}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-xl font-bold">{val}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground">الموظف</th>
                <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground">الصلاحية</th>
                <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground">آخر دخول</th>
                <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground">تاريخ الإنشاء</th>
                {isSuperAdmin && (
                  <th className="text-center px-5 py-3.5 font-semibold text-muted-foreground">إجراءات</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#1A2744]/10 flex items-center justify-center shrink-0">
                        <span className="font-bold text-sm text-[#1A2744]">{u.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                        <p className="text-xs text-muted-foreground font-mono">@{u.username}</p>
                      </div>
                    </div>
                    {u.id === currentUser?.id && (
                      <span className="text-xs text-[#E8A020] font-medium mt-1 inline-block">حسابك الحالي</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn("inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold border", ROLE_COLORS[u.role])}>
                      <Shield size={10} />
                      {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => isSuperAdmin && u.id !== currentUser?.id && toggleStatus(u)}
                      disabled={!isSuperAdmin || u.id === currentUser?.id}
                      className={cn(
                        "text-xs px-2.5 py-1 rounded-full font-semibold border transition-all",
                        u.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
                        (!isSuperAdmin || u.id === currentUser?.id) && "cursor-default",
                      )}
                    >
                      {u.status === "active" ? "نشط" : "موقوف"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">{fmtDate(u.lastLogin)}</td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">{fmtDate(u.createdAt)}</td>
                  {isSuperAdmin && (
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setModal({ mode: "edit", user: u })}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-muted-foreground hover:text-blue-600 transition-colors"
                          title="تعديل"
                        >
                          <Pencil size={14} />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => handleDelete(u)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                            title="حذف"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {modal === "create" && (
        <UserModal mode="create" onClose={() => setModal(null)} />
      )}
      {modal !== null && typeof modal === "object" && modal.mode === "edit" && (
        <UserModal mode="edit" initial={modal.user} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
