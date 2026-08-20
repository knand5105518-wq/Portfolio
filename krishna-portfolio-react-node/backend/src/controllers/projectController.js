import { Project } from "../models/Project.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { publicUrl, removeUpload } from "../middleware/upload.js";
import { crudFactory } from "./crudFactory.js";

const base = crudFactory(Project, {
  label: "Project",
  sort: { featured: -1, order: 1, createdAt: -1 },
  fields: [
    "name", "description", "technologies", "image",
    "githubUrl", "liveUrl", "featured", "order",
  ],
});

/** Deleting a project should not leave its uploaded image behind. */
const remove = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw ApiError.notFound("Project not found");

  removeUpload(project.image);
  res.json({ success: true, message: "Project deleted", data: { id: project._id } });
});

const uploadProjectImage = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw ApiError.notFound("Project not found");

  const previous = project.image;
  project.image = publicUrl("images", req.file.filename);
  await project.save();

  removeUpload(previous);
  res.json({ success: true, message: "Project image updated", data: project });
});

export const projectController = { ...base, remove, uploadProjectImage };
