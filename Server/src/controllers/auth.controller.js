import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { EMAIL_RE, str } from "../utils/validate.js";
import { issueToken, clearToken } from "../utils/token.js";

// POST /api/auth/register  { name|full_name, email, password, phone? }
export const register = asyncHandler(async (req, res) => {
  const full_name = str(req.body.name ?? req.body.full_name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!full_name) throw new ApiError(400, "Name is required.");
  if (!EMAIL_RE.test(email)) throw new ApiError(400, "A valid email is required.");
  if (password.length < 6) throw new ApiError(400, "Password must be at least 6 characters.");
  if (await User.exists({ email })) throw new ApiError(409, "An account with this email already exists.");

  // Role is never taken from the request: new accounts are always customers.
  const user = await User.create({
    full_name,
    email,
    phone: str(req.body.phone) || undefined,
    password: await bcrypt.hash(password, 10),
  });
  const token = issueToken(res, user);
  res.status(201).json({ message: "Account created.", user, token });
});

// POST /api/auth/login  { email, password }
export const login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  const user = await User.findOne({ email }).select("+password");
  // Same message for unknown email / wrong password so accounts can't be enumerated.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password.");
  }
  const token = issueToken(res, user);
  res.json({ message: "Signed in.", user, token });
});

export const logout = (_req, res) => {
  clearToken(res);
  res.json({ message: "Signed out." });
};

// GET /api/auth/me  -> profile (id, full_name, email, phone, avatar_url, role)
export const me = (req, res) => res.json({ user: req.user });

// PATCH /api/auth/me  { full_name?, phone?, avatar_url? }
export const updateMe = asyncHandler(async (req, res) => {
  const { full_name, phone, avatar_url } = req.body;
  if (full_name !== undefined) {
    if (!str(full_name)) throw new ApiError(400, "Name cannot be empty.");
    req.user.full_name = str(full_name);
  }
  if (phone !== undefined) req.user.phone = str(phone) || undefined;
  if (avatar_url !== undefined) req.user.avatar_url = str(avatar_url) || undefined;
  await req.user.save();
  res.json({ user: req.user });
});

// PATCH /api/auth/password  { current_password, new_password }
export const changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;
  if (typeof new_password !== "string" || new_password.length < 6) throw new ApiError(400, "New password must be at least 6 characters.");
  const user = await User.findById(req.user._id).select("+password");
  if (!(await bcrypt.compare(String(current_password ?? ""), user.password))) throw new ApiError(401, "Current password is incorrect.");
  user.password = await bcrypt.hash(new_password, 10);
  await user.save();
  res.json({ message: "Password updated." });
});
