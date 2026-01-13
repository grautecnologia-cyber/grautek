import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import fs from "fs";
import https from "https";
import http from "http";
import { storage } from "./storage";
import {
  insertProductSchema,
  insertServiceBookingSchema,
  insertPCComponentSchema,
  productCategories,
  categorySubcategories,
} from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";

interface ImageSearchResult {
  id: string;
  thumbnail: string;
  original: string;
  title: string;
  source: string;
  width?: number;
  height?: number;
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function downloadImage(
  url: string,
  destPath: string,
  redirectCount = 0,
): Promise<boolean> {
  if (redirectCount > MAX_REDIRECTS) {
    return false;
  }

  if (!isValidImageUrl(url)) {
    return false;
  }

  return new Promise((resolve) => {
    const protocol = url.startsWith("https") ? https : http;
    const file = fs.createWriteStream(destPath);
    let downloadedSize = 0;

    const request = protocol.get(url, { timeout: 15000 }, (response) => {
      const contentType = response.headers["content-type"] || "";
      const contentLength = parseInt(
        response.headers["content-length"] || "0",
        10,
      );

      if (contentLength > MAX_IMAGE_SIZE) {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        resolve(false);
        return;
      }

      if (response.statusCode === 301 || response.statusCode === 302) {
        const redirectUrl = response.headers.location;
        if (redirectUrl) {
          file.close();
          if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
          const absoluteUrl = redirectUrl.startsWith("http")
            ? redirectUrl
            : new URL(redirectUrl, url).href;
          downloadImage(absoluteUrl, destPath, redirectCount + 1).then(resolve);
          return;
        }
      }

      if (response.statusCode !== 200) {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        resolve(false);
        return;
      }

      if (!ALLOWED_CONTENT_TYPES.some((type) => contentType.includes(type))) {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        resolve(false);
        return;
      }

      response.on("data", (chunk) => {
        downloadedSize += chunk.length;
        if (downloadedSize > MAX_IMAGE_SIZE) {
          request.destroy();
          file.close();
          if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
          resolve(false);
        }
      });

      response.pipe(file);

      file.on("finish", () => {
        file.close();
        resolve(true);
      });

      file.on("error", () => {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        resolve(false);
      });
    });

    request.on("error", () => {
      file.close();
      if (fs.existsSync(destPath)) {
        fs.unlinkSync(destPath);
      }
      resolve(false);
    });
  });
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "_")
    .replace(/_+/g, "_")
    .substring(0, 50);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // Health check endpoint for deployment verification
  const BUILD_VERSION = "2026-01-09T04:30:00Z";
  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      version: BUILD_VERSION,
      env: process.env.NODE_ENV || "unknown",
      timestamp: new Date().toISOString(),
    });
  });

  // Version endpoint for cache debugging
  app.get("/api/version", (_req, res) => {
    res.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
    res.json({
      version: BUILD_VERSION,
      env: process.env.NODE_ENV || "unknown",
      serverTime: new Date().toISOString(),
    });
  });

  // Security and performance headers middleware - must come BEFORE static routes
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-XSS-Protection", "1; mode=block");

    if (
      req.path.match(
        /\.(js|css|png|jpg|jpeg|webp|svg|gif|ico|woff|woff2|ttf|eot)$/,
      )
    ) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }

    next();
  });

  // Serve static product images with caching
  app.use(
    "/product_images",
    express.static(path.join(process.cwd(), "product_images"), {
      maxAge: "1y",
      etag: true,
      lastModified: true,
      setHeaders: (res) => {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    }),
  );

  // Serve uploaded product images from /static/uploads/products/
  app.use(
    "/static/uploads/products",
    express.static(path.join(process.cwd(), "static", "uploads", "products"), {
      maxAge: "1y",
      etag: true,
      lastModified: true,
      setHeaders: (res) => {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    }),
  );

  // ============== PRODUCTS ==============

  // Get featured products
  app.get("/api/products/featured", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const products = await storage.getFeaturedProducts(limit);
      res.setHeader("Cache-Control", "public, max-age=600");
      return res.json(products);
    } catch (err: any) {
      console.error("PRODUCTS_DB_ERROR_FEATURED:", {
        message: err?.message,
        name: err?.name,
        stack: err?.stack,
      });

      // nunca quebrar vitrine
      return res.json([]);
    }
  });

  // Get all products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.setHeader("Cache-Control", "public, max-age=300");
      return res.json(products);
    } catch (err: any) {
      console.error("PRODUCTS_DB_ERROR_ALL:", {
        message: err?.message,
        name: err?.name,
        stack: err?.stack,
      });

      return res.status(503).json([]);
    }
  });

  // Get single product
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Produto não encontrado" });
      }
      res.json(product);
    } catch (err) {
      console.error("PRODUCT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Create product
  app.post("/api/products", async (req, res) => {
    try {
      const validationResult = insertProductSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: validationResult.error.errors,
        });
      }
      const product = await storage.createProduct(validationResult.data);
      res.status(201).json(product);
    } catch (err) {
      console.error("CREATE_PRODUCT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Update product
  app.patch("/api/products/:id", async (req, res) => {
    try {
      const partialSchema = insertProductSchema.partial();
      const validationResult = partialSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: validationResult.error.errors,
        });
      }
      const product = await storage.updateProduct(
        req.params.id,
        validationResult.data,
      );
      if (!product) {
        return res.status(404).json({ error: "Produto não encontrado" });
      }
      res.json(product);
    } catch (err) {
      console.error("UPDATE_PRODUCT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Delete product
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Produto não encontrado" });
      }
      res.status(204).send();
    } catch (err) {
      console.error("DELETE_PRODUCT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // ============== SERVICE BOOKINGS ==============

  // Get all service bookings
  app.get("/api/service-bookings", async (req, res) => {
    try {
      const bookings = await storage.getServiceBookings();
      res.json(bookings);
    } catch (err) {
      console.error("SERVICE_BOOKINGS_DB_ERROR:", err);
      res.status(503).json([]);
    }
  });

  // Get single service booking
  app.get("/api/service-bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getServiceBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Agendamento não encontrado" });
      }
      res.json(booking);
    } catch (err) {
      console.error("SERVICE_BOOKING_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Create service booking
  app.post("/api/service-bookings", async (req, res) => {
    try {
      const validationResult = insertServiceBookingSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: validationResult.error.errors,
        });
      }
      const booking = await storage.createServiceBooking(validationResult.data);
      res.status(201).json(booking);
    } catch (err) {
      console.error("CREATE_BOOKING_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Update service booking status
  app.patch("/api/service-bookings/:id", async (req, res) => {
    try {
      const { status } = req.body;
      if (
        !status ||
        ![
          "pending",
          "confirmed",
          "in_progress",
          "completed",
          "cancelled",
        ].includes(status)
      ) {
        return res.status(400).json({ error: "Status inválido" });
      }
      const booking = await storage.updateServiceBookingStatus(
        req.params.id,
        status,
      );
      if (!booking) {
        return res.status(404).json({ error: "Agendamento não encontrado" });
      }
      res.json(booking);
    } catch (err) {
      console.error("UPDATE_BOOKING_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // ============== PC COMPONENTS ADMIN AUTH ==============

  const validPCAdminTokens = new Set<string>();

  const requirePCAdminAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Não autorizado - Token ausente" });
    }

    const token = authHeader.substring(7);
    if (!token.startsWith("pc_admin_auth_") || !validPCAdminTokens.has(token)) {
      return res.status(401).json({ error: "Não autorizado - Token inválido" });
    }

    next();
  };

  // Authenticate admin for PC components
  app.post("/api/admin/pc-components/auth", async (req, res) => {
    try {
      const { username, password } = req.body;

      // Credentials from environment variables for security
      const validUsername = process.env.PC_ADMIN_USERNAME;
      const validPassword = process.env.PC_ADMIN_PASSWORD;

      if (!validUsername || !validPassword) {
        console.error(
          "PC_ADMIN_USERNAME ou PC_ADMIN_PASSWORD não configurados",
        );
        return res
          .status(503)
          .json({ error: "Serviço de autenticação não configurado" });
      }

      if (username === validUsername && password === validPassword) {
        const token =
          "pc_admin_auth_" +
          Date.now() +
          "_" +
          Math.random().toString(36).substring(2);
        validPCAdminTokens.add(token);

        setTimeout(
          () => {
            validPCAdminTokens.delete(token);
          },
          4 * 60 * 60 * 1000,
        );

        res.json({ success: true, token });
      } else {
        res
          .status(401)
          .json({ success: false, error: "Credenciais inválidas" });
      }
    } catch (error) {
      console.error("Erro ao autenticar:", error);
      res.status(500).json({ error: "Erro ao autenticar" });
    }
  });

  // ============== PC COMPONENTS ==============

  // Get all PC components (public - active only)
  app.get("/api/pc-components", async (req, res) => {
    try {
      const components = await storage.getPCComponents();
      res.json(components);
    } catch (err) {
      console.error("PC_COMPONENTS_DB_ERROR:", err);
      res.status(503).json([]);
    }
  });

  // Get all PC components (admin - includes inactive, requires auth)
  app.get("/api/admin/pc-components", requirePCAdminAuth, async (req, res) => {
    try {
      const components = await storage.getPCComponents();
      res.json(components);
    } catch (err) {
      console.error("PC_COMPONENTS_ADMIN_DB_ERROR:", err);
      res.status(503).json([]);
    }
  });

  // Get single PC component
  app.get("/api/pc-components/:id", async (req, res) => {
    try {
      const component = await storage.getPCComponent(req.params.id);
      if (!component) {
        return res.status(404).json({ error: "Componente não encontrado" });
      }
      res.json(component);
    } catch (err) {
      console.error("PC_COMPONENT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Get PC components by type
  app.get("/api/pc-components/type/:type", async (req, res) => {
    try {
      const components = await storage.getPCComponentsByType(req.params.type);
      res.json(components);
    } catch (err) {
      console.error("PC_COMPONENTS_TYPE_DB_ERROR:", err);
      res.status(503).json([]);
    }
  });

  // Create PC component (admin - requires auth)
  app.post("/api/pc-components", requirePCAdminAuth, async (req, res) => {
    try {
      const validationResult = insertPCComponentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: validationResult.error.errors,
        });
      }
      const component = await storage.createPCComponent(validationResult.data);
      res.status(201).json(component);
    } catch (err) {
      console.error("CREATE_PC_COMPONENT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Update PC component (admin - requires auth)
  app.patch("/api/pc-components/:id", requirePCAdminAuth, async (req, res) => {
    try {
      const partialSchema = insertPCComponentSchema.partial();
      const validationResult = partialSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: validationResult.error.errors,
        });
      }
      const component = await storage.updatePCComponent(
        req.params.id,
        validationResult.data,
      );
      if (!component) {
        return res.status(404).json({ error: "Componente não encontrado" });
      }
      res.json(component);
    } catch (err) {
      console.error("UPDATE_PC_COMPONENT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Delete PC component (admin - requires auth)
  app.delete("/api/pc-components/:id", requirePCAdminAuth, async (req, res) => {
    try {
      const deleted = await storage.deletePCComponent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Componente não encontrado" });
      }
      res.status(204).send();
    } catch (err) {
      console.error("DELETE_PC_COMPONENT_DB_ERROR:", err);
      res.status(503).json({ error: "Serviço temporariamente indisponível" });
    }
  });

  // Seed PC components from local data (admin - requires auth)
  app.post(
    "/api/admin/pc-components/seed",
    requirePCAdminAuth,
    async (req, res) => {
      try {
        const { components } = req.body;
        if (!Array.isArray(components)) {
          return res
            .status(400)
            .json({ error: "Componentes deve ser um array" });
        }
        let created = 0;
        const errorDetails: { index: number; name: string; reason: string }[] =
          [];
        for (let i = 0; i < components.length; i++) {
          const comp = components[i];
          try {
            const validationResult = insertPCComponentSchema.safeParse(comp);
            if (validationResult.success) {
              await storage.createPCComponent(validationResult.data);
              created++;
            } else {
              errorDetails.push({
                index: i,
                name: comp.name || "unknown",
                reason: validationResult.error.errors
                  .map((e) => e.message)
                  .join(", "),
              });
            }
          } catch (e) {
            errorDetails.push({
              index: i,
              name: comp.name || "unknown",
              reason: e instanceof Error ? e.message : "Unknown error",
            });
          }
        }
        res.json({
          created,
          errors: errorDetails.length,
          total: components.length,
          errorDetails: errorDetails.slice(0, 10),
        });
      } catch (error) {
        console.error("Error seeding PC components:", error);
        res.status(500).json({ error: "Failed to seed PC components" });
      }
    },
  );

  // ============== SHIPPING CALCULATOR ==============

  // Calculate shipping (simplified - returns estimated values)
  app.post("/api/shipping/calculate", async (req, res) => {
    try {
      const { cep } = req.body;

      if (!cep || cep.length < 8) {
        return res.status(400).json({ error: "Invalid CEP" });
      }

      // Simplified shipping calculation
      // In production, integrate with Correios API
      const region = cep.substring(0, 1);

      let pacPrice = 25.9;
      let sedexPrice = 45.9;
      let pacDays = "8-15 dias úteis";
      let sedexDays = "3-7 dias úteis";

      // Adjust based on region (simplified)
      if (region === "0" || region === "1") {
        // São Paulo region - cheaper
        pacPrice = 18.9;
        sedexPrice = 35.9;
        pacDays = "5-10 dias úteis";
        sedexDays = "2-4 dias úteis";
      } else if (region === "2") {
        // Rio de Janeiro region - base price (origin)
        pacPrice = 15.9;
        sedexPrice = 28.9;
        pacDays = "3-7 dias úteis";
        sedexDays = "1-3 dias úteis";
      } else if (region >= "6" && region <= "9") {
        // North/Northeast - more expensive
        pacPrice = 35.9;
        sedexPrice = 65.9;
        pacDays = "12-20 dias úteis";
        sedexDays = "5-10 dias úteis";
      }

      const options = [
        {
          type: "retirada",
          label: "Retirar na Loja",
          price: 0,
          estimatedDays: "Disponível após confirmação",
          available: true,
        },
        {
          type: "correios",
          label: "PAC - Correios",
          price: pacPrice,
          estimatedDays: pacDays,
          available: true,
        },
        {
          type: "sedex",
          label: "SEDEX",
          price: sedexPrice,
          estimatedDays: sedexDays,
          available: true,
        },
      ];

      res.json({ options, cep });
    } catch (error) {
      console.error("Error calculating shipping:", error);
      res.status(500).json({ error: "Failed to calculate shipping" });
    }
  });

  // ============== ADMIN IMAGE SEARCH ==============

  // Search images using SerpAPI
  app.post("/api/admin/image-search", async (req, res) => {
    try {
      const { query, limit = 12 } = req.body;

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Query is required" });
      }

      const serpApiKey = process.env.SERPAPI_KEY;

      if (!serpApiKey) {
        console.log("SERPAPI_KEY not found in environment");
        return res
          .status(501)
          .json({ error: "Image search API not configured" });
      }

      const searchQuery = encodeURIComponent(`${query} produto`);
      const url = `https://serpapi.com/search.json?engine=google_images&q=${searchQuery}&num=${limit}&api_key=${serpApiKey}&safe=active&hl=pt-br`;

      console.log("Searching images for:", query);

      const response = await fetch(url);
      const data = await response.json();

      console.log("SerpAPI response status:", response.status);
      console.log("SerpAPI response keys:", Object.keys(data));

      if (data.error) {
        console.error("SerpAPI error:", data.error);
        return res.status(500).json({ error: data.error });
      }

      if (!data.images_results || data.images_results.length === 0) {
        console.log(
          "No images_results in response, trying search_information:",
          data.search_information,
        );
        return res.json({ images: [], query });
      }

      const images: ImageSearchResult[] = data.images_results
        .slice(0, limit)
        .map((img: any, index: number) => ({
          id: `img_${index}_${Date.now()}`,
          thumbnail: img.thumbnail || img.original,
          original: img.original,
          title: img.title || query,
          source: img.source || "Web",
          width: img.original_width,
          height: img.original_height,
        }));

      console.log("Found", images.length, "images");
      res.json({ images, query });
    } catch (error) {
      console.error("Error searching images:", error);
      res.status(500).json({ error: "Failed to search images" });
    }
  });

  // Alias endpoint for plug-and-play compatibility
  app.post("/admin/buscar-imagens", async (req, res) => {
    try {
      const { query, limit = 12 } = req.body;

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Query is required" });
      }

      const serpApiKey = process.env.SERPAPI_KEY;

      if (!serpApiKey) {
        return res
          .status(501)
          .json({ error: "API de busca de imagens não configurada" });
      }

      const searchQuery = encodeURIComponent(`${query} produto`);
      const url = `https://serpapi.com/search.json?engine=google_images&q=${searchQuery}&num=${limit}&api_key=${serpApiKey}&safe=active&hl=pt-br`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data.images_results) {
        return res.json({ images: [], query });
      }

      const images: ImageSearchResult[] = data.images_results
        .slice(0, limit)
        .map((img: any, index: number) => ({
          id: `img_${index}_${Date.now()}`,
          thumbnail: img.thumbnail || img.original,
          original: img.original,
          title: img.title || query,
          source: img.source || "Web",
          width: img.original_width,
          height: img.original_height,
        }));

      res.json({ images, query });
    } catch (error) {
      console.error("Error searching images:", error);
      res.status(500).json({ error: "Falha ao buscar imagens" });
    }
  });

  // Download and save image to product (supports URLs and base64)
  app.post("/api/admin/image-download", async (req, res) => {
    try {
      const { productId, imageUrl, productName } = req.body;

      if (!imageUrl || typeof imageUrl !== "string") {
        return res.status(400).json({ error: "Image URL is required" });
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), "product_images", "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const timestamp = Date.now();
      const safeName = sanitizeFilename(productName || "product");
      let savedPath: string;

      // Check if it's a base64 image (from background removal)
      if (imageUrl.startsWith("data:image/")) {
        // Extract the base64 data and mime type
        const matches = imageUrl.match(/^data:image\/(\w+);base64,(.+)$/);
        if (!matches) {
          return res.status(400).json({ error: "Invalid base64 image format" });
        }

        const ext = matches[1] === "jpeg" ? "jpg" : matches[1];
        const base64Data = matches[2];
        const filename = `${safeName}_${timestamp}.${ext}`;
        const destPath = path.join(uploadsDir, filename);

        // Save base64 as file
        const buffer = Buffer.from(base64Data, "base64");
        fs.writeFileSync(destPath, buffer);

        savedPath = `/product_images/uploads/${filename}`;
      } else if (
        imageUrl.startsWith("http://") ||
        imageUrl.startsWith("https://")
      ) {
        // Handle regular URL download
        const ext = path.extname(new URL(imageUrl).pathname) || ".jpg";
        const filename = `${safeName}_${timestamp}${ext}`;
        const destPath = path.join(uploadsDir, filename);

        // Download image
        const success = await downloadImage(imageUrl, destPath);

        if (!success) {
          return res.status(500).json({ error: "Failed to download image" });
        }

        savedPath = `/product_images/uploads/${filename}`;
      } else {
        return res.status(400).json({
          error:
            "Invalid image URL format. Use http/https URL or base64 data URI",
        });
      }

      // Update product if productId provided
      if (productId) {
        const product = await storage.updateProduct(productId, {
          imageUrl: savedPath,
        });
        if (product) {
          return res.json({ success: true, path: savedPath, product });
        }
      }

      res.json({ success: true, path: savedPath });
    } catch (error) {
      console.error("Error downloading/saving image:", error);
      res.status(500).json({ error: "Failed to save image" });
    }
  });

  // Upload image manually
  app.post(
    "/api/admin/image-upload",
    express.raw({ type: "image/*", limit: "10mb" }),
    async (req, res) => {
      try {
        const { productId, productName } = req.query;

        if (!req.body || req.body.length === 0) {
          return res.status(400).json({ error: "No image data provided" });
        }

        // Create uploads directory if it doesn't exist
        const uploadsDir = path.join(
          process.cwd(),
          "product_images",
          "uploads",
        );
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        // Generate filename
        const timestamp = Date.now();
        const safeName = sanitizeFilename((productName as string) || "product");
        const contentType = req.get("content-type") || "image/jpeg";
        const ext = contentType.includes("png")
          ? ".png"
          : contentType.includes("webp")
            ? ".webp"
            : ".jpg";
        const filename = `${safeName}_${timestamp}${ext}`;
        const destPath = path.join(uploadsDir, filename);

        // Save file
        fs.writeFileSync(destPath, req.body);

        const savedPath = `/product_images/uploads/${filename}`;

        // Update product if productId provided
        if (productId) {
          const product = await storage.updateProduct(productId as string, {
            imageUrl: savedPath,
          });
          if (product) {
            return res.json({ success: true, path: savedPath, product });
          }
        }

        res.json({ success: true, path: savedPath });
      } catch (error) {
        console.error("Error uploading image:", error);
        res.status(500).json({ error: "Failed to upload image" });
      }
    },
  );

  // AI Product Info Generator
  app.post("/api/ai/generate-product-info", async (req, res) => {
    try {
      const { productName, category } = req.body;

      if (!productName || productName.trim().length < 3) {
        return res.status(400).json({ error: "Nome do produto muito curto" });
      }

      const openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      const categoryList = productCategories.join(", ");
      const subcategoriesInfo = Object.entries(categorySubcategories)
        .map(([cat, subs]) => `${cat}: ${subs.join(", ")}`)
        .join("\n");

      const prompt = `Você é um especialista em produtos eletrônicos e tecnologia. Dado o nome de um produto, gere informações detalhadas sobre ele.

Nome do produto: "${productName}"
${category ? `Categoria sugerida: ${category}` : ""}

Categorias disponíveis: ${categoryList}

Subcategorias por categoria:
${subcategoriesInfo}

Retorne APENAS um JSON válido (sem markdown, sem explicações) com os seguintes campos:
{
  "description": "Descrição detalhada do produto em português (2-3 frases)",
  "brand": "Marca do produto (ex: Sony, Microsoft, Samsung, Apple, etc)",
  "model": "Modelo específico do produto",
  "category": "Categoria mais apropriada da lista",
  "subcategory": "Subcategoria mais apropriada da categoria escolhida",
  "condition": "seminovo",
  "suggestedPrice": número estimado em reais (sem R$, apenas o número)
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Você é um assistente especializado em produtos eletrônicos. Sempre responda apenas com JSON válido, sem markdown ou explicações adicionais.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const responseText =
        completion.choices[0]?.message?.content?.trim() || "";

      // Parse JSON response
      let productInfo;
      try {
        // Remove markdown code blocks if present
        const cleanJson = responseText
          .replace(/```json?\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        productInfo = JSON.parse(cleanJson);
      } catch (parseError) {
        console.error("Failed to parse AI response:", responseText);
        return res
          .status(500)
          .json({ error: "Erro ao processar resposta da IA" });
      }

      // Validate category
      if (
        productInfo.category &&
        !productCategories.includes(productInfo.category)
      ) {
        productInfo.category = category || "outros";
      }

      // Validate subcategory
      if (productInfo.category && productInfo.subcategory) {
        const validSubcategories =
          categorySubcategories[
            productInfo.category as keyof typeof categorySubcategories
          ] || [];
        if (!validSubcategories.includes(productInfo.subcategory)) {
          productInfo.subcategory = validSubcategories[0] || "";
        }
      }

      res.json(productInfo);
    } catch (error) {
      console.error("Error generating product info:", error);
      res.status(500).json({ error: "Erro ao gerar informações do produto" });
    }
  });

  // Cache for autofill requests
  const autofillCache = new Map<string, { data: any; timestamp: number }>();
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  // Autofill endpoint - Complete product information with AI + Image search
  app.post("/api/autofill", async (req, res) => {
    try {
      const { query } = req.body;

      if (!query || query.trim().length < 3) {
        return res
          .status(400)
          .json({ error: "Query muito curta (mínimo 3 caracteres)" });
      }

      const normalizedQuery = query.trim().toLowerCase();

      // Check cache first
      const cached = autofillCache.get(normalizedQuery);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return res.json(cached.data);
      }

      const openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      const categoryList = productCategories.join(", ");
      const subcategoriesInfo = Object.entries(categorySubcategories)
        .map(([cat, subs]) => `${cat}: ${subs.join(", ")}`)
        .join("\n");

      const prompt = `Você é um especialista em produtos eletrônicos e tecnologia do mercado brasileiro. 
Dado o nome/descrição de um produto, gere informações COMPLETAS e DETALHADAS sobre ele.

Produto buscado: "${query}"

Categorias disponíveis: ${categoryList}

Subcategorias por categoria:
${subcategoriesInfo}

IMPORTANTE: 
- Identifique a marca e modelo EXATOS do produto
- Forneça especificações técnicas REAIS e precisas
- Use conhecimento atualizado sobre o produto
- Preço deve refletir o mercado brasileiro atual
- Descrição deve ser rica em detalhes técnicos

Retorne APENAS um JSON válido (sem markdown, sem explicações) com os seguintes campos:
{
  "name": "Nome otimizado do produto para e-commerce (inclua marca e modelo)",
  "brand": "Marca do produto (ex: AMD, NVIDIA, Sony, Microsoft, Samsung, Apple, Asus, etc)",
  "model": "Modelo específico completo (ex: RX 5700 XT, RTX 3080, PlayStation 5, etc)",
  "description": "Descrição detalhada do produto em português brasileiro com características principais e benefícios (3-5 frases)",
  "category": "Categoria mais apropriada da lista disponível",
  "subcategory": "Subcategoria mais apropriada da categoria escolhida",
  "specs": "Especificações técnicas em formato de lista (ex: Memória: 8GB GDDR6 | Clock: 1905MHz | Interface: PCIe 4.0 | etc)",
  "keywords": "Palavras-chave separadas por vírgula para SEO",
  "condition": "novo ou seminovo (baseado no contexto)",
  "market_price": número estimado em reais do mercado brasileiro (apenas número, sem R$)
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Você é um assistente especializado em produtos eletrônicos do mercado brasileiro. Sempre responda apenas com JSON válido, sem markdown ou explicações. Suas informações devem ser precisas e refletir produtos reais.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.5,
        max_tokens: 1000,
      });

      const responseText =
        completion.choices[0]?.message?.content?.trim() || "";

      let productInfo;
      try {
        const cleanJson = responseText
          .replace(/```json?\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        productInfo = JSON.parse(cleanJson);
      } catch (parseError) {
        console.error("Failed to parse AI response:", responseText);
        return res
          .status(500)
          .json({ error: "Erro ao processar resposta da IA" });
      }

      // Validate and fix category
      if (
        productInfo.category &&
        !productCategories.includes(productInfo.category)
      ) {
        productInfo.category = "outros";
      }

      // Validate subcategory
      if (productInfo.category && productInfo.subcategory) {
        const validSubcategories =
          categorySubcategories[
            productInfo.category as keyof typeof categorySubcategories
          ] || [];
        if (!validSubcategories.includes(productInfo.subcategory)) {
          productInfo.subcategory = validSubcategories[0] || "";
        }
      }

      // Search for images using SerpAPI
      let images: string[] = [];
      const serpApiKey = process.env.SERPAPI_KEY;

      if (serpApiKey) {
        try {
          const searchQuery = `${productInfo.brand || ""} ${productInfo.model || query} produto`;
          const serpUrl = `https://serpapi.com/search.json?engine=google_images&q=${encodeURIComponent(searchQuery)}&num=6&api_key=${serpApiKey}`;

          const serpResponse = await fetch(serpUrl);
          if (serpResponse.ok) {
            const serpData = await serpResponse.json();
            if (
              serpData.images_results &&
              Array.isArray(serpData.images_results)
            ) {
              images = serpData.images_results
                .slice(0, 6)
                .map((img: any) => img.original || img.thumbnail)
                .filter((url: string) => url && isValidImageUrl(url));
            }
          }
        } catch (imgError) {
          console.error("Error fetching images:", imgError);
        }
      }

      const result = {
        ...productInfo,
        images,
      };

      // Cache the result
      autofillCache.set(normalizedQuery, {
        data: result,
        timestamp: Date.now(),
      });

      // Clean old cache entries periodically
      if (autofillCache.size > 100) {
        const now = Date.now();
        Array.from(autofillCache.entries()).forEach(([key, value]) => {
          if (now - value.timestamp > CACHE_TTL) {
            autofillCache.delete(key);
          }
        });
      }

      res.json(result);
    } catch (error) {
      console.error("Error in autofill:", error);
      res.status(500).json({ error: "Erro ao buscar informações do produto" });
    }
  });

  return httpServer;
}
