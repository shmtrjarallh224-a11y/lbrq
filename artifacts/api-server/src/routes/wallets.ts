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
router.get("/wallets", async (_req, res) => {
  const rows = await db.select().from(walletsTable);
  res.json(rows);
});

// حركات محفظة معينة
router.get("/wallets/:id/transactions", async (req, res) => {
  const rows = await db
    .select()
    .from(walletTransactionsTable)
    .where(eq(walletTransactionsTable.walletId, req.params.id))
    .orderBy(desc(walletTransactionsTable.createdAt));
  res.json(rows);
});

// كل حركات المحافظ
router.get("/wallet-transactions", async (_req, res) => {
  const rows = await db
    .select()
    .from(walletTransactionsTable)
    .orderBy(desc(walletTransactionsTable.createdAt));
  res.json(rows);
});

// العمولات
router.get("/commissions", async (_req, res) => {
  const rows = await db
    .select()
    .from(commissionsTable)
    .orderBy(desc(commissionsTable.createdAt));
  res.json(rows);
});

export default router;
