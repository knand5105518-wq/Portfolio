import { Router } from "express";
import { body } from "express-validator";
import { experienceController as ctrl } from "../controllers/experienceController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const rules = (optional = false) => {
  const maybe = (chain) => (optional ? chain.optional() : chain);
  return [
    maybe(body("company").trim().notEmpty().withMessage("Company is required")).isLength({ max: 120 }),
    maybe(body("position").trim().notEmpty().withMessage("Position is required")).isLength({ max: 120 }),
    maybe(body("startDate").isISO8601().withMessage("Start date must be a valid date")),
    body("endDate").optional({ values: "null" }).isISO8601().withMessage("End date must be a valid date"),
    body("isCurrent").optional().isBoolean().withMessage("isCurrent must be true or false"),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("technologies").optional().isArray().withMessage("Technologies must be a list"),
  ];
};

router.get("/", ctrl.list);
router.get("/:id", ctrl.get);
router.post("/", requireAuth, rules(), validate, ctrl.create);
router.put("/:id", requireAuth, rules(true), validate, ctrl.update);
router.delete("/:id", requireAuth, ctrl.remove);

export default router;
