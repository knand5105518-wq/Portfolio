import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function required(name, fallback) {
  const value = process.env[name] || fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}. Copy .env.example to .env.`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,

  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/krishna_portfolio",

  // In development a generated fallback keeps the app runnable; production must
  // supply a real secret.
  jwtSecret: process.env.NODE_ENV === "production"
    ? required("JWT_SECRET")
    : process.env.JWT_SECRET || "dev-only-insecure-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  uploadsDir: path.join(ROOT_DIR, "uploads"),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 5,

  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || "knand5105518@gmail.com",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
};
