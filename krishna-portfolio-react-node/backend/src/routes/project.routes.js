import { Router } from "express";
import { body } from "express-validator";
import { projectController as ctrl } from "../controllers/projectController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { uploadImage } from "../middleware/upload.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

const rules = (optional = false) => {
  const maybe = (chain) => (optional ? chain.optional() : chain);
  return [
    maybe(body("name").trim().notEmpty().withMessage("Project name is required")).isLength({ max: 140 }),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("technologies").optional().isArray().withMessage("Technologies must be a list"),
    body("githubUrl").optional({ values: "falsy" }).isURL().withMessage("GitHub URL must be a valid URL"),
    body("liveUrl").optional({ values: "falsy" }).isURL().withMessage("Live URL must be a valid URL"),
    body("featured").optional().isBoolean().withMessage("Featured must be true or false"),
  ];
};

router.get("/", ctrl.list);
router.get("/:id", ctrl.get);
router.post("/", requireAuth, rules(), validate, ctrl.create);
router.put("/:id", requireAuth, rules(true), validate, ctrl.update);
router.delete("/:id", requireAuth, ctrl.remove);

router.post(
  "/:id/image",
  requireAuth,
  uploadImage.single("image"),
  (req, res, next) => (req.file ? next() : next(ApiError.badRequest("No image uploaded"))),
  ctrl.uploadProjectImage
);

export default router;
