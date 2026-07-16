require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../db/connectDB");
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");

const seedDatabase = async () => {
  try {
    await connectDB();

    // Cleanup order matters: Orders reference Products, Products reference Categories
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();

    const categories = await Category.create([
      { name: "Electronics", description: "Gadgets, devices and accessories" },
      { name: "Clothing", description: "Apparel for all seasons" },
      { name: "Home & Kitchen", description: "Everything for your home" },
    ]);

    const [electronics, clothing, home] = categories;

    const products = await Product.create([
      {
        name: "Wireless Headphones",
        description: "Noise-cancelling over-ear headphones",
        price: 89.99,
        stock: 25,
        category: electronics._id,
        images: ["headphones.jpg"],
      },
      {
        name: "Smartwatch",
        description: "Fitness tracking smartwatch with heart-rate monitor",
        price: 149.99,
        stock: 15,
        category: electronics._id,
        images: ["smartwatch.jpg"],
      },
      {
        name: "Men's Cotton T-Shirt",
        description: "Comfortable everyday cotton t-shirt",
        price: 19.99,
        stock: 50,
        category: clothing._id,
        images: ["tshirt.jpg"],
      },
      {
        name: "Women's Denim Jacket",
        description: "Classic fit denim jacket",
        price: 59.99,
        stock: 20,
        category: clothing._id,
        images: ["jacket.jpg"],
      },
      {
        name: "Non-Stick Frying Pan",
        description: "12-inch non-stick frying pan",
        price: 34.99,
        stock: 30,
        category: home._id,
        images: ["pan.jpg"],
      },
      {
        name: "Electric Kettle",
        description: "1.7L stainless steel electric kettle",
        price: 27.99,
        stock: 0,
        category: home._id,
        images: ["kettle.jpg"],
      },
    ]);

    console.log(`✅ Seed complete: ${categories.length} categories, ${products.length} products added.`);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
  }
};

seedDatabase();
