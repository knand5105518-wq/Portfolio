import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    technologies: { type: [String], default: [] },
    image: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, maxlength: 300, default: "" },
    liveUrl: { type: String, trim: true, maxlength: 300, default: "" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project = mongoose.model("Project", projectSchema);
