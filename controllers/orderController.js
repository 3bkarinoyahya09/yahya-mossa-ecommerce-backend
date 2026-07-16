const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Helper: generate a unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

// @desc  Checkout - convert cart into an order
// @route POST /api/orders
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { shippingAddress } = req.body;

  if (!shippingAddress) {
    return next(new AppError("Shipping address is required", 400));
  }

  const cart = await Cart.findOne();
  if (!cart || cart.items.length === 0) {
    return next(new AppError("Cart is empty", 400));
  }

  // Verify stock for every product before committing to the order
  const orderItems = [];
  let totalPrice = 0;

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product) {
      return next(new AppError("A product in your cart no longer exists", 404));
    }
    if (product.stock < item.quantity) {
      return next(
        new AppError(`Not enough stock for ${product.name}`, 400)
      );
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });

    totalPrice += product.price * item.quantity;
  }

  // Reduce stock for each product
  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    product.stock -= item.quantity;
    await product.save();
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    items: orderItems,
    totalPrice,
    shippingAddress,
  });

  // Clear the cart after successful checkout
  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(201).json({
    status: "success",
    message: "Order placed successfully",
    data: order,
  });
});

// @desc  Get all orders
// @route GET /api/orders
exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find();
  res.status(200).json({
    status: "success",
    message: "Orders fetched successfully",
    data: orders,
  });
});

// @desc  Get single order
// @route GET /api/orders/:id
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError("Order not found", 404));
  }
  res.status(200).json({
    status: "success",
    message: "Order fetched successfully",
    data: order,
  });
});

// @desc  Update order status
// @route PATCH /api/orders/:id/status
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  const { status } = req.body;

  if (!validStatuses.includes(status)) {
    return next(new AppError(`Status must be one of: ${validStatuses.join(", ")}`, 400));
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Order status updated",
    data: order,
  });
});
