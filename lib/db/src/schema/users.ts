import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ─── Enums ─────────────────────────────────────────────────────────────────

export const vehicleTypeEnum = pgEnum("vehicle_type", [
  "trailer",
  "large_truck",
  "medium_truck",
  "pickup",
]);

export const vehicleBodyTypeEnum = pgEnum("vehicle_body_type", [
  "open",
  "closed",
]);

export const userStatusEnum = pgEnum("user_status", ["active", "suspended"]);

export const agentStatusEnum = pgEnum("agent_status", [
  "active",
  "suspended",
  "pending",
]);

export const adminRoleEnum = pgEnum("admin_role", [
  "super_admin",
  "operations_manager",
  "accountant",
  "customer_service",
  "system_monitor",
]);

// ─── Customers (العملاء) ─────────────────────────────────────────────────────

export const customersTable = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email"),
    passwordHash: text("password_hash").notNull(),
    governorate: text("governorate").notNull(),
    ordersCount: integer("orders_count").notNull().default(0),
    totalSpent: integer("total_spent").notNull().default(0),
    status: userStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("customers_phone_idx").on(t.phone)],
);

// ─── Agents / Drivers (الوكلاء / السائقون) ───────────────────────────────────

export const agentsTable = pgTable(
  "agents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email"),
    passwordHash: text("password_hash").notNull(),
    governorate: text("governorate").notNull(),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    vehicleBodyType: vehicleBodyTypeEnum("vehicle_body_type"),
    licensePlate: text("license_plate"),
    rating: doublePrecision("rating").notNull().default(5),
    tripsCount: integer("trips_count").notNull().default(0),
    totalEarned: integer("total_earned").notNull().default(0),
    verified: boolean("verified").notNull().default(false),
    status: agentStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("agents_phone_idx").on(t.phone),
    index("agents_governorate_idx").on(t.governorate),
  ],
);

// ─── Admin users (موظفو لوحة التحكم) ─────────────────────────────────────────

export const adminUsersTable = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: adminRoleEnum("role").notNull(),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  status: userStatusEnum("status").notNull().default("active"),
  lastLogin: timestamp("last_login", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Zod schemas & types ─────────────────────────────────────────────────────

export const insertCustomerSchema = createInsertSchema(customersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customersTable.$inferSelect;

export const insertAgentSchema = createInsertSchema(agentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;

export const insertAdminUserSchema = createInsertSchema(adminUsersTable).omit({
  id: true,
  createdAt: true,
});
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsersTable.$inferSelect;
