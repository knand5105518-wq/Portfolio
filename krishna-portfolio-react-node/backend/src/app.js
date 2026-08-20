import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env, ROOT_DIR } from "./config/env.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin(origin, callback) {
        // No Origin header: same-origin navigation, curl, or a mobile client.
        if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
        callback(new Error(`Origin not allowed: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  app.use((req, res, next) => {
    const startedAt = process.hrtime.bigint();
    res.on("finish", () => {
      const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)}ms`);
    });
    next();
  });

  // Uploaded images and resumes. nosniff above prevents these being
  // interpreted as anything other than their declared type.
  app.use(
    "/uploads",
    express.static(env.uploadsDir, {
      maxAge: "7d",
      setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
    })
  );

  app.use("/api", routes);

  // Serve built frontends when they exist, so one process can host everything.
  const adminDist = path.join(ROOT_DIR, "..", "admin", "dist");
  if (fs.existsSync(adminDist)) {
    app.use("/admin", express.static(adminDist));
    app.get(/^\/admin(?:\/.*)?$/, (req, res) => res.sendFile(path.join(adminDist, "index.html")));
  }

  const publicDist = path.join(ROOT_DIR, "..", "frontend", "dist");
  if (fs.existsSync(publicDist)) {
    app.use(express.static(publicDist));
    app.get(/^(?!\/(?:api|uploads|admin)\/).*/, (req, res) =>
      res.sendFile(path.join(publicDist, "index.html"))
    );
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
