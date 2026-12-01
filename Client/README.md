# 🎀 Little Princess – Frock E-Commerce Website

A beautiful, modern, and responsive **Girls' Frock E-Commerce Website** built with React.js. Little Princess brings an elegant boutique shopping experience with a soft pink and white aesthetic, attractive product displays, and a user-friendly interface.

🌸 **Live Demo:** [Little Princess – Visit Website](https://little-frocks.netlify.app/)

---

## ✨ About The Project

**Little Princess Website** is a frontend e-commerce project designed for a girls' clothing boutique. The website focuses on creating a premium and delightful online shopping experience where customers can explore stylish frocks through an elegant and visually appealing interface.

The project is developed using React's component-based architecture, making the application organized, reusable, and easy to maintain.

## 🌟 Key Features

- 🎀 **Elegant Boutique Design:** Beautiful pink and white color palette.
- 👗 **Product Showcase:** Attractive presentation of girls' frocks.
- 🛍️ **Shopping Experience:** E-commerce interface designed for browsing products.
- ❤️ **Wishlist:** Dedicated functionality for managing favorite products.
- 🛒 **Shopping Cart:** Cart interface for managing selected items.
- 🔍 **Product Details:** Dedicated product information experience.
- 📱 **Responsive Layout:** Designed to provide a smooth experience across different screen sizes.
- ⚡ **Reusable Components:** Organized React components for maintainability.
- 🧭 **Page Navigation:** Smooth navigation using React Router DOM.
- ✨ **Modern Icons:** Clean interface icons using Lucide React.
- 🎞️ **GSAP Animations:** Animated home-page hero, scroll reveals, and product/category cards.
- ✨ **tsParticles Background:** Lightweight decorative particles behind the home hero.
- ♿ **Reduced Motion Support:** Animations and moving particles respect the system preference.
- ☁️ **Express/MongoDB Backend:** JWT auth, product catalog, per-user cart/wishlist, orders, image uploads, and newsletter subscriptions.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js 19 | Frontend development |
| JavaScript (ES6+) | Application functionality |
| HTML5 | Website structure |
| CSS3 | Styling and responsive layouts |
| Vite | Development server and build tool |
| React Router DOM | Page navigation |
| Lucide React | Modern icons |
| GSAP + @gsap/react | Hero and scroll-triggered animations |
| tsParticles | Decorative hero background |
| Express + MongoDB | Authentication, catalog, cart, orders, uploads |
| Git & GitHub | Version control |

## Backend setup

The store talks to the Express + MongoDB server in `../Server` (no Supabase).

1. Start the server (see `../Server/README.md`): `npm install`, fill `.env`, `npm run seed`, `npm run dev`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` (backend URL; `/api` is added automatically if omitted).
3. `npm install && npm run dev` here, then open the site. Add the client URL to `CLIENT_URL` in the server `.env`.
4. Admin panel: register an account, run `npm run make-admin -- your@email.com` in `Server`, then visit `/admin`.

Product images are uploaded from the admin panel to the server (ImageKit if configured, otherwise `Server/uploads`).

## 🎨 Design Highlights

- Premium pink and white boutique theme.
- Soft, elegant, and feminine visual identity.
- Clean product presentation.
- User-friendly navigation.
- Modern e-commerce layout.
- Responsive design approach.

## 🌐 Live Preview

Experience the Little Princess boutique website:

**[🎀 Explore Little Princess](https://little-frocks.netlify.app/)**

## 👩‍💻 Developer

**Ufaq Fatima**

Frontend Web Developer | React.js Developer | UI Enthusiast

- 🐙 GitHub: [@UfaqFatima786](https://github.com/UfaqFatima786)
---

⭐ If you like this project, don't forget to give this repository a star!

💗 *Made with creativity, passion, and React.js.*
