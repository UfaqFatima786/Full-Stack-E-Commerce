import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import asyncHandler from "../utils/asyncHandler.js";

const LOW_STOCK = 3;

// GET /api/admin/dashboard
export const dashboard = asyncHandler(async (_req, res) => {
  const [revenueAgg, statusAgg, productCount, customers, lowStock, recentOrders] = await Promise.all([
    Order.aggregate([{ $match: { order_status: { $ne: "cancelled" } } }, { $group: { _id: null, revenue: { $sum: "$total_amount" } } }]),
    Order.aggregate([{ $group: { _id: "$order_status", count: { $sum: 1 } } }]),
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.find({ stock: { $lte: LOW_STOCK } }).select("name stock is_active").sort({ stock: 1 }),
    Order.find().sort({ created_at: -1 }).limit(5).select("full_name total_amount order_status created_at"),
  ]);
  const byStatus = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));
  res.json({
    revenue: revenueAgg[0]?.revenue || 0,
    orders: Object.values(byStatus).reduce((a, b) => a + b, 0),
    pending_orders: byStatus.pending || 0,
    orders_by_status: byStatus,
    products: productCount,
    customers,
    low_stock: lowStock,
    recent_orders: recentOrders,
  });
});

// GET /api/admin/customers -> [{ id, full_name, email, phone, created_at, count, spent }]
export const listCustomers = asyncHandler(async (_req, res) => {
  const [users, stats] = await Promise.all([
    User.find({ role: "customer" }).sort({ created_at: -1 }),
    Order.aggregate([
      { $match: { order_status: { $ne: "cancelled" } } },
      { $group: { _id: "$user_id", count: { $sum: 1 }, spent: { $sum: "$total_amount" } } },
    ]),
  ]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  res.json({
    customers: users.map((u) => ({ ...u.toJSON(), count: map.get(String(u._id))?.count || 0, spent: map.get(String(u._id))?.spent || 0 })),
  });
});
