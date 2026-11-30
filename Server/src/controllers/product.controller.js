import Product from "../models/product.model.js";
import CartItem from "../models/cartItem.model.js";
import WishlistItem from "../models/wishlistItem.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { objectId, str } from "../utils/validate.js";
import uploadImage from "../../services/storage.service.js";

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Builds a validated product document from request body. `partial` = PATCH.
function parseProduct(body, partial = false) {
  const out = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has("name")) {
    if (!str(body.name)) throw new ApiError(400, "Name is required.");
    out.name = str(body.name);
  }
  if (!partial || has("price")) {
    const price = Number(body.price);
    if (body.price === "" || body.price == null || !Number.isFinite(price) || price < 0) throw new ApiError(400, "Price must be a non-negative number.");
    out.price = price;
  }
  if (has("stock") || !partial) {
    const stock = body.stock === undefined || body.stock === "" ? 0 : Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) throw new ApiError(400, "Stock must be a non-negative whole number.");
    out.stock = stock;
  }
  if (has("description")) out.description = str(body.description) || null;
  if (has("category")) out.category = str(body.category) || null;
  if (has("image_url")) out.image_url = str(body.image_url) || null;
  if (has("is_active")) out.is_active = body.is_active === true || body.is_active === "true";
  return out;
}

// GET /api/products?category=&search=&page=&limit=   (public: active products only)
export const listProducts = asyncHandler(async (req, res) => {
  const filter = { is_active: true };
  if (str(req.query.category)) filter.category = str(req.query.category);
  if (str(req.query.search)) filter.name = new RegExp(escapeRe(str(req.query.search)), "i");

  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const [products, total] = await Promise.all([
    Product.find(filter).sort({ created_at: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ products, total, page, limit });
});

// GET /api/products/categories
export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Product.distinct("category", { is_active: true });
  res.json({ categories: categories.filter(Boolean).sort() });
});

// GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: objectId(req.params.id), is_active: true });
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ product });
});

// GET /api/admin/products  (admin: includes inactive)
export const adminListProducts = asyncHandler(async (_req, res) => {
  res.json({ products: await Product.find().sort({ created_at: -1 }) });
});

// POST /api/admin/products   (JSON or multipart with optional `image` file)
export const createProduct = asyncHandler(async (req, res) => {
  const data = parseProduct(req.body);
  if (req.file) data.image_url = await uploadImage(req.file, req);
  const product = await Product.create(data);
  res.status(201).json({ message: "Product created.", product });
});

// PATCH /api/admin/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const data = parseProduct(req.body, true);
  if (req.file) data.image_url = await uploadImage(req.file, req);
  const product = await Product.findByIdAndUpdate(objectId(req.params.id), data, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ message: "Product updated.", product });
});

// DELETE /api/admin/products/:id   (order history keeps its snapshot of the item)
export const deleteProduct = asyncHandler(async (req, res) => {
  const id = objectId(req.params.id);
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new ApiError(404, "Product not found.");
  await Promise.all([CartItem.deleteMany({ product_id: id }), WishlistItem.deleteMany({ product_id: id })]);
  res.json({ message: "Product deleted." });
});

// POST /api/admin/uploads  (multipart `image`) -> { image_url }
export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Image file is required.");
  res.status(201).json({ image_url: await uploadImage(req.file, req) });
});
