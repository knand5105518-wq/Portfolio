import { Router } from "express";
import * as resume from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadResume } from "../middleware/upload.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

router.get("/", resume.getResume);
router.get("/download", resume.downloadResume);

router.post(
  "/",
  requireAuth,
  uploadResume.single("resume"),
  (req, res, next) => (req.file ? next() : next(ApiError.badRequest("No resume file uploaded"))),
  resume.uploadResumeFile
);

router.delete("/", requireAuth, resume.deleteResume);

export default router;
