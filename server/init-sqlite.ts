import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { EMBEDDED_PRODUCTS_DATA, EMBEDDED_IMAGES_DATA } from "./embeddedData";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "grautek.db");
const sqlite = new Database(dbPath);
sqlite.pragma("foreign_keys = ON");

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

console.log("Criando tabelas SQLite...");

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

console.log("Tabelas criadas com sucesso!");

const productCount = sqlite.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
const componentCount = sqlite.prepare("SELECT COUNT(*) as count FROM pc_components").get() as { count: number };

if (productCount.count === 0) {
  console.log("Populando produtos...");
  
  try {
    const productsData = JSON.parse(EMBEDDED_PRODUCTS_DATA);
    const imagesData = JSON.parse(EMBEDDED_IMAGES_DATA);
    
    const insertProduct = sqlite.prepare(`
      INSERT INTO products (uuid, name, description, price, original_price, category, subcategory, brand, model, condition, stock, image_url, image_urls, featured, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const now = Math.floor(Date.now() / 1000);
    let inserted = 0;
    
    for (const product of productsData) {
      const uuid = generateUUID();
      const imageUrl = imagesData[product.name] || null;
      const imageUrls = imageUrl ? JSON.stringify([imageUrl]) : "[]";
      
      try {
        insertProduct.run(
          uuid,
          product.name,
          product.description || null,
          product.price,
          null,
          product.category,
          null,
          product.brand || null,
          null,
          product.condition || "seminovo",
          product.stock || 1,
          imageUrl,
          imageUrls,
          product.featured ? 1 : 0,
          now,
          now
        );
        inserted++;
      } catch (e) {
        console.error(`Erro ao inserir produto ${product.name}:`, e);
      }
    }
    
    console.log(`${inserted} produtos inseridos!`);
  } catch (e) {
    console.error("Erro ao popular produtos:", e);
  }
} else {
  console.log(`Já existem ${productCount.count} produtos no banco.`);
}

if (componentCount.count === 0) {
  console.log("Populando componentes PC...");
  
  const pcComponentsData = [
    { type: "cpu", name: "AMD Ryzen 5 5600X", brand: "AMD", price: 899.99, socket: "AM4", platform: "AMD", specs: { cores: 6, threads: 12, baseClock: 3.7, boostClock: 4.6 } },
    { type: "cpu", name: "AMD Ryzen 7 5800X", brand: "AMD", price: 1299.99, socket: "AM4", platform: "AMD", specs: { cores: 8, threads: 16, baseClock: 3.8, boostClock: 4.7 } },
    { type: "cpu", name: "Intel Core i5-12400F", brand: "Intel", price: 799.99, socket: "LGA1700", platform: "Intel", specs: { cores: 6, threads: 12, baseClock: 2.5, boostClock: 4.4 } },
    { type: "cpu", name: "Intel Core i7-12700K", brand: "Intel", price: 1599.99, socket: "LGA1700", platform: "Intel", specs: { cores: 12, threads: 20, baseClock: 3.6, boostClock: 5.0 } },
    { type: "motherboard", name: "ASUS TUF Gaming B550M-Plus", brand: "ASUS", price: 699.99, socket: "AM4", platform: "AMD", formFactor: "Micro-ATX", chipset: "B550", memoryType: "DDR4" },
    { type: "motherboard", name: "Gigabyte B660M DS3H", brand: "Gigabyte", price: 599.99, socket: "LGA1700", platform: "Intel", formFactor: "Micro-ATX", chipset: "B660", memoryType: "DDR4" },
    { type: "gpu", name: "NVIDIA GeForce RTX 3060", brand: "NVIDIA", price: 1999.99, specs: { vram: 12, interface: "PCIe 4.0" }, gpuLength: 240 },
    { type: "gpu", name: "AMD Radeon RX 6600 XT", brand: "AMD", price: 1599.99, specs: { vram: 8, interface: "PCIe 4.0" }, gpuLength: 230 },
    { type: "ram", name: "Corsair Vengeance LPX 16GB DDR4 3200MHz", brand: "Corsair", price: 299.99, memoryType: "DDR4", specs: { capacity: 16, speed: 3200 } },
    { type: "ram", name: "Kingston Fury Beast 32GB DDR4 3600MHz", brand: "Kingston", price: 549.99, memoryType: "DDR4", specs: { capacity: 32, speed: 3600 } },
    { type: "storage", name: "Samsung 970 EVO Plus 1TB NVMe", brand: "Samsung", price: 499.99, formFactor: "M.2", specs: { capacity: 1000, type: "NVMe", readSpeed: 3500, writeSpeed: 3300 } },
    { type: "storage", name: "WD Blue SN570 500GB NVMe", brand: "Western Digital", price: 249.99, formFactor: "M.2", specs: { capacity: 500, type: "NVMe", readSpeed: 3500, writeSpeed: 2300 } },
    { type: "psu", name: "Corsair CV550 550W 80+ Bronze", brand: "Corsair", price: 299.99, wattage: 550, specs: { certification: "80+ Bronze", modular: false } },
    { type: "psu", name: "EVGA SuperNOVA 750 G6 750W 80+ Gold", brand: "EVGA", price: 549.99, wattage: 750, specs: { certification: "80+ Gold", modular: true } },
    { type: "case", name: "NZXT H510 Flow", brand: "NZXT", price: 449.99, formFactor: "ATX", maxGpuLength: 360, specs: { fans: 2, usb3: true, glass: true } },
    { type: "case", name: "Corsair 4000D Airflow", brand: "Corsair", price: 549.99, formFactor: "ATX", maxGpuLength: 360, specs: { fans: 2, usb3: true, glass: true, airflow: "high" } },
    { type: "cooler", name: "Cooler Master Hyper 212 EVO", brand: "Cooler Master", price: 199.99, socket: "AM4/LGA1700", tdp: 150, specs: { type: "tower", fanSize: 120 } },
    { type: "cooler", name: "Corsair iCUE H100i Elite Capellix", brand: "Corsair", price: 799.99, socket: "AM4/LGA1700", tdp: 250, specs: { type: "aio", radiatorSize: 240 } },
  ];
  
  const insertComponent = sqlite.prepare(`
    INSERT INTO pc_components (uuid, type, name, brand, price, image_url, specs, platform, socket, chipset, memory_type, form_factor, tdp, wattage, max_gpu_length, gpu_length, stock, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const now = Math.floor(Date.now() / 1000);
  let inserted = 0;
  
  for (const comp of pcComponentsData) {
    const uuid = generateUUID();
    
    try {
      insertComponent.run(
        uuid,
        comp.type,
        comp.name,
        comp.brand,
        comp.price,
        null,
        JSON.stringify(comp.specs || {}),
        (comp as any).platform || null,
        (comp as any).socket || null,
        (comp as any).chipset || null,
        (comp as any).memoryType || null,
        (comp as any).formFactor || null,
        (comp as any).tdp || null,
        (comp as any).wattage || null,
        (comp as any).maxGpuLength || null,
        (comp as any).gpuLength || null,
        5,
        now,
        now
      );
      inserted++;
    } catch (e) {
      console.error(`Erro ao inserir componente ${comp.name}:`, e);
    }
  }
  
  console.log(`${inserted} componentes PC inseridos!`);
} else {
  console.log(`Já existem ${componentCount.count} componentes no banco.`);
}

console.log("Inicialização concluída!");
sqlite.close();
