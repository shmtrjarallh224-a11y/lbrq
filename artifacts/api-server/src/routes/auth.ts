import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import {
  db,
  adminUsersTable,
  activityLogsTable,
  insertAdminUserSchema,
} from "@workspace/db";

const router: IRouter = Router();

// ─── Middleware: require session ────────────────────────────────────────────

export function requireSession(req: Request, res: Response, next: NextFunction) {
  const sess = req.session as any;
  if (!sess?.adminUser) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }
  next();
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  const sess = req.session as any;
  if (!sess?.adminUser) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }
  if (sess.adminUser.role !== "super_admin") {
    res.status(403).json({ error: "هذه العملية تتطلب صلاحيات المدير العام" });
    return;
  }
  next();
}

// ─── POST /admin/login ─────────────────────────────────────────────────────

router.post("/admin/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { identifier, password } = req.body as { identifier?: string; password?: string };

    if (!identifier?.trim() || !password) {
      res.status(400).json({ error: "يرجى إدخال اسم المستخدم وكلمة المرور" });
      return;
    }

    const id = identifier.trim().toLowerCase();

    const [user] = await db
      .select()
      .from(adminUsersTable)
      .where(or(eq(adminUsersTable.username, id), eq(adminUsersTable.email, id)));

    if (!user) {
      res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
      return;
    }

    if (user.status === "suspended") {
      res.status(403).json({ error: "تم إيقاف هذا الحساب. تواصل مع المدير العام." });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
      return;
    }

    // Update lastLogin
    await db
      .update(adminUsersTable)
      .set({ lastLogin: new Date() })
      .where(eq(adminUsersTable.id, user.id));

    // Save to session
    const sess = req.session as any;
    sess.adminUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
    };

    // Log activity (non-fatal)
    await db.insert(activityLogsTable).values({
      adminUserId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "login",
      details: `تسجيل دخول ناجح — ${user.email}`,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "unknown",
      device: req.headers["user-agent"]?.includes("Mobile") ? "جوال" : "حاسوب",
    }).catch(() => {});

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      lastLogin: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /admin/me ─────────────────────────────────────────────────────────

router.get("/admin/me", requireSession, (req: Request, res: Response) => {
  const sess = req.session as any;
  res.json(sess.adminUser);
});

// ─── POST /admin/logout ────────────────────────────────────────────────────

router.post("/admin/logout", requireSession, async (req: Request, res: Response) => {
  const sess = req.session as any;
  const user = sess.adminUser;

  if (user) {
    await db.insert(activityLogsTable).values({
      adminUserId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "logout",
      details: `تسجيل خروج — ${user.email}`,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "unknown",
      device: req.headers["user-agent"]?.includes("Mobile") ? "جوال" : "حاسوب",
    }).catch(() => {});
  }

  req.session.destroy(() => {});
  res.json({ ok: true });
});

// ─── GET /admin/users ─────────────────────────────────────────────────────

router.get("/admin/users", requireSession, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await db
      .select({
        id: adminUsersTable.id,
        name: adminUsersTable.name,
        email: adminUsersTable.email,
        username: adminUsersTable.username,
        role: adminUsersTable.role,
        status: adminUsersTable.status,
        twoFactorEnabled: adminUsersTable.twoFactorEnabled,
        lastLogin: adminUsersTable.lastLogin,
        createdAt: adminUsersTable.createdAt,
      })
      .from(adminUsersTable);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ─── POST /admin/users ────────────────────────────────────────────────────

router.post("/admin/users", requireSuperAdmin, async (req: Request, res: Response) => {
  const { name, email, username, password, role } = req.body as {
    name?: string; email?: string; username?: string; password?: string; role?: string;
  };

  if (!name || !email || !username || !password || !role) {
    res.status(400).json({ error: "جميع الحقول مطلوبة" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [row] = await db.insert(adminUsersTable).values({
      name,
      email,
      username: username.toLowerCase(),
      passwordHash,
      role: role as any,
      status: "active",
    }).returning({
      id: adminUsersTable.id,
      name: adminUsersTable.name,
      email: adminUsersTable.email,
      username: adminUsersTable.username,
      role: adminUsersTable.role,
      status: adminUsersTable.status,
      twoFactorEnabled: adminUsersTable.twoFactorEnabled,
      lastLogin: adminUsersTable.lastLogin,
      createdAt: adminUsersTable.createdAt,
    });

    // Log
    const sess = req.session as any;
    const actor = sess.adminUser;
    await db.insert(activityLogsTable).values({
      adminUserId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "create_user",
      details: `إنشاء حساب موظف: ${name} (${role})`,
      target: row.id,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "unknown",
      device: req.headers["user-agent"]?.includes("Mobile") ? "جوال" : "حاسوب",
    }).catch(() => {});

    res.status(201).json(row);
  } catch (e: any) {
    if (e.code === "23505") {
      res.status(409).json({ error: "اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل" });
    } else {
      throw e;
    }
  }
});

// ─── PATCH /admin/users/:id ───────────────────────────────────────────────

router.patch("/admin/users/:id", requireSuperAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, status, role, password } = req.body as {
      name?: string; email?: string; status?: string; role?: string; password?: string;
    };

    const updates: Record<string, any> = {};
    if (name)   updates.name   = name;
    if (email)  updates.email  = email;
    if (status) updates.status = status;
    if (role)   updates.role   = role;
    if (password) updates.passwordHash = await bcrypt.hash(password, 12);

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "لا يوجد تعديلات" });
      return;
    }

    const [row] = await db
      .update(adminUsersTable)
      .set(updates)
      .where(eq(adminUsersTable.id, String(req.params.id)))
      .returning({
        id: adminUsersTable.id,
        name: adminUsersTable.name,
        email: adminUsersTable.email,
        username: adminUsersTable.username,
        role: adminUsersTable.role,
        status: adminUsersTable.status,
        twoFactorEnabled: adminUsersTable.twoFactorEnabled,
        lastLogin: adminUsersTable.lastLogin,
        createdAt: adminUsersTable.createdAt,
      });

    if (!row) { res.status(404).json({ error: "المستخدم غير موجود" }); return; }

    // Log (non-fatal)
    const sess = req.session as any;
    const actor = sess.adminUser;
    await db.insert(activityLogsTable).values({
      adminUserId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "update_user",
      details: `تعديل حساب موظف: ${row.name}`,
      target: row.id,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "unknown",
      device: req.headers["user-agent"]?.includes("Mobile") ? "جوال" : "حاسوب",
    }).catch(() => {});

    res.json(row);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /admin/users/:id ──────────────────────────────────────────────

router.delete("/admin/users/:id", requireSuperAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sess = req.session as any;
    const actor = sess.adminUser;

    // Cannot delete yourself
    if (req.params.id === actor.id) {
      res.status(400).json({ error: "لا يمكنك حذف حسابك الخاص" });
      return;
    }

    const [deleted] = await db
      .delete(adminUsersTable)
      .where(eq(adminUsersTable.id, String(req.params.id)))
      .returning({ id: adminUsersTable.id, name: adminUsersTable.name });

    if (!deleted) { res.status(404).json({ error: "المستخدم غير موجود" }); return; }

    await db.insert(activityLogsTable).values({
      adminUserId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "delete_user",
      details: `حذف حساب موظف: ${deleted.name}`,
      target: deleted.id,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "unknown",
      device: req.headers["user-agent"]?.includes("Mobile") ? "جوال" : "حاسوب",
    }).catch(() => {});

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ─── GET /activity-logs ───────────────────────────────────────────────────

router.get("/activity-logs", requireSession, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await db
      .select()
      .from(activityLogsTable)
      .orderBy(activityLogsTable.createdAt);
    // return newest first
    res.json(rows.reverse());
  } catch (err) {
    next(err);
  }
});

export default router;
