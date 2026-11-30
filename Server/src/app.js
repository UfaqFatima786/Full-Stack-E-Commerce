import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import { UPLOAD_DIR } from "../services/storage.service.js";

const app = express();
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: env.clientOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({ message: "Little Princess API is running", health: "/api/health" });
});

app.use("/uploads", express.static(UPLOAD_DIR)); // used only when ImageKit isn't configured
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
