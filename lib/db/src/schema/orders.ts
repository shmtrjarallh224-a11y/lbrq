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
import { customersTable, agentsTable, vehicleTypeEnum, vehicleBodyTypeEnum } from "./users";

// ─── Enums ─────────────────────────────────────────────────────────────────

export const orderTypeEnum = pgEnum("order_type", ["transport", "parcel"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending_driver",
  "driver_accepted",
  "price_pending",
  "payment_pending",
  "confirmed",
  "packed",
  "in_transit",
  "approaching",
  "arriving",
  "loaded",
  "on_the_way",
  "destination_reached",
  "delivered",
  "cancelled",
]);

export const cargoTypeEnum = pgEnum("cargo_type", [
  "furniture",
  "commercial",
  "building_materials",
  "other",
]);

export const parcelSizeEnum = pgEnum("parcel_size", [
  "documents",
  "small_carton",
  "medium_carton",
  "large_carton",
  "goods",
]);

export const pickupLocationEnum = pgEnum("pickup_location", [
  "hada_office",
  "manual",
]);

export const locationKindEnum = pgEnum("location_kind", [
  "pickup",
  "dropoff",
  "current",
]);

// ─── Orders (الطلبات) ────────────────────────────────────────────────────────

export const ordersTable = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trackingCode: text("tracking_code").notNull().unique(),
    type: orderTypeEnum("type").notNull(),
    fromGovernorate: text("from_governorate").notNull(),
    toGovernorate: text("to_governorate").notNull(),
    status: orderStatusEnum("status").notNull().default("pending_driver"),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customersTable.id, { onDelete: "restrict" }),
    agentId: uuid("agent_id").references(() => agentsTable.id, {
      onDelete: "set null",
    }),
    vehicleType: vehicleTypeEnum("vehicle_type"),
    vehicleBodyType: vehicleBodyTypeEnum("vehicle_body_type"),
    cargoType: cargoTypeEnum("cargo_type"),
    cargoDescription: text("cargo_description"),
    parcelSize: parcelSizeEnum("parcel_size"),
    pickupLocation: pickupLocationEnum("pickup_location"),
    pickupAddress: text("pickup_address"),
    weight: doublePrecision("weight"),
    distanceKm: doublePrecision("distance_km"),
    price: integer("price"),
    commission: integer("commission"),
    netAmount: integer("net_amount"),
    quoteAmount: integer("quote_amount"),
    quoteEstimatedDays: integer("quote_estimated_days"),
    quoteNote: text("quote_note"),
    recipientName: text("recipient_name"),
    recipientPhone: text("recipient_phone"),
    isVerifiedDriver: boolean("is_verified_driver").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("orders_tracking_code_idx").on(t.trackingCode),
    index("orders_customer_idx").on(t.customerId),
    index("orders_agent_idx").on(t.agentId),
    index("orders_status_idx").on(t.status),
  ],
);

// ─── Order bids (مزايدات السائقين على النقلات) ───────────────────────────────

export const orderBidsTable = pgTable(
  "order_bids",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id").references(() => agentsTable.id, {
      onDelete: "set null",
    }),
    driverName: text("driver_name").notNull(),
    region: text("region").notNull(),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    price: integer("price").notNull(),
    estimatedHours: integer("estimated_hours").notNull(),
    rating: doublePrecision("rating").notNull().default(5),
    tripsCount: integer("trips_count").notNull().default(0),
    verified: boolean("verified").notNull().default(false),
    accepted: boolean("accepted").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("order_bids_order_idx").on(t.orderId)],
);

// ─── Order timeline (مراحل تتبع الطلب) ───────────────────────────────────────

export const orderTimelineTable = pgTable(
  "order_timeline",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
    label: text("label").notNull(),
    completed: boolean("completed").notNull().default(false),
    current: boolean("current").notNull().default(false),
    eventTime: timestamp("event_time", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("order_timeline_order_idx").on(t.orderId)],
);

// ─── Locations (المواقع الجغرافية) ───────────────────────────────────────────

export const locationsTable = pgTable(
  "locations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").references(() => ordersTable.id, {
      onDelete: "cascade",
    }),
    kind: locationKindEnum("kind").notNull(),
    label: text("label"),
    governorate: text("governorate"),
    address: text("address"),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("locations_order_idx").on(t.orderId)],
);

// ─── Zod schemas & types ─────────────────────────────────────────────────────

export const insertOrderSchema = createInsertSchema(ordersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;

export const insertOrderBidSchema = createInsertSchema(orderBidsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertOrderBid = z.infer<typeof insertOrderBidSchema>;
export type OrderBid = typeof orderBidsTable.$inferSelect;

export const insertOrderTimelineSchema = createInsertSchema(
  orderTimelineTable,
).omit({ id: true, createdAt: true });
export type InsertOrderTimeline = z.infer<typeof insertOrderTimelineSchema>;
export type OrderTimeline = typeof orderTimelineTable.$inferSelect;

export const insertLocationSchema = createInsertSchema(locationsTable).omit({
  id: true,
  recordedAt: true,
});
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locationsTable.$inferSelect;
