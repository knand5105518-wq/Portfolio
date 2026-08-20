import { Router } from "express";
import { body } from "express-validator";
import * as profile from "../controllers/profileController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { uploadImage } from "../middleware/upload.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

router.get("/", profile.getProfile);

router.put(
  "/",
  requireAuth,
  [
    body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters"),
    body("role").optional().trim().isLength({ max: 120 }),
    body("about").optional().trim().isLength({ max: 2000 }),
    body("location").optional().trim().isLength({ max: 120 }),
    body("email").optional({ values: "falsy" }).isEmail().withMessage("A valid email is required"),
    body("phone").optional().trim().isLength({ max: 40 }),
    body("linkedin").optional({ values: "falsy" }).isURL().withMessage("LinkedIn must be a valid URL"),
    body("github").optional({ values: "falsy" }).isURL().withMessage("GitHub must be a valid URL"),
  ],
  validate,
  profile.updateProfile
);

router.post(
  "/photo",
  requireAuth,
  uploadImage.single("photo"),
  (req, res, next) => (req.file ? next() : next(ApiError.badRequest("No photo uploaded"))),
  profile.updatePhoto
);

router.delete("/photo", requireAuth, profile.deletePhoto);

export default router;
