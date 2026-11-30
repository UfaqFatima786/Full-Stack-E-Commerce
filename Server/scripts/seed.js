// npm run seed  -> inserts the client's 26 catalog products (skips names that already exist)
import fs from "node:fs";
import mongoose from "mongoose";
import connectDB from "../src/db/db.js";
import Product from "../src/models/product.model.js";

const items = JSON.parse(fs.readFileSync(new URL("../seed/products.json", import.meta.url), "utf8"));
await connectDB();

let added = 0;
for (const p of items) {
  if (await Product.exists({ name: p.name })) continue;
  await Product.create({ ...p, stock: 10, is_active: true });
  added++;
}
console.log(`Seeded ${added} new product(s), ${items.length - added} already existed.`);
await mongoose.disconnect();
