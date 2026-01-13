import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  uuid: text("uuid").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  brand: text("brand"),
  model: text("model"),
  condition: text("condition").default("seminovo"),
  stock: integer("stock").default(1),
  imageUrl: text("image_url"),
  imageUrls: text("image_urls").default("[]"),
  featured: integer("featured", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date())
});

export const serviceBookings = sqliteTable("service_bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  uuid: text("uuid").notNull().unique(),
  serviceType: text("service_type").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),
  deviceDescription: text("device_description").notNull(),
  problemDescription: text("problem_description").notNull(),
  preferredDate: text("preferred_date"),
  status: text("status").default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date())
});

export const pcComponents = sqliteTable("pc_components", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  uuid: text("uuid").notNull().unique(),
  type: text("type").notNull(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  price: real("price").notNull(),
  imageUrl: text("image_url"),
  specs: text("specs").default("{}"),
  platform: text("platform"),
  socket: text("socket"),
  chipset: text("chipset"),
  memoryType: text("memory_type"),
  formFactor: text("form_factor"),
  tdp: integer("tdp"),
  wattage: integer("wattage"),
  maxGpuLength: integer("max_gpu_length"),
  gpuLength: integer("gpu_length"),
  stock: integer("stock").default(1),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date())
});

export const insertProductDBSchema = createInsertSchema(products).omit({ id: true, createdAt: true, updatedAt: true });
export const insertServiceBookingDBSchema = createInsertSchema(serviceBookings).omit({ id: true, createdAt: true });
export const insertPCComponentDBSchema = createInsertSchema(pcComponents).omit({ id: true, createdAt: true, updatedAt: true });

export * from "./schema";
