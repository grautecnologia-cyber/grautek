import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";
import path from "path";
import fs from "fs";

const app = express();
const httpServer = createServer(app);

const port = parseInt(process.env.PORT || "5000", 10);
const isProduction = process.env.NODE_ENV === "production";

let indexHtmlContent: string | null = null;

app.get('/health', (_req, res) => {
  res.status(200).send('OK');
});

if (isProduction) {
  const distPath = path.join(process.cwd(), "dist", "public");
  const indexPath = path.join(distPath, "index.html");
  
  if (fs.existsSync(distPath) && fs.existsSync(indexPath)) {
    console.log(`Serving static files from: ${distPath}`);
    
    indexHtmlContent = fs.readFileSync(indexPath, 'utf-8');
    console.log(`Pre-loaded index.html (${indexHtmlContent.length} bytes)`);
    
    app.get('/', (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.status(200).send(indexHtmlContent);
    });
    
    app.use(express.static(distPath, {
      maxAge: '1d',
      etag: true,
      index: false,
    }));
  } else {
    console.error(`Build directory not found: ${distPath}`);
    app.get('/', (_req, res) => {
      res.status(200).send('<!DOCTYPE html><html><head><title>Grautek</title></head><body>Loading...</body></html>');
    });
  }
}

httpServer.listen(
  {
    port,
    host: "0.0.0.0",
    reusePort: true,
  },
  () => {
    console.log(`Server listening on port ${port}`);
  },
);

app.use(cors({
  origin: true,
  credentials: true
}));

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    limit: '50mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '50mb' }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const reqPath = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (reqPath.startsWith("/api")) {
      let logLine = `${req.method} ${reqPath} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    const { registerRoutes } = await import("./routes");
    await registerRoutes(httpServer, app);
  } catch (err) {
    console.error("Failed to register routes:", err);
  }

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    console.error(err);
  });

  if (!isProduction) {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  } else if (indexHtmlContent) {
    app.use("*", (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(200).send(indexHtmlContent);
    });
  }

  log(`Routes and static files configured`);
})();
