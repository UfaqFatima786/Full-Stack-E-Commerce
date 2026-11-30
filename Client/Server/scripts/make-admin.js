// npm run make-admin  -> promotes ADMIN_EMAIL (from .env) to admin. The account must be registered first.
import mongoose from "mongoose";
import connectDB from "../src/db/db.js";
import env from "../src/config/env.js";
import User from "../src/models/user.model.js";

await connectDB();
const user = await User.findOneAndUpdate({ email: env.adminEmail }, { role: "admin" }, { new: true });
console.log(user ? `${env.adminEmail} is now the admin.` : `No user found with ${env.adminEmail}. Register on the site first.`);
await mongoose.disconnect();
