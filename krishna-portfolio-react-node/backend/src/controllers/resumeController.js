import path from "node:path";
import fs from "node:fs";
import { Resume } from "../models/Resume.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { publicUrl, removeUpload } from "../middleware/upload.js";

/** Only the newest resume is kept; older records are replaced. */
async function current() {
  return Resume.findOne().sort({ createdAt: -1 });
}

export const getResume = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await current() });
});

export const uploadResumeFile = asyncHandler(async (req, res) => {
  const previous = await current();

  const resume = await Resume.create({
    fileName: req.file.filename,
    originalName: req.file.originalname,
    url: publicUrl("resume", req.file.filename),
    size: req.file.size,
    mimeType: req.file.mimetype,
  });

  if (previous) {
    removeUpload(previous.url);
    await previous.deleteOne();
  }

  res.status(201).json({ success: true, message: "Resume uploaded", data: resume });
});

export const downloadResume = asyncHandler(async (req, res) => {
  const resume = await current();
  if (!resume) throw ApiError.notFound("No resume uploaded yet");

  const filePath = path.join(env.uploadsDir, "resume", resume.fileName);
  if (!fs.existsSync(filePath)) throw ApiError.notFound("Resume file is missing from storage");

  res.download(filePath, resume.originalName);
});

export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await current();
  if (!resume) throw ApiError.notFound("No resume uploaded yet");

  removeUpload(resume.url);
  await resume.deleteOne();

  res.json({ success: true, message: "Resume deleted", data: { id: resume._id } });
});
