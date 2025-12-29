// backend/routes/orders.js
const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const auth = require("../middleware/auth");

/**
 * ================================
 * 🧾 ORDER ROUTES
 * ================================
 */

// ✅ Create new order (with shipping + payment info)
router.post("/", auth, orderController.createOrder);

// ✅ Get all orders for logged-in user
// If user is admin (req.user.isAdmin === true), returns all orders
router.get("/", auth, orderController.getOrders);

// 🆕 [Optional future expansion]
// router.get("/:id", auth, orderController.getOrderById);
// router.put("/:id/status", auth, adminMiddleware, orderController.updateStatus);

module.exports = router;
