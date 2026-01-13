// Static embedded data for production - this file contains all product data as constants
// Generated automatically from productData.json and imageMapping.json

import type { InsertProduct } from "@shared/schema";

// Image mapping - maps product names to local image paths
export const imageMapping: Record<string, string> = {};

// Initialize image mapping from embedded data
try {
  const fs = await import("fs");
  const path = await import("path");
  const { fileURLToPath } = await import("url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  
  const mappingFile = path.join(__dirname, 'imageMapping.json');
  if (fs.existsSync(mappingFile)) {
    const data = fs.readFileSync(mappingFile, 'utf-8');
    Object.assign(imageMapping, JSON.parse(data));
  }
} catch (e) {
  // Fallback if file doesn't exist
}

// Products data - imported from productData.json
export let productsData: any[] = [];

// Initialize products data from file
try {
  const fs = await import("fs");
  const path = await import("path");
  const { fileURLToPath } = await import("url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  
  const dataFile = path.join(__dirname, 'productData.json');
  if (fs.existsSync(dataFile)) {
    const data = fs.readFileSync(dataFile, 'utf-8');
    productsData = JSON.parse(data);
  }
} catch (e) {
  // Fallback
}

