// backend/controllers/orderController.js
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

/**
 * 📦 Create an order
 * POST /api/orders
 * Supports:
 * - Direct checkout with shipping & payment
 * - Cart-based checkout (auto converts items)
 */
exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      items,
      shipping,
      payment,
      shippingPrice = 0,
      taxPrice = 0,
    } = req.body;

    let orderItems = items;

    // ✅ If no items provided → auto-load from cart
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      const cart = await Cart.findOne({ user: userId }).populate(
        "items.productId"
      );

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No items found in your cart to place an order.",
        });
      }

      orderItems = cart.items.map((it) => ({
        product: it.productId._id,
        name: it.productId.name,
        price: it.productId.price,
        quantity: it.quantity,
        image: it.productId.image,
      }));
    }

    // ✅ Calculate prices
    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
      0
    );
    const totalPrice =
      Number(itemsPrice) + Number(shippingPrice) + Number(taxPrice);

    // ✅ Create new Order
    const order = new Order({
      user: userId,
      items: orderItems,
      shipping: {
        fullName: shipping?.fullName || "Unknown",
        addressLine1: shipping?.addressLine1 || "",
        addressLine2: shipping?.addressLine2 || "",
        city: shipping?.city || "",
        state: shipping?.state || "",
        postalCode: shipping?.postalCode || "",
        country: shipping?.country || "India",
        phone: shipping?.phone || "",
      },
      payment: {
        method: payment?.method || "cod",
        provider: payment?.provider || "",
        transactionId: payment?.transactionId || "",
        status: payment?.status || "Pending",
      },
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      status: payment?.status === "Paid" ? "Processing" : "Pending",
      expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
    });

    await order.save();

    // ✅ Clear user's cart after placing order
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    // ✅ Populate response for frontend
    const populatedOrder = await Order.findById(order._id)
      .populate("items.product", "name price image")
      .populate("user", "name email");

    res.status(201).json({
      success: true,
      message: "✅ Order created successfully!",
      order: populatedOrder,
    });
  } catch (err) {
    console.error("❌ createOrder error:", err);
    res.status(500).json({
      success: false,
      message: "Server error while creating order",
      error: err.message,
    });
  }
};

/**
 * 📜 Get all orders for a user (or all if admin)
 * GET /api/orders
 */
exports.getOrders = async (req, res) => {
  try {
    const query = req.user?.isAdmin ? {} : { user: req.user.id };

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate("items.product", "name price image")
      .populate("user", "name email");

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    console.error("❌ getOrders error:", err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching orders",
      error: err.message,
    });
  }
};
