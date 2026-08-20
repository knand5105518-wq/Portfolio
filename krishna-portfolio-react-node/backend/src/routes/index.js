import { Router } from "express";
import authRoutes from "./auth.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import profileRoutes from "./profile.routes.js";
import experienceRoutes from "./experience.routes.js";
import projectRoutes from "./project.routes.js";
import skillRoutes from "./skill.routes.js";
import messageRoutes from "./message.routes.js";
import resumeRoutes from "./resume.routes.js";

const router = Router();

router.get("/health", (req, res) =>
  res.json({ success: true, message: "Portfolio API is running", uptime: Math.round(process.uptime()) })
);

router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/profile", profileRoutes);
router.use("/experience", experienceRoutes);
router.use("/projects", projectRoutes);
router.use("/skills", skillRoutes);
router.use("/messages", messageRoutes);
router.use("/resume", resumeRoutes);

// Backwards compatibility: the public portfolio form posts to /api/contact.
router.use("/contact", messageRoutes);

export default router;
