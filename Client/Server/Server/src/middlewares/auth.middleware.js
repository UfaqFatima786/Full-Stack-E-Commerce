import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

function readToken(req) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.token;
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, "You must be signed in.");

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, "Session expired. Please sign in again.");
  }

  // Role is read from the DB each time, so demoting an admin takes effect immediately.
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, "Account no longer exists.");
  req.user = user;
  next();
});

export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== "admin" || req.user.email !== env.adminEmail) throw new ApiError(403, "Admin access required.");
  next();
};
