/**
 * Migration script to import existing product data into SQLite database
 * This script reads from JSON files and inserts into the SQLite database
 * It is safe to run multiple times - it won't duplicate existing products
 */

import { db, productQueries, generateUUID } from './db';
import fs from 'fs';
import path from 'path';

interface OldProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  subcategory?: string;
  brand?: string;
  model?: string;
  condition?: string;
  stock?: number;
  imageUrl?: string;
  imageUrls?: string[];
  featured?: boolean;
  active?: boolean;
}

async function migrateProducts() {
  console.log('Starting product migration to SQLite...');
  
  // Check if we already have products
  const existingCount = (productQueries.count.get() as { count: number }).count;
  
  if (existingCount > 0) {
    console.log(`Database already contains ${existingCount} products. Skipping migration.`);
    return;
  }
  
  // Try to load products from various sources
  const possibleSources = [
    path.join(process.cwd(), 'server', 'productData.json'),
    path.join(process.cwd(), 'attached_assets', 'products_import.json'),
    path.join(process.cwd(), 'data', 'products.json'),
    path.join(process.cwd(), 'products.json'),
    path.join(process.cwd(), 'product_images', 'products.json'),
  ];
  
  let products: OldProduct[] = [];
  
  for (const source of possibleSources) {
    if (fs.existsSync(source)) {
      try {
        const data = fs.readFileSync(source, 'utf-8');
        products = JSON.parse(data);
        console.log(`Loaded ${products.length} products from ${source}`);
        break;
      } catch (error) {
        console.error(`Failed to load products from ${source}:`, error);
      }
    }
  }
  
  if (products.length === 0) {
    console.log('No existing products found to migrate.');
    return;
  }
  
  // Start transaction for faster insert
  const insertMany = db.transaction((products: OldProduct[]) => {
    for (const product of products) {
      try {
        const params = {
          uuid: product.id || generateUUID(),
          name: product.name,
          description: product.description || null,
          price: product.price,
          original_price: product.originalPrice || null,
          category: product.category,
          subcategory: product.subcategory || null,
          brand: product.brand || null,
          model: product.model || null,
          condition: product.condition || 'seminovo',
          stock: product.stock ?? 1,
          image_url: product.imageUrl || null,
          image_urls: JSON.stringify(product.imageUrls || []),
          featured: product.featured ? 1 : 0,
          active: product.active !== false ? 1 : 0
        };
        
        productQueries.insert.run(params);
      } catch (error) {
        console.error(`Failed to insert product ${product.name}:`, error);
      }
    }
  });
  
  try {
    insertMany(products);
    
    const newCount = (productQueries.count.get() as { count: number }).count;
    console.log(`Migration complete! Inserted ${newCount} products into SQLite.`);
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migration if this file is executed directly
const isMainModule = import.meta.url === `file://${process.argv[1]}` || 
                      process.argv[1]?.includes('migrate-to-sqlite');

if (isMainModule) {
  migrateProducts()
    .then(() => {
      console.log('Migration finished successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { migrateProducts };
