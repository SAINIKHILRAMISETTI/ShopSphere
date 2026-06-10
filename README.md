# ShopSphere — Enterprise eCommerce Platform

A full-stack eCommerce application built with **React**, **Node.js**, **Express**, **MongoDB**, and **Tailwind CSS**. Inspired by Amazon, Flipkart, and Shopify with enterprise-grade architecture.

## Features

- **Storefront**: Hero banners, featured/best-seller/new-arrival products, categories, reviews, newsletter, brand partners
- **Authentication**: JWT, registration, login, forgot/reset password, email verification, profile management
- **Products**: Listing, detail pages, image gallery, variants (size/color), reviews, related products, search, filters, sorting
- **Cart & Checkout**: Add/update/remove, save for later, coupons, Stripe & Razorpay payments, order confirmation
- **User Dashboard**: Profile, orders, wishlist, addresses, order tracking, notifications
- **Admin Panel**: Analytics, product/category/order/customer/vendor/coupon management, sales reports, inventory alerts
- **Vendor Panel**: Product CRUD, order management, revenue analytics, low-stock alerts
- **Extras**: Wishlist, product compare, live chat widget, i18n (EN/HI), dark/light mode, SEO, PWA, lazy-loaded images

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, React Router, i18next |
| Backend  | Node.js, Express.js, Mongoose |
| Database | MongoDB |
| Payments | Stripe, Razorpay |
| Auth     | JWT (Bearer + HTTP-only cookie) |

## Project Structure

```
ShopSphere/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # UI components (layout, products, admin, chat)
│   │   ├── context/        # Auth, Cart, Theme, Compare providers
│   │   ├── pages/          # Route pages (store, auth, admin, vendor)
│   │   ├── services/       # API client (axios)
│   │   └── i18n/           # Multi-language support
│   └── vercel.json         # Vercel deployment config
├── server/                 # Express API
│   ├── src/
│   │   ├── config/         # DB, Cloudinary
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   └── utils/          # Helpers, seed script
│   └── render.yaml         # Render deployment blueprint
├── package.json            # Root scripts
├── README.md
└── DEPLOYMENT.md
```

## Database Collections

| Collection     | Description |
|----------------|-------------|
| Users          | Customers, vendors, admins with addresses & preferences |
| Products       | Catalog with embedded reviews & variants |
| Categories     | Product categories |
| Orders         | Order history with tracking |
| Reviews        | Standalone review records (synced with product embeds) |
| Coupons        | Discount codes |
| Vendors        | Vendor profiles (stored on User with role=vendor) |
| Wishlist       | User wishlists |
| Cart           | Shopping carts |
| Notifications  | In-app notifications |

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` with your MongoDB URI, JWT secret, and payment/email keys.

### 3. Seed the database

```bash
npm run seed
```

**Demo accounts:**

| Role   | Email                  | Password  |
|--------|------------------------|-----------|
| Admin  | admin@shopsphere.com   | admin123  |
| Vendor | vendor@shopsphere.com  | vendor123 |
| User   | user@shopsphere.com    | user123   |

### 4. Run development servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/auth/register` | Register user |
| POST   | `/api/auth/login` | Login |
| GET    | `/api/products` | List products (filters, search, sort) |
| GET    | `/api/products/:slug` | Product details |
| POST   | `/api/cart` | Cart operations |
| POST   | `/api/orders` | Create order |
| POST   | `/api/payments/razorpay/:orderId` | Razorpay checkout |
| POST   | `/api/payments/stripe/:orderId` | Stripe checkout |
| GET    | `/api/admin/dashboard` | Admin analytics |
| GET    | `/api/admin/vendor/dashboard` | Vendor analytics |

See route files in `server/src/routes/` for the complete API.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step guides to deploy on **Vercel** (frontend) and **Render** (backend).

## License

MIT
