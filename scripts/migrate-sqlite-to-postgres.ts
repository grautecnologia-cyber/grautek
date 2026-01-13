import Database from 'better-sqlite3';
import { neon } from '@neondatabase/serverless';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'database.db');

const sqliteDb = new Database(DB_PATH);
const sql = neon(process.env.DATABASE_URL!);

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function cleanValue(val: any): any {
  if (val === '' || val === undefined) return null;
  return val;
}

function cleanNumber(val: any): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return isNaN(num) ? null : num;
}

function cleanInteger(val: any): number | null {
  const num = cleanNumber(val);
  return num !== null ? Math.floor(num) : null;
}

async function migrateProducts() {
  console.log('Migrating products...');
  
  const sqliteProducts = sqliteDb.prepare('SELECT * FROM products').all() as any[];
  console.log(`Found ${sqliteProducts.length} products in SQLite`);
  
  let migrated = 0;
  let skipped = 0;
  let errors = 0;
  
  for (const p of sqliteProducts) {
    try {
      const uuid = p.uuid || generateUUID();
      const price = cleanNumber(p.price) ?? 0;
      const originalPrice = cleanNumber(p.original_price);
      const stock = cleanInteger(p.stock) ?? 1;
      const featured = p.featured ? true : false;
      const active = p.active !== 0;
      
      // Neon library converts null to empty string for numeric types, causing errors
      // Workaround: conditionally include original_price only when it has a value
      if (originalPrice !== null) {
        await sql`
          INSERT INTO products (uuid, name, description, price, original_price, category, subcategory, brand, model, condition, stock, image_url, image_urls, featured, active)
          VALUES (
            ${uuid},
            ${p.name},
            ${cleanValue(p.description)},
            ${price},
            ${originalPrice},
            ${p.category},
            ${cleanValue(p.subcategory)},
            ${cleanValue(p.brand)},
            ${cleanValue(p.model)},
            ${p.condition || 'seminovo'},
            ${stock},
            ${cleanValue(p.image_url)},
            ${p.image_urls || '[]'},
            ${featured},
            ${active}
          )
          ON CONFLICT (uuid) DO NOTHING
        `;
      } else {
        await sql`
          INSERT INTO products (uuid, name, description, price, category, subcategory, brand, model, condition, stock, image_url, image_urls, featured, active)
          VALUES (
            ${uuid},
            ${p.name},
            ${cleanValue(p.description)},
            ${price},
            ${p.category},
            ${cleanValue(p.subcategory)},
            ${cleanValue(p.brand)},
            ${cleanValue(p.model)},
            ${p.condition || 'seminovo'},
            ${stock},
            ${cleanValue(p.image_url)},
            ${p.image_urls || '[]'},
            ${featured},
            ${active}
          )
          ON CONFLICT (uuid) DO NOTHING
        `;
      }
      migrated++;
    } catch (err: any) {
      if (err.message?.includes('duplicate key')) {
        skipped++;
      } else {
        errors++;
        if (errors <= 5) {
          console.error(`Error migrating product ${p.name}:`, err.message);
        }
      }
    }
  }
  
  console.log(`Products: ${migrated} migrated, ${skipped} skipped, ${errors} errors`);
}

async function migrateServiceBookings() {
  console.log('Migrating service bookings...');
  
  try {
    const sqliteBookings = sqliteDb.prepare('SELECT * FROM service_bookings').all() as any[];
    console.log(`Found ${sqliteBookings.length} service bookings in SQLite`);
    
    let migrated = 0;
    let skipped = 0;
    
    for (const b of sqliteBookings) {
      try {
        const uuid = b.uuid || generateUUID();
        
        await sql`
          INSERT INTO service_bookings (uuid, service_type, customer_name, customer_phone, customer_email, device_description, problem_description, preferred_date, status)
          VALUES (
            ${uuid},
            ${b.service_type},
            ${b.customer_name},
            ${b.customer_phone},
            ${cleanValue(b.customer_email)},
            ${b.device_description},
            ${b.problem_description},
            ${cleanValue(b.preferred_date)},
            ${b.status || 'pending'}
          )
          ON CONFLICT (uuid) DO NOTHING
        `;
        migrated++;
      } catch (err: any) {
        if (err.message?.includes('duplicate key')) {
          skipped++;
        } else {
          console.error(`Error migrating service booking:`, err.message);
        }
      }
    }
    
    console.log(`Service bookings: ${migrated} migrated, ${skipped} skipped`);
  } catch (err) {
    console.log('No service_bookings table or error:', err);
  }
}

async function migratePCComponents() {
  console.log('Migrating PC components...');
  
  try {
    const sqliteComponents = sqliteDb.prepare('SELECT * FROM pc_components').all() as any[];
    console.log(`Found ${sqliteComponents.length} PC components in SQLite`);
    
    let migrated = 0;
    let skipped = 0;
    let errors = 0;
    
    for (const c of sqliteComponents) {
      try {
        const uuid = c.uuid || generateUUID();
        const price = cleanNumber(c.price) ?? 0;
        const tdp = cleanInteger(c.tdp);
        const wattage = cleanInteger(c.wattage);
        const maxGpuLength = cleanInteger(c.max_gpu_length);
        const gpuLength = cleanInteger(c.gpu_length);
        const stock = cleanInteger(c.stock) ?? 1;
        const active = c.active !== 0;
        
        // Build dynamic column list to avoid passing null to integer columns
        // Neon library converts null to empty string for numeric types
        const columns = ['uuid', 'type', 'name', 'brand', 'price', 'image_url', 'specs', 'platform', 'socket', 'chipset', 'memory_type', 'form_factor', 'stock', 'active'];
        const values: any[] = [
          uuid,
          c.type,
          c.name,
          c.brand || 'Generic',
          price,
          cleanValue(c.image_url),
          c.specs || '{}',
          cleanValue(c.platform),
          cleanValue(c.socket),
          cleanValue(c.chipset),
          cleanValue(c.memory_type),
          cleanValue(c.form_factor),
          stock,
          active
        ];
        
        // Add optional integer columns only if they have values
        if (tdp !== null) {
          columns.push('tdp');
          values.push(tdp);
        }
        if (wattage !== null) {
          columns.push('wattage');
          values.push(wattage);
        }
        if (maxGpuLength !== null) {
          columns.push('max_gpu_length');
          values.push(maxGpuLength);
        }
        if (gpuLength !== null) {
          columns.push('gpu_length');
          values.push(gpuLength);
        }
        
        // Use parameterized query format
        const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
        const query = `INSERT INTO pc_components (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT (uuid) DO NOTHING`;
        
        await sql(query, values);
        migrated++;
      } catch (err: any) {
        if (err.message?.includes('duplicate key')) {
          skipped++;
        } else {
          errors++;
          if (errors <= 5) {
            console.error(`Error migrating PC component ${c.name}:`, err.message);
          }
        }
      }
    }
    
    console.log(`PC components: ${migrated} migrated, ${skipped} skipped, ${errors} errors`);
  } catch (err) {
    console.log('No pc_components table or error:', err);
  }
}

async function main() {
  console.log('Starting migration from SQLite to PostgreSQL...');
  console.log(`SQLite DB: ${DB_PATH}`);
  
  await migrateProducts();
  await migrateServiceBookings();
  await migratePCComponents();
  
  console.log('Migration complete!');
  sqliteDb.close();
}

main().catch(console.error);
