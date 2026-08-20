import { Profile } from "../models/Profile.js";
import { asyncHandler } from "../utils/ApiError.js";
import { publicUrl, removeUpload } from "../middleware/upload.js";

const FIELDS = [
  "name", "role", "about", "location", "email", "phone", "linkedin", "github",
];

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.getSingleton();
  res.json({ success: true, data: profile });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.getSingleton();

  for (const field of FIELDS) {
    if (req.body[field] !== undefined) profile[field] = req.body[field];
  }

  await profile.save();
  res.json({ success: true, message: "Profile updated", data: profile });
});

export const updatePhoto = asyncHandler(async (req, res) => {
  const profile = await Profile.getSingleton();
  const previous = profile.photo;

  profile.photo = publicUrl("images", req.file.filename);
  await profile.save();

  removeUpload(previous);
  res.json({ success: true, message: "Photo updated", data: profile });
});

export const deletePhoto = asyncHandler(async (req, res) => {
  const profile = await Profile.getSingleton();
  removeUpload(profile.photo);
  profile.photo = "";
  await profile.save();
  res.json({ success: true, message: "Photo removed", data: profile });
});
