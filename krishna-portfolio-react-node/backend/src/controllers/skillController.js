import { Skill, SKILL_CATEGORIES } from "../models/Skill.js";
import { asyncHandler } from "../utils/ApiError.js";
import { crudFactory } from "./crudFactory.js";

const base = crudFactory(Skill, {
  label: "Skill",
  sort: { category: 1, order: 1, name: 1 },
  fields: ["name", "category", "level", "order"],
});

/** Same list, additionally bucketed by category for the dashboard UI. */
const listGrouped = asyncHandler(async (req, res) => {
  const skills = await Skill.find().sort({ category: 1, order: 1, name: 1 });

  const grouped = Object.fromEntries(SKILL_CATEGORIES.map((category) => [category, []]));
  for (const skill of skills) grouped[skill.category].push(skill);

  res.json({
    success: true,
    count: skills.length,
    data: skills,
    grouped,
    categories: SKILL_CATEGORIES,
  });
});

export const skillController = { ...base, list: listGrouped };
