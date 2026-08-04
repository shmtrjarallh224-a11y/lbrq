import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import {
  db,
  walletsTable,
  walletTransactionsTable,
  commissionsTable,
} from "@workspace/db";

const router: IRouter = Router();

// قائمة المحافظ
router.get("/wallets", async (_req, res, next) => {
  try {
    const rows = await db.select().from(walletsTable);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// حركات محفظة معينة
router.get("/wallets/:id/transactions", async (req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(walletTransactionsTable)
      .where(eq(walletTransactionsTable.walletId, req.params.id))
      .orderBy(desc(walletTransactionsTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// كل حركات المحافظ
router.get("/wallet-transactions", async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(walletTransactionsTable)
      .orderBy(desc(walletTransactionsTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// العمولات
router.get("/commissions", async (_req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(commissionsTable)
      .orderBy(desc(commissionsTable.createdAt));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
