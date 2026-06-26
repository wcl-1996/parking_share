import { sql } from "drizzle-orm";
import { pgTable, serial, varchar, timestamp, integer, text, boolean, numeric, index, bigint } from "drizzle-orm/pg-core";

// ============ 系统表（禁止删除） ============
export const healthCheck = pgTable("health_check", {
  id: serial().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// ============ 用户表 ============
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    openid: varchar("openid", { length: 128 }),
    phone: varchar("phone", { length: 20 }).notNull().unique(),
    nickname: varchar("nickname", { length: 64 }),
    avatar_url: varchar("avatar_url", { length: 512 }),
    real_name: varchar("real_name", { length: 64 }),
    id_card: varchar("id_card", { length: 18 }),
    id_card_status: varchar("id_card_status", { length: 20 }).default("none"), // none/pending/verified/rejected
    seller_cert_url: varchar("seller_cert_url", { length: 512 }),
    seller_cert_status: varchar("seller_cert_status", { length: 20 }).default("none"), // none/pending/verified/rejected
    current_role: varchar("current_role", { length: 10 }).default("buyer"), // buyer/seller
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("users_phone_idx").on(table.phone),
    index("users_openid_idx").on(table.openid),
  ]
);

// ============ 车场信息表 ============
export const parkingLots = pgTable(
  "parking_lots",
  {
    id: serial().primaryKey(),
    lot_name: varchar("lot_name", { length: 128 }).notNull(),
    address: varchar("address", { length: 256 }).notNull(),
    longitude: numeric("longitude", { precision: 12, scale: 8 }),
    latitude: numeric("latitude", { precision: 12, scale: 8 }),
    district: varchar("district", { length: 32 }).notNull(), // 南明区/云岩区/观山湖区/花溪区/乌当区/白云区/清镇市
    lot_type: varchar("lot_type", { length: 20 }).notNull(), // 住宅小区/写字楼/商场/公共/其他
    monthly_ref_price_min: integer("monthly_ref_price_min"),
    monthly_ref_price_max: integer("monthly_ref_price_max"),
    property_contact: varchar("property_contact", { length: 32 }),
    plate_registration_method: varchar("plate_registration_method", { length: 20 }).default("均可"), // 线下办理/电话登记/线上自助/均可
    plate_registration_note: text("plate_registration_note"),
    status: varchar("status", { length: 10 }).default("normal"), // normal/disabled
    cover_url: varchar("cover_url", { length: 512 }),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("parking_lots_district_idx").on(table.district),
    index("parking_lots_status_idx").on(table.status),
  ]
);

// ============ 车辆表 ============
export const vehicles = pgTable(
  "vehicles",
  {
    id: serial().primaryKey(),
    user_id: varchar("user_id", { length: 36 }).notNull().references(() => users.id),
    plate_number: varchar("plate_number", { length: 10 }).notNull(), // 贵A12345
    vehicle_color: varchar("vehicle_color", { length: 10 }),
    vehicle_type: varchar("vehicle_type", { length: 20 }).default("轿车"),
    is_default: boolean("is_default").default(false),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("vehicles_user_id_idx").on(table.user_id),
  ]
);

// ============ 月卡发布表 ============
export const monthlyCards = pgTable(
  "monthly_cards",
  {
    id: serial().primaryKey(),
    seller_id: varchar("seller_id", { length: 36 }).notNull().references(() => users.id),
    lot_id: integer("lot_id").notNull().references(() => parkingLots.id),
    title: varchar("title", { length: 128 }).notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    duration_months: integer("duration_months").default(1).notNull(),
    available_start: varchar("available_start", { length: 10 }), // 2026-07
    available_end: varchar("available_end", { length: 10 }), // 2026-12
    description: text("description"),
    status: varchar("status", { length: 20 }).default("active"), // active/sold/offline/expired
    cover_url: varchar("cover_url", { length: 512 }),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("monthly_cards_seller_id_idx").on(table.seller_id),
    index("monthly_cards_lot_id_idx").on(table.lot_id),
    index("monthly_cards_status_idx").on(table.status),
  ]
);

// ============ 订单表 ============
export const orders = pgTable(
  "orders",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    buyer_id: varchar("buyer_id", { length: 36 }).notNull().references(() => users.id),
    seller_id: varchar("seller_id", { length: 36 }).notNull().references(() => users.id),
    card_id: integer("card_id").notNull().references(() => monthlyCards.id),
    lot_id: integer("lot_id").notNull().references(() => parkingLots.id),
    vehicle_id: integer("vehicle_id").references(() => vehicles.id),
    plate_number: varchar("plate_number", { length: 10 }),
    order_no: varchar("order_no", { length: 32 }).notNull().unique(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    total_amount: numeric("total_amount", { precision: 10, scale: 2 }),
    service_fee: numeric("service_fee", { precision: 10, scale: 2 }).notNull(),
    seller_income: numeric("seller_income", { precision: 10, scale: 2 }).notNull(),
    status: varchar("status", { length: 20 }).default("pending_payment").notNull(),
    // pending_payment -> paid -> confirmed -> in_use -> completed
    // pending_payment -> cancelled
    // paid/confirmed -> refunding -> refunded
    pay_method: varchar("pay_method", { length: 20 }), // wechat/alipay
    pay_time: timestamp("pay_time", { withTimezone: true }),
    register_confirm_time: timestamp("register_confirm_time", { withTimezone: true }),
    use_confirm_time: timestamp("use_confirm_time", { withTimezone: true }),
    register_cert_url: varchar("register_cert_url", { length: 512 }),
    start_date: varchar("start_date", { length: 10 }),
    end_date: varchar("end_date", { length: 10 }),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("orders_buyer_id_idx").on(table.buyer_id),
    index("orders_seller_id_idx").on(table.seller_id),
    index("orders_card_id_idx").on(table.card_id),
    index("orders_status_idx").on(table.status),
    index("orders_order_no_idx").on(table.order_no),
    index("orders_created_at_idx").on(table.created_at),
  ]
);

// ============ 通知表 ============
export const notifications = pgTable(
  "notifications",
  {
    id: serial().primaryKey(),
    user_id: varchar("user_id", { length: 36 }).notNull().references(() => users.id),
    type: varchar("type", { length: 32 }).notNull(), // order_paid/register_needed/register_done/use_confirm/expiring/dispute
    title: varchar("title", { length: 128 }).notNull(),
    content: text("content").notNull(),
    related_id: varchar("related_id", { length: 36 }), // 关联的订单ID
    is_read: boolean("is_read").default(false),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("notifications_user_id_idx").on(table.user_id),
    index("notifications_is_read_idx").on(table.is_read),
  ]
);

// ============ 评价表 ============
export const reviews = pgTable(
  "reviews",
  {
    id: serial().primaryKey(),
    order_id: varchar("order_id", { length: 36 }).notNull().references(() => orders.id),
    reviewer_id: varchar("reviewer_id", { length: 36 }).notNull().references(() => users.id),
    reviewee_id: varchar("reviewee_id", { length: 36 }).notNull().references(() => users.id),
    rating: integer("rating").notNull(), // 1-5
    content: text("content"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("reviews_order_id_idx").on(table.order_id),
    index("reviews_reviewee_id_idx").on(table.reviewee_id),
  ]
);

// ============ 纠纷表 ============
export const disputes = pgTable(
  "disputes",
  {
    id: serial().primaryKey(),
    order_id: varchar("order_id", { length: 36 }).notNull().references(() => orders.id),
    initiator_id: varchar("initiator_id", { length: 36 }).notNull().references(() => users.id),
    reason: text("reason").notNull(),
    evidence_urls: text("evidence_urls"), // JSON array of URLs
    status: varchar("status", { length: 20 }).default("pending").notNull(), // pending/processing/resolved
    result: varchar("result", { length: 20 }), // refund/reject/partial_refund
    admin_note: text("admin_note"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("disputes_order_id_idx").on(table.order_id),
    index("disputes_status_idx").on(table.status),
  ]
);
