# Little Princess – Server (Express + MongoDB)

Backend rebuilt to match the React client (products, cart, wishlist, checkout/COD orders, admin panel, newsletter). Field names (`full_name`, `image_url`, `is_active`, `order_status`, …) and shapes follow the client's Supabase schema, so switching the client over is mostly a find/replace of data calls.

## Run
```bash
cd Server
npm install
cp .env.example .env     # fill MONGODB_URI and JWT_SECRET
npm run seed             # loads the 26 catalog products (stock 10 each)
npm run dev
```
Make an admin: register on the site, then `npm run make-admin -- you@example.com`. Admin role can never be set through the API.

Auth: send `Authorization: Bearer <token>` (returned by register/login) — an httpOnly cookie is also set.

## API (`/api`)
`GET /` returns an API status message; `GET /api/health` is the health check.

| | Endpoint | Notes |
|---|---|---|
| Auth | `POST /auth/register` `{name,email,password}` · `POST /auth/login` · `POST /auth/logout` · `GET/PATCH /auth/me` · `PATCH /auth/password` | |
| Catalog | `GET /products?category=&search=&page=&limit=` · `GET /products/categories` · `GET /products/:id` | active only |
| Newsletter | `POST /newsletter` `{email}` | public |
| Cart | `GET /cart` · `POST /cart/items` `{product_id,quantity}` · `PATCH /cart/items/:productId` `{quantity}` · `DELETE /cart/items/:productId` · `DELETE /cart` | stock checked |
| Wishlist | `GET /wishlist` · `POST /wishlist` `{product_id}` · `DELETE /wishlist/:productId` | |
| Orders | `POST /orders` `{name,email,phone,address,city,state,postalCode,country,notes}` · `GET /orders` · `GET /orders/:id` · `POST /orders/:id/cancel` | built from cart; prices & shipping computed server-side (free shipping ≥ Rs. 5000, else Rs. 200); stock deducted atomically |
| Addresses | `GET /addresses` · `DELETE /addresses/:id` | saved automatically at checkout |
| Admin | `GET /admin/dashboard` · `GET /admin/customers` · `GET/POST /admin/products` · `PATCH/DELETE /admin/products/:id` · `POST /admin/uploads` · `GET /admin/orders` · `GET/PATCH /admin/orders/:id` · `GET /admin/subscribers` · `DELETE /admin/subscribers/:id` | admin role required |

Admin order update (`PATCH`, `{order_status, payment_status}`) restocks on cancel and re-deducts if a cancelled order is re-opened, same as the client's `admin_update_order`.

Product images: set `IMAGEKIT_PRIVATE_KEY` to use ImageKit; otherwise files are saved to `./uploads` and served at `/uploads/...`.

## Security changes vs. the old server
- DB URI, JWT secret and ImageKit key were hard-coded in the source. They are now env vars — **rotate those old credentials**, since they were exposed.
- Registration no longer accepts `role` from the request body (anyone could make themselves admin).
- Passwords hidden from responses; helmet, CORS allow-list, rate-limited login/register, image type/size checks.
