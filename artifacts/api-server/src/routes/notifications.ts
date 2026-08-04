import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import {
  db,
  notificationsTable,
  chatMessagesTable,
  insertNotificationSchema,
  insertChatMessageSchema,
} from "@workspace/db";

const router: IRouter = Router();

// الإشعارات
router.get("/notifications", async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(notificationsTable)
      .orderBy(desc(notificationsTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/notifications", async (req, res, next) => {
  try {
    const parsed = insertNotificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db
      .insert(notificationsTable)
      .values(parsed.data)
      .returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

// تعليم إشعار كمقروء
router.patch("/notifications/:id/read", async (req, res, next) => {
  try {
    const [row] = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.id, req.params.id))
      .returning();
    if (!row) { res.status(404).json({ error: "الإشعار غير موجود" }); return; }
    res.json(row);
  } catch (err) {
    next(err);
  }
});

// محادثة طلب
router.get("/orders/:orderId/messages", async (req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.orderId, req.params.orderId))
      .orderBy(chatMessagesTable.createdAt);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/orders/:orderId/messages", async (req, res, next) => {
  try {
    const parsed = insertChatMessageSchema.safeParse({
      ...req.body,
      orderId: req.params.orderId,
    });
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db
      .insert(chatMessagesTable)
      .values(parsed.data)
      .returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

export default router;
