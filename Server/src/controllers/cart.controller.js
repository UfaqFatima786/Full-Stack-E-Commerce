import Product from "../models/product.model.js";
import CartItem from "../models/cartItem.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { objectId, positiveInt } from "../utils/validate.js";

// Same shape the client builds from Supabase: [{ product_id, quantity, products: {...} }]
export async function buildCart(userId) {
  const rows = await CartItem.find({ user_id: userId }).sort({ created_at: 1 }).populate("product_id");
  const items = rows
    .filter((r) => r.product_id) // product deleted
    .map((r) => ({ product_id: String(r.product_id._id), quantity: r.quantity, products: r.product_id }));
  const total = items.reduce((sum, i) => sum + i.products.price * i.quantity, 0);
  return { items, count: items.reduce((n, i) => n + i.quantity, 0), total };
}

// GET /api/cart
export const getCart = asyncHandler(async (req, res) => res.json(await buildCart(req.user._id)));

// POST /api/cart/items  { product_id, quantity=1 }  -> adds to existing quantity
export const addToCart = asyncHandler(async (req, res) => {
  const productId = objectId(req.body.product_id ?? req.body.productId, "product id");
  const quantity = req.body.quantity === undefined ? 1 : positiveInt(req.body.quantity);

  const product = await Product.findById(productId);
  if (!product || !product.is_active) throw new ApiError(400, "This product is no longer available.");

  const existing = await CartItem.findOne({ user_id: req.user._id, product_id: productId });
  if ((existing?.quantity || 0) + quantity > product.stock) {
    throw new ApiError(400, "Requested quantity is greater than available stock.");
  }

  await CartItem.findOneAndUpdate(
    { user_id: req.user._id, product_id: productId },
    { $inc: { quantity } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  res.status(201).json({ message: "Added to cart.", ...(await buildCart(req.user._id)) });
});

// PATCH /api/cart/items/:productId  { quantity }  -> sets quantity
export const updateCartItem = asyncHandler(async (req, res) => {
  const productId = objectId(req.params.productId, "product id");
  const quantity = positiveInt(req.body.quantity);

  const product = await Product.findById(productId);
  if (!product || !product.is_active) throw new ApiError(400, "This product is no longer available.");
  if (quantity > product.stock) throw new ApiError(400, "Requested quantity is greater than available stock.");

  const item = await CartItem.findOneAndUpdate({ user_id: req.user._id, product_id: productId }, { quantity }, { new: true });
  if (!item) throw new ApiError(404, "Item is not in your cart.");
  res.json(await buildCart(req.user._id));
});

// DELETE /api/cart/items/:productId
export const removeFromCart = asyncHandler(async (req, res) => {
  await CartItem.deleteOne({ user_id: req.user._id, product_id: objectId(req.params.productId, "product id") });
  res.json({ message: "Removed from cart.", ...(await buildCart(req.user._id)) });
});

// DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  await CartItem.deleteMany({ user_id: req.user._id });
  res.json({ items: [], count: 0, total: 0 });
});
