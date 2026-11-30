import Product from "../models/product.model.js";
import CartItem from "../models/cartItem.model.js";
import Address from "../models/address.model.js";
import { Order, OrderItem, ORDER_STATUSES, PAYMENT_STATUSES } from "../models/order.model.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { objectId, str } from "../utils/validate.js";

// Atomically take stock; if any line fails, give back what was already taken.
async function reserveStock(lines) {
  const taken = [];
  try {
    for (const l of lines) {
      const res = await Product.updateOne(
        { _id: l.product._id, is_active: true, stock: { $gte: l.quantity } },
        { $inc: { stock: -l.quantity } },
      );
      if (!res.modifiedCount) throw new ApiError(400, `"${l.product.name}" no longer has enough stock.`);
      taken.push(l);
    }
  } catch (err) {
    await releaseStock(taken.map((l) => ({ product_id: l.product._id, quantity: l.quantity })));
    throw err;
  }
}
const releaseStock = (lines) =>
  Promise.all(lines.map((l) => Product.updateOne({ _id: l.product_id }, { $inc: { stock: l.quantity } })));

// POST /api/orders  { name, email, phone, address, city, state?, postalCode?, country?, notes? }
// Builds the order from the signed-in user's cart (prices come from the DB, never the client).
export const placeOrder = asyncHandler(async (req, res) => {
  const b = req.body;
  const full_name = str(b.name ?? b.full_name);
  const phone = str(b.phone);
  const address_line = str(b.address ?? b.address_line);
  const city = str(b.city);
  if (!full_name || !phone || !address_line || !city) throw new ApiError(400, "Name, phone, address, and city are required.");

  const cartRows = await CartItem.find({ user_id: req.user._id }).populate("product_id");
  if (!cartRows.length) throw new ApiError(400, "Your cart is empty.");

  const lines = cartRows.map((r) => ({ product: r.product_id, quantity: r.quantity }));
  for (const l of lines) {
    if (!l.product || !l.product.is_active) throw new ApiError(400, "A product in your cart is no longer available.");
  }

  await reserveStock(lines);

  try {
    const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
    const shipping_fee = subtotal >= env.freeShippingThreshold ? 0 : env.shippingFee;
    const fields = {
      full_name, phone, address_line, city,
      email: str(b.email) || undefined,
      state: str(b.state) || undefined,
      postal_code: str(b.postalCode ?? b.postal_code) || undefined,
      country: str(b.country) || "Pakistan",
    };

    const order = await Order.create({
      ...fields,
      user_id: req.user._id,
      subtotal, shipping_fee, total_amount: subtotal + shipping_fee,
      payment_method: "COD", payment_status: "pending", order_status: "pending",
      notes: str(b.notes) || undefined,
    });
    await OrderItem.insertMany(
      lines.map((l) => ({
        order_id: order._id,
        product_id: l.product._id,
        product_name: l.product.name,
        product_image: l.product.image_url,
        unit_price: l.product.price,
        quantity: l.quantity,
        subtotal: l.product.price * l.quantity,
      })),
    );

    // Remember the address for next time (skip duplicates).
    const dup = await Address.exists({ user_id: req.user._id, phone, address_line, city });
    if (!dup) {
      const first = !(await Address.exists({ user_id: req.user._id }));
      await Address.create({ ...fields, user_id: req.user._id, is_default: first });
    }

    await CartItem.deleteMany({ user_id: req.user._id });
    res.status(201).json({ message: "Order placed.", order_id: String(order._id), order });
  } catch (err) {
    await releaseStock(lines.map((l) => ({ product_id: l.product._id, quantity: l.quantity })));
    throw err;
  }
});

// GET /api/orders  (my orders)
export const myOrders = asyncHandler(async (req, res) => {
  res.json({ orders: await Order.find({ user_id: req.user._id }).sort({ created_at: -1 }) });
});

// GET /api/orders/:id  -> order + items (owner only)
export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: objectId(req.params.id, "order id"), user_id: req.user._id });
  if (!order) throw new ApiError(404, "Order not found.");
  res.json({ order, items: await OrderItem.find({ order_id: order._id }) });
});

// POST /api/orders/:id/cancel  (owner, only while still pending)
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { _id: objectId(req.params.id, "order id"), user_id: req.user._id, order_status: "pending" },
    { order_status: "cancelled" },
    { new: true },
  );
  if (!order) throw new ApiError(400, "Only your pending orders can be cancelled.");
  const items = await OrderItem.find({ order_id: order._id });
  await releaseStock(items.filter((i) => i.product_id));
  res.json({ message: "Order cancelled.", order });
});

// ---- Admin ----

// GET /api/admin/orders?status=
export const adminListOrders = asyncHandler(async (req, res) => {
  const filter = str(req.query.status) ? { order_status: str(req.query.status) } : {};
  res.json({ orders: await Order.find(filter).sort({ created_at: -1 }) });
});

// GET /api/admin/orders/:id
export const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(objectId(req.params.id, "order id"));
  if (!order) throw new ApiError(404, "Order not found.");
  res.json({ order, items: await OrderItem.find({ order_id: order._id }) });
});

// PATCH /api/admin/orders/:id  { order_status, payment_status }
// Restocks on cancel, re-deducts if a cancelled order is re-opened.
export const adminUpdateOrder = asyncHandler(async (req, res) => {
  const { order_status, payment_status } = req.body;
  if (!ORDER_STATUSES.includes(order_status)) throw new ApiError(400, "Invalid order status.");
  if (!PAYMENT_STATUSES.includes(payment_status)) throw new ApiError(400, "Invalid payment status.");

  const order = await Order.findById(objectId(req.params.id, "order id"));
  if (!order) throw new ApiError(404, "Order not found.");

  const items = (await OrderItem.find({ order_id: order._id })).filter((i) => i.product_id);
  if (order.order_status !== "cancelled" && order_status === "cancelled") {
    await releaseStock(items);
  } else if (order.order_status === "cancelled" && order_status !== "cancelled") {
    const taken = [];
    try {
      for (const i of items) {
        const r = await Product.updateOne({ _id: i.product_id, stock: { $gte: i.quantity } }, { $inc: { stock: -i.quantity } });
        if (!r.modifiedCount) throw new ApiError(400, "Not enough stock to re-open this order.");
        taken.push(i);
      }
    } catch (err) {
      await releaseStock(taken);
      throw err;
    }
  }

  order.order_status = order_status;
  order.payment_status = payment_status;
  await order.save();
  res.json({ message: "Order updated.", order });
});
