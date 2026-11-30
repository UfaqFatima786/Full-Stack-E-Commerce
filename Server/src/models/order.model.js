import mongoose from "mongoose";

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

const orderSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    full_name: { type: String, required: true },
    email: String,
    phone: { type: String, required: true },
    address_line: { type: String, required: true },
    city: { type: String, required: true },
    state: String,
    postal_code: String,
    country: { type: String, default: "Pakistan" },
    subtotal: { type: Number, required: true, default: 0 },
    shipping_fee: { type: Number, required: true, default: 0 },
    total_amount: { type: Number, required: true, default: 0 },
    payment_method: { type: String, default: "COD" },
    payment_status: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    order_status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    notes: String,
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);
orderSchema.index({ created_at: -1 });

export const Order = mongoose.model("Order", orderSchema);

// Separate collection, same as the client's `order_items` table.
const orderItemSchema = new mongoose.Schema(
  {
    order_id: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    product_name: { type: String, required: true },
    product_image: String,
    unit_price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } },
);

export const OrderItem = mongoose.model("OrderItem", orderItemSchema);
