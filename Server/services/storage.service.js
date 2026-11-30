import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import env from "../src/config/env.js";

export const UPLOAD_DIR = path.resolve("uploads");

let imagekit = null;
if (env.imagekitKey) {
  const { default: ImageKit } = await import("@imagekit/nodejs");
  imagekit = new ImageKit({ privateKey: env.imagekitKey });
}

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };

/** Uploads an image buffer and returns its public URL. */
export default async function uploadImage(file, req) {
  const ext = EXT[file.mimetype] || ".jpg";
  const name = `product-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;

  if (imagekit) {
    const res = await imagekit.files.upload({
      file: file.buffer.toString("base64"),
      fileName: name,
      folder: "products",
    });
    return res.url;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `${req.protocol}://${req.get("host")}/uploads/${name}`;
}
