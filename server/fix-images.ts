/**
 * Script to update product image URLs in SQLite database
 * using the imageMapping.json file
 */

import { db } from './db';
import fs from 'fs';
import path from 'path';

interface ImageMapping {
  [productName: string]: string;
}

async function fixProductImages() {
  console.log('Fixing product images in SQLite...');
  
  // Load image mapping
  const mappingFile = path.join(process.cwd(), 'server', 'imageMapping.json');
  
  if (!fs.existsSync(mappingFile)) {
    console.error('Image mapping file not found:', mappingFile);
    return;
  }
  
  const imageMapping: ImageMapping = JSON.parse(fs.readFileSync(mappingFile, 'utf-8'));
  console.log(`Loaded ${Object.keys(imageMapping).length} image mappings`);
  
  // Get all products
  const products = db.prepare('SELECT id, uuid, name, image_url FROM products').all() as {
    id: number;
    uuid: string;
    name: string;
    image_url: string | null;
  }[];
  
  console.log(`Found ${products.length} products in database`);
  
  // Update statement
  const updateStmt = db.prepare('UPDATE products SET image_url = ? WHERE id = ?');
  
  let updatedCount = 0;
  let skippedCount = 0;
  
  // Start transaction for faster updates
  const updateAll = db.transaction(() => {
    for (const product of products) {
      // Check if this product has a mapping
      const mappedImage = imageMapping[product.name];
      
      if (mappedImage) {
        // Update with mapped image
        updateStmt.run(mappedImage, product.id);
        updatedCount++;
      } else if (!product.image_url || product.image_url === '') {
        // No mapping and no current image - use a category placeholder
        skippedCount++;
      } else {
        // Already has an image URL
        skippedCount++;
      }
    }
  });
  
  updateAll();
  
  console.log(`Updated ${updatedCount} products with mapped images`);
  console.log(`Skipped ${skippedCount} products (no mapping found or already had image)`);
  
  // Verify
  const withImages = db.prepare('SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ""').get() as { count: number };
  const withoutImages = db.prepare('SELECT COUNT(*) as count FROM products WHERE image_url IS NULL OR image_url = ""').get() as { count: number };
  
  console.log(`Products with images: ${withImages.count}`);
  console.log(`Products without images: ${withoutImages.count}`);
}

// Run the fix
fixProductImages()
  .then(() => {
    console.log('Image fix completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Image fix failed:', error);
    process.exit(1);
  });
