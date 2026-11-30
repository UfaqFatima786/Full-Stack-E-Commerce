import { useEffect, useState } from "react";
import { api, getToken, setToken } from "../lib/api";
import { ShopContext } from "./shopContext.js";
import localCategories from "../data/categories.js";

const loadLocalProducts = async () => (await import("../data/products.js")).default;

const mapProduct = (product) => ({
  ...product,
  oldPrice: Number(product.price),
  image: product.image_url || "",
  badge: product.stock > 0 ? "In Stock" : "Sold Out",
  rating: null,
  size: [],
});

const mapCartRow = (row) => ({
  ...mapProduct(row.products),
  quantity: row.quantity,
});

const isDatabaseProduct = (product) =>
  typeof product?.id === "string" && /^[0-9a-f]{24}$/i.test(product.id);

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shopLoading, setShopLoading] = useState(true);
  const [shopError, setShopError] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const loadCatalog = async () => {
    const { products: data } = await api.get("/products?limit=200");

    if (!data?.length) {
      setProducts(await loadLocalProducts());
      setShopError(
        "No products found in the database. Run `npm run seed` in the Server folder (or add products from the admin panel), then refresh.",
      );
      return;
    }

    setProducts(data.map(mapProduct));
  };

  const loadUserData = async () => {
    const [{ user }, cartResult, wishlistResult] = await Promise.all([
      api.get("/auth/me"),
      api.get("/cart"),
      api.get("/wishlist"),
    ]);

    setAuthUser(user);
    setProfile(user);
    setCart(cartResult.items.map(mapCartRow));
    setWishlist(wishlistResult.products.map(mapProduct));
  };

  const resetUser = () => {
    setToken(null);
    setAuthUser(null);
    setProfile(null);
    setCart([]);
    setWishlist([]);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await loadCatalog();
      } catch (error) {
        if (active) setShopError(error.message);
      }

      if (getToken()) {
        try {
          await loadUserData();
        } catch (error) {
          if (!active) return;
          if (error.status === 401) resetUser();
          else setShopError(error.message);
        }
      }

      if (active) {
        setShopLoading(false);
        setAuthLoading(false);
      }
    };

    initialize();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistCartItem = (product, quantity) =>
    api.post("/cart/items", { product_id: product.id, quantity });

  const executePendingAction = async (action) => {
    if (action.type === "cart") {
      await persistCartItem(action.product, action.quantity);
      return;
    }
    await api.post("/wishlist", { product_id: action.product.id });
  };

  const addToCart = async (product, _size, quantity = 1) => {
    if (!isDatabaseProduct(product)) {
      throw new Error(
        "This product is not in the database yet. Run `npm run seed` in the Server folder, then refresh the page.",
      );
    }

    if (!authUser) {
      setPendingAction({ type: "cart", product, quantity });
      setAuthModalOpen(true);
      return false;
    }

    await persistCartItem(product, quantity);
    await loadUserData();
    return true;
  };

  const toggleWishlist = async (product) => {
    if (!isDatabaseProduct(product)) {
      throw new Error(
        "This product is not in the database yet. Run `npm run seed` in the Server folder, then refresh the page.",
      );
    }

    if (!authUser) {
      setPendingAction({ type: "wishlist", product });
      setAuthModalOpen(true);
      return false;
    }

    if (wishlist.some((item) => item.id === product.id)) {
      await api.delete(`/wishlist/${product.id}`);
    } else {
      await api.post("/wishlist", { product_id: product.id });
    }
    await loadUserData();
    return true;
  };

  const authenticate = async (mode, { name, email, password }) => {
    try {
      const result =
        mode === "signup"
          ? await api.post("/auth/register", {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          })
          : await api.post("/auth/login", {
            email: email.trim().toLowerCase(),
            password,
          });

      setToken(result.token);
      await loadUserData();

      if (pendingAction) {
        await executePendingAction(pendingAction);
        await loadUserData();

        const action = pendingAction.type;
        setPendingAction(null);
        setAuthModalOpen(false);

        return { ok: true, user: result.user, action };
      }

      setAuthModalOpen(false);
      return { ok: true, user: result.user, action: null };
    } catch (error) {
      resetUser();
      return { ok: false, message: error.message };
    }
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setPendingAction(null);
  };

  const removeFromCart = async (productId) => {
    await api.delete(`/cart/items/${productId}`);
    await loadUserData();
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    await api.patch(`/cart/items/${productId}`, { quantity });
    await loadUserData();
  };

  const placeOrder = async (form) => {
    const { order_id } = await api.post("/orders", form);
    await loadUserData();
    return order_id;
  };

  const subscribeNewsletter = async (email) => {
    await api.post("/newsletter", { email: email.trim().toLowerCase() });
  };

  const signOut = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      resetUser();
    }
  };

  const isWishlisted = (id) => wishlist.some((item) => item.id === id);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  );

  return (
    <ShopContext.Provider
      value={{
        products,
        categories: localCategories,
        cart,
        wishlist,
        authUser,
        profile,
        authLoading,
        authModalOpen,
        shopLoading,
        shopError,
        authenticate,
        closeAuthModal,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        isWishlisted,
        placeOrder,
        subscribeNewsletter,
        signOut,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};
