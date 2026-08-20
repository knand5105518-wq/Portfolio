import { Admin } from "../models/Admin.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { verifyToken } from "../utils/token.js";

/** Rejects the request unless it carries a valid, unexpired admin JWT. */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : req.cookies?.token;

  if (!token) throw ApiError.unauthorized("Authentication token missing");

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    throw ApiError.unauthorized(
      error.name === "TokenExpiredError" ? "Session expired, please log in again" : "Invalid token"
    );
  }

  // Look the admin up every request so a deleted account cannot keep using a
  // token that has not expired yet.
  const admin = await Admin.findById(payload.sub);
  if (!admin) throw ApiError.unauthorized("Account no longer exists");

  req.admin = admin;
  next();
});
