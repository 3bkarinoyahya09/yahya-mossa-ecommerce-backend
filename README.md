# Ecommerce API

A backend REST API for an e-commerce platform, built with **Node.js**, **Express**, and **MongoDB (Mongoose)** following the **MVC architecture**.

## Description

This project implements a complete e-commerce backend: category and product management with filtering, a shopping cart, and a checkout flow that converts a cart into an order with stock verification and status tracking.

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose

## Features

- Category & Product management (full CRUD)
- Dynamic product filtering: `category`, `minPrice`, `maxPrice`, `inStock`, `search`
- `.populate()` on product detail to embed category info
- Category-existence validation before creating a product
- Shopping cart: add / update / remove / clear items, prices always sourced from the database
- Order checkout flow: stock verification, server-calculated totals, stock reduction, cart clearing
- Order status tracking with enum validation
- Centralized error handling via a custom `AppError` class and `asyncHandler` wrapper
- Database seed script for sample data
- Postman collection + environment with all endpoints ready to import

## Prerequisites

- Node.js (v18+)
- MongoDB (running locally or a connection string to a remote instance)
- npm

## Installation

1. Clone the repository:
   ```
   git clone <your-repo-url>
   cd ecommerce-backend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the root (copy `.env.example` and fill in your values):
   ```
   cp .env.example .env
   ```
4. Make sure MongoDB is running and reachable at the `MONGO_URI` you set.
5. Seed the database with sample data:
   ```
   npm run seed
   ```
6. Start the server:
   ```
   npm run dev    # with nodemon (auto-restart)
   # or
   npm start      # plain node
   ```

The API will be available at: `http://localhost:5000/api`

## Environment Variables

| Variable    | Description                          | Example                                       |
| ----------- | ------------------------------------ | ---------------------------------------------- |
| `NODE_ENV`  | Application environment              | `development`                                   |
| `PORT`      | Port the Express server listens on   | `5000`                                          |
| `MONGO_URI` | MongoDB connection string            | `mongodb://127.0.0.1:27017/ecommerce_db`        |

## Project Structure

```
ecommerce-backend/
├── config/                     # (reserved for app-level configuration)
├── db/
│   └── connectDB.js             # MongoDB connection logic
├── models/
│   ├── category.model.js
│   ├── product.model.js
│   ├── cart.model.js
│   └── order.model.js
├── controllers/
│   ├── categoryController.js
│   ├── productController.js
│   ├── cartController.js
│   └── orderController.js
├── routes/
│   ├── categoryRoutes.js
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── middleware/
│   └── errorHandler.js          # 404 handler + central error handler
├── utils/
│   ├── AppError.js               # custom operational error class
│   └── asyncHandler.js           # wraps async controllers
├── seed/
│   └── seed.js                   # populates sample categories/products
├── postman/
│   ├── ecommerce-api.postman_collection.json
│   └── ecommerce-api.postman_environment.json
├── .env.example
├── .gitignore
├── app.js                        # express app, middleware, routes, DB connect, listen
├── package.json
└── README.md
```

## API Endpoints

### Categories

| Method | Endpoint              | Description        |
| ------ | ---------------------- | ------------------ |
| GET    | `/api/categories`      | Get all categories  |
| GET    | `/api/categories/:id`  | Get category by id  |
| POST   | `/api/categories`      | Create category     |
| PATCH  | `/api/categories/:id`  | Update category     |
| DELETE | `/api/categories/:id`  | Delete category     |

### Products

| Method | Endpoint                                                                 | Description                              |
| ------ | -------------------------------------------------------------------------| ----------------------------------------- |
| GET    | `/api/products`                                                          | Get all products                          |
| GET    | `/api/products?category=&minPrice=&maxPrice=&inStock=&search=`          | Dynamic filtering (all optional, combinable) |
| GET    | `/api/products/:id`                                                      | Get product by id (populated category)    |
| POST   | `/api/products`                                                          | Create product (validates category exists) |
| PATCH  | `/api/products/:id`                                                      | Update product                            |
| DELETE | `/api/products/:id`                                                      | Delete product                            |

### Cart

| Method | Endpoint                     | Description             |
| ------ | ------------------------------| ------------------------ |
| GET    | `/api/cart`                   | Get current cart          |
| POST   | `/api/cart/items`              | Add item to cart          |
| PATCH  | `/api/cart/items/:productId`  | Update item quantity      |
| DELETE | `/api/cart/items/:productId`  | Remove item from cart     |
| DELETE | `/api/cart`                   | Clear entire cart          |

### Orders

| Method | Endpoint                  | Description                             |
| ------ | -------------------------- | ---------------------------------------- |
| POST   | `/api/orders`               | Checkout (cart → order, verifies stock)  |
| GET    | `/api/orders`               | Get all orders                            |
| GET    | `/api/orders/:id`           | Get single order                          |
| PATCH  | `/api/orders/:id/status`    | Update order status                       |

## Postman

1. Import `postman/ecommerce-api.postman_collection.json` and `postman/ecommerce-api.postman_environment.json` into Postman.
2. Select the **"E-Commerce API Dev"** environment.
3. Suggested flow: Create Category → Create Product → Add to Cart → Checkout (Create Order).

## Notes

- The cart is modeled as a single active cart (no user/session segmentation) to match the project's grading rubric exactly.
- Stock is validated both when adding to the cart and again at checkout, since time may pass between the two.
