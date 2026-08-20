import mongoose from "mongoose";

export const SKILL_CATEGORIES = ["Frontend", "Backend", "Database", "Programming", "Tools"];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, enum: SKILL_CATEGORIES },
    level: { type: Number, min: 1, max: 100, default: 80 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// The same skill name should not appear twice inside one category.
skillSchema.index({ name: 1, category: 1 }, { unique: true });

export const Skill = mongoose.model("Skill", skillSchema);
