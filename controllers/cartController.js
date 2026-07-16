const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Helper: get the single cart, creating it if it doesn't exist yet
const getOrCreateCart = async () => {
  let cart = await Cart.findOne();
  if (!cart) {
    cart = await Cart.create({ items: [], totalPrice: 0 });
  }
  return cart;
};

// Helper: recalculate totalPrice from items
const recalcTotal = (cart) => {
  cart.totalPrice = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
};

// @desc  Get current cart (populated)
// @route GET /api/cart
exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Cart fetched successfully",
    data: cart,
  });
});

// @desc  Add item to cart
// @route POST /api/cart/items
exports.addItemToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  if (product.stock < qty) {
    return next(new AppError("Not enough stock available", 400));
  }

  const cart = await getOrCreateCart();
  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += qty;
    existingItem.price = product.price; // always trust the DB price
  } else {
    cart.items.push({
      product: product._id,
      quantity: qty,
      price: product.price,
    });
  }

  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Item added to cart",
    data: cart,
  });
});

// @desc  Update item quantity in cart
// @route PATCH /api/cart/items/:productId
exports.updateCartItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (qty < 0) {
    return next(new AppError("Quantity cannot be negative", 400));
  }

  const cart = await getOrCreateCart();
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex === -1) {
    return next(new AppError("Item not found in cart", 404));
  }

  if (qty === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = qty;
  }

  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Cart item updated",
    data: cart,
  });
});

// @desc  Remove item from cart
// @route DELETE /api/cart/items/:productId
exports.removeCartItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await getOrCreateCart();
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex === -1) {
    return next(new AppError("Item not found in cart", 404));
  }

  cart.items.splice(itemIndex, 1);
  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Item removed from cart",
    data: cart,
  });
});

// @desc  Clear entire cart
// @route DELETE /api/cart
exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart();
  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(200).json({
    status: "success",
    message: "Cart cleared successfully",
    data: cart,
  });
});
