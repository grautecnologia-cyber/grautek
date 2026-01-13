import { PostgresStorage } from "./postgres-storage";
import { eq, like, or, desc, sql, and } from "drizzle-orm";
import { db, reportDatabaseError, clearDatabaseError } from "./db";
import {
  products,
  serviceBookings,
  pcComponents,
  type Product,
  type InsertProduct,
  type ServiceBooking,
  type InsertServiceBooking,
  type ProductCategory,
  type PCComponent,
  type InsertPCComponent,
} from "@shared/schema";

const DEFAULT_QUERY_TIMEOUT = 5000;

class QueryTimeoutError extends Error {
  constructor(timeout: number) {
    super(`Query timeout after ${timeout}ms`);
    this.name = "QueryTimeoutError";
  }
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeout = DEFAULT_QUERY_TIMEOUT,
): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new QueryTimeoutError(timeout)),
      timeout,
    );
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

async function withRetry<T>(
  queryFn: () => Promise<T>,
  retries = 2,
): Promise<T> {
  try {
    return await withTimeout(queryFn());
  } catch (err) {
    if (retries > 0 && isConnectionError(err)) {
      console.warn(`DB_RETRY: Retrying query, ${retries} attempts left...`);
      await new Promise((r) => setTimeout(r, 300));
      return withRetry(queryFn, retries - 1);
    }
    throw err;
  }
}

function isConnectionError(error: unknown): boolean {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes("fetch failed") ||
      msg.includes("connection") ||
      msg.includes("socket") ||
      msg.includes("network") ||
      msg.includes("econnrefused") ||
      msg.includes("timeout") ||
      error.name === "QueryTimeoutError"
    );
  }
  return false;
}

function handleDatabaseError(error: unknown): never {
  if (isConnectionError(error)) {
    reportDatabaseError(
      error instanceof Error ? error : new Error(String(error)),
    );
  }
  throw error;
}

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getActiveProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: ProductCategory): Promise<Product[]>;
  getFeaturedProducts(limit?: number): Promise<Product[]>;
  searchProducts(query: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(
    id: string,
    product: Partial<InsertProduct>,
  ): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  getProductCount(): Promise<number>;

  getServiceBookings(): Promise<ServiceBooking[]>;
  getServiceBooking(id: string): Promise<ServiceBooking | undefined>;
  createServiceBooking(booking: InsertServiceBooking): Promise<ServiceBooking>;
  updateServiceBookingStatus(
    id: string,
    status: ServiceBooking["status"],
  ): Promise<ServiceBooking | undefined>;
  deleteServiceBooking(id: string): Promise<boolean>;

  getPCComponents(): Promise<PCComponent[]>;
  getActivePCComponents(): Promise<PCComponent[]>;
  getPCComponent(id: string): Promise<PCComponent | undefined>;
  getPCComponentsByType(type: string): Promise<PCComponent[]>;
  createPCComponent(component: InsertPCComponent): Promise<PCComponent>;
  updatePCComponent(
    id: string,
    component: Partial<InsertPCComponent>,
  ): Promise<PCComponent | undefined>;
  deletePCComponent(id: string): Promise<boolean>;
  getPCComponentCount(): Promise<number>;
}

function dbProductToProduct(row: typeof products.$inferSelect): Product {
  let imageUrls: string[] = [];
  try {
    if (row.imageUrls) {
      imageUrls =
        typeof row.imageUrls === "string"
          ? JSON.parse(row.imageUrls)
          : row.imageUrls;
    }
  } catch (e) {
    console.error(`Error parsing imageUrls for product ${row.uuid}:`, e);
    if (row.imageUrl) imageUrls = [row.imageUrl];
  }

  if (imageUrls.length === 0 && row.imageUrl) imageUrls = [row.imageUrl];

  return {
    id: row.uuid,
    name: row.name,
    description: row.description || undefined,
    price: row.price,
    originalPrice: row.originalPrice || undefined,
    category: row.category as ProductCategory,
    subcategory: row.subcategory || undefined,
    brand: row.brand || undefined,
    model: row.model || undefined,
    condition: (row.condition || "seminovo") as "novo" | "seminovo" | "usado",
    stock: row.stock || 1,
    imageUrl: row.imageUrl || undefined,
    imageUrls: imageUrls,
    featured: row.featured || false,
  };
}

function dbServiceBookingToServiceBooking(
  row: typeof serviceBookings.$inferSelect,
): ServiceBooking {
  return {
    id: row.uuid,
    serviceType: row.serviceType as any,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail || undefined,
    deviceDescription: row.deviceDescription,
    problemDescription: row.problemDescription,
    preferredDate: row.preferredDate || undefined,
    status: row.status as any,
    createdAt: row.createdAt?.toISOString() || new Date().toISOString(),
  };
}

function dbPCComponentToComponent(
  row: typeof pcComponents.$inferSelect,
): PCComponent {
  let specs = {};
  try {
    if (row.specs) {
      specs = typeof row.specs === "string" ? JSON.parse(row.specs) : row.specs;
    }
  } catch (e) {
    console.error(`Error parsing specs for component ${row.uuid}:`, e);
  }

  return {
    id: row.uuid,
    type: row.type as PCComponent["type"],
    name: row.name,
    brand: row.brand,
    price: row.price,
    imageUrl: row.imageUrl || undefined,
    specs: specs,
    platform: row.platform as PCComponent["platform"],
    socket: row.socket as PCComponent["socket"],
    chipset: row.chipset as PCComponent["chipset"],
    memoryType: row.memoryType as PCComponent["memoryType"],
    formFactor: row.formFactor as PCComponent["formFactor"],
    tdp: row.tdp || undefined,
    wattage: row.wattage || undefined,
    maxGpuLength: row.maxGpuLength || undefined,
    gpuLength: row.gpuLength || undefined,
    stock: row.stock || 1,
  };
}

export class PostgresStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select({
            id: products.id,
            uuid: products.uuid,
            name: products.name,
            description: products.description,
            price: products.price,
            originalPrice: products.originalPrice,
            category: products.category,
            subcategory: products.subcategory,
            condition: products.condition,
            stock: products.stock,
            imageUrl: products.imageUrl,
            imageUrls: products.imageUrls,
            featured: products.featured,
            brand: products.brand,
            model: products.model,
            createdAt: products.createdAt,
            updatedAt: products.updatedAt,
          })
          .from(products)
          .orderBy(desc(products.createdAt)),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbProductToProduct as any);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getActiveProducts(): Promise<Product[]> {
    return this.getProducts();
  }

  async getProduct(id: string): Promise<Product | undefined> {
    try {
      const rows = await withRetry(() =>
        db.select().from(products).where(eq(products.uuid, id)),
      );
      clearDatabaseError();
      return rows[0] ? dbProductToProduct(rows[0]) : undefined;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getProductsByCategory(category: ProductCategory): Promise<Product[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select()
          .from(products)
          .where(eq(products.category, category))
          .orderBy(desc(products.createdAt)),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbProductToProduct);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getFeaturedProducts(limit: number = 20): Promise<Product[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select({
            id: products.id,
            uuid: products.uuid,
            name: products.name,
            description: products.description,
            price: products.price,
            originalPrice: products.originalPrice,
            category: products.category,
            subcategory: products.subcategory,
            condition: products.condition,
            stock: products.stock,
            imageUrl: products.imageUrl,
            imageUrls: products.imageUrls,
            featured: products.featured,
            brand: products.brand,
            model: products.model,
            createdAt: products.createdAt,
            updatedAt: products.updatedAt,
          })
          .from(products)
          .where(eq(products.featured, true))
          .orderBy(desc(products.createdAt))
          .limit(limit),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbProductToProduct as any);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async searchProducts(query: string): Promise<Product[]> {
    try {
      const searchTerm = `%${query}%`;
      const rows = await withRetry(() =>
        db
          .select()
          .from(products)
          .where(
            or(
              like(products.name, searchTerm),
              like(products.description, searchTerm),
              like(products.brand, searchTerm),
              like(products.model, searchTerm),
            ),
          )
          .orderBy(desc(products.createdAt)),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbProductToProduct);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    try {
      const uuid = generateUUID();
      const values: any = {
        uuid,
        name: product.name,
        description: product.description || null,
        price: product.price,
        category: product.category,
        subcategory: product.subcategory || null,
        brand: product.brand || null,
        model: product.model || null,
        condition: product.condition || "seminovo",
        stock: product.stock ?? 1,
        imageUrl: product.imageUrl || null,
        imageUrls: JSON.stringify(product.imageUrls || []),
        featured: product.featured || false,
      };
      if (
        product.originalPrice !== undefined &&
        product.originalPrice !== null
      ) {
        values.originalPrice = product.originalPrice;
      }
      await db.insert(products).values(values);
      const rows = await db
        .select()
        .from(products)
        .where(eq(products.uuid, uuid));
      clearDatabaseError();
      return dbProductToProduct(rows[0]);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateProduct(
    id: string,
    product: Partial<InsertProduct>,
  ): Promise<Product | undefined> {
    try {
      const existing = await this.getProduct(id);
      if (!existing) return undefined;
      await db
        .update(products)
        .set({
          name: product.name ?? existing.name,
          description: product.description ?? existing.description,
          price: product.price ?? existing.price,
          originalPrice: product.originalPrice ?? existing.originalPrice,
          category: product.category ?? existing.category,
          subcategory: product.subcategory ?? existing.subcategory,
          brand: product.brand ?? existing.brand,
          model: product.model ?? existing.model,
          condition: product.condition ?? existing.condition,
          stock: product.stock ?? existing.stock,
          imageUrl: product.imageUrl ?? existing.imageUrl,
          imageUrls: product.imageUrls
            ? JSON.stringify(product.imageUrls)
            : JSON.stringify(existing.imageUrls),
          featured: product.featured ?? existing.featured,
          updatedAt: new Date(),
        })
        .where(eq(products.uuid, id));
      clearDatabaseError();
      return this.getProduct(id);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      const existing = await this.getProduct(id);
      if (!existing) return false;
      await db.delete(products).where(eq(products.uuid, id));
      clearDatabaseError();
      return true;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getProductCount(): Promise<number> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(products);
      clearDatabaseError();
      return Number(result[0]?.count) || 0;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getServiceBookings(): Promise<ServiceBooking[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select()
          .from(serviceBookings)
          .orderBy(desc(serviceBookings.createdAt)),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbServiceBookingToServiceBooking);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getServiceBooking(id: string): Promise<ServiceBooking | undefined> {
    try {
      const rows = await db
        .select()
        .from(serviceBookings)
        .where(eq(serviceBookings.uuid, id));
      clearDatabaseError();
      return rows[0] ? dbServiceBookingToServiceBooking(rows[0]) : undefined;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createServiceBooking(
    booking: InsertServiceBooking,
  ): Promise<ServiceBooking> {
    try {
      const uuid = generateUUID();
      await db.insert(serviceBookings).values({
        uuid,
        serviceType: booking.serviceType,
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail || null,
        deviceDescription: booking.deviceDescription,
        problemDescription: booking.problemDescription,
        preferredDate: booking.preferredDate || null,
        status: "pending",
      });
      const rows = await db
        .select()
        .from(serviceBookings)
        .where(eq(serviceBookings.uuid, uuid));
      clearDatabaseError();
      return dbServiceBookingToServiceBooking(rows[0]);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateServiceBookingStatus(
    id: string,
    status: ServiceBooking["status"],
  ): Promise<ServiceBooking | undefined> {
    try {
      await db
        .update(serviceBookings)
        .set({ status })
        .where(eq(serviceBookings.uuid, id));
      clearDatabaseError();
      return this.getServiceBooking(id);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async deleteServiceBooking(id: string): Promise<boolean> {
    try {
      const existing = await this.getServiceBooking(id);
      if (!existing) return false;
      await db.delete(serviceBookings).where(eq(serviceBookings.uuid, id));
      clearDatabaseError();
      return true;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getPCComponents(): Promise<PCComponent[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select()
          .from(pcComponents)
          .orderBy(pcComponents.type, pcComponents.name),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbPCComponentToComponent);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getActivePCComponents(): Promise<PCComponent[]> {
    return this.getPCComponents();
  }

  async getPCComponent(id: string): Promise<PCComponent | undefined> {
    try {
      const rows = await db
        .select()
        .from(pcComponents)
        .where(eq(pcComponents.uuid, id));
      clearDatabaseError();
      return rows[0] ? dbPCComponentToComponent(rows[0]) : undefined;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getPCComponentsByType(type: string): Promise<PCComponent[]> {
    try {
      const rows = await withRetry(() =>
        db
          .select()
          .from(pcComponents)
          .where(eq(pcComponents.type, type))
          .orderBy(pcComponents.name),
      );
      clearDatabaseError();
      if (!rows || !Array.isArray(rows)) return [];
      return rows.map(dbPCComponentToComponent);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createPCComponent(component: InsertPCComponent): Promise<PCComponent> {
    try {
      const uuid = generateUUID();
      const values: any = {
        uuid,
        type: component.type,
        name: component.name,
        brand: component.brand,
        price: component.price,
        imageUrl: component.imageUrl || null,
        specs: JSON.stringify(component.specs || {}),
        platform: component.platform || null,
        socket: component.socket || null,
        chipset: component.chipset || null,
        memoryType: component.memoryType || null,
        formFactor: component.formFactor || null,
        stock: component.stock ?? 1,
      };
      if (component.tdp !== undefined && component.tdp !== null)
        values.tdp = component.tdp;
      if (component.wattage !== undefined && component.wattage !== null)
        values.wattage = component.wattage;
      if (
        component.maxGpuLength !== undefined &&
        component.maxGpuLength !== null
      )
        values.maxGpuLength = component.maxGpuLength;
      if (component.gpuLength !== undefined && component.gpuLength !== null)
        values.gpuLength = component.gpuLength;
      await db.insert(pcComponents).values(values);
      const rows = await db
        .select()
        .from(pcComponents)
        .where(eq(pcComponents.uuid, uuid));
      clearDatabaseError();
      return dbPCComponentToComponent(rows[0]);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updatePCComponent(
    id: string,
    component: Partial<InsertPCComponent>,
  ): Promise<PCComponent | undefined> {
    try {
      const existing = await this.getPCComponent(id);
      if (!existing) return undefined;
      await db
        .update(pcComponents)
        .set({
          type: component.type ?? existing.type,
          name: component.name ?? existing.name,
          brand: component.brand ?? existing.brand,
          price: component.price ?? existing.price,
          imageUrl: component.imageUrl ?? existing.imageUrl,
          specs: component.specs
            ? JSON.stringify(component.specs)
            : JSON.stringify(existing.specs),
          platform: component.platform ?? existing.platform,
          socket: component.socket ?? existing.socket,
          chipset: component.chipset ?? existing.chipset,
          memoryType: component.memoryType ?? existing.memoryType,
          formFactor: component.formFactor ?? existing.formFactor,
          tdp: component.tdp ?? existing.tdp,
          wattage: component.wattage ?? existing.wattage,
          maxGpuLength: component.maxGpuLength ?? existing.maxGpuLength,
          gpuLength: component.gpuLength ?? existing.gpuLength,
          stock: component.stock ?? existing.stock,
          updatedAt: new Date(),
        })
        .where(eq(pcComponents.uuid, id));
      clearDatabaseError();
      return this.getPCComponent(id);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async deletePCComponent(id: string): Promise<boolean> {
    try {
      const existing = await this.getPCComponent(id);
      if (!existing) return false;
      await db.delete(pcComponents).where(eq(pcComponents.uuid, id));
      clearDatabaseError();
      return true;
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async getPCComponentCount(): Promise<number> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(pcComponents);
      clearDatabaseError();
      return Number(result[0]?.count) || 0;
    } catch (error) {
      handleDatabaseError(error);
    }
  }
}

export const storage = new PostgresStorage();
