import mongoose from "mongoose";
import ApiError from "./ApiError.js";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const str = (v) => (typeof v === "string" ? v.trim() : "");

export function objectId(value, label = "id") {
  if (!mongoose.Types.ObjectId.isValid(value)) throw new ApiError(400, `Invalid ${label}`);
  return String(value);
}

export function positiveInt(value, label = "quantity") {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new ApiError(400, `${label} must be a positive whole number`);
  return n;
}
