import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, trim: true },
    image_url: { type: String },
    stock: { type: Number, required: true, min: 0, default: 0 },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);
productSchema.index({ is_active: 1, created_at: -1 });
productSchema.index({ category: 1 });

export default mongoose.model("Product", productSchema);
