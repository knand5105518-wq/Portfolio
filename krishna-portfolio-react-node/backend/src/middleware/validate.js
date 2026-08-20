import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

/** Turns express-validator results into a single consistent 400 response. */
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(ApiError.badRequest(details[0].message, details));
}
