import Subscriber from "../models/subscriber.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { EMAIL_RE, objectId, str } from "../utils/validate.js";

// POST /api/newsletter  { email }   (public, duplicates are fine)
export const subscribe = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new ApiError(400, "A valid email is required.");
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ message: "Subscribed." });
});

// GET /api/admin/subscribers
export const listSubscribers = asyncHandler(async (_req, res) => {
  res.json({ subscribers: await Subscriber.find().sort({ created_at: -1 }) });
});

// DELETE /api/admin/subscribers/:id
export const deleteSubscriber = asyncHandler(async (req, res) => {
  await Subscriber.findByIdAndDelete(objectId(req.params.id));
  res.json({ message: "Subscriber removed." });
});
