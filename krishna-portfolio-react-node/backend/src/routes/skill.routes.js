import { Router } from "express";
import { body } from "express-validator";
import { skillController as ctrl } from "../controllers/skillController.js";
import { SKILL_CATEGORIES } from "../models/Skill.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const rules = (optional = false) => {
  const maybe = (chain) => (optional ? chain.optional() : chain);
  return [
    maybe(body("name").trim().notEmpty().withMessage("Skill name is required")).isLength({ max: 60 }),
    maybe(
      body("category")
        .isIn(SKILL_CATEGORIES)
        .withMessage(`Category must be one of: ${SKILL_CATEGORIES.join(", ")}`)
    ),
    body("level").optional().isInt({ min: 1, max: 100 }).withMessage("Level must be between 1 and 100"),
  ];
};

router.get("/", ctrl.list);
router.get("/:id", ctrl.get);
router.post("/", requireAuth, rules(), validate, ctrl.create);
router.put("/:id", requireAuth, rules(true), validate, ctrl.update);
router.delete("/:id", requireAuth, ctrl.remove);

export default router;
