import {
  pgTable,
  uuid,
  text,
  integer,
  doublePrecision,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ordersTable } from "./orders";
import { agentsTable } from "./users";

// ─── Enums ─────────────────────────────────────────────────────────────────

export const paymentMethodEnum = pgEnum("payment_method", [
  "jawali",
  "flooss",
  "mobile_money",
  "jeeb",
  "one_cash",
  "cash",
  "bank_light",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "paid",
  "pending",
  "under_review",
  "rejected",
]);

export const walletOwnerEnum = pgEnum("wallet_owner_type", [
  "platform",
  "agent",
]);

export const walletTxnTypeEnum = pgEnum("wallet_txn_type", [
  "commission",
  "payout",
  "credit",
  "debit",
]);

export const commissionStatusEnum = pgEnum("commission_status", [
  "pending",
  "collected",
  "reversed",
]);

// ─── Payments (المدفوعات) ────────────────────────────────────────────────────

export const paymentsTable = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    status: paymentStatusEnum("status").notNull().default("pending"),
    method: paymentMethodEnum("method"),
    transactionId: text("transaction_id"),
    amount: integer("amount"),
    commission: integer("commission"),
    netAmount: integer("net_amount"),
    receiptUrl: text("receipt_url"),
    notes: text("notes"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("payments_order_idx").on(t.orderId),
    index("payments_status_idx").on(t.status),
  ],
);

// ─── Wallets (المحافظ) ───────────────────────────────────────────────────────

export const walletsTable = pgTable(
  "wallets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerType: walletOwnerEnum("owner_type").notNull(),
    agentId: uuid("agent_id").references(() => agentsTable.id, {
      onDelete: "cascade",
    }),
    balance: integer("balance").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("wallets_agent_idx").on(t.agentId)],
);

// ─── Wallet transactions (حركات المحفظة) ─────────────────────────────────────

export const walletTransactionsTable = pgTable(
  "wallet_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    walletId: uuid("wallet_id")
      .notNull()
      .references(() => walletsTable.id, { onDelete: "cascade" }),
    orderId: uuid("order_id").references(() => ordersTable.id, {
      onDelete: "set null",
    }),
    type: walletTxnTypeEnum("type").notNull(),
    amount: integer("amount").notNull(),
    netAmount: integer("net_amount"),
    method: paymentMethodEnum("method"),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("wallet_txn_wallet_idx").on(t.walletId),
    index("wallet_txn_order_idx").on(t.orderId),
  ],
);

// ─── Commissions (العمولات) ──────────────────────────────────────────────────

export const commissionsTable = pgTable(
  "commissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    rate: doublePrecision("rate").notNull().default(0.065),
    amount: integer("amount").notNull(),
    status: commissionStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("commissions_order_idx").on(t.orderId)],
);

// ─── Zod schemas & types ─────────────────────────────────────────────────────

export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof paymentsTable.$inferSelect;

export const insertWalletSchema = createInsertSchema(walletsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof walletsTable.$inferSelect;

export const insertWalletTransactionSchema = createInsertSchema(
  walletTransactionsTable,
).omit({ id: true, createdAt: true });
export type InsertWalletTransaction = z.infer<
  typeof insertWalletTransactionSchema
>;
export type WalletTransaction = typeof walletTransactionsTable.$inferSelect;

export const insertCommissionSchema = createInsertSchema(commissionsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertCommission = z.infer<typeof insertCommissionSchema>;
export type Commission = typeof commissionsTable.$inferSelect;
