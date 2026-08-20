import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    technologies: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// A current role has no end date; a past role must have one.
experienceSchema.pre("validate", function normalizeDates() {
  if (this.isCurrent) {
    this.endDate = null;
  } else if (!this.endDate) {
    this.invalidate("endDate", "End date is required for a previous role");
  }
  if (this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date must be after the start date");
  }
});

export const Experience = mongoose.model("Experience", experienceSchema);
