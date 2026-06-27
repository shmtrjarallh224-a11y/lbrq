import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ordersTable } from "./orders";
import { adminUsersTable, adminRoleEnum } from "./users";

// ─── Enums ─────────────────────────────────────────────────────────────────

export const notificationRecipientEnum = pgEnum("notification_recipient", [
  "customer",
  "agent",
  "admin",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
  "order",
  "payment",
  "agent",
  "system",
  "alert",
]);

export const senderTypeEnum = pgEnum("sender_type", ["customer", "driver"]);

// ─── Notifications (الإشعارات) ───────────────────────────────────────────────

export const notificationsTable = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recipientType: notificationRecipientEnum("recipient_type").notNull(),
    recipientId: uuid("recipient_id"),
    orderId: uuid("order_id").references(() => ordersTable.id, {
      onDelete: "cascade",
    }),
    type: notificationTypeEnum("type").notNull().default("order"),
    title: text("title").notNull(),
    body: text("body").notNull(),
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("notifications_recipient_idx").on(t.recipientType, t.recipientId),
    index("notifications_order_idx").on(t.orderId),
  ],
);

// ─── Chat messages (المحادثات) ───────────────────────────────────────────────

export const chatMessagesTable = pgTable(
  "chat_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id"),
    senderName: text("sender_name").notNull(),
    senderType: senderTypeEnum("sender_type").notNull(),
    text: text("text"),
    imageUri: text("image_uri"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("chat_messages_order_idx").on(t.orderId)],
);

// ─── Activity logs (سجل نشاط لوحة التحكم) ─────────────────────────────────────

export const activityLogsTable = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    adminUserId: uuid("admin_user_id").references(() => adminUsersTable.id, {
      onDelete: "set null",
    }),
    userName: text("user_name").notNull(),
    userRole: adminRoleEnum("user_role").notNull(),
    action: text("action").notNull(),
    details: text("details").notNull(),
    target: text("target"),
    ip: text("ip"),
    device: text("device"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("activity_logs_admin_idx").on(t.adminUserId)],
);

// ─── Zod schemas & types ─────────────────────────────────────────────────────

export const insertNotificationSchema = createInsertSchema(
  notificationsTable,
).omit({ id: true, createdAt: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notificationsTable.$inferSelect;

export const insertChatMessageSchema = createInsertSchema(chatMessagesTable).omit(
  { id: true, createdAt: true },
);
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;

export const insertActivityLogSchema = createInsertSchema(activityLogsTable).omit(
  { id: true, createdAt: true },
);
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogsTable.$inferSelect;
