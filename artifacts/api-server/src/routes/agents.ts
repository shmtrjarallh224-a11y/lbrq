import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, agentsTable, insertAgentSchema } from "@workspace/db";

const router: IRouter = Router();

// إخفاء كلمة المرور المُشفّرة من كل استجابة
function publicAgent<T extends Record<string, unknown>>(row: T) {
  const { passwordHash: _pw, ...rest } = row;
  return rest;
}

// قائمة الوكلاء
router.get("/agents", async (_req, res) => {
  const rows = await db.select().from(agentsTable);
  res.json(rows.map(publicAgent));
});

// وكيل واحد
router.get("/agents/:id", async (req, res) => {
  const [row] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, req.params.id));
  if (!row) { res.status(404).json({ error: "الوكيل غير موجود" }); return; }
  res.json(publicAgent(row));
});

// إنشاء وكيل
router.post("/agents", async (req, res) => {
  const parsed = insertAgentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [row] = await db.insert(agentsTable).values(parsed.data).returning();
  res.status(201).json(publicAgent(row));
});

// تحديث وكيل (توثيق / إيقاف / تعديل)
router.patch("/agents/:id", async (req, res) => {
  const parsed = insertAgentSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [row] = await db
    .update(agentsTable)
    .set(parsed.data)
    .where(eq(agentsTable.id, req.params.id))
    .returning();
  if (!row) { res.status(404).json({ error: "الوكيل غير موجود" }); return; }
  res.json(publicAgent(row));
});

export default router;
