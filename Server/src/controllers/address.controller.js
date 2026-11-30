import Address from "../models/address.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { objectId } from "../utils/validate.js";

// GET /api/addresses
export const listAddresses = asyncHandler(async (req, res) => {
  res.json({ addresses: await Address.find({ user_id: req.user._id }).sort({ is_default: -1, created_at: -1 }) });
});

// DELETE /api/addresses/:id
export const deleteAddress = asyncHandler(async (req, res) => {
  const a = await Address.findOneAndDelete({ _id: objectId(req.params.id), user_id: req.user._id });
  if (!a) throw new ApiError(404, "Address not found.");
  res.json({ message: "Address deleted." });
});
