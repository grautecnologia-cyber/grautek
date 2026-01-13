import { Pool, neonConfig } from "@neondatabase/serverless";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL não encontrada!");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "grautek.db");

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log("Banco SQLite existente removido.");
}

const sqlite = new Database(dbPath);
sqlite.pragma("foreign_keys = ON");

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function main() {
  console.log("Conectando ao Neon Postgres...");
  
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      original_price REAL,
      category TEXT NOT NULL,
      subcategory TEXT,
      brand TEXT,
      model TEXT,
      condition TEXT DEFAULT 'seminovo',
      stock INTEGER DEFAULT 1,
      image_url TEXT,
      image_urls TEXT DEFAULT '[]',
      featured INTEGER DEFAULT 0,
      created_at INTEGER,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS service_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT NOT NULL UNIQUE,
      service_type TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      device_description TEXT NOT NULL,
      problem_description TEXT NOT NULL,
      preferred_date TEXT,
      status TEXT DEFAULT 'pending',
      created_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS pc_components (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      price REAL NOT NULL,
      image_url TEXT,
      specs TEXT DEFAULT '{}',
      platform TEXT,
      socket TEXT,
      chipset TEXT,
      memory_type TEXT,
      form_factor TEXT,
      tdp INTEGER,
      wattage INTEGER,
      max_gpu_length INTEGER,
      gpu_length INTEGER,
      stock INTEGER DEFAULT 1,
      created_at INTEGER,
      updated_at INTEGER
    );
  `);

  console.log("Tabelas SQLite criadas.");

  console.log("\n=== Exportando PRODUCTS ===");
  const productsResult = await pool.query("SELECT * FROM products ORDER BY id");
  const products = productsResult.rows;
  console.log(`Encontrados ${products.length} produtos no Postgres.`);

  const insertProduct = sqlite.prepare(`
    INSERT INTO products (uuid, name, description, price, original_price, category, subcategory, brand, model, condition, stock, image_url, image_urls, featured, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = Math.floor(Date.now() / 1000);
  let prodInserted = 0;

  for (const p of products) {
    try {
      let imageUrls = "[]";
      if (p.image_urls) {
        if (typeof p.image_urls === "string") {
          imageUrls = p.image_urls;
        } else if (Array.isArray(p.image_urls)) {
          imageUrls = JSON.stringify(p.image_urls);
        }
      } else if (p.image_url) {
        imageUrls = JSON.stringify([p.image_url]);
      }

      insertProduct.run(
        p.uuid || generateUUID(),
        p.name,
        p.description || null,
        p.price,
        p.original_price || null,
        p.category,
        p.subcategory || null,
        p.brand || null,
        p.model || null,
        p.condition || "seminovo",
        p.stock || 1,
        p.image_url || null,
        imageUrls,
        p.featured ? 1 : 0,
        p.created_at ? Math.floor(new Date(p.created_at).getTime() / 1000) : now,
        p.updated_at ? Math.floor(new Date(p.updated_at).getTime() / 1000) : now
      );
      prodInserted++;
    } catch (e) {
      console.error(`Erro produto "${p.name}":`, e);
    }
  }
  console.log(`${prodInserted} produtos inseridos no SQLite.`);

  console.log("\n=== Exportando PC_COMPONENTS ===");
  const componentsResult = await pool.query("SELECT * FROM pc_components ORDER BY id");
  const components = componentsResult.rows;
  console.log(`Encontrados ${components.length} componentes no Postgres.`);

  const insertComponent = sqlite.prepare(`
    INSERT INTO pc_components (uuid, type, name, brand, price, image_url, specs, platform, socket, chipset, memory_type, form_factor, tdp, wattage, max_gpu_length, gpu_length, stock, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let compInserted = 0;

  for (const c of components) {
    try {
      let specs = "{}";
      if (c.specs) {
        if (typeof c.specs === "string") {
          specs = c.specs;
        } else if (typeof c.specs === "object") {
          specs = JSON.stringify(c.specs);
        }
      }

      insertComponent.run(
        c.uuid || generateUUID(),
        c.type,
        c.name,
        c.brand,
        c.price,
        c.image_url || null,
        specs,
        c.platform || null,
        c.socket || null,
        c.chipset || null,
        c.memory_type || null,
        c.form_factor || null,
        c.tdp || null,
        c.wattage || null,
        c.max_gpu_length || null,
        c.gpu_length || null,
        c.stock || 1,
        c.created_at ? Math.floor(new Date(c.created_at).getTime() / 1000) : now,
        c.updated_at ? Math.floor(new Date(c.updated_at).getTime() / 1000) : now
      );
      compInserted++;
    } catch (e) {
      console.error(`Erro componente "${c.name}":`, e);
    }
  }
  console.log(`${compInserted} componentes inseridos no SQLite.`);

  console.log("\n=== Exportando SERVICE_BOOKINGS ===");
  const bookingsResult = await pool.query("SELECT * FROM service_bookings ORDER BY id");
  const bookings = bookingsResult.rows;
  console.log(`Encontrados ${bookings.length} agendamentos no Postgres.`);

  if (bookings.length > 0) {
    const insertBooking = sqlite.prepare(`
      INSERT INTO service_bookings (uuid, service_type, customer_name, customer_phone, customer_email, device_description, problem_description, preferred_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let bookInserted = 0;
    for (const b of bookings) {
      try {
        insertBooking.run(
          b.uuid || generateUUID(),
          b.service_type,
          b.customer_name,
          b.customer_phone,
          b.customer_email || null,
          b.device_description,
          b.problem_description,
          b.preferred_date || null,
          b.status || "pending",
          b.created_at ? Math.floor(new Date(b.created_at).getTime() / 1000) : now
        );
        bookInserted++;
      } catch (e) {
        console.error(`Erro booking:`, e);
      }
    }
    console.log(`${bookInserted} agendamentos inseridos no SQLite.`);
  }

  console.log("\n=== RESUMO ===");
  const countProducts = sqlite.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
  const countComponents = sqlite.prepare("SELECT COUNT(*) as count FROM pc_components").get() as { count: number };
  const countBookings = sqlite.prepare("SELECT COUNT(*) as count FROM service_bookings").get() as { count: number };
  
  console.log(`Produtos: ${countProducts.count}`);
  console.log(`Componentes PC: ${countComponents.count}`);
  console.log(`Agendamentos: ${countBookings.count}`);

  const withImages = sqlite.prepare("SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ''").get() as { count: number };
  console.log(`Produtos com imagem: ${withImages.count}`);

  sqlite.close();
  await pool.end();
  console.log("\nExportação concluída com sucesso!");
}

main().catch(console.error);
