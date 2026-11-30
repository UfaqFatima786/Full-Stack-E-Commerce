import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as auth from "../controllers/auth.controller.js";
import * as products from "../controllers/product.controller.js";
import * as cart from "../controllers/cart.controller.js";
import * as wishlist from "../controllers/wishlist.controller.js";
import * as orders from "../controllers/order.controller.js";
import * as newsletter from "../controllers/newsletter.controller.js";
import * as admin from "../controllers/admin.controller.js";
import * as addresses from "../controllers/address.controller.js";
import { authenticate, requireAdmin } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: "Too many attempts, try again later." } });

router.get("/health", (_req, res) => res.json({ ok: true }));

// Auth
router.post("/auth/register", authLimiter, auth.register);
router.post("/auth/login", authLimiter, auth.login);
router.post("/auth/logout", auth.logout);
router.get("/auth/me", authenticate, auth.me);
router.patch("/auth/me", authenticate, auth.updateMe);
router.patch("/auth/password", authenticate, auth.changePassword);

// Storefront catalog (public)
router.get("/products", products.listProducts);
router.get("/products/categories", products.listCategories);
router.get("/products/:id", products.getProduct);
router.post("/newsletter", rateLimit({ windowMs: 60 * 1000, limit: 10 }), newsletter.subscribe);

// Signed-in customer
router.get("/cart", authenticate, cart.getCart);
router.delete("/cart", authenticate, cart.clearCart);
router.post("/cart/items", authenticate, cart.addToCart);
router.patch("/cart/items/:productId", authenticate, cart.updateCartItem);
router.delete("/cart/items/:productId", authenticate, cart.removeFromCart);

router.get("/wishlist", authenticate, wishlist.getWishlist);
router.post("/wishlist", authenticate, wishlist.addToWishlist);
router.delete("/wishlist/:productId", authenticate, wishlist.removeFromWishlist);

router.post("/orders", authenticate, orders.placeOrder);
router.get("/orders", authenticate, orders.myOrders);
router.get("/orders/:id", authenticate, orders.getMyOrder);
router.post("/orders/:id/cancel", authenticate, orders.cancelMyOrder);

router.get("/addresses", authenticate, addresses.listAddresses);
router.delete("/addresses/:id", authenticate, addresses.deleteAddress);

// Admin panel
const adminRouter = Router();
adminRouter.use(authenticate, requireAdmin);
adminRouter.get("/dashboard", admin.dashboard);
adminRouter.get("/customers", admin.listCustomers);
adminRouter.get("/products", products.adminListProducts);
adminRouter.post("/products", upload.single("image"), products.createProduct);
adminRouter.patch("/products/:id", upload.single("image"), products.updateProduct);
adminRouter.delete("/products/:id", products.deleteProduct);
adminRouter.post("/uploads", upload.single("image"), products.uploadProductImage);
adminRouter.get("/orders", orders.adminListOrders);
adminRouter.get("/orders/:id", orders.adminGetOrder);
adminRouter.patch("/orders/:id", orders.adminUpdateOrder);
adminRouter.get("/subscribers", newsletter.listSubscribers);
adminRouter.delete("/subscribers/:id", newsletter.deleteSubscriber);
router.use("/admin", adminRouter);

export default router;
