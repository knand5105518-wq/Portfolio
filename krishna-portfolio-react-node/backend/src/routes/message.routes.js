import { Router } from "express";
import { body } from "express-validator";
import * as messages from "../controllers/messageController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many messages sent. Please try again a little later.",
});

// Public: the portfolio contact form posts here.
router.post(
  "/",
  contactLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters"),
    body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
    body("message")
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Message must be 10–2000 characters"),
  ],
  validate,
  messages.createMessage
);

// Admin only.
router.get("/", requireAuth, messages.listMessages);
router.patch("/read-all", requireAuth, messages.markAllRead);
router.patch("/:id/read", requireAuth, messages.setRead);
router.delete("/:id", requireAuth, messages.deleteMessage);

export default router;
