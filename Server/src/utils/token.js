import jwt from "jsonwebtoken";
import env from "../config/env.js";

const COOKIE = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? "none" : "lax", // client is hosted on a different domain in production
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export function issueToken(res, user) {
  const token = jwt.sign({ id: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie("token", token, COOKIE);
  return token;
}

export const clearToken = (res) => res.clearCookie("token", { ...COOKIE, maxAge: undefined });
