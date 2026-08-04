import { Router, type IRouter } from "express";
import { sql, eq, and } from "drizzle-orm";
import {
  db,
  ordersTable,
  customersTable,
  agentsTable,
  paymentsTable,
} from "@workspace/db";

const router: IRouter = Router();

// مؤشرات لوحة التحكم (KPIs)
router.get("/stats", async (_req, res, next) => {
  try {
    const [
      [orders],
      [delivered],
      [cancelled],
      [customers],
      [agents],
      [verifiedAgents],
      [pendingAgents],
      [paidAgg],
      [pendingPayments],
      [underReviewPayments],
    ] = await Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(ordersTable),
      db.select({ c: sql<number>`count(*)::int` }).from(ordersTable).where(eq(ordersTable.status, "delivered")),
      db.select({ c: sql<number>`count(*)::int` }).from(ordersTable).where(eq(ordersTable.status, "cancelled")),
      db.select({ c: sql<number>`count(*)::int` }).from(customersTable),
      db.select({ c: sql<number>`count(*)::int` }).from(agentsTable),
      db.select({ c: sql<number>`count(*)::int` }).from(agentsTable).where(eq(agentsTable.verified, true)),
      db.select({ c: sql<number>`count(*)::int` }).from(agentsTable).where(eq(agentsTable.status, "pending")),
      db
        .select({
          revenue: sql<number>`coalesce(sum(${paymentsTable.amount}),0)::int`,
          commission: sql<number>`coalesce(sum(${paymentsTable.commission}),0)::int`,
        })
        .from(paymentsTable)
        .where(eq(paymentsTable.status, "paid")),
      db.select({ c: sql<number>`count(*)::int` }).from(paymentsTable).where(eq(paymentsTable.status, "pending")),
      db.select({ c: sql<number>`count(*)::int` }).from(paymentsTable).where(eq(paymentsTable.status, "under_review")),
    ]);

    const [activeOrders] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(ordersTable)
      .where(
        and(
          sql`${ordersTable.status} not in ('delivered','cancelled')`,
        ),
      );

    res.json({
      totalOrders: orders.c,
      activeOrders: activeOrders.c,
      deliveredOrders: delivered.c,
      cancelledOrders: cancelled.c,
      totalCustomers: customers.c,
      totalAgents: agents.c,
      verifiedAgents: verifiedAgents.c,
      pendingAgents: pendingAgents.c,
      totalRevenue: paidAgg.revenue,
      totalCommission: paidAgg.commission,
      pendingPayments: pendingPayments.c,
      underReviewPayments: underReviewPayments.c,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
