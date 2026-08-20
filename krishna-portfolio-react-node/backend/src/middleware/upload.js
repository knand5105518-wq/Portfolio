import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
const DOC_TYPES = ["application/pdf"];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function makeStorage(subfolder) {
  return multer.diskStorage({
    destination(req, file, cb) {
      cb(null, ensureDir(path.join(env.uploadsDir, subfolder)));
    },
    filename(req, file, cb) {
      // Random name: never trust the client-supplied filename on disk.
      const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
    },
  });
}

function makeUploader(subfolder, allowedTypes, label) {
  return multer({
    storage: makeStorage(subfolder),
    limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 },
    fileFilter(req, file, cb) {
      if (allowedTypes.includes(file.mimetype)) return cb(null, true);
      cb(ApiError.badRequest(`${label} must be one of: ${allowedTypes.join(", ")}`));
    },
  });
}

export const uploadImage = makeUploader("images", IMAGE_TYPES, "Image");
export const uploadResume = makeUploader("resume", DOC_TYPES, "Resume");

/** Public URL for a stored file, as served by express.static("/uploads"). */
export function publicUrl(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}

/** Best-effort delete of a previously uploaded file. */
export function removeUpload(url) {
  if (!url || !url.startsWith("/uploads/")) return;
  const target = path.join(env.uploadsDir, url.replace("/uploads/", ""));
  // Guard against path traversal via a crafted stored value.
  if (!target.startsWith(env.uploadsDir)) return;
  fs.promises.unlink(target).catch(() => {});
}
