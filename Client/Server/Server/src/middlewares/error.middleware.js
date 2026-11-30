import env from "../config/env.js";

export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.code === 11000) { status = 409; message = "Already exists."; }
  else if (err.name === "ValidationError") { status = 400; message = Object.values(err.errors).map((e) => e.message).join(", "); }
  else if (err.name === "CastError") { status = 400; message = `Invalid ${err.path}`; }
  else if (err.name === "MulterError") { status = 400; message = err.code === "LIMIT_FILE_SIZE" ? "Image must be 5MB or smaller" : err.message; }

  if (status >= 500) {
    console.error(err);
    if (env.isProd) message = "Internal server error";
  }
  res.status(status).json({ message });
};
