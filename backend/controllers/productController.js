// filename: controllers/productController.js
const Product = require("../models/Product");

// Get all products
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Server error fetching products" });
  }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ message: "Server error fetching product" });
  }
};

// Create product (protected)
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, image, category } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).json({ message: "Product name is required" });
    }
    if (price == null || isNaN(price)) {
      return res.status(400).json({ message: "Valid product price is required" });
    }

    const product = new Product({
      name,
      description: description || "No description available",
      price,
      image: image || "/images/placeholder.png",
      category: category || "General",
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ message: "Server error creating product" });
  }
};
