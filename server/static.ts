import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  const distPath = path.join(process.cwd(), "dist", "public");
  
  if (!fs.existsSync(distPath)) {
    console.error(`Build directory not found: ${distPath}`);
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  console.log(`Serving static files from: ${distPath}`);

  const indexPath = path.join(distPath, "index.html");

  app.get('/', (_req, res) => {
    res.sendFile(indexPath);
  });

  app.use(express.static(distPath, {
    maxAge: '1d',
    etag: true,
  }));

  app.use("*", (_req, res) => {
    res.sendFile(indexPath);
  });
}
