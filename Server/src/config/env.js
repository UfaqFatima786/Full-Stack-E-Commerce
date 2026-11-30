import "dotenv/config";

const required = ["MONGODB_URI", "JWT_SECRET"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing required env vars: ${missing.join(", ")} (see .env.example)`);
  process.exit(1);
}

export default {
  port: Number(process.env.PORT) || 3000,
  isProd: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigins: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",").map((s) => s.trim()).filter(Boolean),
  imagekitKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD) || 5000,
  shippingFee: process.env.SHIPPING_FEE !== undefined ? Number(process.env.SHIPPING_FEE) : 200,
};
