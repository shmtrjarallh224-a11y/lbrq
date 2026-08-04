import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderBidsTable,
  orderTimelineTable,
  locationsTable,
  paymentsTable,
  chatMessagesTable,
  insertOrderSchema,
} from "@workspace/db";

const router: IRouter = Router();

// قائمة الطلبات
router.get("/orders", async (req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// طلب واحد بالتفاصيل الكاملة (المراحل + المزايدات + المدفوعات + المواقع + المحادثة)
router.get("/orders/:id", async (req, res, next) => {
  try {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.id, req.params.id));
    if (!order) { res.status(404).json({ error: "الطلب غير موجود" }); return; }
    const [timeline, bids, locations, payment, chat] = await Promise.all([
      db.select().from(orderTimelineTable).where(eq(orderTimelineTable.orderId, order.id)),
      db.select().from(orderBidsTable).where(eq(orderBidsTable.orderId, order.id)),
      db.select().from(locationsTable).where(eq(locationsTable.orderId, order.id)),
      db.select().from(paymentsTable).where(eq(paymentsTable.orderId, order.id)),
      db.select().from(chatMessagesTable).where(eq(chatMessagesTable.orderId, order.id)),
    ]);
    res.json({ ...order, timeline, bids, locations, payment: payment[0] ?? null, chat });
  } catch (err) {
    next(err);
  }
});

// تتبع بالكود
router.get("/track/:code", async (req, res, next) => {
  try {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.trackingCode, req.params.code));
    if (!order) { res.status(404).json({ error: "كود التتبع غير صحيح" }); return; }
    const timeline = await db
      .select()
      .from(orderTimelineTable)
      .where(eq(orderTimelineTable.orderId, order.id));
    res.json({ ...order, timeline });
  } catch (err) {
    next(err);
  }
});

// إنشاء طلب
router.post("/orders", async (req, res, next) => {
  try {
    const parsed = insertOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db.insert(ordersTable).values(parsed.data).returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

// تحديث طلب (الحالة / تعيين وكيل / السعر)
router.patch("/orders/:id", async (req, res, next) => {
  try {
    const parsed = insertOrderSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [row] = await db
      .update(ordersTable)
      .set(parsed.data)
      .where(eq(ordersTable.id, req.params.id))
      .returning();
    if (!row) { res.status(404).json({ error: "الطلب غير موجود" }); return; }
    res.json(row);
  } catch (err) {
    next(err);
  }
});

export default router;
