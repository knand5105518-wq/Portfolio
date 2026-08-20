import { Router } from "express";
import { body } from "express-validator";
import * as auth from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

// Slows down credential stuffing without locking a legitimate admin out for long.
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Try again in a few minutes.",
});

router.post(
  "/login",
  loginLimiter,
  [
    body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ],
  validate,
  auth.login
);

router.get("/me", requireAuth, auth.me);

router.patch(
  "/account",
  requireAuth,
  [
    body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters"),
    body("email").optional().isEmail().withMessage("A valid email is required").normalizeEmail(),
  ],
  validate,
  auth.updateAccount
);

router.patch(
  "/password",
  requireAuth,
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword")
      .isLength({ min: 8 })
      .withMessage("New password must be at least 8 characters")
      .matches(/[A-Za-z]/)
      .withMessage("New password must contain a letter")
      .matches(/\d/)
      .withMessage("New password must contain a number"),
  ],
  validate,
  auth.changePassword
);

export default router;
