// npm run make-admin -- you@example.com   (account must be registered first)
import mongoose from "mongoose";
import connectDB from "../src/db/db.js";
import User from "../src/models/user.model.js";

const email = (process.argv[2] || "").toLowerCase();
if (!email) { console.error("Usage: npm run make-admin -- <email>"); process.exit(1); }
await connectDB();
const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { new: true });
console.log(user ? `${email} is now an admin.` : `No user found with email ${email}. Register first.`);
await mongoose.disconnect();
