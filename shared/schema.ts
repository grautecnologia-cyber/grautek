import { z } from "zod";
import { pgTable, text, serial, integer, boolean, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// ============ DRIZZLE POSTGRESQL TABLES ============

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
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
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const serviceBookings = pgTable("service_bookings", {
  id: serial("id").primaryKey(),
  uuid: text("uuid").notNull().unique(),
  serviceType: text("service_type").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),
  deviceDescription: text("device_description").notNull(),
  problemDescription: text("problem_description").notNull(),
  preferredDate: text("preferred_date"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow()
});

export const pcComponents = pgTable("pc_components", {
  id: serial("id").primaryKey(),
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
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Drizzle Insert Schemas
export const insertProductDBSchema = createInsertSchema(products).omit({ id: true, createdAt: true, updatedAt: true });
export const insertServiceBookingDBSchema = createInsertSchema(serviceBookings).omit({ id: true, createdAt: true });
export const insertPCComponentDBSchema = createInsertSchema(pcComponents).omit({ id: true, createdAt: true, updatedAt: true });

// ============ ZOD SCHEMAS (API Layer) ============

// Product Categories
export const productCategories = [
  "videogames",
  "controles",
  "notebooks",
  "pcs",
  "pecas",
  "impressoras",
  "celulares",
  "tablets",
  "acessorios",
  "outros"
] as const;

export type ProductCategory = typeof productCategories[number];

export const categoryLabels: Record<ProductCategory, string> = {
  videogames: "Video Games",
  controles: "Controles",
  notebooks: "Notebooks",
  pcs: "Computadores",
  pecas: "Peças",
  impressoras: "Impressoras",
  celulares: "Celulares",
  tablets: "Tablets",
  acessorios: "Acessórios",
  outros: "Outros"
};

// Subcategories for each category
export const categorySubcategories: Record<ProductCategory, string[]> = {
  videogames: [
    "PlayStation 5",
    "PlayStation 4",
    "PlayStation 3",
    "PlayStation 2",
    "Xbox Series X/S",
    "Xbox One",
    "Xbox 360",
    "Nintendo Switch",
    "Nintendo 3DS",
    "Jogos PS5",
    "Jogos PS4",
    "Jogos PS3",
    "Jogos Xbox",
    "Jogos Nintendo",
    "Acessórios Console"
  ],
  controles: [
    "Controle PS5",
    "Controle PS4",
    "Controle PS3",
    "Controle PS2",
    "Controle Xbox Series",
    "Controle Xbox One",
    "Controle Xbox 360",
    "Controle Nintendo",
    "Controle PC",
    "Controle Genérico",
    "Volantes",
    "Joysticks"
  ],
  notebooks: [
    "Notebook Gamer",
    "Notebook Empresarial",
    "Notebook Básico",
    "Ultrabook",
    "Chromebook",
    "MacBook"
  ],
  pcs: [
    "PC Gamer",
    "PC Escritório",
    "PC Básico",
    "All-in-One",
    "Mini PC",
    "Workstation"
  ],
  pecas: [
    "Processadores",
    "Placas de Vídeo",
    "Memória RAM",
    "SSD / HD",
    "Placas-Mãe",
    "Fontes",
    "Gabinetes",
    "Coolers",
    "Placas de Rede",
    "Placas de Som"
  ],
  impressoras: [
    "Impressora Jato de Tinta",
    "Impressora Laser",
    "Multifuncional",
    "Impressora Térmica",
    "Cartuchos",
    "Toners",
    "Papel"
  ],
  celulares: [
    "iPhone",
    "Samsung Galaxy",
    "Motorola",
    "Xiaomi",
    "Realme",
    "Outros Smartphones",
    "Capas e Películas",
    "Suportes"
  ],
  tablets: [
    "iPad",
    "Samsung Galaxy Tab",
    "Tablets Android",
    "Tablets Windows",
    "Capas Tablet",
    "Canetas Stylus"
  ],
  acessorios: [
    "Cabos",
    "Carregadores",
    "Fones de Ouvido",
    "Caixas de Som",
    "Mouses",
    "Teclados",
    "Webcams",
    "Microfones",
    "Hubs USB",
    "Adaptadores",
    "Pilhas e Baterias",
    "Suportes",
    "Mousepads"
  ],
  outros: [
    "Eletrônicos",
    "Escritório",
    "Casa",
    "Outros"
  ]
};

// Price ranges for filtering
export const priceRanges = [
  { min: 0, max: 50, label: "Até R$ 50" },
  { min: 50, max: 100, label: "R$ 50 - R$ 100" },
  { min: 100, max: 200, label: "R$ 100 - R$ 200" },
  { min: 200, max: 500, label: "R$ 200 - R$ 500" },
  { min: 500, max: 1000, label: "R$ 500 - R$ 1.000" },
  { min: 1000, max: 2000, label: "R$ 1.000 - R$ 2.000" },
  { min: 2000, max: Infinity, label: "Acima de R$ 2.000" }
] as const;

export type PriceRange = typeof priceRanges[number];

// Product Schema
export const productSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  category: z.enum(productCategories),
  subcategory: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  condition: z.enum(["novo", "seminovo", "usado"]).default("seminovo"),
  stock: z.number().int().min(0).default(1),
  imageUrl: z.string().optional(),
  imageUrls: z.array(z.string()).default([]),
  featured: z.boolean().default(false)
});

export const insertProductSchema = productSchema.omit({ id: true });
export type Product = z.infer<typeof productSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;

// Cart Item Schema
export const cartItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive()
});

export type CartItem = z.infer<typeof cartItemSchema>;

// Cart Schema (with product details for display)
export const cartWithProductSchema = z.object({
  product: productSchema,
  quantity: z.number().int().positive()
});

export type CartWithProduct = z.infer<typeof cartWithProductSchema>;

// Service Types
export const serviceTypes = [
  "montagem",
  "preventiva",
  "reparo_videogame",
  "reparo_controle",
  "reparo_notebook",
  "reparo_pc",
  "reparo_placa",
  "reparo_impressora",
  "reparo_celular",
  "reparo_tablet"
] as const;

export type ServiceType = typeof serviceTypes[number];

export const serviceLabels: Record<ServiceType, string> = {
  montagem: "Montagem de PC",
  preventiva: "Manutenção Preventiva",
  reparo_videogame: "Reparo de Video Game",
  reparo_controle: "Reparo de Controle",
  reparo_notebook: "Reparo de Notebook",
  reparo_pc: "Reparo de PC",
  reparo_placa: "Reparo de Placa",
  reparo_impressora: "Reparo de Impressora",
  reparo_celular: "Reparo de Celular",
  reparo_tablet: "Reparo de Tablet"
};

export const serviceEstimates: Record<ServiceType, string> = {
  montagem: "Até 7 dias",
  preventiva: "No mesmo dia",
  reparo_videogame: "Até 7 dias",
  reparo_controle: "1-3 dias",
  reparo_notebook: "Até 7 dias",
  reparo_pc: "Até 7 dias",
  reparo_placa: "Até 7 dias",
  reparo_impressora: "3-5 dias",
  reparo_celular: "1-5 dias",
  reparo_tablet: "1-5 dias"
};

// Service Booking Schema
export const serviceBookingSchema = z.object({
  id: z.string(),
  serviceType: z.enum(serviceTypes),
  customerName: z.string().min(1),
  customerPhone: z.string().min(10),
  customerEmail: z.string().email().optional(),
  deviceDescription: z.string().min(1),
  problemDescription: z.string().min(1),
  preferredDate: z.string().optional(),
  status: z.enum(["pending", "confirmed", "in_progress", "completed", "cancelled"]).default("pending"),
  createdAt: z.string()
});

export const insertServiceBookingSchema = serviceBookingSchema.omit({ id: true, status: true, createdAt: true });
export type ServiceBooking = z.infer<typeof serviceBookingSchema>;
export type InsertServiceBooking = z.infer<typeof insertServiceBookingSchema>;

// Shipping Options
export const shippingOptionSchema = z.object({
  type: z.enum(["correios", "sedex", "retirada"]),
  label: z.string(),
  price: z.number(),
  estimatedDays: z.string(),
  available: z.boolean()
});

export type ShippingOption = z.infer<typeof shippingOptionSchema>;

// Order Schema (for WhatsApp checkout tracking)
export const orderSchema = z.object({
  id: z.string(),
  items: z.array(cartWithProductSchema),
  subtotal: z.number(),
  shippingOption: shippingOptionSchema.optional(),
  shippingAddress: z.string().optional(),
  customerName: z.string(),
  customerPhone: z.string(),
  paymentMethod: z.enum(["pix_adiantado", "pix_retirada", "cartao_retirada", "dinheiro_retirada"]),
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]).default("pending"),
  createdAt: z.string()
});

export type Order = z.infer<typeof orderSchema>;

// Admin User (keeping original user schema structure)
export const adminUserSchema = z.object({
  id: z.string(),
  username: z.string().min(1),
  password: z.string().min(6)
});

export const insertAdminUserSchema = adminUserSchema.omit({ id: true });
export type AdminUser = z.infer<typeof adminUserSchema>;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

// Legacy User types for compatibility
export type User = AdminUser;
export type InsertUser = InsertAdminUser;

// PC Builder Component Types
export const pcPlatforms = ["intel", "amd", "xeon"] as const;
export type PCPlatform = typeof pcPlatforms[number];

export const socketTypes = [
  "LGA775", "LGA1156", "LGA1155", "LGA1150", "LGA1151", "LGA1200", "LGA1366", "LGA1700", "LGA1851",
  "FM1", "FM2", "AM3", "AM3+", "AM4", "AM5",
  "LGA2011", "LGA2011-3", "LGA2066"
] as const;
export type SocketType = typeof socketTypes[number];

export const chipsetTypes = [
  "Z390", "Z490", "Z590", "Z690", "Z790", "B660", "B760", "H610", "H670",
  "X570", "B550", "A520", "X670", "B650", "A620",
  "X79", "X99", "X299"
] as const;
export type ChipsetType = typeof chipsetTypes[number];

export const memoryTypes = ["DDR3", "DDR4", "DDR5"] as const;
export type MemoryType = typeof memoryTypes[number];

export const formFactorTypes = ["ATX", "Micro-ATX", "Mini-ITX", "E-ATX"] as const;
export type FormFactorType = typeof formFactorTypes[number];

export const pcComponentSchema = z.object({
  id: z.string(),
  type: z.enum(["cpu", "motherboard", "ram", "storage", "gpu", "psu", "case", "os"]),
  name: z.string(),
  brand: z.string(),
  price: z.number().positive(),
  imageUrl: z.string().optional(),
  specs: z.record(z.string(), z.any()),
  platform: z.enum(pcPlatforms).optional(),
  socket: z.enum(socketTypes).optional(),
  chipset: z.enum(chipsetTypes).optional(),
  memoryType: z.enum(memoryTypes).optional(),
  formFactor: z.enum(formFactorTypes).optional(),
  tdp: z.number().optional(),
  wattage: z.number().optional(),
  maxGpuLength: z.number().optional(),
  gpuLength: z.number().optional(),
  stock: z.number().int().min(0).default(1)
});

export type PCComponent = z.infer<typeof pcComponentSchema>;
export const insertPCComponentSchema = pcComponentSchema.omit({ id: true });
export type InsertPCComponent = z.infer<typeof insertPCComponentSchema>;

export const pcBuildSchema = z.object({
  platform: z.enum(pcPlatforms).optional(),
  cpu: pcComponentSchema.optional(),
  motherboard: pcComponentSchema.optional(),
  ram: pcComponentSchema.optional(),
  storage: pcComponentSchema.optional(),
  gpu: pcComponentSchema.optional(),
  psu: pcComponentSchema.optional(),
  case: pcComponentSchema.optional(),
  os: pcComponentSchema.optional()
});

export type PCBuild = z.infer<typeof pcBuildSchema>;

// Business Info
export const businessInfo = {
  name: "Grautek",
  fullName: "Loja Grautek",
  slogan: "Tecnologia e Assistência em Belford Roxo",
  address: "Rua Itaboraí, 195 - Heliópolis, Belford Roxo - RJ",
  whatsapp: "+5521973766522",
  whatsappLink: "https://wa.me/5521973766522",
  instagram: "@grautecnologia",
  instagramLink: "https://instagram.com/grautecnologia",
  email: "grautecnologia@gmail.com",
  hours: {
    weekdays: "Segunda a Sexta: 10h às 18h",
    saturday: "Sábado: 9h às 13h",
    sunday: "Domingo: Fechado"
  },
  originCep: "26130-000" // Belford Roxo CEP for shipping calculation
};
