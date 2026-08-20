import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), email: admin.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
