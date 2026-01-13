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
    { id: "cpu-i3-12100f", type: "cpu", name: "Intel Core i3-12100F", brand: "Intel", price: 599, specs: { cores: 4, threads: 8, baseClock: "3.3GHz", boostClock: "4.3GHz", cache: "12MB" }, platform: "intel", socket: "LGA1700", tdp: 58, stock: 5 },
    { id: "cpu-i5-12400f", type: "cpu", name: "Intel Core i5-12400F", brand: "Intel", price: 899, specs: { cores: 6, threads: 12, baseClock: "2.5GHz", boostClock: "4.4GHz", cache: "18MB" }, platform: "intel", socket: "LGA1700", tdp: 65, stock: 8 },
    { id: "cpu-i5-13400f", type: "cpu", name: "Intel Core i5-13400F", brand: "Intel", price: 1199, specs: { cores: 10, threads: 16, baseClock: "2.5GHz", boostClock: "4.6GHz", cache: "20MB" }, platform: "intel", socket: "LGA1700", tdp: 65, stock: 6 },
    { id: "cpu-i7-13700f", type: "cpu", name: "Intel Core i7-13700F", brand: "Intel", price: 1999, specs: { cores: 16, threads: 24, baseClock: "2.1GHz", boostClock: "5.2GHz", cache: "30MB" }, platform: "intel", socket: "LGA1700", tdp: 65, stock: 4 },
    { id: "cpu-i9-13900f", type: "cpu", name: "Intel Core i9-13900F", brand: "Intel", price: 2899, specs: { cores: 24, threads: 32, baseClock: "2.0GHz", boostClock: "5.6GHz", cache: "36MB" }, platform: "intel", socket: "LGA1700", tdp: 65, stock: 2 },
    { id: "cpu-i7-4770", type: "cpu", name: "Intel Core i7-4770 (4ª Geração)", brand: "Intel", price: 349, specs: { cores: 4, threads: 8, baseClock: "3.4GHz", socket: "LGA1150" }, platform: "intel", socket: "LGA1150", tdp: 84, stock: 5 },
    { id: "cpu-i7-7700", type: "cpu", name: "Intel Core i7-7700 (7ª Geração)", brand: "Intel", price: 499, specs: { cores: 4, threads: 8, baseClock: "3.6GHz", socket: "LGA1151" }, platform: "intel", socket: "LGA1151", tdp: 65, stock: 4 },
    { id: "cpu-i5-10400", type: "cpu", name: "Intel Core i5-10400 (10ª Geração)", brand: "Intel", price: 649, specs: { cores: 6, threads: 12, baseClock: "2.9GHz", socket: "LGA1200" }, platform: "intel", socket: "LGA1200", tdp: 65, stock: 8 },
    { id: "cpu-i7-920", type: "cpu", name: "Intel Core i7-920 (1ª Geração)", brand: "Intel", price: 149, specs: { cores: 4, threads: 8, baseClock: "2.66GHz" }, platform: "intel", socket: "LGA1366", tdp: 130, stock: 3 },
    { id: "cpu-i5-2500k", type: "cpu", name: "Intel Core i5-2500K (2ª Geração)", brand: "Intel", price: 199, specs: { cores: 4, threads: 4, baseClock: "3.3GHz" }, platform: "intel", socket: "LGA1155", tdp: 95, stock: 6 },
    { id: "cpu-i7-3770", type: "cpu", name: "Intel Core i7-3770 (3ª Geração)", brand: "Intel", price: 289, specs: { cores: 4, threads: 8, baseClock: "3.4GHz" }, platform: "intel", socket: "LGA1155", tdp: 77, stock: 5 },
    { id: "cpu-r5-1600", type: "cpu", name: "AMD Ryzen 5 1600", brand: "AMD", price: 349, specs: { cores: 6, threads: 12, baseClock: "3.2GHz" }, platform: "amd", socket: "AM4", tdp: 65, stock: 8 },
    { id: "cpu-r5-2600", type: "cpu", name: "AMD Ryzen 5 2600", brand: "AMD", price: 399, specs: { cores: 6, threads: 12, baseClock: "3.4GHz" }, platform: "amd", socket: "AM4", tdp: 65, stock: 7 },
    { id: "cpu-r5-3600", type: "cpu", name: "AMD Ryzen 5 3600", brand: "AMD", price: 549, specs: { cores: 6, threads: 12, baseClock: "3.6GHz" }, platform: "amd", socket: "AM4", tdp: 65, stock: 10 },
    { id: "cpu-r3-3200g", type: "cpu", name: "AMD Ryzen 3 3200G (APU)", brand: "AMD", price: 449, specs: { cores: 4, threads: 4, baseClock: "3.6GHz", graphics: "Vega 8" }, platform: "amd", socket: "AM4", tdp: 65, stock: 12 },
    { id: "cpu-r5-4600g", type: "cpu", name: "AMD Ryzen 5 4600G (APU)", brand: "AMD", price: 649, specs: { cores: 6, threads: 12, baseClock: "3.7GHz", graphics: "Vega 7" }, platform: "amd", socket: "AM4", tdp: 65, stock: 9 },
    { id: "cpu-r5-5600g", type: "cpu", name: "AMD Ryzen 5 5600G (APU)", brand: "AMD", price: 849, specs: { cores: 6, threads: 12, baseClock: "3.9GHz", graphics: "Vega 7" }, platform: "amd", socket: "AM4", tdp: 65, stock: 15 },
    { id: "cpu-r5-5600x", type: "cpu", name: "AMD Ryzen 5 5600X", brand: "AMD", price: 1099, specs: { cores: 6, threads: 12, baseClock: "3.7GHz", boostClock: "4.6GHz", cache: "32MB" }, platform: "amd", socket: "AM4", tdp: 65, stock: 8 },
    { id: "cpu-r7-5800x", type: "cpu", name: "AMD Ryzen 7 5800X", brand: "AMD", price: 1599, specs: { cores: 8, threads: 16, baseClock: "3.8GHz", boostClock: "4.7GHz", cache: "32MB" }, platform: "amd", socket: "AM4", tdp: 105, stock: 5 },
    { id: "cpu-r9-5900x", type: "cpu", name: "AMD Ryzen 9 5900X", brand: "AMD", price: 2199, specs: { cores: 12, threads: 24, baseClock: "3.7GHz", boostClock: "4.8GHz", cache: "64MB" }, platform: "amd", socket: "AM4", tdp: 105, stock: 3 },
    { id: "cpu-a10-5800k", type: "cpu", name: "AMD A10-5800K APU", brand: "AMD", price: 189, specs: { cores: 4, threads: 4, baseClock: "3.8GHz" }, platform: "amd", socket: "FM2", tdp: 100, stock: 5 },
    { id: "cpu-a8-3870k", type: "cpu", name: "AMD A8-3870K APU", brand: "AMD", price: 149, specs: { cores: 4, threads: 4, baseClock: "3.0GHz" }, platform: "amd", socket: "FM1", tdp: 100, stock: 4 },
    { id: "cpu-a10-7850k", type: "cpu", name: "AMD A10-7850K APU (FM2+)", brand: "AMD", price: 219, specs: { cores: 4, threads: 4, baseClock: "3.7GHz", graphics: "R7 Graphics" }, platform: "amd", socket: "FM2", tdp: 95, stock: 6 },
    { id: "cpu-fx-6300", type: "cpu", name: "AMD FX-6300", brand: "AMD", price: 249, specs: { cores: 6, threads: 6, baseClock: "3.5GHz" }, platform: "amd", socket: "AM3+", tdp: 95, stock: 8 },
    { id: "cpu-fx-8350", type: "cpu", name: "AMD FX-8350 Black Edition", brand: "AMD", price: 329, specs: { cores: 8, threads: 8, baseClock: "4.0GHz" }, platform: "amd", socket: "AM3+", tdp: 125, stock: 4 },
    { id: "cpu-xeon-e5-2670v2", type: "cpu", name: "Intel Xeon E5-2670 v2", brand: "Intel", price: 299, specs: { cores: 10, threads: 20, baseClock: "2.5GHz", boostClock: "3.3GHz", cache: "25MB", ecc: true }, platform: "xeon", socket: "LGA2011", tdp: 115, stock: 15 },
    { id: "cpu-xeon-e5-2680v3", type: "cpu", name: "Intel Xeon E5-2680 v3", brand: "Intel", price: 399, specs: { cores: 12, threads: 24, baseClock: "2.5GHz", boostClock: "3.3GHz", cache: "30MB", ecc: true }, platform: "xeon", socket: "LGA2011-3", tdp: 120, stock: 10 },
    { id: "cpu-xeon-e5-2696v4", type: "cpu", name: "Intel Xeon E5-2696 v4", brand: "Intel", price: 599, specs: { cores: 22, threads: 44, baseClock: "2.2GHz", boostClock: "3.6GHz", cache: "55MB", ecc: true }, platform: "xeon", socket: "LGA2011-3", tdp: 150, stock: 6 },
    { id: "mb-h61m", type: "motherboard", name: "Placa-Mãe H61M LGA 1155 (2ª/3ª Ger)", brand: "Genérica", price: 299, specs: { slots: 2, memoryType: "DDR3" }, platform: "intel", socket: "LGA1155", memoryType: "DDR3", formFactor: "Micro-ATX", stock: 8 },
    { id: "mb-x58", type: "motherboard", name: "Placa-Mãe X58 LGA 1366 (1ª Ger)", brand: "Genérica", price: 389, specs: { slots: 3, memoryType: "DDR3" }, platform: "intel", socket: "LGA1366", memoryType: "DDR3", formFactor: "ATX", stock: 4 },
    { id: "mb-a55m", type: "motherboard", name: "Placa-Mãe A55M FM1", brand: "Genérica", price: 249, specs: { slots: 2, memoryType: "DDR3" }, platform: "amd", socket: "FM1", memoryType: "DDR3", formFactor: "Micro-ATX", stock: 3 },
    { id: "mb-h81m", type: "motherboard", name: "Placa-Mãe H81M LGA 1150", brand: "Genérica", price: 329, specs: { slots: 2, memoryType: "DDR3" }, platform: "intel", socket: "LGA1150", memoryType: "DDR3", formFactor: "Micro-ATX", stock: 5 },
    { id: "mb-h110m", type: "motherboard", name: "Placa-Mãe H110M LGA 1151", brand: "Genérica", price: 399, specs: { slots: 2, memoryType: "DDR4" }, platform: "intel", socket: "LGA1151", memoryType: "DDR4", formFactor: "Micro-ATX", stock: 6 },
    { id: "mb-a58m", type: "motherboard", name: "Placa-Mãe A58M FM2", brand: "Genérica", price: 289, specs: { slots: 2, memoryType: "DDR3" }, platform: "amd", socket: "FM2", memoryType: "DDR3", formFactor: "Micro-ATX", stock: 4 },
    { id: "mb-970a", type: "motherboard", name: "Placa-Mãe 970A AM3+", brand: "Genérica", price: 449, specs: { slots: 4, memoryType: "DDR3" }, platform: "amd", socket: "AM3+", memoryType: "DDR3", formFactor: "ATX", stock: 3 },
    { id: "mb-b660m-ds3h", type: "motherboard", name: "Gigabyte B660M DS3H DDR4", brand: "Gigabyte", price: 649, specs: { slots: 2, maxRam: "64GB", pcie: "PCIe 4.0", m2Slots: 1 }, platform: "intel", socket: "LGA1700", chipset: "B660", memoryType: "DDR4", formFactor: "Micro-ATX", stock: 8 },
    { id: "mb-b760m-aorus-elite", type: "motherboard", name: "Gigabyte B760M AORUS Elite AX", brand: "Gigabyte", price: 1099, specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 5.0", m2Slots: 2, wifi: true }, platform: "intel", socket: "LGA1700", chipset: "B760", memoryType: "DDR5", formFactor: "Micro-ATX", stock: 5 },
    { id: "mb-z790-gaming-x", type: "motherboard", name: "Gigabyte Z790 Gaming X AX", brand: "Gigabyte", price: 1799, specs: { slots: 4, maxRam: "192GB", pcie: "PCIe 5.0", m2Slots: 4, wifi: true }, platform: "intel", socket: "LGA1700", chipset: "Z790", memoryType: "DDR5", formFactor: "ATX", stock: 3 },
    { id: "mb-h410m", type: "motherboard", name: "Placa-Mãe H410M LGA 1200", brand: "Genérica", price: 449, specs: { slots: 2, memoryType: "DDR4" }, platform: "intel", socket: "LGA1200", memoryType: "DDR4", formFactor: "Micro-ATX", stock: 6 },
    { id: "mb-b550m-ds3h", type: "motherboard", name: "Gigabyte B550M DS3H", brand: "Gigabyte", price: 549, specs: { slots: 2, maxRam: "64GB", pcie: "PCIe 4.0", m2Slots: 1 }, platform: "amd", socket: "AM4", chipset: "B550", memoryType: "DDR4", formFactor: "Micro-ATX", stock: 10 },
    { id: "mb-b550-aorus-elite", type: "motherboard", name: "Gigabyte B550 AORUS Elite V2", brand: "Gigabyte", price: 899, specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 4.0", m2Slots: 2 }, platform: "amd", socket: "AM4", chipset: "B550", memoryType: "DDR4", formFactor: "ATX", stock: 6 },
    { id: "mb-b650-gaming-x", type: "motherboard", name: "Gigabyte B650 Gaming X AX", brand: "Gigabyte", price: 1299, specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 5.0", m2Slots: 2, wifi: true }, platform: "amd", socket: "AM5", chipset: "B650", memoryType: "DDR5", formFactor: "ATX", stock: 4 },
    { id: "mb-x79-turbo", type: "motherboard", name: "Huananzhi X79 Turbo", brand: "Huananzhi", price: 399, specs: { slots: 4, maxRam: "64GB", pcie: "PCIe 3.0", m2Slots: 1, ecc: true, quadChannel: true }, platform: "xeon", socket: "LGA2011", chipset: "X79", memoryType: "DDR3", formFactor: "ATX", stock: 8 },
    { id: "mb-x99-tf", type: "motherboard", name: "Huananzhi X99-TF", brand: "Huananzhi", price: 549, specs: { slots: 8, maxRam: "256GB", pcie: "PCIe 3.0", m2Slots: 2, ecc: true, quadChannel: true }, platform: "xeon", socket: "LGA2011-3", chipset: "X99", memoryType: "DDR4", formFactor: "ATX", stock: 6 },
    { id: "ram-8gb-ddr4-3200", type: "ram", name: "Kingston Fury Beast 8GB DDR4 3200MHz", brand: "Kingston", price: 149, specs: { capacity: "8GB", speed: "3200MHz", latency: "CL16", modules: 1 }, memoryType: "DDR4", stock: 20 },
    { id: "ram-16gb-ddr4-3200", type: "ram", name: "Kingston Fury Beast 16GB DDR4 3200MHz", brand: "Kingston", price: 279, specs: { capacity: "16GB", speed: "3200MHz", latency: "CL16", modules: 1 }, memoryType: "DDR4", stock: 15 },
    { id: "ram-32gb-ddr4-3200-kit", type: "ram", name: "Kingston Fury Beast 32GB (2x16GB) DDR4 3200MHz", brand: "Kingston", price: 499, specs: { capacity: "32GB", speed: "3200MHz", latency: "CL16", modules: 2 }, memoryType: "DDR4", stock: 10 },
    { id: "ram-16gb-ddr5-5200", type: "ram", name: "Kingston Fury Beast 16GB DDR5 5200MHz", brand: "Kingston", price: 399, specs: { capacity: "16GB", speed: "5200MHz", latency: "CL40", modules: 1 }, memoryType: "DDR5", stock: 8 },
    { id: "ram-32gb-ddr5-5600-kit", type: "ram", name: "Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz", brand: "Kingston", price: 749, specs: { capacity: "32GB", speed: "5600MHz", latency: "CL36", modules: 2 }, memoryType: "DDR5", stock: 5 },
    { id: "ram-16gb-ddr3-ecc", type: "ram", name: "Samsung 16GB DDR3 1600MHz ECC REG", brand: "Samsung", price: 99, specs: { capacity: "16GB", speed: "1600MHz", ecc: true, registered: true, modules: 1 }, memoryType: "DDR3", stock: 30 },
    { id: "ram-32gb-ddr3-ecc-kit", type: "ram", name: "Samsung 32GB (2x16GB) DDR3 1600MHz ECC REG", brand: "Samsung", price: 179, specs: { capacity: "32GB", speed: "1600MHz", ecc: true, registered: true, modules: 2 }, memoryType: "DDR3", stock: 20 },
    { id: "ram-8gb-ddr3-1600", type: "ram", name: "Kingston 8GB DDR3 1600MHz", brand: "Kingston", price: 99, specs: { capacity: "8GB", speed: "1600MHz", modules: 1 }, memoryType: "DDR3", stock: 15 },
    { id: "ram-16gb-ddr3-1600-kit", type: "ram", name: "Kingston 16GB (2x8GB) DDR3 1600MHz", brand: "Kingston", price: 179, specs: { capacity: "16GB", speed: "1600MHz", modules: 2 }, memoryType: "DDR3", stock: 12 },
    { id: "ssd-240gb-kingston", type: "storage", name: "Kingston A400 240GB SATA", brand: "Kingston", price: 129, specs: { capacity: "240GB", type: "SATA", read: "500MB/s", write: "350MB/s" }, stock: 25 },
    { id: "ssd-480gb-kingston", type: "storage", name: "Kingston A400 480GB SATA", brand: "Kingston", price: 199, specs: { capacity: "480GB", type: "SATA", read: "500MB/s", write: "450MB/s" }, stock: 20 },
    { id: "ssd-1tb-kingston-nv2", type: "storage", name: "Kingston NV2 1TB NVMe", brand: "Kingston", price: 399, specs: { capacity: "1TB", type: "NVMe", read: "3500MB/s", write: "2100MB/s" }, stock: 12 },
    { id: "ssd-2tb-samsung-980pro", type: "storage", name: "Samsung 980 PRO 2TB NVMe", brand: "Samsung", price: 899, specs: { capacity: "2TB", type: "NVMe Gen4", read: "7000MB/s", write: "5100MB/s" }, stock: 5 },
    { id: "gpu-gt1030", type: "gpu", name: "NVIDIA GeForce GT 1030 2GB", brand: "NVIDIA", price: 499, specs: { vram: "2GB GDDR5", baseClock: "1227MHz", boostClock: "1468MHz" }, tdp: 30, gpuLength: 150, stock: 8 },
    { id: "gpu-gtx1650", type: "gpu", name: "NVIDIA GeForce GTX 1650 4GB", brand: "NVIDIA", price: 999, specs: { vram: "4GB GDDR6", baseClock: "1410MHz", boostClock: "1590MHz" }, tdp: 75, gpuLength: 200, stock: 6 },
    { id: "gpu-rtx3060", type: "gpu", name: "NVIDIA GeForce RTX 3060 12GB", brand: "NVIDIA", price: 1899, specs: { vram: "12GB GDDR6", baseClock: "1320MHz", boostClock: "1777MHz", rayTracing: true, dlss: true }, tdp: 170, gpuLength: 280, stock: 5 },
    { id: "gpu-rtx4060", type: "gpu", name: "NVIDIA GeForce RTX 4060 8GB", brand: "NVIDIA", price: 2199, specs: { vram: "8GB GDDR6", baseClock: "1830MHz", boostClock: "2460MHz", rayTracing: true, dlss: 3 }, tdp: 115, gpuLength: 240, stock: 4 },
    { id: "gpu-rtx4070", type: "gpu", name: "NVIDIA GeForce RTX 4070 12GB", brand: "NVIDIA", price: 3299, specs: { vram: "12GB GDDR6X", baseClock: "1920MHz", boostClock: "2475MHz", rayTracing: true, dlss: 3 }, tdp: 200, gpuLength: 290, stock: 3 },
    { id: "gpu-rx6600", type: "gpu", name: "AMD Radeon RX 6600 8GB", brand: "AMD", price: 1299, specs: { vram: "8GB GDDR6", baseClock: "1626MHz", boostClock: "2491MHz" }, tdp: 132, gpuLength: 235, stock: 5 },
    { id: "gpu-rx7600", type: "gpu", name: "AMD Radeon RX 7600 8GB", brand: "AMD", price: 1799, specs: { vram: "8GB GDDR6", baseClock: "1720MHz", boostClock: "2655MHz" }, tdp: 165, gpuLength: 260, stock: 4 },
    { id: "gpu-gtx550ti", type: "gpu", name: "NVIDIA GeForce GTX 550 Ti 1GB", brand: "NVIDIA", price: 199, specs: { vram: "1GB GDDR5", baseClock: "900MHz" }, tdp: 116, gpuLength: 210, stock: 5 },
    { id: "gpu-gtx750ti", type: "gpu", name: "NVIDIA GeForce GTX 750 Ti 2GB", brand: "NVIDIA", price: 299, specs: { vram: "2GB GDDR5", baseClock: "1020MHz" }, tdp: 60, gpuLength: 170, stock: 8 },
    { id: "gpu-gtx760", type: "gpu", name: "NVIDIA GeForce GTX 760 2GB", brand: "NVIDIA", price: 349, specs: { vram: "2GB GDDR5", baseClock: "980MHz" }, tdp: 170, gpuLength: 241, stock: 4 },
    { id: "gpu-gtx1660super", type: "gpu", name: "NVIDIA GeForce GTX 1660 Super 6GB", brand: "NVIDIA", price: 1199, specs: { vram: "6GB GDDR6", baseClock: "1530MHz" }, tdp: 125, gpuLength: 229, stock: 6 },
    { id: "gpu-rx470", type: "gpu", name: "AMD Radeon RX 470 4GB", brand: "AMD", price: 399, specs: { vram: "4GB GDDR5", baseClock: "926MHz" }, tdp: 120, gpuLength: 240, stock: 5 },
    { id: "gpu-rx580", type: "gpu", name: "AMD Radeon RX 580 8GB", brand: "AMD", price: 599, specs: { vram: "8GB GDDR5", baseClock: "1257MHz" }, tdp: 185, gpuLength: 241, stock: 10 },
    { id: "gpu-rx5600xt", type: "gpu", name: "AMD Radeon RX 5600 XT 6GB", brand: "AMD", price: 999, specs: { vram: "6GB GDDR6", baseClock: "1130MHz" }, tdp: 150, gpuLength: 240, stock: 4 },
    { id: "gpu-rx5700xt", type: "gpu", name: "AMD Radeon RX 5700 XT 8GB", brand: "AMD", price: 1299, specs: { vram: "8GB GDDR6", baseClock: "1605MHz" }, tdp: 225, gpuLength: 270, stock: 3 },
    { id: "psu-400w-corsair", type: "psu", name: "Corsair CV400 400W 80+ Bronze", brand: "Corsair", price: 249, specs: { certification: "80+ Bronze", modular: false }, wattage: 400, stock: 12 },
    { id: "psu-500w-corsair", type: "psu", name: "Corsair CV500 500W 80+ Bronze", brand: "Corsair", price: 299, specs: { certification: "80+ Bronze", modular: false }, wattage: 500, stock: 10 },
    { id: "psu-650w-corsair", type: "psu", name: "Corsair RM650 650W 80+ Gold", brand: "Corsair", price: 499, specs: { certification: "80+ Gold", modular: true }, wattage: 650, stock: 8 },
    { id: "psu-750w-corsair", type: "psu", name: "Corsair RM750 750W 80+ Gold", brand: "Corsair", price: 599, specs: { certification: "80+ Gold", modular: true }, wattage: 750, stock: 6 },
    { id: "psu-850w-corsair", type: "psu", name: "Corsair RM850x 850W 80+ Gold", brand: "Corsair", price: 799, specs: { certification: "80+ Gold", modular: true }, wattage: 850, stock: 4 },
    { id: "psu-1000w-corsair", type: "psu", name: "Corsair HX1000 1000W 80+ Platinum", brand: "Corsair", price: 1199, specs: { certification: "80+ Platinum", modular: true }, wattage: 1000, stock: 2 },
    { id: "case-nzxt-h510", type: "case", name: "NZXT H510 Flow", brand: "NZXT", price: 499, specs: { fans: 2, usb3: true, glass: true }, formFactor: "ATX", maxGpuLength: 360, stock: 6 },
    { id: "case-corsair-4000d", type: "case", name: "Corsair 4000D Airflow", brand: "Corsair", price: 549, specs: { fans: 2, usb3: true, glass: true, airflow: "high" }, formFactor: "ATX", maxGpuLength: 360, stock: 5 },
    { id: "case-deepcool-matrexx", type: "case", name: "Deepcool Matrexx 55 Mesh", brand: "Deepcool", price: 349, specs: { fans: 4, usb3: true, glass: true, argb: true }, formFactor: "ATX", maxGpuLength: 370, stock: 8 },
    { id: "case-coolermaster-q300l", type: "case", name: "Cooler Master Q300L", brand: "Cooler Master", price: 299, specs: { fans: 1, usb3: true }, formFactor: "Micro-ATX", maxGpuLength: 360, stock: 10 },
    { id: "case-lian-li-lancool", type: "case", name: "Lian Li Lancool II Mesh", brand: "Lian Li", price: 699, specs: { fans: 3, usb3: true, glass: true, airflow: "high" }, formFactor: "ATX", maxGpuLength: 384, stock: 4 },
    { id: "cooler-hyper212", type: "cooler", name: "Cooler Master Hyper 212 EVO", brand: "Cooler Master", price: 199, socket: "AM4/LGA1700", tdp: 150, specs: { type: "tower", fanSize: 120 }, stock: 15 },
    { id: "cooler-h100i", type: "cooler", name: "Corsair iCUE H100i Elite Capellix", brand: "Corsair", price: 799, socket: "AM4/LGA1700", tdp: 250, specs: { type: "aio", radiatorSize: 240 }, stock: 5 },
    { id: "cooler-deepcool-ak400", type: "cooler", name: "DeepCool AK400", brand: "DeepCool", price: 149, socket: "AM4/LGA1700", tdp: 220, specs: { type: "tower", fanSize: 120 }, stock: 12 },
    { id: "cooler-noctua-nh-d15", type: "cooler", name: "Noctua NH-D15", brand: "Noctua", price: 699, socket: "AM4/LGA1700", tdp: 250, specs: { type: "tower", fanSize: 140 }, stock: 4 },
    { id: "os-windows11-home", type: "os", name: "Windows 11 Home (Licença Digital)", brand: "Microsoft", price: 599, specs: { version: "Home", activation: "Digital" }, stock: 99 },
    { id: "os-windows11-pro", type: "os", name: "Windows 11 Pro (Licença Digital)", brand: "Microsoft", price: 899, specs: { version: "Pro", activation: "Digital" }, stock: 99 },
    { id: "os-linux", type: "os", name: "Linux (Sem custo - Instalação inclusa)", brand: "Open Source", price: 0, specs: { version: "Ubuntu/Mint", activation: "Free" }, stock: 99 },
  ];
  
  const insertComponent = sqlite.prepare(`
    INSERT INTO pc_components (uuid, type, name, brand, price, image_url, specs, platform, socket, chipset, memory_type, form_factor, tdp, wattage, max_gpu_length, gpu_length, stock, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const now = Math.floor(Date.now() / 1000);
  let inserted = 0;
  
  for (const comp of pcComponentsData) {
    const uuid = comp.id;
    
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
        comp.stock || 5,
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
