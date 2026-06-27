import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, customersTable, insertCustomerSchema } from "@workspace/db";

const router: IRouter = Router();

// إخفاء كلمة المرور المُشفّرة من كل استجابة
function publicCustomer<T extends Record<string, unknown>>(row: T) {
  const { passwordHash: _pw, ...rest } = row;
  return rest;
}

// قائمة العملاء
router.get("/customers", async (_req, res) => {
  const rows = await db.select().from(customersTable);
  res.json(rows.map(publicCustomer));
});

// عميل واحد
router.get("/customers/:id", async (req, res) => {
  const [row] = await db
    .select()
    .from(customersTable)
    .where(eq(customersTable.id, req.params.id));
  if (!row) { res.status(404).json({ error: "العميل غير موجود" }); return; }
  res.json(publicCustomer(row));
});

// إنشاء عميل
router.post("/customers", async (req, res) => {
  const parsed = insertCustomerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [row] = await db
    .insert(customersTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(publicCustomer(row));
});

// تحديث عميل
router.patch("/customers/:id", async (req, res) => {
  const parsed = insertCustomerSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [row] = await db
    .update(customersTable)
    .set(parsed.data)
    .where(eq(customersTable.id, req.params.id))
    .returning();
  if (!row) { res.status(404).json({ error: "العميل غير موجود" }); return; }
  res.json(publicCustomer(row));
});

export default router;
