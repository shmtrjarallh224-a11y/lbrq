import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, paymentsTable, insertPaymentSchema } from "@workspace/db";

const router: IRouter = Router();

// قائمة المدفوعات
router.get("/payments", async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(paymentsTable)
      .orderBy(desc(paymentsTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// إنشاء دفعة
router.post("/payments", async (req, res, next) => {
  try {
    const parsed = insertPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db.insert(paymentsTable).values(parsed.data).returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

// تحديث حالة الدفعة (تأكيد / رفض / مراجعة)
router.patch("/payments/:id", async (req, res, next) => {
  try {
    const parsed = insertPaymentSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db
      .update(paymentsTable)
      .set(parsed.data)
      .where(eq(paymentsTable.id, req.params.id))
      .returning();
    if (!row) { res.status(404).json({ error: "الدفعة غير موجودة" }); return; }
    res.json(row);
  } catch (err) {
    next(err);
  }
});

export default router;
