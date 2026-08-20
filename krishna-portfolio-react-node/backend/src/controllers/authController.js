import { Admin } from "../models/Admin.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { signToken } from "../utils/token.js";

const publicAdmin = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  lastLoginAt: admin.lastLoginAt,
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Same message for unknown email and wrong password so the endpoint cannot
  // be used to enumerate accounts.
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select("+password");
  if (!admin || !(await admin.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: "Logged in successfully",
    data: { token: signToken(admin), admin: publicAdmin(admin) },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: publicAdmin(req.admin) });
});

export const updateAccount = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  if (name !== undefined) req.admin.name = name;
  if (email !== undefined) req.admin.email = email.toLowerCase();
  await req.admin.save();
  res.json({ success: true, message: "Account updated", data: publicAdmin(req.admin) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const admin = await Admin.findById(req.admin._id).select("+password");
  if (!(await admin.comparePassword(currentPassword))) {
    throw ApiError.badRequest("Current password is incorrect");
  }
  if (currentPassword === newPassword) {
    throw ApiError.badRequest("New password must be different from the current one");
  }

  admin.password = newPassword;
  await admin.save();

  // Issue a fresh token so the client is not left holding one signed before
  // the credential change.
  res.json({
    success: true,
    message: "Password changed successfully",
    data: { token: signToken(admin) },
  });
});
