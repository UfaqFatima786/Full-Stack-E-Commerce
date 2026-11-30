import Product from "../models/product.model.js";
import WishlistItem from "../models/wishlistItem.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { objectId } from "../utils/validate.js";

async function list(userId) {
  const rows = await WishlistItem.find({ user_id: userId }).sort({ created_at: -1 }).populate("product_id");
  return rows.filter((r) => r.product_id).map((r) => r.product_id);
}

// GET /api/wishlist -> { products: [...] }
export const getWishlist = asyncHandler(async (req, res) => res.json({ products: await list(req.user._id) }));

// POST /api/wishlist  { product_id }   (idempotent)
export const addToWishlist = asyncHandler(async (req, res) => {
  const productId = objectId(req.body.product_id ?? req.body.productId, "product id");
  const product = await Product.findById(productId);
  if (!product || !product.is_active) throw new ApiError(400, "This product is no longer available.");
  await WishlistItem.updateOne({ user_id: req.user._id, product_id: productId }, { $setOnInsert: {} }, { upsert: true });
  res.status(201).json({ products: await list(req.user._id) });
});

// DELETE /api/wishlist/:productId
export const removeFromWishlist = asyncHandler(async (req, res) => {
  await WishlistItem.deleteOne({ user_id: req.user._id, product_id: objectId(req.params.productId, "product id") });
  res.json({ products: await list(req.user._id) });
});
