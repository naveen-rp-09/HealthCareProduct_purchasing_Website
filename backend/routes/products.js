const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const auth = require("../middleware/auth");

/**
 * ========================================
 * 🛍️ PRODUCT ROUTES
 * ========================================
 */

// ✅ Get all products (Public)
router.get("/", productController.getProducts);

// ✅ Get product by ID (Public)
router.get("/:id", productController.getProductById);

// ✅ Add a new product (Protected - optional)
router.post("/", auth, productController.createProduct);

module.exports = router;
