# 🛍️ Full Stack E-Commerce Website

A modern and responsive Full-Stack E-Commerce Web Application designed to provide a smooth and user-friendly online shopping experience. The platform includes product browsing, customer authentication, shopping cart, wishlist, order management, and administrative functionality.

## ✨ Features

### 🛒 Customer Features
- Browse available products.
- Explore products by categories.
- View product details and prices.
- Add products to the shopping cart.
- Update product quantities and manage cart items.
- Add and remove products from the wishlist.
- Secure user registration and login.
- Manage customer profile information.
- Place orders and provide delivery details.
- View order information.

### 🔐 Authentication
- User registration and login.
- Supabase Authentication integration.
- Session management.
- Protected customer functionality.

### ⚙️ Admin Features
- Administrative access.
- Product management.
- Manage product availability and stock.
- Manage customer orders.

### 📱 UI & User Experience
- Responsive design.
- Clean and modern shopping interface.
- Product-focused layouts.
- Interactive shopping experience.
- User-friendly navigation.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application functionality |
| CSS | Styling and responsive design |
| Supabase | Backend and database |
| Supabase Auth | User authentication |
| Supabase Storage | Image storage (where configured) |
| Git & GitHub | Version control |
| Vercel | Deployment |

## 🗄️ Database Structure

The application uses Supabase with relational tables, including:

- `profiless` – Customer profile information.
- `products` – Product catalog and inventory.
- `cart_items` – Shopping cart records.
- `wishlist` – Saved products.
- `orders` – Customer order information.
- `order_items` – Individual products associated with orders.
- `addresses` – Customer delivery addresses.

## 📂 Project Structure

```text
Full-Stack-E-Commerce/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── data/
│   │   ├── lib/
│   │   └── App.jsx
│   ├── .env.local
│   └── package.json
│
├── server/
│   ├── routes/
│   ├── controllers/
│   └── package.json
│
├── vercel.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Supabase Account

### 1. Clone Repository

```bash
git clone https://github.com/UfaqFatima786/Full-Stack-E-Commerce.git
```

```bash
cd Full-Stack-E-Commerce
```

### 2. Install Dependencies

Frontend:

```bash
cd client
npm install
```

Backend (if running as a separate service):

```bash
cd ../server
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file inside the client directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Add the required backend environment variables if your deployment uses a separate server.

**Important:** Never upload private API keys, service-role keys, or database credentials to GitHub.

### 4. Run the Application

Start the frontend:

```bash
cd client
npm run dev
```

Start the backend separately if required by your project configuration.

### 5. Build for Production

```bash
npm run build
```

## 🌐 Deployment

The application is configured for deployment using Vercel.

Deployment requires:
- Frontend build configuration.
- Correct environment variables.
- Supabase project configuration.
- Correct API routing where applicable.

## 🎯 Project Objectives

- Develop a complete online shopping experience.
- Understand frontend and backend integration.
- Implement authentication and database operations.
- Practice CRUD operations.
- Work with relational database structures.
- Gain practical experience in full-stack development and deployment.

## 👩‍💻 Developer

**Syeda Ufaq Fatima**

Frontend & Full-Stack Web Developer

- GitHub: [@UfaqFatima786](https://github.com/UfaqFatima786)
---

⭐ If you like this project, consider giving it a star!

**Built with ❤️ by Syeda Ufaq Fatima**
